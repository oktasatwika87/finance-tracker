import type { IconName } from '@/components/ui/Icon';

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
};

// Urutan ini juga dipakai buat tahu pindah tab ke kanan atau ke kiri.
export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Beranda', icon: 'beranda' },
  { href: '/transactions', label: 'Transaksi', icon: 'transaksi' },
  { href: '/insights', label: 'Analisis', icon: 'analisis' },
  { href: '/recap', label: 'Rekap', icon: 'kalender' },
];

// Tab aktif juga buat sub-path, mis. /transactions/abc.
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
