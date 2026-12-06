'use client';

import { ClipboardList, Link2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ADMIN_TABS = [
  { href: '/admin', label: 'Bài nộp & Thống kê', icon: ClipboardList },
  { href: '/admin/tao-link', label: 'Tạo link giao bài', icon: Link2 },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu quản trị"
      className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
    >
      {ADMIN_TABS.map((tab) => {
        const active =
          tab.href === '/admin'
            ? pathname === '/admin'
            : pathname?.startsWith(tab.href);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              active
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
