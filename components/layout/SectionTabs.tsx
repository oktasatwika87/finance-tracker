'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { smooth } from '@/lib/motion';
import { TAB_ANGGARAN } from './nav-items';

// Tab Anggaran dan Rekap. Bentuknya sama dengan SegmentedControl, tapi
// isinya tautan karena dua-duanya halaman sendiri.
export function SectionTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Anggaran dan rekap"
      className="grid h-(--control-m) grid-cols-2 rounded-control border border-line bg-surface-sunken p-1 md:w-[280px]"
    >
      {TAB_ANGGARAN.map((tab) => {
        const aktif = pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={aktif ? 'page' : undefined}
            className={cn(
              'k-sentuh relative grid place-items-center rounded-inner px-3 text-body-strong',
              'transition-colors duration-(--dur-instant)',
              aktif
                ? 'text-fg'
                : 'text-fg-muted [@media(hover:hover)]:hover:text-fg',
            )}
          >
            {aktif ? (
              <motion.span
                layoutId="tab-anggaran-pill"
                transition={smooth}
                aria-hidden
                className="absolute inset-0 rounded-inner border border-line-strong bg-surface-high"
              />
            ) : null}
            <span className="relative">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
