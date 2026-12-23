'use client';

import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/Card';
import { puncakSumbu } from '@/lib/chart-axis';
import { cn } from '@/lib/cn';
import { formatRupiah, formatRupiahRingkas } from '@/lib/format';

export type TrenBulan = {
  month: string;
  income: number;
  expense: number;
};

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
  const atas = puncakSumbu(maks, 3);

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

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(min-content,2fr)] lg:items-start">
        <div aria-hidden className="relative h-[220px] w-full">
          {/* Sisa 24px di atas buat label sumbu, di bawah buat nama bulan. */}
          <div className="absolute inset-x-0 top-6 bottom-6">
            <div aria-hidden className="absolute inset-0">
              {[0, 1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="absolute inset-x-0 h-px bg-grid"
                  style={{ bottom: `${(k / 3) * 100}%` }}
                />
              ))}
            </div>

            {(maks > 0 ? [1, 2, 3] : []).map((k) => (
              <span
                key={k}
                className="absolute left-0 mb-1 text-caption leading-4 text-fg-muted"
                style={{ bottom: `${(k / 3) * 100}%` }}
              >
                {formatRupiahRingkas((k / 3) * atas)}
              </span>
            ))}

            {/* Agak ke kanan, biar label sumbu gak ketutup bar pertama. */}
            <div className="absolute inset-y-0 right-0 left-7 flex">
              {data.map((d, i) => (
                <div
                  key={d.month}
                  className="flex flex-1 items-end justify-center gap-0.5"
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
          </div>

          <div className="absolute right-0 bottom-0 left-7 flex">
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

        {/* Di HP tabelnya cuma buat pembaca layar. */}
        <div className="sr-only lg:not-sr-only">
          <table className="w-full border-collapse">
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
                  <tr
                    key={d.month}
                    className="k-baris"
                    style={{ '--d': i } as CSSProperties}
                  >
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
      </div>

      {catatan ? (
        <p className="mt-2 text-caption text-fg-muted">{catatan}</p>
      ) : null}
    </Card>
  );
}
