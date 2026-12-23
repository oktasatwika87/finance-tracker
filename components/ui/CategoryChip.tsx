'use client';

import { forwardRef, useRef } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import {
  getCategoryChip,
  toneClass,
  type CategoryChipData,
  type CategoryTone,
} from '@/lib/category-style';
import { Icon } from './Icon';

export type CategoryChipProps = {
  /** Nama kategori, atau objek berisi label, emoji, dan nada. */
  category: string | CategoryChipData | null;
  /** Dipakai kalau category berupa nama. */
  type?: 'income' | 'expense';
  selected?: boolean;
  onClick?: () => void;
  /** toggle: pilihan yang bisa dilepas lagi, di luar radiogroup. */
  peran?: 'radio' | 'toggle';
  /** Tabindex ngambang dipakai ChipGroup, jangan diisi manual. */
  tabIndex?: number;
  className?: string;
  style?: CSSProperties;
};

function resolveChip(
  category: string | CategoryChipData | null,
  type: 'income' | 'expense' | undefined,
): CategoryChipData {
  if (category && typeof category !== 'string') return category;
  return getCategoryChip(category, type ?? null);
}

// Lingkaran emoji di dalam chip. Isinya mengikuti nada kategori: cat-N-soft
// untuk kategori biasa, brand-soft untuk pemasukan, surface-high untuk
// kategori netral.
function ChipCircle({
  emoji,
  tone,
}: {
  emoji: string | null;
  tone: CategoryTone;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full text-[12px] leading-none',
        toneClass(tone),
      )}
    >
      {emoji ?? <Icon name="lainnya" size={12} />}
    </span>
  );
}

// Chip kategori: lingkaran emoji + nama. Dipilih satu dalam grup.
export const CategoryChip = forwardRef<
  HTMLButtonElement,
  CategoryChipProps
>(function CategoryChip(
  {
    category,
    type,
    selected = false,
    onClick,
    peran = 'radio',
    tabIndex,
    className,
    style,
  },
  ref,
) {
  const chip = resolveChip(category, type);

  return (
    <button
      ref={ref}
      type="button"
      role={peran === 'radio' ? 'radio' : undefined}
      aria-checked={peran === 'radio' ? selected : undefined}
      aria-pressed={peran === 'toggle' ? selected : undefined}
      tabIndex={tabIndex}
      onClick={onClick}
      style={style}
      className={cn(
        'inline-flex h-(--control-s) items-center gap-2 rounded-full border',
        'pl-1.5 pr-3 text-body whitespace-nowrap',
        'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear,border-color_var(--dur-instant)_linear]',
        'motion-reduce:transition-colors',
        'active:scale-(--press-scale) motion-reduce:active:scale-100',
        selected
          ? 'border-brand bg-brand-soft'
          : 'border-line-strong [@media(hover:hover)]:hover:bg-surface-high',
        className,
      )}
    >
      <ChipCircle emoji={chip.emoji} tone={chip.tone} />
      <span>{chip.label}</span>
    </button>
  );
});

export type ChipGroupItem = {
  /** Nilai chip, jadi kunci terpilih di dalam grup. */
  name: string;
  type: 'income' | 'expense';
  /** Data chip kustom; kalau kosong, chip pakai nama buat cari emoji. */
  chip?: CategoryChipData;
};

export type ChipGroupProps = {
  /** aria-label grup. */
  label: string;
  items: ChipGroupItem[];
  /** Nama kategori yang terpilih. */
  value?: string | null;
  onChange?: (name: string) => void;
  /** Chip masuk dari kiri satu-satu waktu isi grupnya berganti. */
  bergiliran?: boolean;
  children?: ReactNode;
  className?: string;
};

// Grup chip kategori: radiogroup dengan navigasi panah yang sama seperti
// SegmentedControl (tabindex ngambang, satu fokus saja).
export function ChipGroup({
  label,
  items,
  value,
  onChange,
  bergiliran = false,
  children,
  className,
}: ChipGroupProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    items.findIndex((i) => i.name === value),
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return;

    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = (index + 1) % items.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = (index - 1 + items.length) % items.length;
    }
    if (next === null) return;

    e.preventDefault();
    onChange?.(items[next].name);
    buttons.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex flex-wrap gap-2', className)}
    >
      {items.map((item, i) => (
        <CategoryChip
          key={`${item.type}-${item.name}`}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          category={item.chip ?? item.name}
          type={item.type}
          selected={item.name === value}
          tabIndex={i === index ? 0 : -1}
          onClick={() => onChange?.(item.name)}
          className={bergiliran ? 'k-chip-masuk' : undefined}
          style={{ '--i': i } as CSSProperties}
        />
      ))}
      {children}
    </div>
  );
}
