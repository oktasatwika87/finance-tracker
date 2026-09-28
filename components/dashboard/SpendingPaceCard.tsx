'use client';

import { useState, useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { getSpendingDelta, type SpendingPoint } from '@/lib/spending-pace';

const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const formatCompact = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

// Label tanggal "s.d. 12 Sep" pas scrubbing.
const monthFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  day: 'numeric',
  timeZone: 'Asia/Jakarta',
});

type Props = {
  points: SpendingPoint[];
  today: string; // YYYY-MM-DD di APP_TIMEZONE
};

// "Pengeluaran bulan ini" — kartu utama dashboard.
// Header: angka besar (AnimatedNumber) + delta vs bulan lalu.
// Chart: dua garis (current solid + previous dashed), area gradient di
// bawah current. Scrub: angka di header ikut berubah sesuai tanggal
// yang di-hover/geser; active dot di garis current jadi penanda visual.
export function SpendingPaceCard({ points, today }: Props) {
  const reducedMotion = useReducedMotion();
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Recharts ngirim data sebagai object dengan key numeric. day jadi X axis.
  const chartData = useMemo(
    () =>
      points.map((p) => ({
        day: p.day,
        current: p.current,
        previous: p.previous,
      })),
    [points]
  );

  // Nilai yang tampil di header: pas scrub pakai value di day itu,
  // kalau gak ada, pakai cumulative hari ini.
  const {
    current: headerCurrent,
    previous: headerPrevious,
    matchedDay,
  } = getSpendingDelta(points, today);
  const hoveredPoint =
    hoveredDay != null ? points.find((p) => p.day === hoveredDay) : null;
  const displayValue = hoveredPoint?.current ?? headerCurrent;
  const displayDate = hoveredPoint?.date ?? today;

  const delta = headerCurrent - headerPrevious;
  const deltaPct =
    headerPrevious > 0 ? Math.round((delta / headerPrevious) * 100) : 0;

  // Label delta: "Rp120.000 lebih hemat / lebih boros dari bulan lalu".
  // Warna gak boleh jadi satu-satunya penanda → selalu ada ikon + kata.
  let deltaLabel: string;
  if (headerPrevious === 0) {
    deltaLabel = 'Belum ada data bulan lalu untuk dibandingkan';
  } else if (delta < 0) {
    deltaLabel = `${formatIDR.format(Math.abs(delta)).replace(/^-/, '')} lebih hemat dari bulan lalu`;
  } else if (delta > 0) {
    deltaLabel = `${formatIDR.format(delta)} lebih boros dari bulan lalu`;
  } else {
    deltaLabel = 'Sama dengan bulan lalu';
  }

  const isIncome = delta <= 0;
  const deltaColorClass = isIncome ? 'text-income' : 'text-expense';
  const DeltaIcon = isIncome ? ArrowDownRight : ArrowUpRight;

  const isFuture = hoveredPoint?.current === null;

  // Ringkasan sr-only untuk screen reader.
  const srSummary = `Pengeluaran bulan ini ${formatIDR.format(displayValue)} sampai tanggal ${
    hoveredPoint?.day ?? matchedDay
  } ${monthFmt.format(new Date(displayDate))}; bulan lalu ${formatIDR.format(
    headerPrevious
  )} di tanggal yang sama.`;

  return (
    <Card className="lg:col-span-8">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="text-[13px] text-fg-muted">Pengeluaran bulan ini</div>
          <div
            className="mt-1 font-semibold text-fg tabular"
            style={{
              fontSize: 'clamp(2rem, 9vw, 3rem)',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
            }}
          >
            <AnimatedNumber value={displayValue} durationMs={250} />
          </div>
          <div
            className={[
              'mt-2 inline-flex items-center gap-1.5 text-[13px]',
              headerPrevious === 0 ? 'text-fg-muted' : deltaColorClass,
            ].join(' ')}
          >
            {headerPrevious > 0 && (
              <DeltaIcon className="w-3.5 h-3.5" aria-hidden />
            )}
            <span>{deltaLabel}</span>
            {headerPrevious > 0 && delta !== 0 && (
              <span className="text-fg-subtle tabular">
                ({deltaPct > 0 ? '+' : ''}
                {deltaPct}%)
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[12px] text-fg-subtle">
            {hoveredDay != null && !isFuture
              ? `s.d. ${monthFmt.format(new Date(displayDate))}`
              : `s.d. hari ini · ${monthFmt.format(new Date(today))}`}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-3 text-[12px] text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="block w-4 h-[2px] rounded-full bg-brand"
          />
          Bulan ini
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="block w-4 h-0 border-t-[2px] border-dashed border-fg-subtle"
          />
          Bulan lalu
        </span>
      </div>

      <div
        className="w-full"
        style={{ height: 'clamp(180px, 32vw, 240px)', touchAction: 'pan-y' }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            onMouseMove={(state) => {
              if (
                state &&
                state.activeTooltipIndex != null &&
                typeof state.activeTooltipIndex === 'number'
              ) {
                setHoveredDay(
                  chartData[state.activeTooltipIndex]?.day ?? null
                );
              }
            }}
            onMouseLeave={() => setHoveredDay(null)}
            onTouchMove={(state) => {
              if (
                state &&
                state.activeTooltipIndex != null &&
                typeof state.activeTooltipIndex === 'number'
              ) {
                setHoveredDay(
                  chartData[state.activeTooltipIndex]?.day ?? null
                );
              }
            }}
            onTouchEnd={() => setHoveredDay(null)}
          >
            <defs>
              <linearGradient id="paceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="var(--grid)"
              strokeDasharray="0"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              type="number"
              domain={[1, 'dataMax']}
              ticks={[1, 8, 15, 22, 29]}
              stroke="transparent"
              tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              interval={0}
            />
            <YAxis
              orientation="right"
              stroke="transparent"
              tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={42}
              tickFormatter={(v: number) => `${formatCompact.format(v)}`}
            />

            <Area
              type="monotone"
              dataKey="current"
              stroke="transparent"
              fill="url(#paceFill)"
              fillOpacity={1}
              isAnimationActive={!reducedMotion}
              animationDuration={800}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="current"
              stroke="var(--brand)"
              strokeWidth={2}
              strokeLinecap="round"
              dot={false}
              activeDot={{
                r: 5,
                fill: 'var(--brand)',
                stroke: 'var(--surface)',
                strokeWidth: 2,
              }}
              isAnimationActive={!reducedMotion}
              animationDuration={800}
              connectNulls={false}
            />
            <Line
              type="monotone"
              dataKey="previous"
              stroke="var(--fg-subtle)"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
              activeDot={false}
              isAnimationActive={!reducedMotion}
              animationDuration={800}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <span className="sr-only">{srSummary}</span>
    </Card>
  );
}
