import {
  ArrowRight,
  BookCheck,
  CheckCircle2,
  Clock,
  FileDown,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { getExamSummaries } from '@/data/exams';
import { CATEGORY_META } from '@/lib/curriculum';
import type { CategoryId } from '@/types/exam';

const CATEGORY_ORDER: CategoryId[] = ['toan-gk1', 'toan-ck1', 'ly-gk1', 'ly-ck1'];

export default function HomePage() {
  const summaries = getExamSummaries();
  const schoolCount = summaries.filter((s) => s.origin === 'school').length;
  const practiceCount = summaries.length - schoolCount;
  const countsByCategory = CATEGORY_ORDER.reduce<Record<CategoryId, number>>(
    (acc, cat) => {
      acc[cat] = summaries.filter((s) => s.category === cat).length;
      return acc;
    },
    { 'toan-gk1': 0, 'toan-ck1': 0, 'ly-gk1': 0, 'ly-ck1': 0 }
  );
  const schoolCountsByCategory = CATEGORY_ORDER.reduce<Record<CategoryId, number>>(
    (acc, cat) => {
      acc[cat] = summaries.filter((s) => s.category === cat && s.origin === 'school').length;
      return acc;
    },
    { 'toan-gk1': 0, 'toan-ck1': 0, 'ly-gk1': 0, 'ly-ck1': 0 }
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Chuẩn SGK Kết nối tri thức · Cấu trúc GDPT 2018 mới
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Phòng Luyện Đề Toán 10 &amp; Vật lí 10 — Giữa &amp; Cuối Học kì 1
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Hệ thống <strong>{summaries.length} đề thi</strong> (gồm{' '}
            <strong>{schoolCount} đề gốc từ trường THPT / Sở GD</strong> và{' '}
            <strong>{practiceCount} đề tự luyện chuẩn cấu trúc 2025</strong>) cùng kho bài tập
            phân theo từng chương. Có đồng hồ đếm ngược, chấm điểm tự động trên máy chủ, đáp án
            kèm lời giải chi tiết và hỗ trợ tải PDF đề trắng/đề giải về tự học.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/de-thi"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <span>Vào Phòng Giải Đề ({summaries.length} đề)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/luyen-tap"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Luyện bài tập theo chương</span>
            </Link>
            <Link
              href="/tai-lieu"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>Tải SGK &amp; PDF Đề thi</span>
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <BookCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Không ra đề lố chương trình</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Giữa HK1 không chứa kiến thức Cuối HK1; Cuối HK1 không chứa kiến thức HK2.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Phòng thi có đồng hồ đếm ngược</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Toán 90 phút, Vật lí 45 phút; tự động lưu nháp và nộp bài khi hết giờ.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Chấm điểm phía máy chủ</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Đáp án được bảo mật trên server, lưu kết quả vào Firebase cho Admin theo dõi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Exam Categories */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">4 Bộ đề trọng tâm Học kì 1</h2>
          <Link href="/de-thi" className="text-sm font-medium text-blue-600 hover:underline">
            Xem tất cả {summaries.length} đề →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {CATEGORY_ORDER.map((catId) => {
            const meta = CATEGORY_META[catId];
            const isMath = meta.subject === 'toan';
            return (
              <div
                key={catId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        isMath
                          ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                      }`}
                    >
                      {isMath ? 'Toán 10' : 'Vật lí 10'} · {meta.term === 'gk1' ? 'Giữa HK1' : 'Cuối HK1'}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {countsByCategory[catId]} đề
                      {schoolCountsByCategory[catId] > 0
                        ? ` (${schoolCountsByCategory[catId]} đề gốc)`
                        : ''}{' '}
                      · {meta.durationMinutes} phút
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">{meta.title}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">{meta.structureLabel}</p>

                  <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                    <p>
                      <strong className="text-slate-900">Phạm vi chuẩn:</strong> {meta.scopeSummary}
                    </p>
                    <p className="text-slate-500">
                      <strong>Giới hạn:</strong> {meta.forbiddenSummary}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <Link
                    href={`/de-thi?category=${catId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    <span>Chọn đề làm ngay</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/luyen-tap?subject=${meta.subject}`}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Luyện theo chương
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
