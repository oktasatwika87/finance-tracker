'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

// Elemen induk yang jadi wadah scroll. Dipakai buat ngaitin deteksi nempel
// sama scroll yang sedang jalan.
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  let p = el?.parentElement ?? null;
  while (p && p !== document.body) {
    const overflowY = getComputedStyle(p).overflowY;
    if (/(auto|scroll)/.test(overflowY)) return p;
    p = p.parentElement;
  }
  return null;
}

export type DateHeaderProps = {
  /** "Hari ini", "Kemarin", atau formatDay('2026-10-14'). */
  label: string;
  /** Total hari itu, sudah diformat. */
  total?: ReactNode;
  /** Kosongkan supaya dideteksi otomatis. */
  stuck?: boolean;
  className?: string;
};

// Header grup tanggal di daftar transaksi. Menempel di atas saat discroll,
// garis bawahnya cuma muncul waktu nempel.
export function DateHeader({
  label,
  total,
  stuck: stuckProp,
  className,
}: DateHeaderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    if (stuckProp !== undefined) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Di HP nempelnya di bawah header, bukan di tepi atas layar.
    const atas = Number.parseFloat(getComputedStyle(el).top) || 0;

    const io = new IntersectionObserver(
      ([e]) => {
        const rootTop = e.rootBounds ? e.rootBounds.top : 0;
        setDetected(
          e.intersectionRatio < 1 && e.boundingClientRect.top <= rootTop + 1,
        );
      },
      {
        threshold: [1],
        rootMargin: `-${atas + 1}px 0px 0px 0px`,
        root: scrollParent(el),
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stuckProp]);

  const stuck = stuckProp !== undefined ? stuckProp : detected;

  return (
    <div
      ref={ref}
      role="heading"
      aria-level={2}
      className={cn(
        'sticky top-(--header-h) md:top-0 z-[var(--z-sticky)] flex h-(--control-s) items-center justify-between gap-3 px-3',
        'bg-canvas border-b',
        'transition-colors duration-(--dur-fast)',
        stuck ? 'border-line' : 'border-transparent',
        className,
      )}
    >
      <span className="text-label font-semibold text-fg">{label}</span>
      {total != null ? (
        <span className="text-caption tabular-nums text-fg-muted">{total}</span>
      ) : null}
    </div>
  );
}
