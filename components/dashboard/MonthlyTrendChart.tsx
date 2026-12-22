'use client';

import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import { formatRupiah, formatRupiahRingkas } from '@/lib/format';

// Tinggi chart, garis bantu, dan tinggi area plot. Label bulan di bawah
// garis dasar.
const ATAS = 24.5;
const BAWAH = 196.5;

export type TrenBulan = {
  month: string;
  income: number;
  expense: number;
};

// Bulatkan angka sumbu jadi langkah enak: 1, 1,5, 2, 2,5, 3, 4, 5.
function langkahNice(v: number): number {
  if (v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const dasar = Math.pow(10, exp);
  const n = v / dasar;
  const kandidat = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  for (const k of kandidat) {
    if (n <= k + 1e-9) return k * dasar;
  }
  return 10 * dasar;
}

// Kartu Tren 6 bulan: bar pemasukan dan pengeluaran per bulan, plus
// tabel sisa di desktop.
export function MonthlyTrendChart({
  data,
  catatan,
}: {
  data: TrenBulan[];
  /** Catatan di bawah chart, mis. "Oktober dihitung s.d. 17 Okt." */
  catatan?: string;
}) {
  const maks = data.reduce((s, d) => Math.max(s, d.income, d.expense), 0);
  const atas = langkahNice(maks / 3) * 3;

  // Tinggi bar dalam persen area plot.
  const tinggi = (nilai: number) => (nilai / atas) * 100;

  return (
    <Card title="Tren 6 bulan terakhir">
      <div className="mb-3 flex items-center gap-4 text-caption text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-income" />
          Pemasukan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-expense" />
          Pengeluaran
        </span>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="relative h-[220px] w-full">
          <div
            className="absolute inset-x-0"
            style={{ top: ATAS, bottom: BAWAH }}
          >
            <div aria-hidden className="absolute inset-0">
              {[0, 1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="absolute inset-x-0 h-px bg-grid"
                  style={{ bottom: `${(k / 3) * 100}%` }}
                />
              ))}
            </div>

            {[1, 2, 3].map((k) => (
              <span
                key={k}
                className="absolute left-0 -translate-y-full pb-1.5 text-caption text-fg-muted"
                style={{ bottom: `${(k / 3) * 100}%` }}
              >
                {formatRupiahRingkas((k / 3) * atas)}
              </span>
            ))}

            {data.map((d, i) => (
              <div
                key={d.month}
                className="absolute bottom-0 top-0 flex items-end justify-center gap-0.5"
                style={{
                  left: `${(i / data.length) * 100}%`,
                  width: `${100 / data.length}%`,
                }}
              >
                <div
                  className="k-grow-y w-[18px] rounded-t-[4px] bg-income lg:w-6"
                  style={
                    {
                      height: `${tinggi(d.income)}%`,
                      '--d': i,
                    } as CSSProperties
                  }
                />
                <div
                  className="k-grow-y w-[18px] rounded-t-[4px] bg-expense lg:w-6"
                  style={
                    {
                      height: `${tinggi(d.expense)}%`,
                      '--d': i,
                    } as CSSProperties
                  }
                />
              </div>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex">
            {data.map((d) => (
              <span
                key={d.month}
                className="flex-1 text-center text-caption text-fg-muted"
              >
                {d.month}
              </span>
            ))}
          </div>
        </div>

        <table className="hidden w-full border-collapse lg:table">
          <caption className="sr-only">
            Pemasukan, pengeluaran, dan sisa per bulan
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="border-b border-line py-1.5 pr-3 text-left text-caption font-medium text-fg-muted"
              >
                Bulan
              </th>
              <th
                scope="col"
                className="border-b border-line py-1.5 pl-3 text-right text-caption font-medium text-fg-muted"
              >
                Pemasukan
              </th>
              <th
                scope="col"
                className="border-b border-line py-1.5 pl-3 text-right text-caption font-medium text-fg-muted"
              >
                Pengeluaran
              </th>
              <th
                scope="col"
                className="border-b border-line py-1.5 pl-3 text-right text-caption font-medium text-fg-muted"
              >
                Sisa
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => {
              const terakhir = i === data.length - 1;
              const garis = terakhir ? '' : 'border-b border-line';
              return (
                <tr key={d.month}>
                  <td
                    className={cn(
                      'py-1.5 pr-3 text-left text-body',
                      garis,
                      terakhir && 'font-semibold',
                    )}
                  >
                    {d.month}
                  </td>
                  <td
                    className={cn(
                      'py-1.5 pl-3 text-right text-body tabular-nums',
                      garis,
                      terakhir && 'font-semibold',
                    )}
                  >
                    {formatRupiah(d.income)}
                  </td>
                  <td
                    className={cn(
                      'py-1.5 pl-3 text-right text-body tabular-nums',
                      garis,
                      terakhir && 'font-semibold',
                    )}
                  >
                    {formatRupiah(d.expense)}
                  </td>
                  <td
                    className={cn(
                      'py-1.5 pl-3 text-right text-body tabular-nums',
                      garis,
                      terakhir && 'font-semibold',
                    )}
                  >
                    {formatRupiah(d.income - d.expense)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {catatan ? (
        <p className="mt-2 text-caption text-fg-muted">{catatan}</p>
      ) : null}
    </Card>
  );
}
