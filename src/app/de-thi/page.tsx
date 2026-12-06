import { ExamCatalog } from '@/components/ExamCatalog';
import { getExamSummaries } from '@/data/exams';

export default async function ExamListPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const summaries = getExamSummaries();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Phòng Giải Đề Thi — Toán 10 &amp; Vật lí 10
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Chọn 1 trong {summaries.length} đề thi chuẩn cấu trúc mới (Giữa HK1 &amp; Cuối HK1). Sau khi nộp bài, hệ thống tự động chấm điểm và hiển thị đáp án kèm lời giải chi tiết.
        </p>
      </div>

      <ExamCatalog exams={summaries} initialCategory={sp.category} />
    </div>
  );
}
