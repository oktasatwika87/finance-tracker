'use client';

import { useState, useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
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

// Label tanggal "12 Sep". Format via Date UTC supaya user di WITA/WIT
// gak kegeser sehari gara-gara offset timezone lokal.
const monthFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

type Props = {
  points: SpendingPoint[];
  today: string; // YYYY-MM-DD di APP_TIMEZONE
  stagger?: string;
};

// Parse "YYYY-MM-DD" → { y, m, d } angka.
function parseYmd(s: string): { y: number; m: number; d: number } {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
}

// Date UTC dari string YYYY-MM-DD — biar label tanggal stabil lintas TZ.
function dateFromYmd(s: string): Date {
  const { y, m, d } = parseYmd(s);
  return new Date(Date.UTC(y, m - 1, d));
}

// "Pengeluaran bulan ini" — kartu utama dashboard.
// Header: angka besar (AnimatedNumber) + delta vs bulan lalu.
// Chart: dua garis (current solid + previous dashed), area gradient di
// bawah current. Scrub: angka di header ikut berubah sesuai tanggal
// yang di-hover/geser; active dot di garis current jadi penanda visual.
//
// Hover masa depan (day > hari ini) diperlakukan sebagai hari ini:
// angka & label gak boleh nunjuk tanggal yang belum terjadi.
export function SpendingPaceCard({ points, today, stagger }: Props) {
  const reducedMotion = useReducedMotion();
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const { d: todayDay } = parseYmd(today);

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

  // Header default: cumulative sampai hari ini.
  const {
    current: headerCurrent,
    previous: headerPrevious,
  } = getSpendingDelta(points, today);

  // Clamp hoveredDay ke hari ini supaya gak nunjuk masa depan.
  const effectiveDay =
    hoveredDay != null && hoveredDay <= todayDay ? hoveredDay : todayDay;
  const hoveredPoint = points.find((p) => p.day === effectiveDay);

  const displayValue = hoveredPoint?.current ?? headerCurrent;
  // previous di header: kalau lagi scrub, pakai previous di tanggal itu;
  // kalau gak, pakai matchedDay (hari ini atau clamp ke tanggal terakhir
  // bulan lalu kalau bulan lalu lebih pendek).
  const displayPrevious =
    hoveredDay != null && hoveredDay <= todayDay
      ? (hoveredPoint?.previous ?? 0)
      : headerPrevious;

  // Tanggal kalender untuk label "s.d. X" — Date UTC biar konsisten
  // lintas timezone aplikasi (lihat monthFmt timeZone: 'UTC' di atas).
  const displayDate = hoveredPoint?.date ?? today;
  const labelDate = dateFromYmd(displayDate);

  const delta = displayValue - displayPrevious;
  const deltaPct =
    displayPrevious > 0 ? Math.round((delta / displayPrevious) * 100) : 0;

  // Label delta: kalimat ngikut nilai display (yg lagi di-scrub atau hari ini).
  let deltaLabel: string;
  if (displayPrevious === 0) {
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

  // Ringkasan sr-only untuk screen reader.
  const srSummary = `Pengeluaran bulan ini ${formatIDR.format(displayValue)} sampai tanggal ${effectiveDay} ${monthFmt.format(
    labelDate
  )}; bulan lalu ${formatIDR.format(displayPrevious)} di tanggal yang sama.`;

  // Recharts 3 kirim activeTooltipIndex sebagai STRING, bukan number.
  // (Lihat node_modules/recharts/es6/state/selectors/selectors.js —
  //  activeIndex: String(activeIndex).) Parse dulu, baru cek integer.
  function pickDayFromTooltip(state: unknown): void {
    const idx = Number(
      (state as { activeTooltipIndex?: unknown } | null)?.activeTooltipIndex
    );
    if (Number.isInteger(idx) && idx >= 0) {
      const day = chartData[idx]?.day ?? null;
      setHoveredDay(day);
    }
  }

  // Dot khusus di index "hari ini": lingkaran utama 8px + ring surface,
  // plus pulse ring yang scale-up & fade. Custom dot pada Line — supaya
  // aktif bareng activeDot saat hover. transform-box & transform-origin
  // bikin scale berputar di pusat lingkaran, bukan pojok SVG.
  const renderTodayDot = (props: {
    cx?: number;
    cy?: number;
    payload?: { day?: number; current?: number | null };
  }) => {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null) return <g />;
    if (payload?.day !== todayDay) return <g />;
    if (payload.current == null) return <g />;
    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={8}
          fill="var(--brand)"
          stroke="var(--brand)"
          strokeWidth={2}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          className="animate-pulse-ring"
        />
        <circle
          cx={cx}
          cy={cy}
          r={8}
          fill="var(--brand)"
          stroke="var(--surface)"
          strokeWidth={2}
        />
      </g>
    );
  };

  const hasPrevious = headerPrevious > 0 || points.some((p) => (p.previous ?? 0) > 0);

  return (
    <Card className={`flex flex-col ${stagger ?? ''}`}>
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
              displayPrevious === 0 ? 'text-fg-muted' : deltaColorClass,
            ].join(' ')}
          >
            {displayPrevious > 0 && (
              <DeltaIcon className="w-3.5 h-3.5" aria-hidden />
            )}
            <span>{deltaLabel}</span>
            {displayPrevious > 0 && delta !== 0 && (
              <span className="text-fg-subtle tabular">
                ({deltaPct > 0 ? '+' : ''}
                {deltaPct}%)
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[12px] text-fg-subtle">
            s.d. {monthFmt.format(labelDate)}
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
        {hasPrevious && (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="block w-4 h-0 border-t-[2px] border-dashed border-fg-subtle"
            />
            Bulan lalu
          </span>
        )}
      </div>

      <div
        className="relative flex-1 overflow-hidden"
        style={{ minHeight: 'clamp(180px, 32vw, 240px)' }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            onMouseMove={pickDayFromTooltip}
            onMouseLeave={() => setHoveredDay(null)}
            onTouchMove={pickDayFromTooltip}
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

            {/* Tooltip cuma buat crosshair vertikal (cursor). Konten
                dimatiin (null) karena update header udah cukup sebagai
                feedback scrub. */}
            <Tooltip
              content={() => null}
              cursor={{
                stroke: 'var(--line-strong)',
                strokeWidth: 1,
              }}
              isAnimationActive={false}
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
              dot={renderTodayDot}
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
            {hasPrevious && (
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
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <span className="sr-only">{srSummary}</span>
    </Card>
  );
}
