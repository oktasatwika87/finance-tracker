'use client';

import { useId, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { smooth } from '@/lib/motion';

export type SegmentedControlProps = {
  options: { value: string; label: string }[];
  value: string;
  onChange?: (value: string) => void;
  /** aria-label grup. */
  label: string;
  disabled?: boolean;
  className?: string;
};

// Pilihan satu dari beberapa opsi yang setara. Pill-nya pindah ke opsi
// aktif pakai layoutId, jadi dua kontrol di satu halaman gak saling
// tarik (layoutId dibuat unik per instance).
export function SegmentedControl({
  options,
  value,
  onChange,
  label,
  disabled = false,
  className,
}: SegmentedControlProps) {
  const uid = useId();
  const pillId = `seg-${uid}`;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || options.length === 0) return;

    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = (index + 1) % options.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = (index - 1 + options.length) % options.length;
    }
    if (next === null) return;

    e.preventDefault();
    onChange?.(options[next].value);
    buttons.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      className={cn(
        'grid h-(--control-m) grid-flow-col auto-cols-fr rounded-control border border-line bg-surface-sunken p-1',
        disabled && 'opacity-50',
        className,
      )}
    >
      {options.map((o, i) => {
        const active = i === index;
        return (
          <button
            key={o.value}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange?.(o.value)}
            className={cn(
              'k-sentuh relative rounded-inner px-3 text-body-strong whitespace-nowrap',
              'transition-colors duration-(--dur-instant)',
              active ? 'text-fg' : 'text-fg-muted',
              '[@media(hover:hover)]:hover:text-fg',
            )}
          >
            {active ? (
              <motion.span
                layoutId={pillId}
                transition={smooth}
                aria-hidden
                className="absolute inset-0 rounded-inner border border-line-strong bg-surface-high"
              />
            ) : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
