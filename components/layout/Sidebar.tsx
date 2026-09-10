'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/transactions', label: 'Transaksi' },
  { href: '/insights', label: 'Insight' },
];

// Nav vertikal di kiri, cuma tampil di md+. Pakai usePathname() untuk
// highlight item aktif (bandingin pathname persis atau prefix dengan '/').
export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      className="hidden md:flex flex-col gap-1"
      style={{
        width: 220,
        flexShrink: 0,
        padding: 16,
        borderRight: '1px solid #e1e0d9',
        background: '#fafaf7',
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
              padding: '10px 12px',
              borderRadius: 6,
              textDecoration: 'none',
              color: isActive ? '#1baf7a' : '#52514e',
              background: isActive ? 'rgba(27, 175, 122, 0.1)' : 'transparent',
              fontWeight: isActive ? 600 : 400,
              fontSize: 14,
            }}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
