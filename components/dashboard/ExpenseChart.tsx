'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

// Warna FIX per nama kategori seed (urutan sesuai 0002_seed_categories.sql).
// Custom user category / null → fallback abu-abu netral. Dipakai supaya
// warna konsisten tiap render, bukan ditentuin ulang dari urutan data.
const CATEGORY_COLORS: Record<string, string> = {
  Makanan: '#2a78d6',
  Transportasi: '#eb6834',
  Belanja: '#1baf7a',
  Tagihan: '#eda100',
  Hiburan: '#e87ba4',
  Kesehatan: '#008300',
  Pendidikan: '#4a3aa7',
  Lainnya: '#e34948',
  'Tanpa kategori': '#999999',
};
const FALLBACK_COLOR = '#999999';

const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function ExpenseChart({
  data,
}: {
  data: { categoryName: string; amount: number }[];
}) {
  if (data.length === 0) {
    return (
      <section
        style={{
          marginBottom: 24,
          border: '1px solid #e1e0d9',
          borderRadius: 8,
          padding: '32px 16px',
          background: '#fafaf7',
          color: '#666',
          textAlign: 'center',
        }}
      >
        Belum ada pengeluaran bulan ini
      </section>
    );
  }

  const height = Math.max(200, data.length * 40);

  return (
    <section
      style={{
        marginBottom: 24,
        border: '1px solid #e1e0d9',
        borderRadius: 8,
        padding: 16,
        background: '#fafaf7',
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 16 }}>
        Pengeluaran per Kategori (Bulan Ini)
      </h2>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
        >
          <CartesianGrid
            stroke="#e1e0d9"
            strokeDasharray="0"
            horizontal={false}
          />
          <XAxis
            type="number"
            stroke="#c3c2b7"
            tick={{ fill: '#52514e', fontSize: 12 }}
            tickFormatter={(v) => formatIDR.format(Number(v))}
          />
          <YAxis
            type="category"
            dataKey="categoryName"
            stroke="#c3c2b7"
            tick={{ fill: '#52514e', fontSize: 12 }}
            width={110}
          />
          <Tooltip
            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
            contentStyle={{
              background: '#fff',
              border: '1px solid #e1e0d9',
              borderRadius: 6,
              color: '#52514e',
            }}
            labelStyle={{ color: '#52514e' }}
            formatter={(value) => [
              formatIDR.format(Number(value ?? 0)),
              'Jumlah',
            ]}
          />
          <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={CATEGORY_COLORS[entry.categoryName] ?? FALLBACK_COLOR}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
