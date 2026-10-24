import type { CSSProperties } from 'react';
import { createClient } from '@/lib/supabase/server';
import {
  getMonthRange,
  getLastNMonths,
  getTimezone,
  getToday,
} from '@/lib/date';
import { buildSpendingPace } from '@/lib/spending-pace';
import { SpendingPaceCard } from '@/components/dashboard/SpendingPaceCard';
import { BalanceSummaryCard } from '@/components/dashboard/BalanceSummaryCard';
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown';
import { MonthlyTrendChart } from '@/components/dashboard/MonthlyTrendChart';
import { InsightTeaser } from '@/components/dashboard/InsightTeaser';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';

type TransactionRow = {
  id: string;
  user_id: string;
  amount: number;
  type: 'income' | 'expense';
  category_id: string | null;
  note: string | null;
  date: string;
  created_at: string;
  // Supabase bisa balikin relasi sebagai object atau array.
  categories: { name: string } | { name: string }[] | null;
};

function categoryName(row: TransactionRow): string {
  const c = row.categories;
  if (!c) return 'Tanpa kategori';
  if (Array.isArray(c)) return c[0]?.name ?? 'Tanpa kategori';
  return c.name;
}

// Label bulan sekarang dalam Bahasa Indonesia.
const monthLongFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: getTimezone(),
});

// Server component: ambil user + transaksi + insight terakhir.
// Semua query jalan paralel (Promise.all), bukan waterfall.
// Agregasi dilakukan di JS — di luar scope pakai RPC/function SQL.
export default async function DashboardPage() {
  const supabase = await createClient();

  const monthRange = getMonthRange(0);
  const lastNMonths = getLastNMonths(6);
  const queryStart = lastNMonths[0].start;
  const queryEnd = lastNMonths[lastNMonths.length - 1].end;
  const today = getToday();

  // Paralel: transactions + insight terakhir.
  const [txResult, insightResult] = await Promise.all([
    supabase
      .from('transactions')
      .select(
        'id, user_id, amount, type, category_id, note, date, created_at, categories(name)'
      )
      .gte('date', queryStart)
      .lte('date', queryEnd),
    supabase
      .from('insights')
      .select('id, content, created_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (txResult.error) {
    return (
      <div className="px-4 md:px-6 py-5 md:py-6 max-w-[1200px] mx-auto">
        <h1 className="mt-0 mb-4 text-[22px] font-semibold tracking-tight">
          Ringkasan
        </h1>
        <p className="text-expense text-sm" role="alert">
          Gagal memuat transaksi: {txResult.error.message}
        </p>
      </div>
    );
  }

  const rows = (txResult.data ?? []) as TransactionRow[];

  // Konsistensi angka "bulan ini": cuma transaksi s.d. hari ini. Kalau
  // gak, kartu saldo/arus kas bisa beda dari SpendingPaceCard kalau ada
  // transaksi bertanggal masa depan.
  const thisMonthRows = rows.filter(
    (r) =>
      r.date >= monthRange.start &&
      r.date <= monthRange.end &&
      r.date <= today
  );

  // Total income/expense bulan ini.
  let totalIncome = 0;
  let totalExpense = 0;
  for (const r of thisMonthRows) {
    if (r.type === 'income') totalIncome += r.amount;
    else totalExpense += r.amount;
  }
  const balance = totalIncome - totalExpense;

  // Group expense per kategori, sorted descending.
  const byCategory = new Map<string, number>();
  for (const r of thisMonthRows) {
    if (r.type !== 'expense') continue;
    const name = categoryName(r);
    byCategory.set(name, (byCategory.get(name) ?? 0) + r.amount);
  }
  const expenseByCategory = Array.from(byCategory.entries())
    .map(([categoryName, amount]) => ({ categoryName, amount }))
    .sort((a, b) => b.amount - a.amount);

  // Trend per bulan: filter rows by month range lalu sum income/expense.
  // Pakai rows lengkap (bukan thisMonthRows) karena ini multi-bulan.
  const monthlyTrend = lastNMonths.map((m) => {
    let income = 0;
    let expense = 0;
    for (const r of rows) {
      if (r.date < m.start || r.date > m.end) continue;
      if (r.type === 'income') income += r.amount;
      else expense += r.amount;
    }
    return { month: m.label, income, expense };
  });

  // Spending pace: bulan ini & bulan lalu dihitung terpisah di
  // buildSpendingPace, transaksi setelah hari ini diabaikan.
  const pace = buildSpendingPace(rows, today);

  const hasTransactions = rows.length > 0;

  // Label bulan header (mis. "September 2026").
  const monthLabel = monthLongFmt.format(new Date());

  return (
    <div className="px-4 md:px-6 py-5 md:py-6 max-w-[1200px] mx-auto">
      {/* Header: judul + nama bulan. Email sudah di header layout. */}
      <header className="mb-5">
        <h1 className="mt-0 mb-0.5 text-[22px] font-semibold tracking-tight">
          Ringkasan
        </h1>
        <p className="mt-0 text-sm text-fg-muted">{monthLabel}</p>
      </header>

      {hasTransactions ? (
        // Satu grid (mobile-first), urutan DOM sama di mobile & desktop.
        // col-span & animasi masuk cuma di wrapper sini, bukan di dalam
        // komponen kartu. *:h-full bikin kartu sebaris tingginya rata;
        // min-w-0 biar chart bisa menyusut di layar sempit.
        // Tiap baris lg: 8 + 4 = 12, 6 + 6 = 12.
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div
            className="min-w-0 lg:col-span-8 k-enter *:h-full"
            style={{ '--i': 0 } as CSSProperties}
          >
            <SpendingPaceCard pace={pace} today={today} />
          </div>
          {/* Kolom kanan: Arus kas flex-1 supaya bawahnya sejajar hero. */}
          <div className="min-w-0 lg:col-span-4 flex flex-col gap-4">
            <div className="k-enter *:h-full" style={{ '--i': 1 } as CSSProperties}>
              <InsightTeaser
                insight={
                  insightResult.data
                    ? {
                        content: insightResult.data.content,
                        created_at: insightResult.data.created_at,
                      }
                    : null
                }
              />
            </div>
            <div
              className="flex-1 k-enter *:h-full"
              style={{ '--i': 2 } as CSSProperties}
            >
              <BalanceSummaryCard
                totalIncome={totalIncome}
                totalExpense={totalExpense}
                balance={balance}
              />
            </div>
          </div>
          <div
            className="min-w-0 lg:col-span-6 k-enter *:h-full"
            style={{ '--i': 3 } as CSSProperties}
          >
            <CategoryBreakdown
              data={expenseByCategory}
              totalExpense={totalExpense}
            />
          </div>
          <div
            className="min-w-0 lg:col-span-6 k-enter *:h-full"
            style={{ '--i': 4 } as CSSProperties}
          >
            <MonthlyTrendChart data={monthlyTrend} />
          </div>
        </div>
      ) : (
        /* Empty state: WelcomeCard menggantikan semua chart. */
        <div className="flex flex-col gap-4">
          <WelcomeCard />
          <InsightTeaser
            insight={
              insightResult.data
                ? {
                    content: insightResult.data.content,
                    created_at: insightResult.data.created_at,
                  }
                : null
            }
          />
        </div>
      )}
    </div>
  );
}
