'use client';

import { createContext, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import type { Transaction } from '@/types';

type TransactionSheetValue = {
  /** Buka sheet transaksi kosong. */
  openAdd: () => void;
  /** Buka sheet buat ubah satu transaksi. */
  openEdit: (tx: Transaction) => void;
  /** Referensi tombol tambah, dipakai buat morph sheet dari tombolnya. */
  addButtonRef: RefObject<HTMLButtonElement | null>;
  /** Id transaksi terakhir yang disimpan. */
  lastSavedId: string | null;
  setLastSavedId: (id: string | null) => void;
};

const TransactionSheetContext = createContext<TransactionSheetValue | null>(null);

// Sheet transaksi belum ada. openAdd dan openEdit diisi di langkah berikutnya.
const belumAda = () => undefined;

export function TransactionSheetProvider({ children }: { children: ReactNode }) {
  const addButtonRef = useRef<HTMLButtonElement | null>(null);
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);

  const value = useMemo(
    () => ({
      openAdd: belumAda,
      openEdit: belumAda,
      addButtonRef,
      lastSavedId,
      setLastSavedId,
    }),
    [lastSavedId],
  );

  return (
    <TransactionSheetContext.Provider value={value}>
      {children}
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
