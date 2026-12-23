'use client';

import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatRupiah } from '@/lib/format';
import { DUR, easeIn, smooth, snappy } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { CategoryIcon } from './CategoryIcon';
import { Icon } from './Icon';

export type TransactionRowTx = {
  id: string;
  title: string;
  /** Nama kategori, mis. "Makanan". */
  category: string;
  amount: number;
  type: 'income' | 'expense';
  meta?: string;
};

/** daftar: canvas di HP, surface di desktop karena barisnya di dalam kartu. */
type RowSurface = 'canvas' | 'surface' | 'surface-raised' | 'daftar';

export type TransactionRowProps = {
  tx: TransactionRowTx;
  /** Dipanggil setelah baris tergeser keluar. */
  onDelete?: (tx: TransactionRowTx) => void;
  onOpen?: (tx: TransactionRowTx) => void;
  /** Sorot sebentar baris yang baru ditambahkan. */
  isNew?: boolean;
  swipe?: boolean;
  /** Latar baris mengikuti permukaan tempatnya diletakkan. */
  surface?: RowSurface;
};

const ROW_BG: Record<RowSurface, string> = {
  canvas: '[--row-bg:var(--canvas)]',
  surface: '[--row-bg:var(--surface)]',
  'surface-raised': '[--row-bg:var(--surface-raised)]',
  daftar: '[--row-bg:var(--canvas)] lg:[--row-bg:var(--surface)]',
};

