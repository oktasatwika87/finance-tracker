'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTransactionSheet } from '@/components/transactions/TransactionSheetContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { MasukKartu } from '@/components/ui/MasukKartu';
import {
  buildBudgetOverview,
  sisaHariBulan,
  type BudgetRow,
} from '@/lib/budget';
import type { DataAnggaran } from '@/lib/budget-data';
import { cn } from '@/lib/cn';
import { formatBulanTahunPanjang } from '@/lib/format';
import { exit as keluar, smooth } from '@/lib/motion';
import { bulanDariTanggal } from '@/lib/transaction-range';
import { useHapusTertunda } from '@/lib/use-hapus-tertunda';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { useSheetRiwayat } from '@/lib/use-sheet-riwayat';
import { BudgetSheet, type TargetAnggaran } from './BudgetSheet';
import { BelumAdaCard, PerKategoriCard } from './KategoriCard';
import { TotalCard } from './TotalCard';

// Lama sorotan baris: jeda 500 ms + memudar 1.600 ms, plus cadangan.
const LAMA_SOROT = 2300;

export function AnggaranHalaman({
  data,
  today,
}: {
  data: DataAnggaran;
  today: string;
}) {
  // Anggaran yang baru disimpan, dipakai sampai data server yang baru datang.
  const [lokal, setLokal] = useState<BudgetRow[]>([]);
  const [dataLama, setDataLama] = useState(data);
  if (data !== dataLama) {
    setDataLama(data);
    setLokal([]);
  }

  const [target, setTarget] = useState<TargetAnggaran | null>(null);
  const kunci = useRef(0);
  const { open, buka, tutup } = useSheetRiwayat();

  const [sorotId, setSorotId] = useState<string | null>(null);
  const { sorotAnggaran, setSorotAnggaran } = useTransactionSheet();
  const kurang = usePrefersReducedMotion();
  const isiRef = useRef<HTMLDivElement>(null);

  const semua = useMemo(() => {
    const diganti = new Set(lokal.map((b) => b.category_id));
    return [
      ...data.budgets.filter((b) => !diganti.has(b.category_id)),
      ...lokal,
    ];
  }, [data.budgets, lokal]);

  const onUrungkan = useCallback(
    (id: string) => {
      setSorotId(semua.find((b) => b.id === id)?.category_id ?? null);
    },
    [semua],
  );
  const { pending, hapus, batalkan } = useHapusTertunda({
    api: '/api/budgets',
    pesan: 'Anggaran dihapus',
    pesanGagal: 'Gagal menghapus anggaran',
    onUrungkan,
  });

  const budgets = useMemo(
    () => semua.filter((b) => !pending.includes(b.id)),
    [semua, pending],
  );
  const { total, categories, unbudgeted } = useMemo(
    () =>
      buildBudgetOverview({
        budgets,
        expenseByCategory: data.expenseByCategory,
        categories: data.categories,
        today,
      }),
    [budgets, data, today],
  );
  const terpakai = useMemo(
    () => data.expenseByCategory.reduce((n, k) => n + k.amount, 0),
    [data.expenseByCategory],
  );

  // Begitu anggaran pertama dibuat, kartunya masuk seperti waktu halaman
  // baru dibuka.
  const kosong = budgets.length === 0;
  const [pernahKosong, setPernahKosong] = useState(kosong);
  if (kosong && !pernahKosong) setPernahKosong(true);

  const bukaSheet = useCallback(
    (categoryId: string | null) => {
      kunci.current += 1;
      const { bulan, total: saranTotal, perKategori } = data.saran;
      setTarget({
        key: kunci.current,
        categoryId,
        name: categoryId
          ? (data.categories.find((k) => k.id === categoryId)?.name ?? '')
          : 'Anggaran total',
        spent: categoryId
          ? (data.expenseByCategory.find((k) => k.categoryId === categoryId)
              ?.amount ?? 0)
          : terpakai,
        saran: categoryId ? (perKategori[categoryId] ?? 0) : saranTotal,
        bulanSaran: bulan,
        budget: budgets.find((b) => b.category_id === categoryId) ?? null,
      });
      buka();
    },
    [budgets, buka, data, terpakai],
  );

  // Kategori yang mau disimpan bisa saja anggaran lamanya masih nunggu
  // dihapus. Kalau dibiarkan, DELETE-nya ikut menghapus batas yang baru.
  const sebelumSimpan = useCallback(
    async (categoryId: string | null) => {
      const lama = semua.find(
        (b) => b.category_id === categoryId && pending.includes(b.id),
      );
      if (lama) await batalkan(lama.id);
    },
    [batalkan, pending, semua],
  );

  const onSaved = useCallback((baru: BudgetRow) => {
    setLokal((l) => [
      ...l.filter((b) => b.category_id !== baru.category_id),
      baru,
    ]);
  }, []);

  const onHapus = useCallback(
    (budget: BudgetRow) => {
      hapus(budget.id);
      setSorotId(budget.category_id);
    },
    [hapus],
  );

  useEffect(() => {
    if (!sorotId) return;
    const timer = setTimeout(() => setSorotId(null), LAMA_SOROT);
    return () => clearTimeout(timer);
  }, [sorotId]);

  // Datang dari toast peringatan: barisnya digulir ke tengah lalu disorot.
  useEffect(() => {
    if (!sorotAnggaran) return;
    const gulir = setTimeout(() => {
      isiRef.current
        ?.querySelector(`[data-kategori="${sorotAnggaran}"]`)
        ?.scrollIntoView({
          block: 'center',
          behavior: kurang ? 'auto' : 'smooth',
        });
    }, 100);
    const selesai = setTimeout(() => setSorotAnggaran(null), LAMA_SOROT);
    return () => {
      clearTimeout(gulir);
      clearTimeout(selesai);
    };
  }, [sorotAnggaran, setSorotAnggaran, kurang]);

  const sorot = sorotId ?? sorotAnggaran;
  const sisa = sisaHariBulan(today);

  return (
    <div ref={isiRef} className="px-4 py-4 md:px-8 md:pt-6 md:pb-12">
      <header
        className="k-enter-left mb-4 grid gap-1 md:mb-6"
        style={{ '--i': 0 } as CSSProperties}
      >
        <h1 className="text-heading">Anggaran</h1>
        <p className="text-caption text-fg-muted">
          {formatBulanTahunPanjang(bulanDariTanggal(today))} ·{' '}
          {sisa === 1 ? 'hari terakhir' : `sisa ${sisa} hari`}
        </p>
      </header>

      <AnimatePresence initial={false} mode="wait">
        {kosong ? (
          <motion.div
            key="kosong"
            exit={{ opacity: 0, y: 12, transition: keluar }}
          >
            <div className="k-enter" style={{ '--i': 1 } as CSSProperties}>
              <Card>
                <EmptyState
                  illustration="target"
                  title="Belum ada anggaran"
                  body="Tentukan batas pengeluaran per bulan supaya kamu tahu kapan harus mulai mengerem."
                  action={
                    <Button icon="tambah" onClick={() => bukaSheet(null)}>
                      Atur anggaran pertama
                    </Button>
                  }
                  as="h2"
                />
              </Card>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="isi"
            exit={{ opacity: 0, y: 12, transition: keluar }}
            className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-12"
          >
            <MasukKartu
              i={1}
              isiTumbuh
              paksaIntro={pernahKosong}
              className="min-w-0 lg:col-span-12"
            >
              <TotalCard
                total={total}
                terpakai={terpakai}
                onAtur={() => bukaSheet(null)}
              />
            </MasukKartu>

            <MasukKartu
              i={2}
              isiTumbuh
              paksaIntro={pernahKosong}
              className={cn(
                'min-w-0',
                unbudgeted.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12',
              )}
            >
              <PerKategoriCard
                data={categories}
                sorotId={sorot}
                onUbah={bukaSheet}
              />
            </MasukKartu>

            {unbudgeted.length > 0 ? (
              <MasukKartu
                i={3}
                isiTumbuh
                paksaIntro={pernahKosong}
                className="min-w-0 lg:col-span-4"
              >
                {/* Di HP kartu ini ikut turun naik kalau barisnya nambah
                    atau berkurang. */}
                <motion.div
                  layout="position"
                  layoutDependency={categories}
                  transition={smooth}
                >
                  <BelumAdaCard
                    data={unbudgeted}
                    sorotId={sorot}
                    onAtur={bukaSheet}
                  />
                </motion.div>
              </MasukKartu>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      <BudgetSheet
        open={open}
        target={target}
        onClose={tutup}
        sebelumSimpan={sebelumSimpan}
        onSaved={onSaved}
        onHapus={onHapus}
      />
    </div>
  );
}
