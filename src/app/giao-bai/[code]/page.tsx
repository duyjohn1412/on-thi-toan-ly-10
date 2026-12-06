import { AlertCircle, Clock, Lock } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExamRoom } from '@/components/ExamRoom';
import {
  isAssignmentExpired,
  resolveExamFromAssignment,
} from '@/lib/assignments';
import { CHAPTERS } from '@/lib/curriculum';
import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebase-admin';
import { stripExamSecrets } from '@/lib/grading';
import type { AssignmentRecord } from '@/types/exam';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function AssignmentPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  if (!isFirebaseAdminConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
            <span>Hệ thống chưa kích hoạt Firebase Admin SDK</span>
          </div>
          <p className="mt-2">
            Để sử dụng tính năng link giao bài lưu trên Firestore, quản trị viên cần cấu hình{' '}
            <code>FIREBASE_CLIENT_EMAIL</code> và <code>FIREBASE_PRIVATE_KEY</code>.
          </p>
          <Link
            href="/de-thi"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Vào Phòng Giải Đề
          </Link>
        </div>
      </div>
    );
  }

  const db = getAdminDb();
  if (!db) {
    notFound();
  }

  const snap = await db.collection('assignments').doc(code).get();
  if (!snap.exists) {
    notFound();
  }

  const d = snap.data()!;
  const assignment: AssignmentRecord = {
    code: snap.id,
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
    showSolutionsAfterSubmit: false,
    isActive: d.isActive !== false,
    expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : null,
    createdAt: '',
    createdByEmail: '',
  };

  if (!assignment.isActive) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Lock className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Link làm bài đã được đóng</h1>
          <p className="mt-2 text-sm text-slate-600">
            Giáo viên đã đóng đường dẫn giao bài <strong>{assignment.code}</strong>. Vui lòng liên
            hệ giáo viên nếu cần mở lại.
          </p>
          <Link
            href="/de-thi"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Quay về Phòng Giải Đề
          </Link>
        </div>
      </div>
    );
  }

  if (isAssignmentExpired(assignment)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
          <Clock className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Đã quá hạn nộp bài</h1>
          <p className="mt-2 text-sm text-slate-600">
            Bài giao <strong>{assignment.title}</strong> đã hết hạn nộp lúc{' '}
            {assignment.expiresAt
              ? new Date(assignment.expiresAt).toLocaleString('vi-VN')
              : ''}
            .
          </p>
          <Link
            href="/de-thi"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Tự luyện tại Phòng Giải Đề
          </Link>
        </div>
      </div>
    );
  }

  const exam = resolveExamFromAssignment(assignment);
  if (!exam) {
    notFound();
  }

  const chapterLabels = CHAPTERS.filter((c) => assignment.chapterIds.includes(c.id))
    .map((c) => `${c.numberLabel}: ${c.title}`)
    .join(' · ');

  const scopeSummary =
    assignment.mode === 'exam'
      ? `Bài giao theo đề thi chuẩn (${exam.subject === 'toan' ? 'Toán 10' : 'Vật lí 10'} · ${chapterLabels}).`
      : `Bài giao tự chọn theo chương: ${chapterLabels}.`;

  return (
    <ExamRoom
      exam={stripExamSecrets(exam)}
      scopeSummary={scopeSummary}
      assignmentCode={assignment.code}
      defaultClass={assignment.targetClass}
      instructions={assignment.instructions}
      showSolutionsAfterSubmit={false}
    />
  );
}
