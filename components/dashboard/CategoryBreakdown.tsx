'use client';

import { motion } from 'motion/react';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { getCategoryStyle } from '@/lib/category-style';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';

const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

// Batas kategori tampil individual; sisanya dilipat jadi "Lainnya".
const TOP_N = 5;

type Row = {
  categoryName: string;
  amount: number;
};

function prepareRows(data: Row[]): Row[] {
  const sorted = [...data].sort((a, b) => b.amount - a.amount);
  if (sorted.length <= TOP_N) return sorted;

  const top = sorted.slice(0, TOP_N);
  const rest = sorted.slice(TOP_N);
  const restAmount = rest.reduce((sum, r) => sum + r.amount, 0);
  return [...top, { categoryName: 'Lainnya', amount: restAmount }];
}

export function CategoryBreakdown({
  data,
  totalExpense,
}: {
  data: Row[];
  totalExpense: number;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (data.length === 0) {
    return (
      <Card className="flex flex-col">
        <div className="text-[13px] text-fg-muted mb-2">
          Pengeluaran per kategori
        </div>
        {/* Empty state di tengah sisa ruang kartu. */}
        <div className="flex flex-1 items-center justify-center py-6">
          <p className="text-sm text-fg-muted m-0">
            Belum ada pengeluaran bulan ini.
          </p>
        </div>
      </Card>
    );
  }

  const rows = prepareRows(data);
  const safeTotal = totalExpense > 0 ? totalExpense : 1;

  return (
    <Card className="flex flex-col">
      <div className="text-[13px] text-fg-muted mb-3">
        Pengeluaran per kategori
      </div>
      <ul className="m-0 p-0 list-none flex flex-col gap-3">
        {rows.map((row, i) => {
          const pct = Math.round((row.amount / safeTotal) * 100);
          // Grup lipatan "Lainnya" memakai gaya kategori "Lainnya" dari
          // category-style (netral, ikon kotak). "Tanpa kategori" dan
          // kategori buatan sendiri tidak ada di pemetaan, jadi tetap
          // jatuh ke gaya netral berikon label.
          const style = getCategoryStyle(row.categoryName, 'expense');
          const colorHex = style.colorHex;
          const trackTint = `color-mix(in oklab, ${colorHex} 100%, transparent)`;
          const barWidth = Math.max(pct, row.amount > 0 ? 2 : 0);

          return (
            <motion.li
              key={row.categoryName + i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: reducedMotion ? 0 : Math.min(i * 0.06, 0.4),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col gap-1.5"
            >
              <div className="flex items-center gap-2.5">
                <CategoryIcon
                  categoryName={row.categoryName}
                  type="expense"
                  size={32}
                />
                <span className="text-sm text-fg">{row.categoryName}</span>
                <span className="ml-auto tabular-nums text-sm text-fg font-medium">
                  {formatIDR.format(row.amount)}
                </span>
                <span className="text-[12px] text-fg-muted tabular-nums w-10 text-right">
                  {pct === 0 && row.amount > 0 ? '<1%' : `${pct}%`}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-sunken overflow-hidden">
                <motion.div
                  aria-hidden
                  className="h-full rounded-full origin-left"
                  style={{
                    background: trackTint,
                    minWidth: barWidth > 0 ? 2 : 0,
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: pct / 100 }}
                  transition={{
                    duration: 0.5,
                    delay: reducedMotion ? 0 : Math.min(i * 0.06 + 0.1, 0.5),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </div>
            </motion.li>
          );
        })}
      </ul>
    </Card>
  );
}