// Ambil angka dari token CSS, biar batas geser sama dengan desain.
function tokenNumber(name: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

type Gesture = {
  startX: number;
  startY: number;
  lock: 'x' | 'y' | null;
  offset: number;
  velocity: number;
  lastX: number;
  lastT: number;
  pointerId: number;
};

// Satu baris transaksi: lingkaran kategori, judul, kategori · waktu, dan
// nominal. Geser ke kiri untuk menghapus.
export function TransactionRow({
  tx,
  onDelete,
  onOpen,
  isNew = false,
  swipe = true,
  surface = 'canvas',
}: TransactionRowProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const moved = useRef(false);

  const kurang = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const [armed, setArmed] = useState(false);

  const income = tx.type === 'income';
  const canSwipe = swipe && Boolean(onDelete);

  // Batas hapus: 120px atau 40% lebar baris, mana yang lebih kecil.
  const threshold = () => {
    const limit = tokenNumber('--swipe-threshold', 120);
    const width = wrapRef.current?.offsetWidth ?? 320;
    return Math.min(limit, width * 0.4);
  };

  const remove = () => {
    const width = wrapRef.current?.offsetWidth ?? 320;
    setDragging(false);
    setArmed(false);
    // animate() gak ikut MotionConfig, jadi gerak dikurangi dicek sendiri.
    if (kurang) {
      onDelete?.(tx);
      return;
    }
    animate(x, -width, { duration: DUR.fast / 1000, ease: easeIn }).then(
      () => {
        onDelete?.(tx);
      },
    );
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    moved.current = false;
    if (!canSwipe || e.button !== 0) return;

    gesture.current = {
      startX: e.clientX,
      startY: e.clientY,
      lock: null,
      offset: 0,
      velocity: 0,
      lastX: e.clientX,
      lastT: performance.now(),
      pointerId: e.pointerId,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g) return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (!g.lock) {
      // Arah baru dikunci setelah 8px, biar scroll vertikal gak kesedot.
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (g.lock === 'y') {
        gesture.current = null;
        return;
      }
      try {
        e.currentTarget.setPointerCapture(g.pointerId);
      } catch {
        // Pointer sudah lepas, jadi baris tetap bisa digeser tanpa nangkep.
      }
      setDragging(true);
    }

    moved.current = true;

    const now = performance.now();
    g.velocity = (e.clientX - g.lastX) / Math.max(1, now - g.lastT);
    g.lastX = e.clientX;
    g.lastT = now;

    // Geser ke kanan ada tahanan, ke kiri bebas.
    const rubber = tokenNumber('--rubber', 0.2);
    const offset = dx < 0 ? dx : dx * rubber;
    g.offset = offset;
    x.set(offset);
    setArmed(offset < -threshold());
  };

  const onPointerUp = () => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.lock !== 'x') return;

    // Lepas lewat batas atau lempar cepat ke kiri: baris keluar.
    if (g.offset < -threshold() || g.velocity < -0.5) {
      remove();
      return;
    }

    setDragging(false);
    setArmed(false);
    if (kurang) x.set(0);
    else animate(x, 0, snappy);
  };

  const amount = income
    ? `+${formatRupiah(tx.amount)}`
    : formatRupiah(tx.amount);

  return (
    <motion.div
      layout
      transition={smooth}
      initial={isNew ? { y: -12, opacity: 0 } : false}
      animate={{ y: 0, opacity: 1 }}
      className={cn('relative overflow-hidden rounded-control', ROW_BG[surface])}
    >
      {canSwipe ? (
        <div
          aria-hidden
          className={cn(
            'absolute inset-y-1 left-1 right-1 flex items-center justify-end gap-2 rounded-control',
            'bg-expense pr-5 text-body-strong text-on-expense',
            'transition-opacity duration-(--dur-instant)',
            !dragging && 'pointer-events-none opacity-0',
          )}
        >
          <Icon
            name="hapus"
            size={20}
            className={cn(
              'transition-transform duration-(--spring-snappy-dur) ease-(--spring-snappy)',
              'motion-reduce:transition-none',
              armed && 'motion-safe:scale-[1.15] motion-safe:-rotate-[8deg]',
            )}
          />
          <span>{armed ? 'Lepas untuk hapus' : 'Hapus'}</span>
        </div>
      ) : null}

      <motion.div
        style={{ x }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          'group relative flex items-center rounded-control bg-(--row-bg) select-none',
          'touch-pan-y transition-colors duration-(--dur-instant)',
          '[@media(hover:hover)]:hover:bg-surface-raised',
        )}
      >
        <button
          type="button"
          onClick={() => {
            // Baris yang digeser gak boleh kebuka.
            if (!moved.current) onOpen?.(tx);
          }}
          onKeyDown={(e) => {
            if ((e.key === 'Delete' || e.key === 'Backspace') && onDelete) {
              e.preventDefault();
              remove();
            }
          }}
          className={cn(
            'flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-control px-3 text-left',
            'transition-transform duration-(--spring-snappy-dur) ease-(--spring-snappy)',
            'active:scale-(--press-scale-card) motion-reduce:active:scale-100',
          )}
        >
          <CategoryIcon categoryName={tx.category} type={tx.type} size={40} />

          <span className="grid min-w-0 flex-1">
            <span className="truncate text-body font-medium text-fg">
              {tx.title}
            </span>
            <span className="truncate text-caption text-fg-muted">
              {tx.category}
              {tx.meta ? ` · ${tx.meta}` : ''}
            </span>
          </span>

          <span
            className={cn(
              'shrink-0 text-body-strong tabular-nums',
              income ? 'text-income' : 'text-fg',
            )}
          >
            <span className="sr-only">
              {income ? 'pemasukan ' : 'pengeluaran '}
            </span>
            {amount}
          </span>
        </button>

        {onDelete ? (
          <button
            type="button"
            aria-label={`Hapus ${tx.title}`}
            title="Hapus"
            onClick={remove}
            className={cn(
              'hidden size-(--control-s) shrink-0 place-items-center rounded-inner text-fg-muted',
              'mr-2 transition-colors duration-(--dur-fast)',
              '[@media(hover:hover)_and_(pointer:fine)]:grid',
              '[@media(hover:hover)_and_(pointer:fine)]:opacity-0',
              'group-hover:opacity-100 group-focus-within:opacity-100',
              '[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-high hover:text-expense',
            )}
          >
            <Icon name="hapus" size={18} />
          </button>
        ) : null}
      </motion.div>

      {/* Di atas baris, soalnya latar baris gak tembus. */}
      {isNew ? (
        <span
          aria-hidden
          className="k-hint pointer-events-none absolute inset-0 rounded-control bg-brand-soft"
        />
      ) : null}
    </motion.div>
  );
}
