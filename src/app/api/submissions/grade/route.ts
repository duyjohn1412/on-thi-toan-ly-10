import { FieldValue } from 'firebase-admin/firestore';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getExamById, getQuestionById } from '@/data/exams';
import {
  isAssignmentExpired,
  resolveExamFromAssignment,
} from '@/lib/assignments';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  verifyStudentToken,
} from '@/lib/firebase-admin';
import { gradeExamSubmission } from '@/lib/grading';
import {
  checkRateLimit,
  getClientIp,
  sanitizeText,
  verifyFetchMetadata,
} from '@/lib/security';
import type { AssignmentRecord, Exam, Question, StudentAnswers } from '@/types/exam';

function countMatchedAnswers(questions: Question[], answers: StudentAnswers): number {
  const qIds = new Set(questions.map((q) => q.id));
  const answeredIds = new Set<string>();
  for (const qId of Object.keys(answers.mcq ?? {})) {
    if (answers.mcq?.[qId]) answeredIds.add(qId);
  }
  for (const qId of Object.keys(answers.tf ?? {})) {
    const entry = answers.tf?.[qId];
    if (
      entry &&
      (typeof entry.a === 'boolean' ||
        typeof entry.b === 'boolean' ||
        typeof entry.c === 'boolean' ||
        typeof entry.d === 'boolean')
    ) {
      answeredIds.add(qId);
    }
  }
  for (const qId of Object.keys(answers.short ?? {})) {
    if (answers.short?.[qId]?.trim()) answeredIds.add(qId);
  }
  let matched = 0;
  for (const qId of answeredIds) {
    if (qIds.has(qId)) matched += 1;
  }
  return matched;
}

export const runtime = 'nodejs';

const SubmissionSchema = z.object({
  examId: z.string().min(3).max(64),
  assignmentCode: z.string().min(4).max(32).optional(),
  questionIds: z.array(z.string().min(1).max(64)).max(100).optional(),
  studentName: z.string().min(1).max(80),
  studentClass: z.string().min(1).max(30),
  studentContact: z.string().max(80).optional().default(''),
  elapsedSeconds: z.number().int().min(0).max(10800),
  answers: z
    .object({
      mcq: z.record(z.string(), z.enum(['A', 'B', 'C', 'D'])).optional(),
      tf: z
        .record(
          z.string(),
          z.object({
            a: z.boolean().optional(),
            b: z.boolean().optional(),
            c: z.boolean().optional(),
            d: z.boolean().optional(),
          })
        )
        .optional(),
      short: z.record(z.string(), z.string().max(40)).optional(),
    })
    .default({}),
});

