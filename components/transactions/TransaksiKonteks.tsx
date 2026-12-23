'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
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

// true kalau transaksinya sudah gak ada di server. 404 juga dihitung
// berhasil, soalnya datanya memang sudah hilang.
async function hapusDiServer(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/transactions/${id}`, {
      method: 'DELETE',
      keepalive: true,
    });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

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
  const router = useRouter();
  const { push, dismiss } = useToast();
  const { openEdit, lastSavedId, setLastSavedId, categories } =
    useTransactionSheet();

  const [cari, setCari] = useState('');
  const [query, setQuery] = useState('');
  const [jenis, setJenis] = useState<JenisFilter>('semua');
  const [kategoriId, setKategoriId] = useState<string | null>(null);
  const [pending, setPending] = useState<string[]>([]);
  const [sheetFilter, setSheetFilter] = useState(false);
  const [sorotUndo, setSorotUndo] = useState<string | null>(null);

  // Id yang hapusnya masih bisa diurungkan. Dikeluarkan tepat sebelum
  // DELETE dikirim, jadi satu id gak mungkin terkirim dua kali walau
  // pagehide, unmount, dan hitung mundur toast kejadian berdekatan.
  const menunggu = useRef(new Set<string>());
  const toastIds = useRef<number[]>([]);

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

  const urungkan = useCallback((id: string) => {
    // Kalau permintaannya sudah terkirim, baris gak bisa balik lagi.
    if (!menunggu.current.delete(id)) return;
    setPending((p) => p.filter((x) => x !== id));
    setSorotUndo(id);
  }, []);

  const kabariGagal = useCallback(() => {
    push({
      message: 'Gagal menghapus transaksi',
      icon: 'peringatan',
      tone: 'warning',
    });
  }, [push]);

  const kirimHapus = useCallback(
    async (id: string) => {
      if (!menunggu.current.delete(id)) return;
      if (await hapusDiServer(id)) {
        // Id ditahan di pending sampai data server sudah tidak memuatnya,
        // jadi baris gak berkedip muncul.
        router.refresh();
        return;
      }
      setPending((p) => p.filter((x) => x !== id));
      kabariGagal();
    },
    [kabariGagal, router],
  );

  // Hapusnya ditunda, bukan dihapus lalu dimasukkan ulang. Insert ulang
  // bikin id dan created_at baru, padahal created_at dipakai batas
  // Analisis buat tahu ada transaksi baru.
  const hapus = useCallback(
    (tx: TransaksiBaris) => {
      menunggu.current.add(tx.id);
      setPending((p) => (p.includes(tx.id) ? p : [...p, tx.id]));
      const id = push({
        message: 'Transaksi dihapus',
        icon: 'hapus',
        duration: 5000,
        action: {
          label: 'Urungkan',
          icon: 'urungkan',
          onClick: () => urungkan(tx.id),
        },
        onTimeout: () => {
          void kirimHapus(tx.id);
        },
      });
      toastIds.current.push(id);
    },
    [push, urungkan, kirimHapus],
  );

  // Kirim semua yang masih nunggu, termasuk yang bulannya lagi gak tampil,
  // lalu tutup toast-nya supaya tombol Urungkan tidak menggantung.
  const kirimSisa = useCallback(() => {
    const ids = [...menunggu.current];
    menunggu.current.clear();
    for (const id of toastIds.current) dismiss(id);
    toastIds.current = [];
    return Promise.all(ids.map(hapusDiServer));
  }, [dismiss]);

  // Halaman ditinggal. Semua fungsi di sini stabil, jadi cleanup cuma
  // jalan waktu unmount.
  useEffect(() => {
    const onPageHide = () => {
      void kirimSisa();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      void kirimSisa().then((hasil) => {
        if (hasil.length === 0) return;
        // Halaman tujuan bisa keburu dimuat sebelum hapusnya selesai, jadi
        // datanya diambil ulang.
        router.refresh();
        if (hasil.includes(false)) kabariGagal();
      });
    };
  }, [kirimSisa, kabariGagal, router]);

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
