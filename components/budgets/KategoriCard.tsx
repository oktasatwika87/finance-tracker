'use client';

import { AnimatePresence, motion } from 'motion/react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import type { BudgetCategory, BudgetOverview } from '@/lib/budget';
import { easeIn, smooth } from '@/lib/motion';
import { BarAnggaran, StatusAnggaran } from './BarAnggaran';

// Baris keluar ke kiri, yang masuk turun sedikit. Sisanya merapat.
const GERAK = {
  layout: 'position',
  initial: { opacity: 0, y: -12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, x: -24, transition: { duration: 0.22, ease: easeIn } },
  transition: smooth,
} as const;

function Sorotan() {
  return (
    <span
      aria-hidden
      className="k-hint pointer-events-none absolute inset-0 rounded-control bg-brand-soft"
    />
  );
}

// Kategori yang sudah punya batas, urut dari yang paling mepet.
export function PerKategoriCard({
  data,
  sorotId,
  onUbah,
}: {
  data: BudgetCategory[];
  sorotId: string | null;
  onUbah: (categoryId: string) => void;
}) {
  return (
    <Card title="Per kategori">
      <div className="relative grid gap-1">
        <AnimatePresence initial={false} mode="popLayout">
          {data.map((item, i) => (
            <motion.div
              key={item.categoryId}
              layoutDependency={data}
              {...GERAK}
              data-kategori={item.categoryId}
            >
              <div className="relative -mx-3 grid gap-2 rounded-control p-3 transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear] has-[>button:active]:scale-(--press-scale-card) [@media(hover:hover)]:hover:bg-surface-raised">
                {/* Angka yang kepanjangan turun ke baris kedua, biar nama
                    kategorinya tetap kebaca. */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <CategoryIcon
                    categoryName={item.name}
                    type="expense"
                    size={32}
                  />
                  <span className="min-w-24 flex-1 truncate text-body font-medium">
                    {item.name}
                  </span>
                  <span className="ml-auto shrink-0 text-caption text-fg-muted">
                    <AnimatedNumber
                      value={item.spent}
                      spring="snappy"
                      className="font-semibold text-fg"
                    />
                    {' / '}
                    <AnimatedNumber value={item.limit} spring="snappy" />
                  </span>
                </div>

                <BarAnggaran
                  nama={`anggaran ${item.name}`}
                  spent={item.spent}
                  limit={item.limit}
                  percent={item.percent}
                  status={item.status}
                  urutan={i}
                />

                <div className="flex items-start justify-between gap-3">
                  <StatusAnggaran
                    status={item.status}
                    remaining={item.remaining}
                  />
                  <AnimatedNumber
                    value={item.percent}
                    satuan="persen"
                    spring="snappy"
                    className="shrink-0 text-caption font-semibold"
                  />
                </div>

                {sorotId === item.categoryId ? <Sorotan /> : null}
                <button
                  type="button"
                  aria-label={`Ubah anggaran ${item.name}`}
                  onClick={() => onUbah(item.categoryId)}
                  className="absolute inset-0 cursor-pointer rounded-[inherit] [-webkit-tap-highlight-color:transparent]"
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {data.length === 0 ? (
          <p className="k-fade text-body text-fg-muted">
            Belum ada kategori yang dibatasi. Atur dari daftar Belum ada
            anggaran.
          </p>
        ) : null}
      </div>
    </Card>
  );
}

// Kategori pengeluaran yang belum punya batas.
export function BelumAdaCard({
  data,
  sorotId,
  onAtur,
}: {
  data: BudgetOverview['unbudgeted'];
  sorotId: string | null;
  onAtur: (categoryId: string) => void;
}) {
  return (
    <Card title="Belum ada anggaran">
      <div className="relative grid gap-3">
        <AnimatePresence initial={false} mode="popLayout">
          {data.map((item) => (
            <motion.div
              key={item.categoryId}
              layoutDependency={data}
              {...GERAK}
              className="relative grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-x-3"
            >
              <CategoryIcon categoryName={item.name} type="expense" size={32} />
              <div className="grid min-w-0">
                <span className="truncate text-body font-medium">
                  {item.name}
                </span>
                <span className="text-caption text-fg-muted">
                  <AnimatedNumber value={item.spent} spring="snappy" /> bulan ini
                </span>
              </div>
              <Button
                variant="secondary"
                size="s"
                aria-label={`Atur anggaran ${item.name}`}
                onClick={() => onAtur(item.categoryId)}
              >
                Atur
              </Button>
              {sorotId === item.categoryId ? (
                <span className="pointer-events-none absolute -inset-x-2 -inset-y-1.5">
                  <Sorotan />
                </span>
              ) : null}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Card>
  );
}
