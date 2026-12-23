'use client';

import {
  createContext,
  useCallback,
  useContext,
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
import { useSheetRiwayat } from '@/lib/use-sheet-riwayat';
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
  /** Id kategori dari toast anggaran, disorot waktu halaman Anggaran dibuka. */
  sorotAnggaran: string | null;
  setSorotAnggaran: (id: string | null) => void;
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
  const [sorotAnggaran, setSorotAnggaran] = useState<string | null>(null);
  // Mode ditahan sampai sheet benar-benar tutup, biar isi sheet gak
  // hilang duluan waktu animasi keluar jalan.
  const [mode, setMode] = useState<TransactionSheetMode | null>(null);

  const { open, buka, tutup } = useSheetRiwayat();

  const kunci = useRef(0);

  const openAdd = useCallback(() => {
    kunci.current += 1;
    setMode({ key: kunci.current, kind: 'add' });
    buka();
  }, [buka]);

  const openEdit = useCallback(
    (tx: Transaction, options?: OpenEditOptions) => {
      kunci.current += 1;
      setMode({
        key: kunci.current,
        kind: 'edit',
        tx,
        onDelete: options?.onDelete,
      });
      buka();
    },
    [buka],
  );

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
      sorotAnggaran,
      setSorotAnggaran,
    }),
    [
      categories,
      openAdd,
      tambahTerbuka,
      openEdit,
      lastSavedId,
      sorotAnggaran,
    ],
  );

  return (
    <TransactionSheetContext.Provider value={value}>
      {children}
      <TransactionSheet
        open={open}
        onClose={tutup}
        mode={mode}
        categories={categories}
        today={today}
        onSaved={onSaved}
        onLihatAnggaran={setSorotAnggaran}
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
