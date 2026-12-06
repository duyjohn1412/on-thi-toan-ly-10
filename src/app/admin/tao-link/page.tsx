import { AdminAssignmentManager } from '@/components/AdminAssignmentManager';
import { AdminNav } from '@/components/AdminNav';
import { getExamSummaries } from '@/data/exams';
import { getChapterQuestionCounts } from '@/lib/assignments';
import { CHAPTERS } from '@/lib/curriculum';

export default function AdminCreateLinkPage() {
  const exams = getExamSummaries();
  const chapterPoolCounts = getChapterQuestionCounts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Trang Quản Trị (Admin) — Tạo Link Giao Bài Cho Học Sinh
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Tạo link làm bài riêng theo đề thi chuẩn hoặc tự chọn câu hỏi theo từng chương SGK KNTT, tùy chỉnh thời gian và ẩn/hiện lời giải.
        </p>
      </div>

      <AdminNav />

      <AdminAssignmentManager
        exams={exams}
        chapters={CHAPTERS}
        chapterPoolCounts={chapterPoolCounts}
      />
    </div>
  );
}
