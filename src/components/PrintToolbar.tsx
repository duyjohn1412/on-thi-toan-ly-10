'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';

export function PrintToolbar({
  title,
  backHref = '/tai-lieu',
}: {
  title: string;
  backHref?: string;
}) {
  return (
    <div className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quay lại</span>
          </Link>
          <span className="truncate text-sm font-semibold text-slate-800">{title}</span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>In / Lưu thành file PDF</span>
        </button>
      </div>
    </div>
  );
}
