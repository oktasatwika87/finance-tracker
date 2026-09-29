'use client';

import { useReducedMotion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';

const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const formatCompact = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const SERIES_LABEL: Record<string, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
};

// BarChart grouped: 6 bulan terakhir, bar income brand & expense merah.
// Bar maks 24px, gap 2px antar sepasang. Tooltip custom di surface-raised.
export function MonthlyTrendChart({
  data,
  stagger,
}: {
  data: { month: string; income: number; expense: number }[];
  stagger?: string;
}) {
  const reducedMotion = useReducedMotion();

  if (data.every((d) => d.income === 0 && d.expense === 0)) {
    return (
      <Card>
        <div className="text-[13px] text-fg-muted mb-2">
          Tren 6 bulan terakhir
        </div>
        <p className="text-sm text-fg-subtle m-0">
          Belum ada transaksi di 6 bulan terakhir.
        </p>
      </Card>
    );
  }

  return (
    <Card className={`flex flex-col ${stagger ?? ''}`}>
      <div className="text-[13px] text-fg-muted mb-3">
        Tren 6 bulan terakhir
      </div>
      <div className="flex items-center gap-4 mb-3 text-[12px] text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="block w-2.5 h-2.5 rounded-sm bg-brand" />
          Pemasukan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="block w-2.5 h-2.5 rounded-sm bg-expense" />
          Pengeluaran
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden" style={{ minHeight: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            barCategoryGap="22%"
            barGap={2}
          >
            <CartesianGrid
              stroke="var(--grid)"
              strokeDasharray="0"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              stroke="transparent"
              tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              orientation="right"
              stroke="transparent"
              tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v: number) => formatCompact.format(v)}
            />
            <Tooltip
              cursor={{ fill: 'var(--line)' }}
              contentStyle={{
                background: 'var(--surface-raised)',
                border: '1px solid var(--line-strong)',
                borderRadius: 12,
                color: 'var(--fg)',
                fontSize: 12,
              }}
              labelStyle={{ color: 'var(--fg-muted)', marginBottom: 4 }}
              itemStyle={{ color: 'var(--fg)' }}
              formatter={(value, name) => [
                formatIDR.format(Number(value ?? 0)),
                SERIES_LABEL[String(name)] ?? String(name),
              ]}
            />
            <Bar
              dataKey="income"
              fill="var(--brand)"
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
              isAnimationActive={!reducedMotion}
              animationDuration={700}
            />
            <Bar
              dataKey="expense"
              fill="var(--expense)"
              maxBarSize={24}
              radius={[4, 4, 0, 0]}
              isAnimationActive={!reducedMotion}
              animationDuration={700}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
