'use client';

import { BookOpen, FileDown, GraduationCap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Trang chủ', icon: GraduationCap },
  { href: '/de-thi', label: 'Phòng Giải Đề', icon: BookOpen },
  { href: '/luyen-tap', label: 'Luyện Theo Chương', icon: BookOpen },
  { href: '/tai-lieu', label: 'Tài Liệu & Tải Về', icon: FileDown },
  { href: '/admin', label: 'Admin', icon: ShieldCheck },
];

export function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith('/in/')) {
    return null;
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white shadow-sm">
            10
          </span>
          <span>
            <span className="block text-sm font-bold leading-tight sm:text-base">
              Ôn Thi Toán &amp; Lí 10
            </span>
            <span className="block text-xs text-slate-500">
              Kết nối tri thức · Giữa &amp; Cuối HK1
            </span>
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
