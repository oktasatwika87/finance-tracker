'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ListChecks, Sparkles } from 'lucide-react';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transaksi', icon: ListChecks },
  { href: '/insights', label: 'Insight', icon: Sparkles },
];

// Nav horizontal fixed di bawah layar, cuma tampil di bawah md.
// Ikon + label; aria-current untuk a11y.
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex md:hidden justify-around fixed bottom-0 inset-x-0 bg-surface/90 backdrop-blur border-t border-line py-2 z-50 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]"
    >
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
              'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-[var(--radius-control)] no-underline text-[12px] text-center transition-colors',
              isActive ? 'text-brand font-semibold' : 'text-fg-muted hover:text-fg',
            ].join(' ')}
          >
            <Icon aria-hidden className="w-5 h-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
