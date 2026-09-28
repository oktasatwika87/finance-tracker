'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { TransactionForm } from './TransactionForm';
import { TransactionList } from './TransactionList';
import type { Transaction } from '@/types';

type Category = {
  id: string;
  name: string;
  type: 'income' | 'expense';
};

type TransactionRow = Transaction & {
  categories: { name: string } | { name: string }[] | null;
};

// Wrapper client untuk halaman /transactions. Server component di
// page.tsx fetch data lewat Supabase server client dan kirim ke sini.
// State edit (sedang edit transaksi mana) diangkat ke sini supaya
// TransactionForm (yang ngerender form) dan TransactionList (yang
// punya tombol Edit) bisa sinkron.
export function TransactionsView({
  initialTransactions,
  categories,
  today,
}: {
  initialTransactions: TransactionRow[];
  categories: Category[];
  today: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);

  const editing = editingId
    ? initialTransactions.find((t) => t.id === editingId) ?? null
    : null;

  const initialData = editing
    ? {
        id: editing.id,
        amount: editing.amount,
        type: editing.type,
        category_id: editing.category_id,
        note: editing.note,
        date: editing.date,
      }
    : undefined;

  function handleSaved() {
    setEditingId(null);
    startTransition(() => router.refresh());
  }

  return (
    <>
      {/* key wajib: state form cuma diisi dari initialData pas mount.
          Tanpa key, klik Sunting cuma ganti judul, isian form tetap lama. */}
      <TransactionForm
        key={editingId ?? 'new'}
        initialData={initialData}
        today={today}
        onSuccess={handleSaved}
        onCancelEdit={() => setEditingId(null)}
      />
      <TransactionList
        transactions={initialTransactions}
        categories={categories}
        editingId={editingId}
        onEdit={setEditingId}
        onClearEdit={() => setEditingId(null)}
      />
    </>
  );
}
