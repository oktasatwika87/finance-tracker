'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { useHapusTertunda } from '@/lib/use-hapus-tertunda';
import { useTransactionSheet } from './TransactionSheetContext';
import type { SheetCategory } from './TransactionSheet';
import type { Transaction } from '@/types';
import type { Rentang } from '@/lib/transaction-range';

export type TransaksiBaris = Transaction & {
  categories: { name: string } | { name: string }[] | null;
  /** Jam transaksi, sudah diformat di server. */
  jam: string;
};

export type JenisFilter = 'semua' | 'expense' | 'income';

export function namaKategori(item: TransaksiBaris): string {
  const c = item.categories;
  if (!c) return 'Tanpa kategori';
  if (Array.isArray(c)) return c[0]?.name ?? 'Tanpa kategori';
  return c.name;
}

type KonteksValue = {
  transaksi: TransaksiBaris[];
  today: string;
  rentang: Rentang;
  /** Ringkasan rentang, sudah dikurangi transaksi yang lagi nunggu hapus. */
  ringkasan: { pemasukan: number; pengeluaran: number };
  /** Daftar kategori, dari provider layout. */
  kategori: SheetCategory[];

  cari: string;
  setCari: (v: string) => void;
  jenis: JenisFilter;
  setJenis: (v: JenisFilter) => void;
  kategoriId: string | null;
  setKategoriId: (v: string | null) => void;
  /** Ada filter yang sedang berlaku. */
  filterAktif: boolean;
  /** Kembalikan semua filter ke bawaan. */
  aturUlangFilter: () => void;

  /** Daftar setelah pencarian, jenis, kategori, dan hapus tertunda. */
  daftar: TransaksiBaris[];
  /** Baris yang baru disimpan atau diurungkan, buat disorot. */
  sorotId: string | null;

  sheetFilter: boolean;
  setSheetFilter: (v: boolean) => void;

  bukaEdit: (tx: TransaksiBaris) => void;
  hapus: (tx: TransaksiBaris) => void;
};

const Konteks = createContext<KonteksValue | null>(null);

// Lama sorotan baris: jeda 500 ms + memudar 1.600 ms, plus cadangan.
const LAMA_SOROT = 2300;

