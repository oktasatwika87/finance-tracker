'use client';

import { motion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { easeOut } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';

const formatIDR = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

// "Arus kas bulan ini" — saldo bersih sebagai angka utama. Di bawahnya
// dua baris income & expense dengan bar tipis pembanding.
//
// Catatan a11y: nominal pakai warna fg biasa (bukan income/expense),
// jadi tanda +/- udah cukup buat bedain arah. Ikon arrow tetap
// mendampingi untuk double cue.
export function BalanceSummaryCard({
  totalIncome,
  totalExpense,
  balance,
}: {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const max = Math.max(totalIncome, totalExpense, 1);
  const incomeWidth = (totalIncome / max) * 100;
  const expenseWidth = (totalExpense / max) * 100;

  return (
    <Card className="flex flex-col">
      <div className="text-[13px] text-fg-muted">Arus kas bulan ini</div>
      <div
        className="mt-1 font-semibold text-fg tabular-nums"
        style={{
          fontSize: 'clamp(1.75rem, 7vw, 2.25rem)',
          lineHeight: 1.1,
          letterSpacing: '-0.02em',
        }}
      >
        {/* Tanda cuma untuk nilai ≠ 0; nol tampil "Rp 0". */}
        {balance > 0 ? '+' : balance < 0 ? '−' : ''}
        <AnimatedNumber value={Math.abs(balance)} durationMs={500} />
      </div>

      <div className="mt-auto pt-4 flex flex-col gap-3">
        <FlowRow
          label="Pemasukan"
          value={totalIncome}
          icon={ArrowUpRight}
          colorVar="--income"
          widthPct={incomeWidth}
          reducedMotion={reducedMotion}
        />
        <FlowRow
          label="Pengeluaran"
          value={totalExpense}
          icon={ArrowDownLeft}
          colorVar="--expense"
          widthPct={expenseWidth}
          reducedMotion={reducedMotion}
        />
      </div>
    </Card>
  );
}

function FlowRow({
  label,
  value,
  icon: Icon,
  colorVar,
  widthPct,
  reducedMotion,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  colorVar: string;
  widthPct: number;
  reducedMotion: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[13px]">
        <Icon className="w-3.5 h-3.5 text-fg-muted" aria-hidden />
        <span className="text-fg-muted">{label}</span>
        <span className="ml-auto tabular-nums text-fg font-medium">
          {formatIDR.format(value)}
        </span>
      </div>
      <div className="mt-1.5 h-[3px] rounded-full bg-surface-sunken overflow-hidden">
        <motion.div
          aria-hidden
          className="h-full rounded-full origin-left"
          style={{ background: `var(${colorVar})` }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: widthPct / 100 }}
          transition={{ duration: reducedMotion ? 0 : 0.6, ease: easeOut }}
        />
      </div>
    </div>
  );
}
