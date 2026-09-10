import { createClient } from '@/lib/supabase/server';
import { getMonthRange, getLastNMonths } from '@/lib/date';
import { BalanceSummaryCard } from '@/components/dashboard/BalanceSummaryCard';
import { ExpenseChart } from '@/components/dashboard/ExpenseChart';
import { MonthlyTrendChart } from '@/components/dashboard/MonthlyTrendChart';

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

// Server component: ambil user + transaksi bulan ini (balance + breakdown)
// dan 6 bulan terakhir (trend). Agregasi dilakukan di JS — sengaja
// tanpa RPC/function SQL karena di luar scope stage ini.
export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const monthRange = getMonthRange(0);
  const lastNMonths = getLastNMonths(6);
  const queryStart = lastNMonths[0].start;
  const queryEnd = lastNMonths[lastNMonths.length - 1].end;

  const { data, error } = await supabase
    .from('transactions')
    .select(
      'id, user_id, amount, type, category_id, note, date, created_at, categories(name)'
    )
    .gte('date', queryStart)
    .lte('date', queryEnd);

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <h1 style={{ marginTop: 0 }}>Dashboard</h1>
        <p style={{ color: 'crimson' }}>
          Gagal memuat transaksi: {error.message}
        </p>
      </div>
    );
  }

  const rows = (data ?? []) as TransactionRow[];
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

  // Group expense per kategori, sorted descending. Null category
  // digabung jadi 'Tanpa kategori' (sesuai klarifikasi).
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

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Dashboard ({user?.email})</h1>

      <BalanceSummaryCard
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        balance={balance}
      />

      <ExpenseChart data={expenseByCategory} />
      <MonthlyTrendChart data={monthlyTrend} />
    </div>
  );
}
