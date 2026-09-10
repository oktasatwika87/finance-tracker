'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const SERIES_LABEL: Record<string, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
};

export function MonthlyTrendChart({
  data,
}: {
  data: { month: string; income: number; expense: number }[];
}) {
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
        Tren 6 Bulan Terakhir
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
        >
          <CartesianGrid
            stroke="#e1e0d9"
            strokeDasharray="0"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            stroke="#c3c2b7"
            tick={{ fill: '#52514e', fontSize: 12 }}
          />
          <YAxis
            stroke="#c3c2b7"
            tick={{ fill: '#52514e', fontSize: 12 }}
            tickFormatter={(v) => formatIDR.format(Number(v))}
          />
          <Tooltip
            contentStyle={{
              background: '#fff',
              border: '1px solid #e1e0d9',
              borderRadius: 6,
              color: '#52514e',
            }}
            labelStyle={{ color: '#52514e' }}
            formatter={(value, name) => [
              formatIDR.format(Number(value ?? 0)),
              SERIES_LABEL[String(name)] ?? String(name),
            ]}
          />
          <Legend
            formatter={(value: string) => SERIES_LABEL[value] ?? value}
            wrapperStyle={{ color: '#52514e', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="income"
            stroke="#2a78d6"
            strokeWidth={2}
            dot={{ r: 3, fill: '#2a78d6' }}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="expense"
            stroke="#eb6834"
            strokeWidth={2}
            dot={{ r: 3, fill: '#eb6834' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </section>
  );
}
