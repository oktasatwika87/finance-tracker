'use client';

import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/Card';
import { Stat } from '@/components/ui/Stat';
import { formatRupiah } from '@/lib/format';

// Kartu Arus kas: saldo bersih bulan ini, bar persen pemasukan yang
// sudah keluar, lalu rincian pemasukan dan pengeluaran.
export function ArusKasCard({
  totalIncome,
  totalExpense,
}: {
  totalIncome: number;
  totalExpense: number;
}) {
  const balance = totalIncome - totalExpense;
  // Persennya tetap apa adanya, walau lebih dari 100 persen.
  const persen = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;
  const lebarBar = Math.min(persen, 100);

  return (
    <Card title="Arus kas bulan ini">
      <Stat label="Saldo bersih" value={balance} size="m" />

      <div className="mt-4 grid gap-2">
        {totalIncome > 0 ? (
          <>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
              <div
                className="k-ubah-x h-full rounded-full bg-expense"
                style={
                  {
                    '--v': lebarBar / 100,
                    '--d': 1,
                    '--jeda-masuk': '240ms',
                  } as CSSProperties
                }
              />
            </div>
            <p className="text-caption text-fg-muted">
              {persen}% dari pemasukan bulan ini sudah keluar
            </p>
          </>
        ) : (
          <p className="text-caption text-fg-muted">
            Belum ada pemasukan bulan ini
          </p>
        )}
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="flex items-center justify-between gap-2 lg:grid lg:gap-0.5">
          <span className="inline-flex items-center gap-2 text-body text-fg-muted lg:text-caption">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-income" />
            Pemasukan
          </span>
          <span className="text-body-strong tabular-nums text-fg">
            {formatRupiah(totalIncome)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 lg:grid lg:gap-0.5">
          <span className="inline-flex items-center gap-2 text-body text-fg-muted lg:text-caption">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-expense" />
            Pengeluaran
          </span>
          <span className="text-body-strong tabular-nums text-fg">
            {formatRupiah(totalExpense)}
          </span>
        </div>
      </div>
    </Card>
  );
}