export async function POST(req: NextRequest) {
  const fmBlock = verifyFetchMetadata(req);
  if (fmBlock) return fmBlock;

  const ip = getClientIp(req);
  const rl = checkRateLimit(`grade:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Bạn gửi bài quá nhanh. Vui lòng thử lại sau ít phút.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  const parsed = SubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Thông tin bài nộp chưa đầy đủ hoặc sai định dạng.' },
      { status: 400 }
    );
  }

  const { examId, assignmentCode, elapsedSeconds, answers } = parsed.data;
  const studentName = sanitizeText(parsed.data.studentName, 80);
  const studentClass = sanitizeText(parsed.data.studentClass, 30);
  const studentContact = sanitizeText(parsed.data.studentContact ?? '', 80);

  if (!studentName || !studentClass) {
    return NextResponse.json(
      { error: 'Vui lòng nhập đầy đủ Họ tên và Lớp.' },
      { status: 400 }
    );
  }

  let exam: Exam | undefined | null = null;
  let assignmentTitle: string | undefined;
  let fallbackExamQuestions: Question[] | undefined;

  if (assignmentCode) {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: 'Server chưa cấu hình Firebase Admin SDK cho link giao bài.' },
        { status: 503 }
      );
    }
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json({ error: 'Không kết nối được Firestore.' }, { status: 503 });
    }
    const assignSnap = await db.collection('assignments').doc(assignmentCode).get();
    if (!assignSnap.exists) {
      return NextResponse.json({ error: 'Link giao bài không tồn tại.' }, { status: 404 });
    }
    const ad = assignSnap.data()!;
    const record: AssignmentRecord = {
      code: assignSnap.id,
      mode: ad.mode === 'chapter' ? 'chapter' : 'exam',
      title: String(ad.title || ''),
      subject: ad.subject === 'vat-li' ? 'vat-li' : 'toan',
      term: ad.term === 'ck1' ? 'ck1' : 'gk1',
      examId: ad.examId ? String(ad.examId) : undefined,
      chapterIds: Array.isArray(ad.chapterIds) ? ad.chapterIds.map(String) : [],
      questionIds: Array.isArray(ad.questionIds) ? ad.questionIds.map(String) : [],
      mcqCount: Number(ad.mcqCount || 0),
      tfCount: Number(ad.tfCount || 0),
      shortCount: Number(ad.shortCount || 0),
      durationMinutes: Number(ad.durationMinutes || 45),
      targetClass: String(ad.targetClass || ''),
      instructions: String(ad.instructions || ''),
      showSolutionsAfterSubmit: false,
      isActive: ad.isActive !== false,
      expiresAt: typeof ad.expiresAt === 'string' ? ad.expiresAt : null,
      createdAt: '',
      createdByEmail: String(ad.createdByEmail || ''),
    };

    if (!record.isActive) {
      return NextResponse.json(
        { error: 'Link giao bài này đã được giáo viên đóng lại.' },
        { status: 403 }
      );
    }
    if (isAssignmentExpired(record)) {
      return NextResponse.json(
        { error: 'Đã quá hạn nộp bài của link giao bài này.' },
        { status: 403 }
      );
    }

    exam = resolveExamFromAssignment(record);
    assignmentTitle = record.title;
    if (record.mode === 'exam' && record.examId) {
      fallbackExamQuestions = getExamById(record.examId)?.questions;
    }
  } else {
    exam = getExamById(examId);
  }

  if (!exam) {
    return NextResponse.json({ error: 'Đề thi không tồn tại.' }, { status: 404 });
  }

  // Guard against open-tab/mid-deploy question ID mismatch without altering exam length or subject
  let effectiveExam = exam;
  let bestMatched = countMatchedAnswers(exam.questions, answers);
  const candidateLists: Question[][] = [];

  if (parsed.data.questionIds && parsed.data.questionIds.length > 0) {
    const uniqueSubmittedIds = Array.from(new Set(parsed.data.questionIds));
    if (uniqueSubmittedIds.length === exam.questions.length) {
      const resolvedQuestions: Question[] = [];
      let allValid = true;
      for (const qId of uniqueSubmittedIds) {
        const found = getQuestionById(qId);
        if (!found || found.exam.subject !== exam.subject) {
          allValid = false;
          break;
        }
        resolvedQuestions.push(found.question);
      }
      if (allValid) {
        candidateLists.push(resolvedQuestions);
      }
    }
  }
  if (fallbackExamQuestions && fallbackExamQuestions.length > 0) {
    candidateLists.push(fallbackExamQuestions);
  }

  for (const candidateQuestions of candidateLists) {
    const matched = countMatchedAnswers(candidateQuestions, answers);
    if (matched > bestMatched) {
      bestMatched = matched;
      effectiveExam = { ...exam, questions: candidateQuestions };
    }
  }

  const grade = gradeExamSubmission(effectiveExam, answers);
  const studentUid = (await verifyStudentToken(req)) ?? `anon-${ip}`;

  let submissionId: string | null = null;
  let savedToDatabase = false;

  if (isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    if (db) {
      try {
        const docRef = await db.collection('submissions').add({
          studentUid,
          studentName,
          studentClass,
          studentContact,
          examId: exam.id,
          examTitle: exam.title,
          subject: exam.subject,
          term: exam.term,
          category: exam.category,
          score: grade.score,
          maxScore: grade.maxScore,
          part1Score: grade.part1Score,
          part2Score: grade.part2Score,
          part3Score: grade.part3Score,
          correctCount: grade.correctCount,
          totalQuestions: grade.totalQuestions,
          elapsedSeconds,
          answers,
          questionResults: grade.results,
          ...(assignmentCode ? { assignmentCode, assignmentTitle } : {}),
          submittedAt: FieldValue.serverTimestamp(),
        });
        submissionId = docRef.id;
        savedToDatabase = true;
      } catch (err) {
        console.error('Firestore write failed:', err);
      }
    }
  }

  if (assignmentCode) {
    return NextResponse.json({
      submissionId,
      savedToDatabase,
      studentName,
      studentClass,
      elapsedSeconds,
      assignmentBlindMode: true,
      examTitle: exam.title,
      totalQuestions: exam.questions.length,
      grade: null,
    });
  }

  return NextResponse.json({
    submissionId,
    savedToDatabase,
    studentName,
    studentClass,
    elapsedSeconds,
    grade,
  });
}
