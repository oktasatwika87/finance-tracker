'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/transactions', label: 'Transaksi' },
  { href: '/insights', label: 'Insight' },
];

// Nav horizontal fixed di bawah layar, cuma tampil di bawah md.
// Item sama dengan Sidebar — text-only, gak pakai icon.
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex md:hidden justify-around"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: '#fff',
        borderTop: '1px solid #e1e0d9',
        padding: '8px 0',
        zIndex: 50,
      }}
    >
      {ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              padding: '8px 12px',
              borderRadius: 6,
              textDecoration: 'none',
              color: isActive ? '#1baf7a' : '#52514e',
              fontWeight: isActive ? 600 : 400,
              fontSize: 12,
              textAlign: 'center',
            }}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
