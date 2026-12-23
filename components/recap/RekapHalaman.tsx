'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { MasukKartu } from '@/components/ui/MasukKartu';
import { Skeleton } from '@/components/ui/Skeleton';
import { TombolBulan } from '@/components/ui/TombolBulan';
import { useToast } from '@/components/ui/Toast';
import {
  formatBulanTahun,
  formatBulanTahunPanjang,
  formatRentangTahun,
  formatTanggalPendek,
} from '@/lib/format';
import { DUR, easeIn, easeOut, smooth } from '@/lib/motion';
import { BULAN_PALING_LAMA, bulanRekapValid, type Recap } from '@/lib/recap';
import { bulanDariTanggal, geserBulan } from '@/lib/transaction-range';
import { useSheetRiwayat } from '@/lib/use-sheet-riwayat';
import { EksporSheet } from './EksporSheet';
import { PengeluaranHarianCard, judulKosong } from './PengeluaranHarianCard';
import { RingkasanCard } from './RingkasanCard';
import { TrenCard } from './TrenCard';

// Isi halaman Rekap. Ganti bulan gak lewat navigasi: datanya diambil dari
// /api/recap, kartunya tetap di tempat, dan isinya bergerak dari nilai lama.
export function RekapHalaman({ awal, today }: { awal: Recap; today: string }) {
  const [rekap, setRekap] = useState(awal);
  // Arah label bulan: -1 dari kiri (mundur), 1 dari kanan (maju).
  const [arah, setArah] = useState<-1 | 1>(-1);
  const [memuat, setMemuat] = useState(false);
  const [lambat, setLambat] = useState(false);
  const jalan = useRef(false);
  const { push } = useToast();
  const ekspor = useSheetRiwayat();

  // Data server baru (habis tambah transaksi, atau tab Rekap diketuk lagi).
  const [awalLama, setAwalLama] = useState(awal);
  if (awal !== awalLama) {
    setAwalLama(awal);
    setArah(awal.month < rekap.month ? -1 : 1);
    setRekap(awal);
  }

  const bulanIni = bulanDariTanggal(today);

  const pindah = useCallback(
    async (month: string, dari: string) => {
      if (jalan.current || month === dari || !bulanRekapValid(month, today)) {
        return;
      }
      jalan.current = true;
      setMemuat(true);
      const timer = setTimeout(() => setLambat(true), 300);

      try {
        const res = await fetch(`/api/recap?month=${month}`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const baru = (await res.json()) as Recap;
        setArah(month < dari ? -1 : 1);
        setRekap(baru);
        // Halamannya bisa saja sudah ditinggal waktu datanya sampai.
        if (window.location.pathname === '/recap') {
          window.history.replaceState(null, '', `/recap?month=${month}`);
        }
      } catch (err) {
        console.error('Gagal ganti bulan rekap', err);
        push({
          message: 'Gagal memuat rekap. Coba lagi.',
          icon: 'peringatan',
          tone: 'warning',
        });
      } finally {
        clearTimeout(timer);
        jalan.current = false;
        setMemuat(false);
        setLambat(false);
      }
    },
    [push, today],
  );

  // Balik ke halaman ini lewat tombol back: Next memasang lagi isi yang
  // pertama dimuat, padahal alamatnya sudah pindah bulan.
  const sudahCek = useRef(false);
  useEffect(() => {
    if (sudahCek.current) return;
    const timer = setTimeout(() => {
      sudahCek.current = true;
      const diUrl = new URLSearchParams(window.location.search).get('month');
      if (diUrl) void pindah(diUrl, awal.month);
    }, 0);
    return () => clearTimeout(timer);
  }, [awal.month, pindah]);

  const geser = (selisih: number) =>
    pindah(geserBulan(rekap.month, selisih), rekap.month);

  return (
    <div className="px-4 py-4 md:px-8 md:pt-6 md:pb-12">
      <header
        className="k-enter-left relative mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 md:mb-6 lg:gap-4"
        style={{ '--i': 0 } as CSSProperties}
      >
        <div className="grid min-w-0 gap-1">
          <h1 className="text-heading">Rekap</h1>
          <p
            key={rekap.month}
            className="k-fade hidden text-caption text-fg-muted lg:block"
          >
            {rekap.current
              ? `Bulan berjalan, dihitung s.d. ${formatTanggalPendek(rekap.end)}`
              : formatRentangTahun(rekap.start, rekap.end)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <TombolBulan
            icon="kiri"
            label="Bulan sebelumnya"
            disabled={rekap.month <= BULAN_PALING_LAMA}
            sibuk={memuat}
            onClick={() => geser(-1)}
          />
          <LabelBulan month={rekap.month} arah={arah} />
          <TombolBulan
            icon="kanan"
            label="Bulan berikutnya"
            disabled={rekap.month >= bulanIni}
            sibuk={memuat}
            onClick={() => geser(1)}
          />
          <Button
            variant="ghost"
            size="s"
            aria-haspopup="dialog"
            onClick={ekspor.buka}
            className="ml-1 lg:ml-2 lg:h-(--control-m) lg:px-4 lg:text-body-strong"
          >
            Ekspor
          </Button>
        </div>

        {/* Baru muncul kalau nunggunya lebih dari 300 ms. */}
        {lambat ? (
          <Skeleton
            className="absolute inset-x-0 -bottom-2.5 h-1"
            radius="full"
          />
        ) : null}
        <p role="status" className="sr-only">
          {lambat
            ? 'Memuat rekap'
            : `Rekap ${formatBulanTahunPanjang(rekap.month)}`}
        </p>
      </header>

      {/* Tiap baris lg: 4 + 8 = 12, 6 + 6 = 12. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <MasukKartu i={1} isiTumbuh className="min-w-0 lg:col-span-4 *:h-full">
          <RingkasanCard rekap={rekap} />
        </MasukKartu>

        <MasukKartu i={2} isiTumbuh className="min-w-0 lg:col-span-8 *:h-full">
          <PengeluaranHarianCard rekap={rekap} />
        </MasukKartu>

        <MasukKartu i={3} isiTumbuh className="min-w-0 lg:col-span-6 *:h-full">
          {rekap.byCategory.length === 0 ? (
            <Card title="Per kategori">
              <EmptyState illustration="struk" title={judulKosong(rekap)} />
            </Card>
          ) : (
            <CategoryBreakdown
              data={rekap.byCategory}
              totalExpense={rekap.summary.expense}
            />
          )}
        </MasukKartu>

        <MasukKartu i={4} isiTumbuh className="min-w-0 lg:col-span-6 *:h-full">
          {/* Di HP kartu ini ikut turun naik kalau jumlah kategori beda. */}
          <motion.div
            layout="position"
            layoutDependency={rekap}
            transition={smooth}
            className="*:h-full"
          >
            <TrenCard
              rekap={rekap}
              today={today}
              sibuk={memuat}
              onPilih={(month) => pindah(month, rekap.month)}
            />
          </motion.div>
        </MasukKartu>
      </div>

      <EksporSheet
        open={ekspor.open}
        onClose={() => ekspor.tutup()}
        month={rekap.month}
      />
    </div>
  );
}

// Nama bulan di antara dua panah. Yang lama keluar dulu, yang baru masuk
// dari arah sebaliknya, dua-duanya di balik mask.
function LabelBulan({ month, arah }: { month: string; arah: -1 | 1 }) {
  return (
    <span className="grid min-w-[76px] overflow-hidden text-center text-body-strong lg:min-w-[128px]">
      <AnimatePresence initial={false} custom={arah}>
        <motion.span
          key={month}
          custom={arah}
          variants={{
            masuk: (a: number) => ({ x: `${a * 105}%` }),
            diam: {
              x: 0,
              transition: {
                duration: DUR.smooth / 1000,
                ease: easeOut,
                delay: DUR.instant / 1000,
              },
            },
            keluar: (a: number) => ({
              x: `${a * -105}%`,
              transition: { duration: DUR.fast / 1000, ease: easeIn },
            }),
          }}
          initial="masuk"
          animate="diam"
          exit="keluar"
          className="col-start-1 row-start-1"
        >
          <span className="lg:hidden">{formatBulanTahun(month)}</span>
          <span className="hidden lg:inline">
            {formatBulanTahunPanjang(month)}
          </span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
