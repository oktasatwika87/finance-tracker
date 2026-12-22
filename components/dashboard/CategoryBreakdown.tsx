'use client';

import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { getCategoryStyle, toneBarClass } from '@/lib/category-style';
import { formatRupiah } from '@/lib/format';

// Batas kategori tampil individual; sisanya digabung jadi "Lainnya".
const TOP_N = 5;

export type KategoriAmount = {
  categoryName: string;
  amount: number;
};

// Lima kategori terbesar, sisanya jadi satu baris "Lainnya" berikon kotak.
// Kategori asli yang namanya "Lainnya" ikut digabung ke baris itu, jadi
// gak ada dua baris dengan nama sama.
function siapkanBaris(data: KategoriAmount[]): KategoriAmount[] {
  const asli = data.filter((d) => d.categoryName === 'Lainnya');
  const lain = data
    .filter((d) => d.categoryName !== 'Lainnya')
    .sort((a, b) => b.amount - a.amount);

  const top = lain.slice(0, TOP_N);
  const sisa = lain.slice(TOP_N);

  const jumlahSisa = sisa.reduce((s, d) => s + d.amount, 0);
  const jumlahAsli = asli.reduce((s, d) => s + d.amount, 0);
  const jumlahGrup = jumlahSisa + jumlahAsli;

  const baris = [...top];
  if (jumlahGrup > 0) {
    baris.push({ categoryName: 'Lainnya', amount: jumlahGrup });
  }
  return baris;
}

// Kartu Per kategori: lima kategori terbesar bulan ini plus grup
// "Lainnya", lengkap dengan persennya.
export function CategoryBreakdown({
  data,
  totalExpense,
}: {
  data: KategoriAmount[];
  totalExpense: number;
}) {
  const baris = siapkanBaris(data);

  return (
    <Card title="Per kategori">
      <div className="grid gap-3">
        {baris.map((barisItem, i) => {
          const gaya = getCategoryStyle(barisItem.categoryName, 'expense');
          const persen =
            totalExpense > 0 ? (barisItem.amount / totalExpense) * 100 : 0;
          const labelPersen =
            persen > 0 && persen < 1 ? '<1%' : `${Math.round(persen)}%`;

          return (
            <div
              key={barisItem.categoryName}
              className="grid grid-cols-[32px_minmax(0,1fr)] items-center gap-x-3"
            >
              <CategoryIcon
                categoryName={barisItem.categoryName}
                type="expense"
                size={32}
              />

              <div className="grid min-w-0 gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-body font-medium text-fg">
                    {barisItem.categoryName}
                  </span>
                  <span className="shrink-0 text-body-strong tabular-nums text-fg">
                    {formatRupiah(barisItem.amount)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                    <div
                      className={`k-grow-x h-full rounded-full ${toneBarClass(gaya.tone)}`}
                      style={
                        {
                          width: `${Math.max(persen, 1)}%`,
                          '--d': i,
                        } as CSSProperties
                      }
                    />
                  </div>
                  <span className="w-9 text-right text-caption tabular-nums text-fg-muted">
                    {labelPersen}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
