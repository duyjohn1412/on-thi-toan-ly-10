import { PracticeArena } from '@/components/PracticeArena';
import { CHAPTERS } from '@/lib/curriculum';
import type { Subject } from '@/types/exam';

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const sp = await searchParams;
  const initialSubject: Subject = sp.subject === 'vat-li' ? 'vat-li' : 'toan';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Luyện Bài Tập Theo Chương — SGK Kết Nối Tri Thức
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Chọn đúng chương đang học để ôn tập trọng tâm (có hiển thị rõ chương nào chỉ dành cho Cuối HK1). Kiểm tra đáp án và xem lời giải chi tiết ngay lập tức.
        </p>
      </div>

      <PracticeArena chapters={CHAPTERS} initialSubject={initialSubject} />
    </div>
  );
}
