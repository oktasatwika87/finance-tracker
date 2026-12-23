'use client';

import { useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { puncakSumbu } from '@/lib/chart-axis';
import { cn } from '@/lib/cn';
import {
  formatBulanPanjang,
  formatDay,
  formatRentang,
  formatRupiah,
  formatRupiahRingkas,
  formatTanggalPendek,
} from '@/lib/format';
import type { Recap } from '@/lib/recap';

// Selalu 31 tempat, biar tiap tanggal gak pindah posisi waktu ganti bulan.
// Tanggal yang gak ada di bulan itu barnya mengecil ke dasar.
const TEMPAT = 31;
const TIK = [1, 8, 15, 22, 29];
const GARIS = 4;

// Bar pengeluaran per tanggal, garis rata-rata, dan hari terbesar.
export function PengeluaranHarianCard({ rekap }: { rekap: Recap }) {
  const { daily, dailyAverage, biggestDay, start, end, current } = rekap;
  const kosong = rekap.summary.expense === 0;

  return (
    <Card
      title="Pengeluaran per hari"
      action={kosong ? null : <Legenda className="hidden lg:flex" />}
    >
      {kosong ? (
        <div className="grid min-h-[328px] place-content-center lg:min-h-[280px]">
          <EmptyState illustration="struk" title={judulKosong(rekap)} />
        </div>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="grid content-start justify-items-start gap-0.5">
              <span className="text-caption text-fg-muted">
                Rata-rata per hari
              </span>
              <AnimatedNumber
                value={dailyAverage}
                spring="snappy"
                className="text-title"
              />
            </div>
            <div className="grid content-start justify-items-start gap-0.5">
              <span className="text-caption text-fg-muted">
                Paling besar
                <span className="hidden lg:inline">
                  {biggestDay ? ` · ${formatDay(biggestDay.date)}` : ''}
                </span>
              </span>
              <AnimatedNumber
                value={biggestDay?.expense ?? 0}
                spring="snappy"
                className="text-title"
              />
              <span className="text-caption text-fg-muted lg:hidden">
                {biggestDay ? formatDay(biggestDay.date) : ''}
              </span>
            </div>
          </div>

          <Grafik daily={daily} rata={dailyAverage} month={rekap.month} />

          <p className="sr-only">
            Pengeluaran per hari {formatRentang(start, end)}, total{' '}
            {formatRupiah(rekap.summary.expense)}, rata-rata{' '}
            {formatRupiah(dailyAverage)} per hari.
            {biggestDay
              ? ` Terbesar ${formatDay(biggestDay.date)} ${formatRupiah(biggestDay.expense)}.`
              : ''}
          </p>

          <Legenda className="mt-3 flex lg:hidden" />

          {current ? (
            <p className="mt-2 text-caption text-fg-muted">
              {formatBulanPanjang(start)} dihitung s.d. {formatTanggalPendek(end)}.
            </p>
          ) : null}
        </>
      )}
    </Card>
  );
}

// Bulan yang cuma punya pemasukan beda kalimatnya dengan bulan kosong.
export function judulKosong(rekap: Recap): string {
  return rekap.txCount === 0
    ? 'Belum ada transaksi di bulan ini.'
    : 'Belum ada pengeluaran di bulan ini.';
}

function Legenda({ className }: { className: string }) {
  return (
    <div className={cn('items-center gap-4 text-caption text-fg-muted', className)}>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-0.5 w-3.5 bg-expense" />
        Pengeluaran
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="w-3.5 border-t-2 border-dashed border-fg-subtle" />
        Rata-rata
      </span>
    </div>
  );
}

function Grafik({
  daily,
  rata,
  month,
}: {
  daily: Recap['daily'];
  rata: number;
  month: string;
}) {
  // Label tetap ingat hari terakhir, biar gak loncat ke hari 1 waktu hilang.
  const [hari, setHari] = useState(1);
  const [aktif, setAktif] = useState(false);

  const maks = daily.reduce((m, d) => Math.max(m, d.expense ?? 0), 0);
  const atas = puncakSumbu(maks, GARIS);
  const nilai = (i: number) => (daily[i]?.expense ?? 0) / atas;

  // Hari yang belum lewat gak bisa dipilih.
  const terakhir = daily.filter((d) => d.expense !== null).length;
  const hariPilih = Math.min(hari, terakhir);
  const pengeluaran = daily[hariPilih - 1]?.expense ?? 0;
  const geserLabel = ((hariPilih - 0.5) / TEMPAT) * 100;

  const pilih = (e: ReactPointerEvent<HTMLDivElement>) => {
    const kotak = e.currentTarget.getBoundingClientRect();
    const ke = Math.ceil(((e.clientX - kotak.left) / kotak.width) * TEMPAT);
    setHari(Math.min(Math.max(ke, 1), terakhir));
    setAktif(true);
  };
  const lepas = () => setAktif(false);

  return (
    <div aria-hidden className="relative h-[220px] w-full select-none text-[12px] leading-4 text-fg-muted">
      <div className="absolute inset-x-0 top-6 bottom-6">
        {Array.from({ length: GARIS + 1 }, (_, k) => (
          <div
            key={k}
            className="absolute right-0 left-10 h-px bg-grid lg:left-12"
            style={{ bottom: `${(k / GARIS) * 100}%` }}
          >
            {k > 0 ? (
              <span className="absolute -left-10 -translate-y-1/2 whitespace-nowrap lg:-left-12">
                {formatRupiahRingkas((k / GARIS) * atas)}
              </span>
            ) : null}
          </div>
        ))}

        <div
          className="absolute inset-y-0 right-0 left-10 touch-pan-y lg:left-12"
          onPointerDown={pilih}
          onPointerMove={pilih}
          onPointerLeave={lepas}
          onPointerCancel={lepas}
        >
          <div
            className="grid h-full"
            style={
              {
                gridTemplateColumns: `repeat(${TEMPAT}, minmax(0, 1fr))`,
                clipPath: 'inset(-8px 0 0 0)',
                '--jeda-masuk': '15ms',
                '--jeda-ubah': '10ms',
              } as CSSProperties
            }
          >
            {Array.from({ length: TEMPAT }, (_, i) => (
              <div
                key={i}
                className={cn(
                  'flex h-full justify-center transition-opacity duration-(--dur-instant) ease-linear',
                  aktif && i !== hariPilih - 1 ? 'opacity-40' : 'opacity-100',
                )}
              >
                <div
                  className="k-ubah-y k-batang h-full w-[65%] max-w-3 rounded-t-[2px] bg-expense lg:rounded-t-[3px]"
                  style={{ '--v': nilai(i), '--d': i } as CSSProperties}
                />
              </div>
            ))}
          </div>

          <div
            className="k-ubah-y k-garis-rata pointer-events-none absolute inset-0"
            style={{ '--v': rata / atas } as CSSProperties}
          >
            <svg className="block h-0.5 w-full" preserveAspectRatio="none">
              <line
                x1="0"
                x2="100%"
                y1="1"
                y2="1"
                stroke="var(--fg-subtle)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            </svg>
          </div>

          {/* Label digeser dua kali: pembungkusnya ke tengah bar, isinya
              mundur dengan porsi yang sama. Hasilnya gak pernah keluar
              dari chart, tanpa perlu ngukur lebar teksnya. */}
          <div className="pointer-events-none absolute inset-0 [overflow-x:clip]">
            <div
              className="k-label-bar absolute inset-0"
              style={{
                transform: `translate(${geserLabel}%, calc(${(1 - nilai(hariPilih - 1)) * 100}% - ${aktif ? 4 : 0}px))`,
              }}
            >
              <span
                className={cn(
                  'k-label-bar absolute bottom-full left-0 rounded-(--radius-inner) border border-line-strong bg-surface-high px-2 py-1 whitespace-nowrap text-fg tabular-nums',
                  aktif ? 'opacity-100' : 'opacity-0',
                )}
                style={{ transform: `translateX(-${geserLabel}%)` }}
              >
                {formatDay(`${month}-${String(hariPilih).padStart(2, '0')}`)} ·{' '}
                <span className="font-semibold">{formatRupiah(pengeluaran)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute right-0 bottom-0 left-10 h-4 lg:left-12">
        {TIK.map((d) => (
          <span
            key={d}
            className={cn(
              'absolute -translate-x-1/2',
              d > daily.length && 'invisible',
            )}
            style={{ left: `${((d - 0.5) / TEMPAT) * 100}%` }}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}
