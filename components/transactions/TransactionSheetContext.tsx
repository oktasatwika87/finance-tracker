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
import type { ReactNode, RefObject } from 'react';
import {
  TransactionSheet,
  type SheetCategory,
  type TransactionSheetMode,
} from './TransactionSheet';
import type { Transaction } from '@/types';

type OpenEditOptions = {
  /** Dipanggil waktu tombol Hapus ditekan. Penghapusannya kerjaannya pemanggil. */
  onDelete?: () => void;
};

type TransactionSheetValue = {
  /** Daftar kategori, dipakai juga buat chip filter di halaman Transaksi. */
  categories: SheetCategory[];
  /** Buka sheet transaksi kosong. */
  openAdd: () => void;
  /** Sheet tambah lagi terbuka, dipakai tombol tambah buat muter ikonnya. */
  tambahTerbuka: boolean;
  /** Buka sheet buat ubah satu transaksi. */
  openEdit: (tx: Transaction, options?: OpenEditOptions) => void;
  /** Referensi tombol tambah, dipakai buat morph sheet dari tombolnya. */
  addButtonRef: RefObject<HTMLButtonElement | null>;
  /** Id transaksi terakhir yang disimpan. */
  lastSavedId: string | null;
  setLastSavedId: (id: string | null) => void;
};

const TransactionSheetContext = createContext<TransactionSheetValue | null>(null);

// Satu provider buat seluruh aplikasi, jadi sheet transaksi bisa dibuka
// dari halaman mana saja.
export function TransactionSheetProvider({
  categories,
  today,
  children,
}: {
  categories: SheetCategory[];
  today: string;
  children: ReactNode;
}) {
  const addButtonRef = useRef<HTMLButtonElement | null>(null);
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);
  // Mode ditahan sampai sheet benar-benar tutup, biar isi sheet gak
  // hilang duluan waktu animasi keluar jalan.
  const [mode, setMode] = useState<TransactionSheetMode | null>(null);
  const [open, setOpen] = useState(false);

  const kunci = useRef(0);
  // Ada entri history yang masih "dipinjam" buat sheet ini.
  const dipinjam = useRef(false);
  // Sedang ada history.back() yang lagi jalan.
  const balik = useRef(false);
  // Aksi yang nunggu history beneran udah balik.
  const lanjut = useRef<(() => void) | null>(null);

  // Tombol back Android (dan tombol back browser) nutup sheet.
  useEffect(() => {
    const onPop = () => {
      // Ini balik dari history.back() milik kita sendiri.
      if (balik.current) {
        balik.current = false;
        const aksi = lanjut.current;
        lanjut.current = null;
        // Ditunda sebentar, biar handler popstate milik Next selesai dulu.
        if (aksi) setTimeout(aksi, 0);
        return;
      }
      if (!dipinjam.current) return;
      dipinjam.current = false;
      setOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const dorong = useCallback(() => {
    // Sheetnya udah kebuka, jadi jangan push history lagi.
    if (dipinjam.current) return;
    window.history.pushState(
      { ...(window.history.state ?? {}), sheetTransaksi: true },
      '',
    );
    dipinjam.current = true;
  }, []);

  const openAdd = useCallback(() => {
    kunci.current += 1;
    setMode({ key: kunci.current, kind: 'add' });
    setOpen(true);
    dorong();
  }, [dorong]);

  const openEdit = useCallback(
    (tx: Transaction, options?: OpenEditOptions) => {
      kunci.current += 1;
      setMode({
        key: kunci.current,
        kind: 'edit',
        tx,
        onDelete: options?.onDelete,
      });
      setOpen(true);
      dorong();
    },
    [dorong],
  );

  // Tutup sheet dan kembalikan history ke posisi semula, jadi gak
  // ninggalin entri history dobel. `sesudah` dijalanin tepat sekali,
  // setelah history beneran udah balik, karena navigasi popstate bisa
  // membatalkan aksi router yang lagi jalan.
  const close = useCallback((sesudah?: () => void) => {
    setOpen(false);

    if (balik.current) {
      // Ada yang lagi balik, tunggu handler popstate.
      return;
    }

    if (dipinjam.current) {
      dipinjam.current = false;
      balik.current = true;
      lanjut.current = sesudah ?? null;
      window.history.back();

      // Jaring pengaman kalau popstate-nya gak pernah datang.
      window.setTimeout(() => {
        if (!balik.current) return;
        balik.current = false;
        const aksi = lanjut.current;
        lanjut.current = null;
        aksi?.();
      }, 500);
      return;
    }

    sesudah?.();
  }, []);

  const origin = useCallback(() => {
    const el = addButtonRef.current;
    return el ? el.getBoundingClientRect() : null;
  }, []);

  const onSaved = useCallback((id: string) => {
    setLastSavedId(id);
  }, []);

  const tambahTerbuka = open && mode?.kind === 'add';

  const value = useMemo(
    () => ({
      categories,
      openAdd,
      tambahTerbuka,
      openEdit,
      addButtonRef,
      lastSavedId,
      setLastSavedId,
    }),
    [categories, openAdd, tambahTerbuka, openEdit, lastSavedId],
  );

  return (
    <TransactionSheetContext.Provider value={value}>
      {children}
      <TransactionSheet
        open={open}
        onClose={close}
        mode={mode}
        categories={categories}
        today={today}
        onSaved={onSaved}
        origin={mode?.kind === 'add' ? origin : undefined}
      />
    </TransactionSheetContext.Provider>
  );
}

export function useTransactionSheet(): TransactionSheetValue {
  const ctx = useContext(TransactionSheetContext);
  if (!ctx) {
    throw new Error(
      'useTransactionSheet harus dipakai di dalam TransactionSheetProvider',
    );
  }
  return ctx;
}
