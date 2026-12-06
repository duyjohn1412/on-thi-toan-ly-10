import { AdminDashboard } from '@/components/AdminDashboard';
import { AdminNav } from '@/components/AdminNav';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ assignmentCode?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Trang Quản Trị (Admin) — Kết Quả Làm Bài Học Sinh
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Theo dõi điểm số, thời gian làm bài, phân tích câu hỏi hay sai và xuất báo cáo Excel (CSV).
        </p>
      </div>

      <AdminNav />

      <AdminDashboard initialAssignmentCode={sp.assignmentCode} />
    </div>
  );
}
