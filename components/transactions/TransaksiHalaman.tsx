'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DateChip } from '@/components/ui/DateChip';
import { DateHeader } from '@/components/ui/DateHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextInput } from '@/components/ui/TextInput';
import { TombolBulan } from '@/components/ui/TombolBulan';
import { TransactionRow } from '@/components/ui/TransactionRow';
import { cn } from '@/lib/cn';
import { exit as keluar, smooth, snappy } from '@/lib/motion';
import { bulanDariTanggal, geserBulan, urlBulan } from '@/lib/transaction-range';
import {
  formatBulanTahun,
  formatBulanTahunPanjang,
  formatDay,
  formatRentang,
  formatRentangTahun,
  shiftDay,
} from '@/lib/format';
import { useTransactionSheet } from './TransactionSheetContext';
import { namaKategori, useTransaksi } from './TransaksiKonteks';
import type { JenisFilter, TransaksiBaris } from './TransaksiKonteks';
import type { Rentang } from '@/lib/transaction-range';

const JENIS = [
  { value: 'semua', label: 'Semua' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

// Batas baris yang ikut jeda masuk. Sisanya langsung tampil.
const MAKS_BARIS_JEDA = 8;

// Baris terakhir yang ikut jeda selesai di 1.120 ms.
const LAMA_INTRO = 1200;

// Geser baris buat layar sentuh. Kalau perangkatnya pakai tetikus,
// hapus lewat tombol di ujung baris.
const QUERY_TETIKUS = '(hover: hover) and (pointer: fine)';

function subscribeTetikus(onChange: () => void): () => void {
  const mql = window.matchMedia(QUERY_TETIKUS);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function useTunjukHalus(): boolean {
  return useSyncExternalStore(
    subscribeTetikus,
    () => window.matchMedia(QUERY_TETIKUS).matches,
    () => false,
  );
}

// Arah ganti periode: kanan kalau maju, kiri kalau mundur. null selama
// periodenya belum pernah diganti, jadi gerak masuk halaman gak dobel.
function useArahPeriode({ start, end }: Rentang): 'kiri' | 'kanan' | null {
  const [lama, setLama] = useState({ start, end });
  const [arah, setArah] = useState<'kiri' | 'kanan' | null>(null);
  if (lama.start !== start || lama.end !== end) {
    const maju = start === lama.start ? end > lama.end : start > lama.start;
    setLama({ start, end });
    setArah(maju ? 'kanan' : 'kiri');
  }
  return arah;
}

// Judul halaman sama pemilih bulan.
export function TransaksiJudul() {
  const { rentang, today } = useTransaksi();
  const router = useRouter();
  const bulanIni = bulanDariTanggal(today);
  const arah = useArahPeriode(rentang);
  const bisaMajukan = rentang.bulan < bulanIni;

  const geser = (selisih: number) => {
    router.push(urlBulan(geserBulan(rentang.bulan, selisih)), { scroll: false });
  };

  const labelPendek =
    rentang.mode === 'bulan'
      ? formatBulanTahun(rentang.bulan)
      : formatRentang(rentang.start, rentang.end);
  const labelPanjang =
    rentang.mode === 'bulan'
      ? formatBulanTahunPanjang(rentang.bulan)
      : formatRentangTahun(rentang.start, rentang.end);

  return (
    <header className="k-trx-judul flex items-center justify-between gap-3 lg:gap-4">
      <div className="grid min-w-0 gap-1">
        <h1 className="text-heading">Transaksi</h1>
        <p className="hidden text-caption text-fg-muted lg:block">
          {formatRentangTahun(rentang.start, rentang.end)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <TombolBulan icon="kiri" label="Bulan sebelumnya" onClick={() => geser(-1)} />

        <span className="min-w-[76px] overflow-hidden text-center text-body-strong lg:min-w-[128px]">
          <span
            key={labelPanjang}
            className={arah ? 'k-naik' : 'inline-block'}
          >
            <span className="lg:hidden">{labelPendek}</span>
            <span className="hidden lg:inline">{labelPanjang}</span>
          </span>
        </span>

        <TombolBulan
          icon="kanan"
          label="Bulan berikutnya"
          disabled={!bisaMajukan}
          onClick={() => geser(1)}
        />
      </div>
    </header>
  );
}

// Ringkasan pemasukan dan pengeluaran untuk rentang yang aktif.
export function TransaksiRingkasan() {
  const { ringkasan, rentang } = useTransaksi();
  const bersih = ringkasan.pemasukan - ringkasan.pengeluaran;

  return (
    <Card className="k-trx-ringkas">
      {/* Di HP ringkasan jadi dua kolom di atas daftar. */}
      <div className="grid grid-cols-2 gap-3 lg:hidden">
        <div className="grid gap-0.5">
          <span className="flex items-center gap-2 text-caption text-fg-muted">
            <span aria-hidden className="size-2 rounded-full bg-income" />
            Pemasukan
          </span>
          <span className="text-title tabular-nums">
            <AnimatedNumber value={ringkasan.pemasukan} spring="snappy" />
          </span>
        </div>
        <div className="grid gap-0.5">
          <span className="flex items-center gap-2 text-caption text-fg-muted">
            <span aria-hidden className="size-2 rounded-full bg-expense" />
            Pengeluaran
          </span>
          <span className="text-title tabular-nums">
            <AnimatedNumber value={ringkasan.pengeluaran} spring="snappy" />
          </span>
        </div>
      </div>

      <p className="mt-3 text-caption text-fg-muted lg:hidden">
        {formatRentang(rentang.start, rentang.end)} · saldo bersih{' '}
        <AnimatedNumber value={bersih} spring="snappy" />
      </p>

      {/* Di desktop ringkasan jadi kartu di kolom kanan. */}
      <div className="hidden lg:block">
        <h2 className="mb-3 text-title">Ringkasan</h2>
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-body text-fg-muted">Pemasukan</span>
            <span className="text-body-strong tabular-nums">
              <AnimatedNumber value={ringkasan.pemasukan} spring="snappy" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-body text-fg-muted">Pengeluaran</span>
            <span className="text-body-strong tabular-nums">
              <AnimatedNumber value={ringkasan.pengeluaran} spring="snappy" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
            <span className="text-body text-fg-muted">Saldo bersih</span>
            <span className="text-body-strong tabular-nums">
              <AnimatedNumber value={bersih} spring="snappy" />
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

type GrupHari = {
  date: string;
  label: string;
  total: number;
  items: TransaksiBaris[];
};

function labelHari(date: string, today: string): string {
  if (date === today) return 'Hari ini';
  if (date === shiftDay(today, -1)) return 'Kemarin';
  return formatDay(date);
}

// Kelompokkan transaksi per tanggal. Urutannya ikut dari server, jadi
// tanggal terbaru selalu di atas.
function groupHari(daftar: TransaksiBaris[], today: string): GrupHari[] {
  const peta = new Map<string, TransaksiBaris[]>();
  for (const item of daftar) {
    const isi = peta.get(item.date);
    if (isi) isi.push(item);
    else peta.set(item.date, [item]);
  }

  const grup: GrupHari[] = [];
  for (const [date, items] of peta) {
    let total = 0;
    for (const item of items) {
      total += item.type === 'income' ? item.amount : -item.amount;
    }
    grup.push({ date, label: labelHari(date, today), total, items });
  }
  return grup;
}

// Daftar transaksi: pencarian, pilihan jenis, chip filter, lalu barisnya
// dikelompokkan per tanggal.
export function TransaksiDaftar() {
  const {
    daftar,
    cari,
    setCari,
    jenis,
    setJenis,
    kategoriId,
    setKategoriId,
    filterAktif,
    aturUlangFilter,
    sorotId,
    today,
    rentang,
    kategori,
    setSheetFilter,
    bukaEdit,
    hapus,
  } = useTransaksi();
  const { openAdd } = useTransactionSheet();
  const arah = useArahPeriode(rentang);
  const tunjukHalus = useTunjukHalus();

  const grup = useMemo(() => groupHari(daftar, today), [daftar, today]);

  // Gerak masuk cuma sekali. Baris yang dipasang ulang sesudahnya (hasil
  // urungkan, cari, ganti jenis) gak ikut nunggu jeda lagi.
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), LAMA_INTRO);
    return () => clearTimeout(timer);
  }, []);

  // Nomor baris buat jeda masuk, dihitung sekali per daftar.
  const nomor = useMemo(() => {
    const peta = new Map<string, number>();
    let i = 0;
    for (const g of grup) {
      for (const item of g.items) {
        peta.set(item.id, i);
        i += 1;
      }
    }
    return peta;
  }, [grup]);

  const namaKategoriTerpilih = kategori.find((k) => k.id === kategoriId)?.name;
  const adaChip = jenis !== 'semua' || namaKategoriTerpilih !== undefined;
  const totalKategori = daftar.reduce(
    (jumlah, item) => (item.date > today ? jumlah : jumlah + item.amount),
    0,
  );
  const labelPeriode =
    rentang.mode === 'rentang'
      ? formatRentang(rentang.start, rentang.end)
      : rentang.bulan === bulanDariTanggal(today)
        ? 'bulan ini'
        : formatBulanTahun(rentang.bulan);

  return (
    <div className="k-trx-daftar lg:rounded-card lg:border lg:border-line lg:bg-surface lg:p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 gap-y-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-x-3">
        <TextInput
          id="cari-transaksi"
          icon="cari"
          placeholder="Cari transaksi"
          aria-label="Cari transaksi"
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          className="k-trx-cari min-w-0"
        />

        <span className="k-trx-cari grid lg:hidden">
          <IconButton
            icon="filter"
            label="Filter"
            variant="secondary"
            onClick={() => setSheetFilter(true)}
          />
        </span>

        <div className="k-trx-jenis col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <SegmentedControl
            options={JENIS}
            value={jenis}
            onChange={(v) => setJenis(v as JenisFilter)}
            label="Jenis transaksi"
          />
        </div>
      </div>

      <div
        className={cn(
          'relative flex flex-wrap items-center gap-2 lg:hidden',
          adaChip && 'mt-4',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {jenis !== 'semua' ? (
            <ChipAktif key="jenis" i={0}>
              <DateChip
                peran="hapus"
                label={jenis === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                icon="tutup"
                selected
                onClick={() => setJenis('semua')}
              />
            </ChipAktif>
          ) : null}
          {namaKategoriTerpilih ? (
            <ChipAktif key="kategori" i={1}>
              <DateChip
                peran="hapus"
                label={namaKategoriTerpilih}
                icon="tutup"
                selected
                onClick={() => setKategoriId(null)}
              />
            </ChipAktif>
          ) : null}
          {adaChip ? (
            <ChipAktif key="atur-ulang" i={2}>
              <Button variant="ghost" size="s" onClick={aturUlangFilter}>
                Atur ulang
              </Button>
            </ChipAktif>
          ) : null}
        </AnimatePresence>
      </div>

      {namaKategoriTerpilih && daftar.length > 0 ? (
        <p className="mt-4 text-caption text-fg-muted lg:hidden">
          {namaKategoriTerpilih} {labelPeriode}{' '}
          <span className="font-semibold tabular-nums text-fg">
            <AnimatedNumber value={totalKategori} spring="snappy" />
          </span>
        </p>
      ) : null}

      {/* Ganti periode: daftarnya masuk dari arah panah yang diketuk. */}
      <div
        key={`${rentang.start}|${rentang.end}`}
        className={arah ? `k-geser-${arah}` : undefined}
      >
        {daftar.length === 0 ? (
          filterAktif ? (
            <EmptyState
              as="h2"
              illustration="struk"
              title="Tidak ada yang cocok"
              body="Belum ada transaksi yang cocok dengan filter ini. Coba longgarkan filternya."
              action={
                <Button variant="secondary" onClick={aturUlangFilter}>
                  Atur ulang filter
                </Button>
              }
            />
          ) : (
            <EmptyState
              as="h2"
              illustration="struk"
              title={
                labelPeriode === 'bulan ini'
                  ? 'Belum ada transaksi bulan ini'
                  : 'Belum ada transaksi di periode ini'
              }
              body="Transaksi yang dicatat akan muncul di sini."
              action={
                <Button icon="tambah" onClick={() => openAdd()}>
                  Tambah transaksi
                </Button>
              }
            />
          )
        ) : (
          <div className="relative mt-4 grid gap-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {grup.map((g) => (
                <motion.section
                  key={g.date}
                  exit={{ opacity: 0, transition: keluar }}
                  className="relative grid gap-0.5"
                >
                  <DateHeader
                    label={g.label}
                    total={<AnimatedNumber value={g.total} spring="snappy" />}
                    className={cn('-mx-3 lg:bg-surface', intro && 'k-trx-grup')}
                  />

                  <div className="relative -mx-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {g.items.map((item) => {
                        const i = nomor.get(item.id) ?? 0;
                        const kategoriNama = namaKategori(item);
                        const judul = item.note?.trim() || kategoriNama;
                        const jeda = intro && i < MAKS_BARIS_JEDA;
                        const sorot = item.id === sorotId;

                        return (
                          <motion.div
                            key={item.id}
                            layout
                            // Baris yang disorot sudah punya gerak turun sendiri.
                            initial={sorot ? false : { opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={smooth}
                            exit={{ opacity: 0, transition: keluar }}
                          >
                            <div
                              className={jeda ? 'k-trx-baris' : undefined}
                              style={{ '--i': i } as CSSProperties}
                            >
                              <TransactionRow
                                tx={{
                                  id: item.id,
                                  title: judul,
                                  category: kategoriNama,
                                  amount: item.amount,
                                  type: item.type,
                                  meta: item.jam,
                                }}
                                surface="daftar"
                                isNew={sorot}
                                swipe={!tunjukHalus}
                                onOpen={() => bukaEdit(item)}
                                onDelete={() => hapus(item)}
                              />
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </motion.section>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

// Chip filter yang sedang berlaku. Masuk dari kiri, mengecil waktu dilepas,
// lalu chip sebelahnya bergeser menutup tempatnya.
function ChipAktif({
  i,
  children,
  ref,
}: {
  i: number;
  children: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}) {
  return (
    <motion.span
      ref={ref}
      layout="position"
      transition={snappy}
      exit={{ opacity: 0, scale: 0.9, transition: keluar }}
      className="inline-block"
    >
      <span
        className="k-trx-chip inline-block"
        style={{ '--i': i } as CSSProperties}
      >
        {children}
      </span>
    </motion.span>
  );
}
