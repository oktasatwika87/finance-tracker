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
export function TransactionForm({
  initialData,
  onSuccess,
  onCancelEdit,
}: {
  initialData?: InitialData;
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
    initialData?.date ?? new Date().toISOString().split('T')[0]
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
        setDate(new Date().toISOString().split('T')[0]);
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
      style={{
        border: '1px solid #ccc',
        padding: 16,
        borderRadius: 8,
        marginBottom: 24,
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        {isEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}
      </h2>

      <fieldset style={{ border: 0, padding: 0, margin: '0 0 12px' }}>
        <legend style={{ padding: 0, marginBottom: 4 }}>Tipe</legend>
        <label style={{ marginRight: 12 }}>
          <input
            type="radio"
            name="type"
            value="expense"
            checked={type === 'expense'}
            onChange={() => setType('expense')}
            disabled={submitting}
          />{' '}
          Pengeluaran
        </label>
        <label>
          <input
            type="radio"
            name="type"
            value="income"
            checked={type === 'income'}
            onChange={() => setType('income')}
            disabled={submitting}
          />{' '}
          Pemasukan
        </label>
      </fieldset>

      <div style={{ marginBottom: 12 }}>
        <label htmlFor="amount" style={{ display: 'block', marginBottom: 4 }}>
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
          style={{ width: '100%', padding: 8 }}
        />
      </div>

      <div style={{ marginBottom: 12 }}>
        <CategoryPicker
          type={type}
          value={categoryId}
          onChange={(v) => setCategoryId(v)}
        />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label htmlFor="date" style={{ display: 'block', marginBottom: 4 }}>
          Tanggal
        </label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          disabled={submitting}
          style={{ width: '100%', padding: 8 }}
        />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label htmlFor="note" style={{ display: 'block', marginBottom: 4 }}>
          Catatan (opsional)
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          disabled={submitting}
          style={{ width: '100%', padding: 8 }}
        />
      </div>

      {error && (
        <p style={{ color: 'crimson', margin: '0 0 12px' }}>{error}</p>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah'}
        </button>
        {isEdit && onCancelEdit && (
          <button type="button" onClick={onCancelEdit} disabled={submitting}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
