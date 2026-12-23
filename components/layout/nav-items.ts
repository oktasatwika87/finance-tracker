import type { IconName } from '@/components/ui/Icon';

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Halaman lain yang masih satu menu. */
  juga?: string[];
};

// Urutan ini juga dipakai buat tahu pindah tab ke kanan atau ke kiri.
export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Beranda', icon: 'beranda' },
  { href: '/transactions', label: 'Transaksi', icon: 'transaksi' },
  { href: '/insights', label: 'Analisis', icon: 'analisis' },
  { href: '/budgets', label: 'Anggaran', icon: 'anggaran', juga: ['/recap'] },
];

// Tab di atas halaman Anggaran dan Rekap, urut dari kiri.
export const TAB_ANGGARAN = [
  { href: '/budgets', label: 'Anggaran' },
  { href: '/recap', label: 'Rekap' },
];

function cocok(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Tab aktif juga buat sub-path, mis. /transactions/abc.
export function isActive(pathname: string, item: NavItem): boolean {
  return [item.href, ...(item.juga ?? [])].some((h) => cocok(pathname, h));
}
