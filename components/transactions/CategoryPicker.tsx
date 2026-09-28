'use client';

import { useEffect, useState } from 'react';

type Category = {
  id: string;
  name: string;
  type: 'income' | 'expense';
};

// Select dropdown untuk pilih kategori. Fetch ke /api/categories
// setiap kali prop `type` berubah, supaya list selalu cocok dengan
// tipe transaksi yang sedang diisi.
export function CategoryPicker({
  type,
  value,
  onChange,
}: {
  type: 'income' | 'expense';
  value: string;
  onChange: (value: string) => void;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/categories?type=${type}`);
        if (!res.ok) {
          throw new Error('Gagal memuat kategori');
        }
        const data: Category[] = await res.json();
        if (cancelled) return;
        setCategories(data);

        // Kalau value saat ini bukan bagian dari list baru, reset.
        if (value && !data.some((c) => c.id === value)) {
          onChange('');
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="category" className="text-sm text-fg-muted">
        Kategori
      </label>
      {loading ? (
        <p className="m-0 text-sm text-fg-muted">Memuat kategori...</p>
      ) : error ? (
        <p className="m-0 text-sm text-expense" role="alert">
          {error}
        </p>
      ) : (
        <select
          id="category"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg focus:border-line-strong transition-colors"
        >
          <option value="">— Tanpa kategori —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
