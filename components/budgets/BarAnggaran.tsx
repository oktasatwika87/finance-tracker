'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { BudgetStatus } from '@/lib/budget';
import { cn } from '@/lib/cn';
import { formatRupiah } from '@/lib/format';

const WARNA: Record<BudgetStatus, string> = {
  aman: 'bg-brand',
  mendekati: 'bg-warning',
  lewat: 'bg-expense',
};

// Bar terpakai dibanding batasnya. Kalau nilainya ganti, isinya bergeser
// dari nilai lama; warnanya langsung.
export function BarAnggaran({
  nama,
  spent,
  limit,
  percent,
  status,
  laju,
  urutan = 0,
}: {
  nama: string;
  spent: number;
  limit: number;
  percent: number;
  status: BudgetStatus;
  /** Laju ideal 0 sampai 100. Diisi cuma buat anggaran total. */
  laju?: number;
  urutan?: number;
}) {
  const besar = laju !== undefined;

  return (
    <div className={cn('relative', besar ? 'py-1' : 'py-[3px]')}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(percent, 100)}
        aria-valuetext={`${percent}%`}
        aria-label={`Terpakai dari ${nama}`}
        className={cn(
          'overflow-hidden rounded-full bg-surface-sunken',
          besar ? 'h-3' : 'h-2',
        )}
      >
        <div
          className={cn('k-ubah-x h-full rounded-full', WARNA[status])}
          style={
            {
              '--v': Math.min(spent / limit, 1),
              '--d': urutan,
              '--tunda-isi': besar ? '240ms' : '220ms',
            } as CSSProperties
          }
        />
      </div>

      {besar ? (
        <>
          <span
            aria-hidden
            className="k-laju absolute inset-y-0 -ml-px w-0.5 rounded-[1px] bg-fg-muted"
            style={{ left: `${laju}%` }}
          />
          {/* Labelnya ditahan di tepi, biar awal dan akhir bulan gak
              keluar dari kartu. */}
          <span
            className="k-laju-teks absolute top-full mt-1 -translate-x-1/2 text-caption whitespace-nowrap text-fg-muted"
            style={{ left: `clamp(32px, ${laju}%, calc(100% - 32px))` }}
          >
            Laju ideal
          </span>
        </>
      ) : null}
    </div>
  );
}

// Status dalam kata, jadi gak cuma dibedakan lewat warna.
export function StatusAnggaran({
  status,
  remaining,
  tambahan,
}: {
  status: BudgetStatus;
  remaining: number;
  /** Ditaruh di belakang selama belum lewat. */
  tambahan?: string;
}) {
  const teks =
    status === 'aman'
      ? `Sisa ${formatRupiah(remaining)}`
      : status === 'mendekati'
        ? `Hampir habis · sisa ${formatRupiah(remaining)}`
        : remaining < 0
          ? `Lewat ${formatRupiah(-remaining)} dari anggaran`
          : 'Anggaran sudah habis';
  const lengkap =
    tambahan && status !== 'lewat' ? `${teks} · ${tambahan}` : teks;

  // Teks pertama tampil diam. Penggantinya baru naik dari balik mask.
  const [lama, setLama] = useState(lengkap);
  const [berganti, setBerganti] = useState(false);
  if (lama !== lengkap) {
    setLama(lengkap);
    setBerganti(true);
  }

  return (
    <p className="flex min-w-0 items-start gap-1.5 text-caption text-fg-muted">
      {status !== 'aman' ? (
        <Icon
          name="peringatan"
          size={16}
          className={cn(
            'mt-px shrink-0',
            status === 'lewat' ? 'text-expense' : 'text-warning',
          )}
        />
      ) : null}
      <span className="k-mask min-w-0 tabular-nums">
        <span key={lengkap} className={berganti ? 'k-naik' : undefined}>
          {lengkap}
        </span>
      </span>
    </p>
  );
}
