import { FieldValue } from 'firebase-admin/firestore';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getExamById } from '@/data/exams';
import {
  generateAssignmentCode,
  pickQuestionsForChapters,
} from '@/lib/assignments';
import { CHAPTERS } from '@/lib/curriculum';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from '@/lib/firebase-admin';
import { sanitizeText, verifyFetchMetadata } from '@/lib/security';
import type { AssignmentRecord } from '@/types/exam';

export const runtime = 'nodejs';

const CreateAssignmentSchema = z.object({
  mode: z.enum(['exam', 'chapter']),
  title: z.string().min(3).max(120),
  examId: z.string().min(3).max(64).optional(),
  subject: z.enum(['toan', 'vat-li']).optional(),
  chapterIds: z.array(z.string().min(3).max(32)).max(8).optional().default([]),
  mcqCount: z.number().int().min(0).max(25).optional().default(0),
  tfCount: z.number().int().min(0).max(6).optional().default(0),
  shortCount: z.number().int().min(0).max(10).optional().default(0),
  durationMinutes: z.number().int().min(5).max(180),
  targetClass: z.string().max(40).optional().default(''),
  instructions: z.string().max(300).optional().default(''),
  showSolutionsAfterSubmit: z.boolean().optional().default(true),
  expiresAt: z.string().max(40).nullable().optional().default(null),
});

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized: Cần đăng nhập tài khoản Admin hợp lệ.' },
      { status: 401 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Server chưa cấu hình Firebase Admin SDK (thiếu Service Account).' },
      { status: 503 }
    );
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Không kết nối được Firestore.' }, { status: 503 });
  }

  try {
    const [assignSnap, subSnap] = await Promise.all([
      db.collection('assignments').orderBy('createdAt', 'desc').limit(150).get(),
      db.collection('submissions').orderBy('submittedAt', 'desc').limit(500).get(),
    ]);

    const subCountMap = new Map<string, number>();
    for (const sDoc of subSnap.docs) {
      const code = sDoc.data().assignmentCode;
      if (typeof code === 'string' && code) {
        subCountMap.set(code, (subCountMap.get(code) ?? 0) + 1);
      }
    }

    const assignments: AssignmentRecord[] = assignSnap.docs.map((docSnap) => {
      const d = docSnap.data();
      const createdAt =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? d.createdAt.toDate().toISOString()
          : new Date().toISOString();

      return {
        code: docSnap.id,
        mode: d.mode === 'chapter' ? 'chapter' : 'exam',
        title: String(d.title || ''),
        subject: d.subject === 'vat-li' ? 'vat-li' : 'toan',
        term: d.term === 'ck1' ? 'ck1' : 'gk1',
        examId: d.examId ? String(d.examId) : undefined,
        chapterIds: Array.isArray(d.chapterIds) ? d.chapterIds.map(String) : [],
        questionIds: Array.isArray(d.questionIds) ? d.questionIds.map(String) : [],
        mcqCount: Number(d.mcqCount || 0),
        tfCount: Number(d.tfCount || 0),
        shortCount: Number(d.shortCount || 0),
        durationMinutes: Number(d.durationMinutes || 45),
        targetClass: String(d.targetClass || ''),
        instructions: String(d.instructions || ''),
        showSolutionsAfterSubmit: d.showSolutionsAfterSubmit !== false,
        isActive: d.isActive !== false,
        expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : null,
        createdAt,
        createdByEmail: String(d.createdByEmail || ''),
        submissionCount: subCountMap.get(docSnap.id) ?? 0,
      };
    });

    return NextResponse.json({ assignments });
  } catch (err) {
    console.error('Admin fetch assignments error:', err);
    return NextResponse.json(
      { error: 'Không thể tải danh sách link giao bài từ Firestore.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const fmBlock = verifyFetchMetadata(req);
  if (fmBlock) return fmBlock;

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Server chưa cấu hình Firebase Admin SDK (thiếu Service Account).' },
      { status: 503 }
    );
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore unavailable.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  const parsed = CreateAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Thông tin tạo link chưa hợp lệ. Vui lòng kiểm tra lại các trường.' },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const title = sanitizeText(input.title, 120);
  const targetClass = sanitizeText(input.targetClass ?? '', 40);
  const instructions = sanitizeText(input.instructions ?? '', 300);

  if (title.length < 3) {
    return NextResponse.json(
      { error: 'Tiêu đề bài giao phải có ít nhất 3 ký tự.' },
      { status: 400 }
    );
  }

  let normalizedExpiresAt: string | null = null;
  if (input.expiresAt) {
    const parsedTime = Date.parse(input.expiresAt);
    if (!Number.isFinite(parsedTime)) {
      return NextResponse.json({ error: 'Hạn nộp bài không hợp lệ.' }, { status: 400 });
    }
    normalizedExpiresAt = new Date(parsedTime).toISOString();
  }

  let payload: Omit<AssignmentRecord, 'code' | 'createdAt' | 'submissionCount'>;

  if (input.mode === 'exam') {
    if (!input.examId) {
      return NextResponse.json({ error: 'Vui lòng chọn đề thi muốn giao.' }, { status: 400 });
    }
    const exam = getExamById(input.examId);
    if (!exam) {
      return NextResponse.json({ error: 'Đề thi đã chọn không tồn tại.' }, { status: 404 });
    }
    payload = {
      mode: 'exam',
      title,
      subject: exam.subject,
      term: exam.term,
      examId: exam.id,
      chapterIds: exam.chapters,
      questionIds: exam.questions.map((q) => q.id),
      mcqCount: exam.questions.filter((q) => q.type === 'mcq').length,
      tfCount: exam.questions.filter((q) => q.type === 'tf').length,
      shortCount: exam.questions.filter((q) => q.type === 'short').length,
      durationMinutes: input.durationMinutes,
      targetClass,
      instructions,
      showSolutionsAfterSubmit: false,
      isActive: true,
      expiresAt: normalizedExpiresAt,
      createdByEmail: admin.email,
    };
  } else {
    if (!input.subject) {
      return NextResponse.json({ error: 'Vui lòng chọn môn học.' }, { status: 400 });
    }
    const validChapters = new Set(
      CHAPTERS.filter((c) => c.subject === input.subject).map((c) => c.id)
    );
    const chosenChapters = Array.from(new Set(input.chapterIds)).filter((id) =>
      validChapters.has(id)
    );
    if (chosenChapters.length === 0) {
      return NextResponse.json(
        { error: 'Vui lòng chọn ít nhất 1 chương hợp lệ của môn đã chọn.' },
        { status: 400 }
      );
    }

    const totalPicked = input.mcqCount + input.tfCount + input.shortCount;
    if (totalPicked < 1) {
      return NextResponse.json(
        { error: 'Bộ đề theo chương phải có ít nhất 1 câu hỏi.' },
        { status: 400 }
      );
    }

    const picked = pickQuestionsForChapters({
      chapterIds: chosenChapters,
      mcqCount: input.mcqCount,
      tfCount: input.tfCount,
      shortCount: input.shortCount,
    });
    if (picked.error) {
      return NextResponse.json({ error: picked.error }, { status: 400 });
    }

    const usesCk1Only = chosenChapters.some((id) => {
      const ch = CHAPTERS.find((c) => c.id === id);
      return ch && !ch.termScope.includes('gk1');
    });

    payload = {
      mode: 'chapter',
      title,
      subject: input.subject,
      term: usesCk1Only ? 'ck1' : 'gk1',
      chapterIds: chosenChapters,
      questionIds: picked.questionIds,
      mcqCount: input.mcqCount,
      tfCount: input.tfCount,
      shortCount: input.shortCount,
      durationMinutes: input.durationMinutes,
      targetClass,
      instructions,
      showSolutionsAfterSubmit: false,
      isActive: true,
      expiresAt: normalizedExpiresAt,
      createdByEmail: admin.email,
    };
  }

  let code = generateAssignmentCode(7);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const existing = await db.collection('assignments').doc(code).get();
    if (!existing.exists) break;
    code = generateAssignmentCode(7);
  }

  await db
    .collection('assignments')
    .doc(code)
    .set({
      ...payload,
      code,
      createdAt: FieldValue.serverTimestamp(),
    });

  const createdRecord: AssignmentRecord = {
    code,
    ...payload,
    createdAt: new Date().toISOString(),
    submissionCount: 0,
  };

  return NextResponse.json(
    {
      assignment: createdRecord,
      sharePath: `/giao-bai/${code}`,
    },
    { status: 201 }
  );
}
