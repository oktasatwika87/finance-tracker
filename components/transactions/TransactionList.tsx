'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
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
});

function categoryName(row: TransactionRow): string {
  const c = row.categories;
  if (!c) return '—';
  if (Array.isArray(c)) return c[0]?.name ?? '—';
  return c.name ?? '—';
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Daftar Transaksi</h2>
        <label style={{ marginLeft: 'auto' }}>
          Filter kategori:{' '}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">Semua</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: '#666' }}>Belum ada transaksi.</p>
      ) : (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: 14,
          }}
        >
          <thead>
            <tr style={{ borderBottom: '1px solid #ccc', textAlign: 'left' }}>
              <th style={{ padding: 8 }}>Tanggal</th>
              <th style={{ padding: 8 }}>Tipe</th>
              <th style={{ padding: 8 }}>Kategori</th>
              <th style={{ padding: 8, textAlign: 'right' }}>Jumlah</th>
              <th style={{ padding: 8 }}>Catatan</th>
              <th style={{ padding: 8 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr
                key={t.id}
                style={{
                  borderBottom: '1px solid #eee',
                  background: editingId === t.id ? '#fffbe6' : 'transparent',
                }}
              >
                <td style={{ padding: 8 }}>{t.date}</td>
                <td style={{ padding: 8 }}>
                  {t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                </td>
                <td style={{ padding: 8 }}>{categoryName(t)}</td>
                <td
                  style={{
                    padding: 8,
                    textAlign: 'right',
                    color: t.type === 'income' ? 'green' : 'crimson',
                  }}
                >
                  {formatIDR.format(t.amount)}
                </td>
                <td style={{ padding: 8 }}>{t.note ?? '—'}</td>
                <td style={{ padding: 8 }}>
                  <button
                    type="button"
                    onClick={() => handleEdit(t.id)}
                    disabled={busyId === t.id}
                    style={{ marginRight: 4 }}
                  >
                    Sunting
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    disabled={busyId === t.id}
                  >
                    {busyId === t.id ? '...' : 'Hapus'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
