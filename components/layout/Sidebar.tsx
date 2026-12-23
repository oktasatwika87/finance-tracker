'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { logout } from '@/app/(dashboard)/actions';
import { cn } from '@/lib/cn';
import { smooth } from '@/lib/motion';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { useTransactionSheet } from '@/components/transactions/TransactionSheetContext';
import { useAccount } from './AccountSheet';
import { NAV_ITEMS, isActive } from './nav-items';

// Sidebar md ke atas: nempel di kiri, tinggi penuh layar, isinya bisa
// scroll sendiri kalau memanjang.
export function Sidebar({
  email,
  isDemo = false,
}: {
  email: string;
  isDemo?: boolean;
}) {
  const pathname = usePathname();
  const { openAccount } = useAccount();
  const { openAdd, tambahTerbuka } = useTransactionSheet();
  const nama = isDemo ? 'Akun demo' : email;

  return (
    <aside className="sticky top-0 hidden h-dvh w-(--sidebar-w) shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-canvas px-4 py-5 md:flex">
      <span className="px-2 text-[18px] font-bold leading-6 tracking-[-0.01em] text-fg">
        Keuanganku
      </span>

      <Button
        variant="primary"
        size="m"
        icon="tambah"
        block
        className="k-tambah"
        aria-haspopup="dialog"
        aria-expanded={tambahTerbuka}
        onClick={openAdd}
      >
        Tambah transaksi
      </Button>

      <nav aria-label="Navigasi utama" className="grid gap-1">
        {NAV_ITEMS.map((item) => {
          const aktif = isActive(pathname, item);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={aktif ? 'page' : undefined}
              className={cn(
                'relative grid h-(--control-m) grid-cols-[20px_1fr] items-center gap-3 rounded-control px-3 text-body font-medium',
                aktif
                  ? 'text-fg'
                  : 'text-fg-muted transition-colors hover:bg-surface-raised hover:text-fg',
              )}
            >
              {aktif ? (
                <motion.span
                  layoutId="sidebar-pill"
                  transition={smooth}
                  className="pointer-events-none absolute inset-0 rounded-control border border-line bg-surface-raised"
                />
              ) : null}

              <span className="relative z-1 grid place-items-center">
                <Icon name={item.icon} size={20} />
              </span>
              <span className="relative z-1 truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex min-w-0 items-center gap-2 border-t border-line pt-3">
        <button
          type="button"
          onClick={openAccount}
          title={nama}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-control px-1 py-1 text-left transition-colors hover:bg-surface-raised"
        >
          <Avatar email={email} demo={isDemo} />
          <span className="min-w-0 flex-1 truncate text-[13px] text-fg-muted">
            {nama}
          </span>
        </button>

        <form action={logout}>
          <IconButton icon="keluar" label="Keluar" size="s" type="submit" />
        </form>
      </div>
    </aside>
  );
}
