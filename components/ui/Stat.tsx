'use client';

import { cn } from '@/lib/cn';
import { AnimatedNumber } from './AnimatedNumber';
import { Icon } from './Icon';
import { Skeleton } from './Skeleton';

export type StatProps = {
  label: string;
  value: number;
  /** m = 24px (kartu Arus kas), l = display 48px (kartu utama). */
  size?: 'm' | 'l';
  /** down = lebih hemat, up = lebih banyak, same/none = tanpa ikon. */
  delta?: { direction: 'down' | 'up' | 'same' | 'none'; text: string };
  note?: string;
  loading?: boolean;
  className?: string;
};

// Label + angka uang + selisih dalam kalimat. Digit berputar saat
// nilainya berubah, nol tampil "Rp 0" tanpa tanda plus.
export function Stat({
  label,
  value,
  size = 'm',
  delta,
  note,
  loading = false,
  className,
}: StatProps) {
  const direction = delta?.direction;

  return (
    <div className={cn('grid justify-items-start gap-1', className)}>
      <span className="text-label text-fg-muted">{label}</span>

      {loading ? (
        <Skeleton
          width={size === 'l' ? 240 : 132}
          height={size === 'l' ? 44 : 26}
          radius="xs"
          className="my-1"
        />
      ) : (
        // Angka utama naik dari balik mask waktu kartunya pertama muncul.
        <span className={size === 'l' ? 'k-mask' : undefined}>
          <AnimatedNumber
            value={value}
            spring="snappy"
            className={cn(
              'font-semibold',
              size === 'l' ? 'k-stat-angka text-display' : 'text-heading',
            )}
          />
        </span>
      )}

      {delta && !loading ? (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-caption text-fg-muted',
            size === 'l' && 'k-stat-teks',
          )}
        >
          {direction === 'down' ? (
            <Icon name="turun" size={16} className="text-income" />
          ) : direction === 'up' ? (
            <Icon name="naik" size={16} className="text-expense" />
          ) : null}
          <span>{delta.text}</span>
        </span>
      ) : null}

      {note && !loading ? (
        <span
          className={cn(
            'text-caption text-fg-muted',
            size === 'l' && 'k-stat-teks',
          )}
        >
          {note}
        </span>
      ) : null}

      {loading ? <Skeleton width={180} height={14} radius="xs" /> : null}
    </div>
  );
}
