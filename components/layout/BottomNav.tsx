'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { smooth } from '@/lib/motion';
import { Icon } from '@/components/ui/Icon';
import { AddButton } from '@/components/transactions/AddButton';
import { NAV_ITEMS, isActive, type NavItem } from './nav-items';

// Lima slot: beranda, transaksi, tambah, analisis, anggaran.
export function BottomNav() {
  const pathname = usePathname();
  const [beranda, transaksi, analisis, anggaran] = NAV_ITEMS;

  return (
    <nav
      aria-label="Navigasi utama"
      className="k-nav-masuk fixed inset-x-0 bottom-0 z-(--z-nav) grid grid-cols-5 items-start border-t border-line bg-surface px-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] md:hidden"
    >
      {beranda ? <Slot item={beranda} pathname={pathname} /> : null}
      {transaksi ? <Slot item={transaksi} pathname={pathname} /> : null}

      <div className="grid h-14 place-items-center">
        <AddButton />
      </div>

      {analisis ? <Slot item={analisis} pathname={pathname} /> : null}
      {anggaran ? <Slot item={anggaran} pathname={pathname} /> : null}
    </nav>
  );
}

function Slot({ item, pathname }: { item: NavItem; pathname: string }) {
  const aktif = isActive(pathname, item);

  return (
    <Link
      href={item.href}
      aria-current={aktif ? 'page' : undefined}
      className={cn(
        'relative grid h-14 grid-rows-[30px_auto] content-center justify-items-center gap-0.5',
        aktif ? 'text-fg' : 'text-fg-muted',
      )}
    >
      {aktif ? (
        <motion.span
          layoutId="bottom-nav-pill"
          transition={smooth}
          className="pointer-events-none absolute inset-x-0 top-1 mx-auto h-[30px] w-14 rounded-full bg-surface-raised"
        />
      ) : null}

      <span className="relative z-1 grid h-[30px] w-14 place-items-center transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy)] active:scale-(--press-scale)">
        <Icon name={item.icon} size={24} />
      </span>

      <span className="relative z-1 text-nav leading-4">{item.label}</span>
    </Link>
  );
}
