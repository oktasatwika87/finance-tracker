'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import type { Transaction } from '@/types';

type Category = {
  id: string;
  name: string;
  type: 'income' | 'expense';
};

// Tipe hasil query Supabase yang di-join dengan categories(name).
// Supabase return foreign relation sebagai object atau array tergantung
// relasi, jadi handle dua-duanya.
type TransactionRow = Transaction & {
  categories: { name: string } | { name: string }[] | null;
};

// Format Rupiah pakai Intl.NumberFormat locale Indonesia.
const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

function categoryName(row: TransactionRow): string | null {
  const c = row.categories;
  if (!c) return null;
  if (Array.isArray(c)) return c[0]?.name ?? null;
  return c.name ?? null;
}

export function TransactionList({
  transactions,
  categories,
  editingId,
  onEdit,
  onClearEdit,
}: {
  transactions: TransactionRow[];
  categories: Category[];
  editingId: string | null;
  onEdit: (id: string) => void;
  onClearEdit: () => void;
}) {
  const router = useRouter();
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!filterCategory) return transactions;
    return transactions.filter((t) => t.category_id === filterCategory);
  }, [transactions, filterCategory]);

  async function handleDelete(id: string) {
    const confirmed = window.confirm('Hapus transaksi ini?');
    if (!confirmed) return;

    setBusyId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        window.alert(data?.error ?? 'Gagal menghapus transaksi');
        return;
      }
      if (editingId === id) onClearEdit();
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  function handleEdit(id: string) {
    onEdit(id);
    // Scroll ke atas supaya form edit kelihatan.
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <section>
      <div className="flex items-center gap-3 mb-3">
        <h2 className="m-0 text-base font-semibold">Daftar Transaksi</h2>
        <label className="ml-auto flex items-center gap-2 text-sm text-fg-muted">
          Filter kategori:
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg text-sm focus:border-line-strong transition-colors"
          >
            <option value="">Semua</option>
            {/* Dikelompokin per tipe: nama kayak 'Lainnya' ada di
                pemasukan dan pengeluaran, kalau dicampur gak bisa dibedain. */}
            <optgroup label="Pengeluaran">
              {categories
                .filter((c) => c.type === 'expense')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Pemasukan">
              {categories
                .filter((c) => c.type === 'income')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="text-fg-muted text-sm">Belum ada transaksi.</p>
      ) : (
        <div className="bg-surface border border-line rounded-[var(--radius-card)] overflow-hidden">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-fg-muted text-xs uppercase tracking-wider">
                <th className="px-3 py-2.5 font-medium">Kategori</th>
                <th className="px-3 py-2.5 font-medium">Tanggal</th>
                <th className="px-3 py-2.5 font-medium">Catatan</th>
                <th className="px-3 py-2.5 font-medium text-right">Jumlah</th>
                <th className="px-3 py-2.5 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const name = categoryName(t);
                const isEditing = editingId === t.id;
                return (
                  <tr
                    key={t.id}
                    className={[
                      'border-b border-line last:border-0 transition-colors',
                      isEditing
                        ? 'bg-[color-mix(in_oklab,var(--brand)_8%,transparent)]'
                        : 'hover:bg-surface-raised',
                    ].join(' ')}
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <CategoryIcon
                          categoryName={name}
                          type={t.type}
                          size={32}
                        />
                        <span className="text-fg">{name ?? 'Tanpa kategori'}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-fg-muted tabular-nums">{t.date}</td>
                    <td className="px-3 py-2.5 text-fg-muted">
                      {t.note ?? <span className="text-fg-subtle">—</span>}
                    </td>
                    <td
                      className={[
                        'px-3 py-2.5 text-right tabular-nums font-semibold',
                        t.type === 'income' ? 'text-income' : 'text-expense',
                      ].join(' ')}
                    >
                      {t.type === 'income' ? '+' : '−'}
                      {formatIDR.format(t.amount).replace(/^-/, '')}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleEdit(t.id)}
                        disabled={busyId === t.id}
                        className="mr-1 px-2.5 py-1 rounded-[10px] border border-line bg-surface-sunken text-fg-muted text-xs hover:text-fg hover:border-line-strong transition-colors disabled:opacity-50"
                      >
                        Sunting
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id)}
                        disabled={busyId === t.id}
                        className="px-2.5 py-1 rounded-[10px] border border-line bg-surface-sunken text-fg-muted text-xs hover:text-expense hover:border-expense/40 transition-colors disabled:opacity-50"
                      >
                        {busyId === t.id ? '...' : 'Hapus'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
