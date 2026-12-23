'use client';

import { forwardRef, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { formatDay, shiftDay } from '@/lib/format';
import { Icon, type IconName } from './Icon';

export type DateChipProps = {
  label: string;
  icon?: IconName;
  selected?: boolean;
  onClick?: () => void;
  /** toggle: pilihan di luar radiogroup. hapus: chip yang hilang saat ditekan. */
  peran?: 'radio' | 'toggle' | 'hapus';
  /** Tabindex ngambang dipakai DateChipGroup, jangan diisi manual. */
  tabIndex?: number;
  className?: string;
};

// Chip tanggal: sama dengan chip kategori tanpa lingkaran. Tampilan saja,
// logika pilih tanggal ada di DateChipGroup.
export const DateChip = forwardRef<HTMLButtonElement, DateChipProps>(
  function DateChip(
    {
      label,
      icon,
      selected = false,
      onClick,
      peran = 'radio',
      tabIndex,
      className,
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        role={peran === 'radio' ? 'radio' : undefined}
        aria-checked={peran === 'radio' ? selected : undefined}
        aria-pressed={peran === 'toggle' ? selected : undefined}
        aria-label={peran === 'hapus' ? `Hapus filter ${label}` : undefined}
        tabIndex={tabIndex}
        onClick={onClick}
        className={cn(
          'inline-flex h-(--control-s) items-center gap-2 rounded-full border px-3',
          'text-body whitespace-nowrap',
          'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear,border-color_var(--dur-instant)_linear]',
          'motion-reduce:transition-colors',
          'active:scale-(--press-scale) motion-reduce:active:scale-100',
          selected
            ? 'border-brand bg-brand-soft'
            : 'border-line-strong [@media(hover:hover)]:hover:bg-surface-high',
          className,
        )}
      >
        {icon ? <Icon name={icon} size={16} className="text-fg-muted" /> : null}
        <span>{label}</span>
      </button>
    );
  },
);

export type DateChipGroupProps = {
  /** Tanggal terpilih, format YYYY-MM-DD. */
  value: string;
  /** Hari ini dari server, format YYYY-MM-DD. */
  today: string;
  onChange?: (value: string) => void;
  className?: string;
};

// Baris tanggal di sheet tambah transaksi: Hari ini, Kemarin, atau Pilih
// tanggal. "Kemarin" dihitung dari `today` sebagai tanggal kalender UTC,
// bukan dari jam perangkat.
export function DateChipGroup({
  value,
  today,
  onChange,
  className,
}: DateChipGroupProps) {
  const yesterday = shiftDay(today, -1);
  const custom = value !== today && value !== yesterday ? value : '';

  const dateInput = useRef<HTMLInputElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const activeIndex = custom ? 2 : value === yesterday ? 1 : 0;

  const openPicker = () => {
    const el = dateInput.current;
    if (!el) return;
    // showPicker() dipakai kalau didukung. Kalau gak (mis. browser lama),
    // klik inputnya sebagai cadangan.
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        // lanjut ke cadangan
      }
    }
    el.click();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = (activeIndex + 1) % 3;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = (activeIndex - 1 + 3) % 3;
    }
    if (next === null) return;

    e.preventDefault();
    buttons.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Tanggal transaksi"
      onKeyDown={onKeyDown}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      <DateChip
        ref={(el) => {
          buttons.current[0] = el;
        }}
        label="Hari ini"
        selected={activeIndex === 0}
        tabIndex={activeIndex === 0 ? 0 : -1}
        onClick={() => onChange?.(today)}
      />
      <DateChip
        ref={(el) => {
          buttons.current[1] = el;
        }}
        label="Kemarin"
        selected={activeIndex === 1}
        tabIndex={activeIndex === 1 ? 0 : -1}
        onClick={() => onChange?.(yesterday)}
      />
      <DateChip
        ref={(el) => {
          buttons.current[2] = el;
        }}
        label={custom ? formatDay(custom) : 'Pilih tanggal'}
        icon="kalender"
        selected={activeIndex === 2}
        tabIndex={activeIndex === 2 ? 0 : -1}
        onClick={openPicker}
      />

      {/* Input tanggal bawaan, disembunyikan tapi tetap bisa dibuka. */}
      <input
        ref={dateInput}
        type="date"
        max={today}
        value={custom}
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          if (e.target.value) onChange?.(e.target.value);
        }}
        className="pointer-events-none absolute h-px w-px opacity-0"
      />
    </div>
  );
}
