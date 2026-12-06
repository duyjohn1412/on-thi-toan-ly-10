'use client';

import { Clock, FileDown, Play, Search } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CategoryId, ExamSummary, Subject, Term } from '@/types/exam';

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
  const [query, setQuery] = useState('');

  const toanCount = exams.filter((e) => e.subject === 'toan').length;
  const lyCount = exams.filter((e) => e.subject === 'vat-li').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exams.filter((e) => {
      if (subject && e.subject !== subject) return false;
      if (term && e.term !== term) return false;
      if (q && !e.title.toLowerCase().includes(q) && !e.code.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [exams, subject, term, query]);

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
                placeholder="Ví dụ: Chu Văn An, Đề số 05..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900"
              />
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Đang hiển thị <strong>{filtered.length}</strong> / {exams.length} đề thi chuẩn cấu trúc mới.
        </p>
      </search>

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
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        isMath
                          ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                      }`}
                    >
                      {badgeLabel(exam.category)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {exam.durationMinutes} phút
                    </span>
                  </div>

                  <h2 className="mt-3 text-base font-bold text-slate-900">{exam.title}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Mã đề: <code className="font-mono text-slate-700">{exam.code}</code> ·{' '}
                    {exam.questionCounts.mcq} TN + {exam.questionCounts.tf} Đ/S +{' '}
                    {exam.questionCounts.short} TLN ({exam.questionCounts.total} câu)
                  </p>
                  <p className="mt-2 text-xs text-slate-600">{exam.sourceNote}</p>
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
