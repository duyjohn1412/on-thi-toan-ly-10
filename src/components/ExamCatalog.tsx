'use client';

import { Clock, ExternalLink, FileDown, Play, Search } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CategoryId, ExamOrigin, ExamSummary, Subject, Term } from '@/types/exam';

interface ExamCatalogProps {
  exams: ExamSummary[];
  initialCategory?: string;
}

export function ExamCatalog({ exams, initialCategory = '' }: ExamCatalogProps) {
  const validInitial =
    initialCategory === 'toan-gk1' ||
    initialCategory === 'toan-ck1' ||
    initialCategory === 'ly-gk1' ||
    initialCategory === 'ly-ck1'
      ? initialCategory
      : '';

  const [subject, setSubject] = useState<'' | Subject>(
    validInitial.startsWith('toan') ? 'toan' : validInitial.startsWith('ly') ? 'vat-li' : ''
  );
  const [term, setTerm] = useState<'' | Term>(
    validInitial.endsWith('gk1') ? 'gk1' : validInitial.endsWith('ck1') ? 'ck1' : ''
  );
  const [originFilter, setOriginFilter] = useState<'' | ExamOrigin>('');
  const [query, setQuery] = useState('');

  const toanCount = exams.filter((e) => e.subject === 'toan').length;
  const lyCount = exams.filter((e) => e.subject === 'vat-li').length;
  const schoolCount = exams.filter((e) => e.origin === 'school').length;
  const practiceCount = exams.length - schoolCount;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exams.filter((e) => {
      if (subject && e.subject !== subject) return false;
      if (term && e.term !== term) return false;
      if (originFilter === 'school' && e.origin !== 'school') return false;
      if (originFilter === 'practice' && e.origin === 'school') return false;
      if (
        q &&
        !e.title.toLowerCase().includes(q) &&
        !e.code.toLowerCase().includes(q) &&
        !e.sourceNote.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exams, subject, term, originFilter, query]);

  const badgeLabel = (cat: CategoryId) => {
    switch (cat) {
      case 'toan-gk1':
        return 'Toán 10 · Giữa HK1';
      case 'toan-ck1':
        return 'Toán 10 · Cuối HK1';
      case 'ly-gk1':
        return 'Vật lí 10 · Giữa HK1';
      case 'ly-ck1':
        return 'Vật lí 10 · Cuối HK1';
    }
  };

  return (
    <div>
      {/* Filter bar */}
      <search className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label htmlFor="filter-subject" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Môn học
            </label>
            <select
              id="filter-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as '' | Subject)}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="">Tất cả môn (Toán &amp; Vật lí)</option>
              <option value="toan">Toán 10 ({toanCount} đề)</option>
              <option value="vat-li">Vật lí 10 ({lyCount} đề)</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-term" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Kì kiểm tra
            </label>
            <select
              id="filter-term"
              value={term}
              onChange={(e) => setTerm(e.target.value as '' | Term)}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="">Tất cả (Giữa HK1 &amp; Cuối HK1)</option>
              <option value="gk1">Giữa Học kì 1</option>
              <option value="ck1">Cuối Học kì 1</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-search" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tìm tên đề hoặc mã đề
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="filter-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ví dụ: Ngô Quyền, Bắc Ninh, Đề số 05..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo nguồn đề">
            <button
              type="button"
              aria-pressed={originFilter === ''}
              onClick={() => setOriginFilter('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                originFilter === ''
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tất cả ({exams.length})
            </button>
            <button
              type="button"
              aria-pressed={originFilter === 'school'}
              onClick={() => setOriginFilter('school')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                originFilter === 'school'
                  ? 'bg-emerald-700 text-white'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              Đề gốc từ nguồn ({schoolCount})
            </button>
            <button
              type="button"
              aria-pressed={originFilter === 'practice'}
              onClick={() => setOriginFilter('practice')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                originFilter === 'practice'
                  ? 'bg-blue-700 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Đề tự luyện ({practiceCount})
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Đang hiển thị <strong>{filtered.length}</strong> / {exams.length} đề thi trong hệ thống.
          </p>
        </div>
      </search>

      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5 text-xs leading-relaxed text-emerald-950 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <strong>Minh bạch nguồn đề:</strong> {exams.length} đề thi làm trực tuyến gồm{' '}
          <strong>{schoolCount} đề gốc</strong> được chuyển từ đề của các trường THPT / Sở GD (ToanMath,
          Thư Viện Học Liệu) và <strong>{practiceCount} đề tự luyện</strong> biên soạn chuẩn cấu trúc 2025
          (SGK Kết nối tri thức). Đề gốc được gắn nhãn <strong>“Đề gốc từ nguồn”</strong> kèm liên kết
          nguồn; để xem và tải PDF gốc, mời bạn mở Kho tài liệu nguồn.
        </p>
        <Link
          href="/tai-lieu"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mở Kho đề gốc</span>
        </Link>
      </div>

      {/* Exam Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          Không tìm thấy đề thi phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((exam) => {
            const isMath = exam.subject === 'toan';
            return (
              <article
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          isMath
                            ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                            : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                        }`}
                      >
                        {badgeLabel(exam.category)}
                      </span>
                      <span
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                          exam.origin === 'school'
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                        }`}
                      >
                        {exam.origin === 'school' ? 'Đề gốc từ nguồn' : 'Đề tự luyện'}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {exam.durationMinutes} phút
                    </span>
                  </div>

                  <h2 className="mt-3 text-base font-bold text-slate-900">{exam.title}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Mã đề: <code className="font-mono text-slate-700">{exam.code}</code> ·{' '}
                    {[
                      exam.questionCounts.mcq > 0 ? `${exam.questionCounts.mcq} TN` : null,
                      exam.questionCounts.tf > 0 ? `${exam.questionCounts.tf} Đ/S` : null,
                      exam.questionCounts.short > 0 ? `${exam.questionCounts.short} TLN` : null,
                    ]
                      .filter(Boolean)
                      .join(' + ')}{' '}
                    ({exam.questionCounts.total} câu)
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    {exam.sourceNote}
                    {exam.sourceUrl && (
                      <>
                        {' '}
                        <a
                          href={exam.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-emerald-700 underline hover:text-emerald-900"
                        >
                          Xem nguồn gốc ↗
                        </a>
                      </>
                    )}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <Link
                    href={`/de-thi/${exam.id}`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Vào phòng thi</span>
                  </Link>
                  <Link
                    href={`/in/de-thi/${exam.id}?mode=exam`}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                    title="Mở bản in đề trắng để lưu PDF"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PDF Đề</span>
                  </Link>
                  <Link
                    href={`/in/de-thi/${exam.id}?mode=solution`}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                    title="Mở bản in kèm đáp án & lời giải"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PDF Giải</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
