'use client';

import { useState, type FormEvent } from 'react';
import { transactionSchema } from '@/lib/validations';
import { CategoryPicker } from './CategoryPicker';

type InitialData = {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category_id: string | null;
  note: string | null;
  date: string;
};

// Form untuk tambah atau edit transaksi. Mode edit ditentukan
// oleh ada tidaknya prop `initialData`. Submit ke POST atau PATCH
// tergantung mode. Setelah sukses panggil onSuccess() supaya parent
// bisa refresh list dan reset state edit.
//
// Tahap 1: migrasi warna ke token. Redesign penuh di tahap 2.
export function TransactionForm({
  initialData,
  today,
  onSuccess,
  onCancelEdit,
}: {
  initialData?: InitialData;
  // Tanggal hari ini (YYYY-MM-DD) versi APP_TIMEZONE, dihitung di server.
  today: string;
  onSuccess: () => void;
  onCancelEdit?: () => void;
}) {
  const isEdit = Boolean(initialData);

  const [type, setType] = useState<'income' | 'expense'>(
    initialData?.type ?? 'expense'
  );
  const [amount, setAmount] = useState<string>(
    initialData ? String(initialData.amount) : ''
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialData?.category_id ?? ''
  );
  const [date, setDate] = useState<string>(
    initialData?.date ?? today
  );
  const [note, setNote] = useState<string>(initialData?.note ?? '');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    const result = transactionSchema.safeParse({
      amount: parsedAmount,
      type,
      category_id: categoryId || null,
      note: note.trim() || null,
      date,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Data tidak valid');
      return;
    }

    setSubmitting(true);
    try {
      const url = isEdit
        ? `/api/transactions/${initialData!.id}`
        : '/api/transactions';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const message =
          data?.error ??
          (Array.isArray(data?.issues) ? data.issues.join(', ') : null) ??
          `Gagal ${isEdit ? 'memperbarui' : 'menambahkan'} transaksi`;
        throw new Error(message);
      }

      // Reset form kalau mode tambah.
      if (!isEdit) {
        setAmount('');
        setCategoryId('');
        setNote('');
        setDate(today);
        setType('expense');
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-line rounded-[var(--radius-card)] p-4 md:p-5 mb-6"
    >
      <h2 className="mt-0 mb-4 text-base font-semibold">
        {isEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}
      </h2>

      <fieldset className="border-0 p-0 m-0 mb-4">
        <legend className="p-0 mb-2 text-sm text-fg-muted">Tipe</legend>
        <div className="flex gap-2">
          {(['expense', 'income'] as const).map((t) => (
            <label
              key={t}
              className={[
                'flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-[var(--radius-control)] border cursor-pointer transition-colors text-sm',
                type === t
                  ? t === 'income'
                    ? 'border-income bg-[color-mix(in_oklab,var(--income)_14%,transparent)] text-fg'
                    : 'border-expense bg-[color-mix(in_oklab,var(--expense)_14%,transparent)] text-fg'
                  : 'border-line bg-surface-sunken text-fg-muted hover:text-fg',
              ].join(' ')}
            >
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                disabled={submitting}
                className="sr-only"
              />
              {t === 'income' ? 'Pemasukan' : 'Pengeluaran'}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="amount" className="text-sm text-fg-muted">
          Jumlah (Rp)
        </label>
        <input
          id="amount"
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          disabled={submitting}
          className="w-full px-3.5 py-2.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg placeholder:text-fg-subtle tabular focus:border-line-strong transition-colors"
        />
      </div>

      <div className="mb-4">
        <CategoryPicker
          type={type}
          value={categoryId}
          onChange={(v) => setCategoryId(v)}
        />
      </div>

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="date" className="text-sm text-fg-muted">
          Tanggal
        </label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          disabled={submitting}
          className="w-full px-3.5 py-2.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg tabular focus:border-line-strong transition-colors"
        />
      </div>

      <div className="mb-4 flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm text-fg-muted">
          Catatan (opsional)
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          maxLength={500}
          disabled={submitting}
          className="w-full px-3.5 py-2.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg placeholder:text-fg-subtle focus:border-line-strong transition-colors resize-y"
        />
      </div>

      {error && (
        <p className="text-expense text-sm mb-3" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2.5 rounded-[var(--radius-control)] bg-brand text-on-brand font-semibold transition-transform active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah'}
        </button>
        {isEdit && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            disabled={submitting}
            className="px-4 py-2.5 rounded-[var(--radius-control)] border border-line text-fg-muted hover:text-fg hover:border-line-strong transition-colors"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
