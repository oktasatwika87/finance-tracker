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
    <div>
      <label htmlFor="category" style={{ display: 'block', marginBottom: 4 }}>
        Kategori
      </label>
      {loading ? (
        <p style={{ margin: 0, color: '#666' }}>Memuat kategori...</p>
      ) : error ? (
        <p style={{ margin: 0, color: 'crimson' }}>{error}</p>
      ) : (
        <select
          id="category"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '100%', padding: 8 }}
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
