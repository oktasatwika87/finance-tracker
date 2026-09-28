'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ListChecks, Sparkles } from 'lucide-react';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transaksi', icon: ListChecks },
  { href: '/insights', label: 'Insight', icon: Sparkles },
];

// Nav vertikal di kiri, cuma tampil di md+. Pakai usePathname() untuk
// highlight item aktif. Ikon + label: ikon cuma dekoratif (aria-hidden).
export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="hidden md:flex flex-col gap-1 w-[220px] shrink-0 p-4 border-r border-line bg-canvas"
    >
      <div className="px-2 mb-3">
        <span className="text-[15px] font-semibold tracking-tight text-fg">
          Keuanganku
        </span>
      </div>
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={[
              'flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-control)] no-underline text-[14px] transition-colors',
              isActive
                ? 'bg-[color-mix(in_oklab,var(--brand)_14%,transparent)] text-brand font-semibold'
                : 'text-fg-muted hover:text-fg hover:bg-surface-raised',
            ].join(' ')}
          >
            <Icon aria-hidden="true" className="w-4 h-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
