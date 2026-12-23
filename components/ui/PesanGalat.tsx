'use client';

import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { exit as keluar } from '@/lib/motion';
import { Icon } from './Icon';

// Pesan salah di bawah field atau di atas tombol. Teksnya naik dari balik
// mask, lalu memudar begitu isiannya dibetulkan. Induknya harus relative,
// soalnya pesan yang pergi dilepas dari tata letak.
export function PesanGalat({
  id,
  teks,
  turun = false,
  className,
}: {
  id?: string;
  teks?: string | null;
  /** Turun sedikit dari atas, bukan naik dari balik mask. */
  turun?: boolean;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {teks ? (
        <motion.p
          key="galat"
          id={id}
          role="alert"
          exit={{ opacity: 0, transition: keluar }}
          className={cn('text-caption text-danger', className)}
        >
          <span
            key={teks}
            className={cn('flex items-start gap-1.5', turun && 'k-pesan-turun')}
          >
            <Icon name="peringatan" size={16} className="mt-px shrink-0" />
            <span className={turun ? undefined : 'k-mask'}>
              <span className={turun ? undefined : 'k-pesan'}>{teks}</span>
            </span>
          </span>
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}