export function TransaksiKonteks({
  children,
  transaksi,
  today,
  rentang,
  ringkasan: ringkasanAwal,
}: {
  children: ReactNode;
  transaksi: TransaksiBaris[];
  today: string;
  rentang: Rentang;
  ringkasan: { pemasukan: number; pengeluaran: number };
}) {
  const { openEdit, lastSavedId, setLastSavedId, categories } =
    useTransactionSheet();

  const [cari, setCari] = useState('');
  const [query, setQuery] = useState('');
  const [jenis, setJenis] = useState<JenisFilter>('semua');
  const [kategoriId, setKategoriId] = useState<string | null>(null);
  const [sheetFilter, setSheetFilter] = useState(false);
  const [sorotUndo, setSorotUndo] = useState<string | null>(null);

  // Hapusnya ditunda, bukan dihapus lalu dimasukkan ulang. Insert ulang
  // bikin id dan created_at baru, padahal created_at dipakai batas
  // Analisis buat tahu ada transaksi baru.
  const { pending, hapus: hapusId } = useHapusTertunda({
    api: '/api/transactions',
    pesan: 'Transaksi dihapus',
    pesanGagal: 'Gagal menghapus transaksi',
    onUrungkan: setSorotUndo,
  });
  const hapus = useCallback(
    (tx: TransaksiBaris) => hapusId(tx.id),
    [hapusId],
  );

  // Hasil pencarian ditunda 200 ms, biar daftar gak berubah tiap ketikan.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(cari.trim().toLowerCase()), 200);
    return () => clearTimeout(timer);
  }, [cari]);

  // Baris yang baru disimpan baru ada setelah data selesai dimuat ulang,
  // jadi sorotan cuma dihitung kalau baris itu sudah kelihatan di daftar.
  const adaBarisBaru = lastSavedId
    ? transaksi.some((item) => item.id === lastSavedId)
    : false;

  useEffect(() => {
    if (!lastSavedId || !adaBarisBaru) return;
    const timer = setTimeout(() => setLastSavedId(null), LAMA_SOROT);
    return () => clearTimeout(timer);
  }, [lastSavedId, adaBarisBaru, setLastSavedId]);

  // Sorotan baris yang hapusnya diurungkan.
  useEffect(() => {
    if (!sorotUndo) return;
    const timer = setTimeout(() => setSorotUndo(null), LAMA_SOROT);
    return () => clearTimeout(timer);
  }, [sorotUndo]);

  // Id yang sudah hilang dari data server boleh dilepas dari pending, jadi
  // baris gak berkedip muncul. Dicek waktu render, bukan lewat effect.
  const pendingAktif = useMemo(() => {
    if (pending.length === 0) return pending;
    const ada = new Set(transaksi.map((item) => item.id));
    return pending.filter((id) => ada.has(id));
  }, [pending, transaksi]);

  const daftar = useMemo(() => {
    return transaksi.filter((item) => {
      if (pendingAktif.includes(item.id)) return false;
      if (jenis !== 'semua' && item.type !== jenis) return false;
      if (kategoriId && item.category_id !== kategoriId) return false;
      if (query) {
        const catatan = (item.note ?? '').toLowerCase();
        if (
          !catatan.includes(query) &&
          !namaKategori(item).toLowerCase().includes(query)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [transaksi, pendingAktif, jenis, kategoriId, query]);

  // Ringkasan ikut turun buat transaksi yang sedang nunggu hapus, biar
  // angkanya langsung sesuai dengan yang kelihatan di layar.
  const ringkasan = useMemo(() => {
    let pemasukan = ringkasanAwal.pemasukan;
    let pengeluaran = ringkasanAwal.pengeluaran;
    for (const item of transaksi) {
      // Yang bertanggal setelah hari ini memang gak ikut dihitung.
      if (item.date > today || !pendingAktif.includes(item.id)) continue;
      if (item.type === 'income') pemasukan -= item.amount;
      else pengeluaran -= item.amount;
    }
    return { pemasukan, pengeluaran };
  }, [ringkasanAwal, transaksi, pendingAktif, today]);

  const aturUlangFilter = useCallback(() => {
    setJenis('semua');
    setKategoriId(null);
    setCari('');
  }, []);

  const bukaEdit = useCallback(
    (tx: TransaksiBaris) => {
      openEdit(tx, { onDelete: () => hapus(tx) });
    },
    [openEdit, hapus],
  );

  const filterAktif = jenis !== 'semua' || kategoriId != null || cari.length > 0;

  const value = useMemo<KonteksValue>(
    () => ({
      transaksi,
      today,
      rentang,
      ringkasan,
      kategori: categories,
      cari,
      setCari,
      jenis,
      setJenis,
      kategoriId,
      setKategoriId,
      filterAktif,
      aturUlangFilter,
      daftar,
      sorotId: sorotUndo ?? (adaBarisBaru ? lastSavedId : null),
      sheetFilter,
      setSheetFilter,
      bukaEdit,
      hapus,
    }),
    [
      transaksi,
      today,
      rentang,
      ringkasan,
      categories,
      cari,
      jenis,
      kategoriId,
      filterAktif,
      aturUlangFilter,
      daftar,
      sorotUndo,
      adaBarisBaru,
      lastSavedId,
      sheetFilter,
      bukaEdit,
      hapus,
    ],
  );

  return <Konteks.Provider value={value}>{children}</Konteks.Provider>;
}

export function useTransaksi(): KonteksValue {
  const ctx = useContext(Konteks);
  if (!ctx) {
    throw new Error('useTransaksi harus dipakai di dalam TransaksiKonteks');
  }
  return ctx;
}
