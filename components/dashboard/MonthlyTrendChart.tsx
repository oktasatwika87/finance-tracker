'use client';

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
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';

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
}: {
  data: { month: string; income: number; expense: number }[];
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (data.every((d) => d.income === 0 && d.expense === 0)) {
    return (
      <Card className="flex flex-col">
        <div className="text-[13px] text-fg-muted mb-2">
          Tren 6 bulan terakhir
        </div>
        <div className="flex flex-1 items-center justify-center py-6">
          <p className="text-sm text-fg-subtle m-0">
            Belum ada transaksi di 6 bulan terakhir.
          </p>
        </div>
      </Card>
    );
  }

  const srSummary =
    'Tren 6 bulan terakhir. ' +
    data
      .map(
        (d) =>
          `${d.month}: pemasukan ${formatIDR.format(d.income)}, pengeluaran ${formatIDR.format(d.expense)}`
      )
      .join('; ') +
    '.';

  return (
    <Card className="flex flex-col">
      <div className="text-[13px] text-fg-muted mb-3">
        Tren 6 bulan terakhir
      </div>
      <div className="flex items-center gap-4 mb-3 text-[12px] text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="block w-2.5 h-2.5 rounded-sm bg-income" />
          Pemasukan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="block w-2.5 h-2.5 rounded-sm bg-expense" />
          Pengeluaran
        </span>
      </div>

      <div className="relative h-[220px] w-full">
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
              padding={{ left: 8 }}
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
              fill="var(--income)"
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

      <span className="sr-only">{srSummary}</span>
    </Card>
  );
}
