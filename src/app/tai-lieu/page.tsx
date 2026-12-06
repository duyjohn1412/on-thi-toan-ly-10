import { BookOpen, ExternalLink, FileDown, FileText, FolderOpen } from 'lucide-react';
import Link from 'next/link';
import { getExamSummaries } from '@/data/exams';
import { DOWNLOAD_RESOURCES, FORMULA_SHEETS } from '@/lib/curriculum';

export default function ResourcesPage() {
  const sgkItems = DOWNLOAD_RESOURCES.filter((r) => r.category === 'sgk');
  const sourceItems = DOWNLOAD_RESOURCES.filter((r) => r.category === 'source');
  const exams = getExamSummaries();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Kho Tài Liệu &amp; Tải PDF Miễn Phí
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Tải trực tiếp sách giáo khoa KNTT PDF, bảng tóm tắt công thức Toán 10 &amp; Vật lí 10 HK1,
          cùng {exams.length} bộ đề thi (bản đề trắng để tự in và bản kèm đáp án + lời giải chi tiết).
        </p>
      </div>

      {/* 1. SGK PDF */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">
            1. Sách giáo khoa Kết nối tri thức (PDF)
          </h2>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {sgkItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                  {item.badge}
                </span>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{item.description}</p>
              </div>
              <div className="mt-4">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Mở / Tải file PDF</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Formula Sheets */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">
            2. Tóm tắt Công thức trọng tâm Học kì 1 (Xuất PDF chuẩn A4)
          </h2>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {Object.values(FORMULA_SHEETS).map((sheet) => (
            <div
              key={sheet.slug}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-emerald-50/40 p-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">{sheet.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{sheet.subtitle}</p>
              </div>
              <div className="mt-4">
                <Link
                  href={`/in/cong-thuc/${sheet.slug}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Xem &amp; Tải PDF Công thức</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. External Source Repositories */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900">
            3. Kho Đề thi gốc &amp; Nguồn tham khảo
          </h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sourceItems.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-slate-50"
            >
              <div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {item.badge}
                </span>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{item.description}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                <span>Truy cập nguồn</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* 4. Printable PDF for all Exams */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          4. Tải PDF từng Đề thi ({exams.length} đề — Bản Đề trắng &amp; Bản Đáp án chi tiết)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Bấm nút để mở giao diện in chuẩn A4, sau đó chọn &ldquo;Lưu dưới dạng PDF / Save as PDF&rdquo;.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="px-3 py-2.5 font-semibold">Mã đề</th>
                <th className="px-3 py-2.5 font-semibold">Tên đề thi</th>
                <th className="px-3 py-2.5 font-semibold">Thời gian</th>
                <th className="px-3 py-2.5 font-semibold">Tải xuống PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exams.map((exam) => (
                <tr key={exam.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-slate-600">
                    {exam.code}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-slate-900">{exam.title}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                    {exam.durationMinutes} phút
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/in/de-thi/${exam.id}?mode=exam`}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Đề trắng
                      </Link>
                      <Link
                        href={`/in/de-thi/${exam.id}?mode=solution`}
                        className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        Đề + Lời giải
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
