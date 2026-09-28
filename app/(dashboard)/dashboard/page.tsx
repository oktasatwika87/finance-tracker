import { createClient } from '@/lib/supabase/server';
import {
  getMonthRange,
  getLastNMonths,
  getTimezone,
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
// Pakai en-CA buat dapet YYYY-MM-DD dulu, terus ke Date & format lagi.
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
  const { data: { user } } = await supabase.auth.getUser();

  const monthRange = getMonthRange(0);
  const lastNMonths = getLastNMonths(6);
  const queryStart = lastNMonths[0].start;
  const queryEnd = lastNMonths[lastNMonths.length - 1].end;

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
  const thisMonthRows = rows.filter(
    (r) => r.date >= monthRange.start && r.date <= monthRange.end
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

  // Spending pace: butuh transaksi bulan ini + bulan lalu.
  // Karena query di atas udah cover 6 bulan, aman untuk dipake.
  const points = buildSpendingPace(rows, monthRange.end);

  const today = monthRange.end; // hari ini = end of "this month" range
  const hasTransactions = rows.length > 0;

  // Label bulan header (mis. "September 2026").
  const monthLabel = monthLongFmt.format(new Date());

  return (
    <div className="px-4 md:px-6 py-5 md:py-6 max-w-[1200px] mx-auto">
      {/* Header: judul + nama bulan */}
      <header className="mb-5">
        <h1 className="mt-0 mb-0.5 text-[22px] font-semibold tracking-tight">
          Ringkasan
        </h1>
        <p className="mt-0 text-sm text-fg-muted">
          {monthLabel} · {user?.email}
        </p>
      </header>

      {hasTransactions ? (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-4">
          {/* Mobile order: header → Pace → Insight → Balance → Category → Trend */}
          <div className="lg:hidden flex flex-col gap-4">
            <SpendingPaceCard points={points} today={today} />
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
            <BalanceSummaryCard
              totalIncome={totalIncome}
              totalExpense={totalExpense}
              balance={balance}
            />
            <CategoryBreakdown
              data={expenseByCategory}
              totalExpense={totalExpense}
            />
            <MonthlyTrendChart data={monthlyTrend} />
          </div>

          {/* Desktop order: 12-col grid */}
          <div className="hidden lg:grid lg:grid-cols-12 lg:gap-4 lg:auto-rows-min">
            <SpendingPaceCard points={points} today={today} />
            <div className="lg:col-span-4 flex flex-col gap-4">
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
              <BalanceSummaryCard
                totalIncome={totalIncome}
                totalExpense={totalExpense}
                balance={balance}
              />
            </div>
            <div className="lg:col-span-6">
              <CategoryBreakdown
                data={expenseByCategory}
                totalExpense={totalExpense}
              />
            </div>
            <div className="lg:col-span-6">
              <MonthlyTrendChart data={monthlyTrend} />
            </div>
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
