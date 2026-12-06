import { FieldValue } from 'firebase-admin/firestore';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getExamById } from '@/data/exams';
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

const SubmissionSchema = z.object({
  examId: z.string().min(3).max(64),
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

  const { examId, elapsedSeconds, answers } = parsed.data;
  const studentName = sanitizeText(parsed.data.studentName, 80);
  const studentClass = sanitizeText(parsed.data.studentClass, 30);
  const studentContact = sanitizeText(parsed.data.studentContact ?? '', 80);

  if (!studentName || !studentClass) {
    return NextResponse.json(
      { error: 'Vui lòng nhập đầy đủ Họ tên và Lớp.' },
      { status: 400 }
    );
  }

  const exam = getExamById(examId);
  if (!exam) {
    return NextResponse.json({ error: 'Đề thi không tồn tại.' }, { status: 404 });
  }

  const grade = gradeExamSubmission(exam, answers);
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
          part1Score: grade.part1Score,
          part2Score: grade.part2Score,
          part3Score: grade.part3Score,
          correctCount: grade.correctCount,
          totalQuestions: grade.totalQuestions,
          elapsedSeconds,
          answers,
          questionResults: grade.results,
          submittedAt: FieldValue.serverTimestamp(),
        });
        submissionId = docRef.id;
        savedToDatabase = true;
      } catch (err) {
        console.error('Firestore write failed:', err);
      }
    }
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
