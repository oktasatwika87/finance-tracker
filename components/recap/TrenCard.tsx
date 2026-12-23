'use client';

import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/Card';
import { puncakSumbu } from '@/lib/chart-axis';
import { cn } from '@/lib/cn';
import {
  formatBulan,
  formatBulanPanjang,
  formatBulanTahun,
  formatBulanTahunPanjang,
  formatRupiah,
  formatRupiahRingkas,
  formatTanggalPendek,
} from '@/lib/format';
import { bulanDariTanggal } from '@/lib/transaction-range';
import type { Recap } from '@/lib/recap';

const GARIS = 3;

// Pemasukan dan pengeluaran enam bulan. Bulan yang dibuka disorot, bulan
// lain bisa diketuk buat pindah.
export function TrenCard({
  rekap,
  today,
  sibuk,
  onPilih,
}: {
  rekap: Recap;
  today: string;
  sibuk: boolean;
  onPilih: (month: string) => void;
}) {
  const { trend, month } = rekap;
  const bulanIni = bulanDariTanggal(today);
  const terakhir = trend[trend.length - 1].month;
  const terpilih = trend.findIndex((t) => t.month === month);

  const maks = trend.reduce((m, t) => Math.max(m, t.income, t.expense), 0);
  const atas = puncakSumbu(maks, GARIS);

  return (
    <Card
      title={
        terakhir === bulanIni
          ? 'Tren 6 bulan terakhir'
          : `Tren 6 bulan s.d. ${formatBulanTahun(terakhir)}`
      }
      action={<Legenda className="hidden lg:flex" />}
    >
      <Legenda className="mb-3 flex lg:hidden" />

      <div className="relative h-[220px] w-full text-[12px] leading-4 text-fg-muted">
        {/* Kolomnya agak ke kanan, biar label sumbu gak ketutup bar pertama. */}
        <div className="absolute inset-y-0 right-0 left-7">
          {/* Pita bulan terpilih, digeser selebar satu kolom per bulan. */}
          <div
            aria-hidden
            className="k-sorot absolute inset-y-0 left-0 grid w-1/6 px-px"
            style={{ '--n': terpilih } as CSSProperties}
          >
            <div className="mx-auto mt-1 w-full max-w-[60px] rounded-lg bg-surface-raised" />
          </div>
        </div>

        <div aria-hidden className="absolute inset-x-0 top-6 bottom-6">
          {Array.from({ length: GARIS + 1 }, (_, k) => (
            <div
              key={k}
              className="absolute inset-x-0 h-px bg-grid"
              style={{ bottom: `${(k / GARIS) * 100}%` }}
            >
              {k > 0 && maks > 0 ? (
                <span className="absolute bottom-1 left-0">
                  {formatRupiahRingkas((k / GARIS) * atas)}
                </span>
              ) : null}
            </div>
          ))}
        </div>

        <div className="absolute inset-0 left-7 grid grid-cols-6">
          {trend.map((t, i) => {
            const dipilih = i === terpilih;
            return (
              // Kuncinya posisi, bukan bulan. Waktu jendelanya geser, bar
              // di tempat yang sama berubah dari tinggi lamanya.
              <button
                key={i}
                type="button"
                aria-pressed={dipilih}
                aria-disabled={sibuk || undefined}
                aria-label={`${formatBulanTahunPanjang(t.month)}${
                  t.month === bulanIni ? ` s.d. ${formatTanggalPendek(today)}` : ''
                }, pemasukan ${formatRupiah(t.income)}, pengeluaran ${formatRupiah(t.expense)}`}
                onClick={() => onPilih(t.month)}
                className="group relative cursor-pointer rounded-lg [-webkit-tap-highlight-color:transparent]"
              >
                <span
                  className="absolute inset-x-0 top-6 bottom-6 flex justify-center gap-0.5 transition-opacity duration-(--dur-instant) ease-linear group-active:opacity-70"
                  style={{ clipPath: 'inset(-8px 0 0 0)' }}
                >
                  <Batang nilai={t.income / atas} i={i} warna="bg-income" />
                  <Batang nilai={t.expense / atas} i={i} warna="bg-expense" />
                </span>
                <span
                  className={cn(
                    'absolute inset-x-0 bottom-0 text-center',
                    dipilih
                      ? 'font-semibold text-fg'
                      : 'transition-colors duration-(--dur-instant) group-hover:text-fg',
                  )}
                >
                  {formatBulan(`${t.month}-01`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-2 text-caption text-fg-muted">
        <span className="lg:hidden">Ketuk</span>
        <span className="hidden lg:inline">Klik</span> bulan lain untuk melihat
        rekapnya.
        <span className="sr-only">
          {' '}
          Sekarang {formatBulanPanjang(`${month}-01`)}.
        </span>
      </p>
    </Card>
  );
}

function Batang({ nilai, i, warna }: { nilai: number; i: number; warna: string }) {
  return (
    <span
      className={cn('k-ubah-y k-batang block h-full w-[18px] rounded-t-[4px]', warna)}
      style={{ '--v': nilai, '--d': i } as CSSProperties}
    />
  );
}

function Legenda({ className }: { className: string }) {
  return (
    <div className={cn('items-center gap-4 text-caption text-fg-muted', className)}>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-0.5 w-3.5 bg-income" />
        Pemasukan
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-0.5 w-3.5 bg-expense" />
        Pengeluaran
      </span>
    </div>
  );
}
