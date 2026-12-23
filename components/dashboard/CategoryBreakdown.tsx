'use client';

import type { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { getCategoryStyle, toneBarClass } from '@/lib/category-style';
import { exit as keluar, smooth } from '@/lib/motion';
import { kelompokkanKategori, type KategoriAmount } from '@/lib/recap';

// Kartu Per kategori: lima kategori terbesar plus grup "Lainnya", lengkap
// dengan persennya. Dipakai di Beranda dan Rekap.
//
// Barisnya dikenali dari nama kategori, jadi waktu datanya ganti, baris
// yang sama pindah urutan dan barnya berubah dari nilai lama.
export function CategoryBreakdown({
  data,
  totalExpense,
}: {
  data: KategoriAmount[];
  totalExpense: number;
}) {
  const baris = kelompokkanKategori(data);

  return (
    <Card title="Per kategori">
      <div className="relative grid gap-3">
        <AnimatePresence initial={false} mode="popLayout">
          {baris.map((item, i) => {
            const gaya = getCategoryStyle(item.categoryName, 'expense');
            const persen =
              totalExpense > 0 ? (item.amount / totalExpense) * 100 : 0;
            const labelPersen =
              persen > 0 && persen < 1 ? '<1%' : `${Math.round(persen)}%`;

            return (
              <motion.div
                key={item.categoryName}
                layout="position"
                layoutDependency={data}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: keluar }}
                transition={smooth}
                className="grid grid-cols-[32px_minmax(0,1fr)] items-center gap-x-3"
              >
                <CategoryIcon
                  categoryName={item.categoryName}
                  type="expense"
                  size={32}
                />

                <div className="grid min-w-0 gap-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-body font-medium text-fg">
                      {item.categoryName}
                    </span>
                    <AnimatedNumber
                      value={item.amount}
                      spring="snappy"
                      className="shrink-0 text-body-strong text-fg"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                      <div
                        className={`k-ubah-x h-full rounded-full ${toneBarClass(gaya.tone)}`}
                        style={
                          {
                            '--v': Math.max(persen, 1) / 100,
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
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Card>
  );
}
