import { createClient } from '@/lib/supabase/server';
import { ambilSemua } from '@/lib/ambil-semua';
import { getToday } from '@/lib/date';
import { formatRupiah } from '@/lib/format';
import { getInsightPeriods, tandaiHariAktif } from '@/lib/insight-period';

// Hasil agregasi + ringkasan teks untuk prompt Gemini.
// currentTxCount dipake di route handler sebagai guard "data belum cukup".
export type InsightSummaryResult = {
  period: { start: string; end: string };
  periodPrev: { start: string; end: string };
  currentTxCount: number;
  /** 30 penanda hari yang punya transaksi, dari lama ke baru. */
  activeDays: boolean[];
  summaryText: string;
};

type TxRow = {
  amount: number;
  type: 'income' | 'expense';
  category_id: string | null;
  date: string;
  categories: { name: string } | { name: string }[] | null;
};

function categoryNameOf(row: TxRow): string {
  const c = row.categories;
  if (!c) return 'Tanpa Kategori';
  if (Array.isArray(c)) return c[0]?.name ?? 'Tanpa Kategori';
  return c.name;
}

// Hari yang punya transaksi dan jumlah transaksinya, buat halaman Analisis.
export async function getActiveDays(): Promise<{
  activeDays: boolean[];
  txCount: number;
}> {
  const { current } = getInsightPeriods(getToday());

  const supabase = await createClient();
  const rows = await ambilSemua<{ date: string }>((dari, sampai) =>
    supabase
      .from('transactions')
      .select('date', { count: 'exact' })
      .gte('date', current.start)
      .lte('date', current.end)
      .order('id', { ascending: true })
      .range(dari, sampai),
  );

  const dates = rows.map((r) => r.date);
  return {
    activeDays: tandaiHariAktif(dates, current.start),
    txCount: dates.length,
  };
}

export async function buildInsightSummary(): Promise<InsightSummaryResult> {
  const today = getToday();

  const { current, prev } = getInsightPeriods(today);
  const { start: currentStart, end: currentEnd } = current;
  const { start: prevStart, end: prevEnd } = prev;

  const queryStart = prevStart;
  const queryEnd = currentEnd;

  const supabase = await createClient();
  const rows = await ambilSemua<TxRow>((dari, sampai) =>
    supabase
      .from('transactions')
      .select('amount, type, category_id, date, categories(name)', {
        count: 'exact',
      })
      .gte('date', queryStart)
      .lte('date', queryEnd)
      .order('date', { ascending: true })
      .order('id', { ascending: true })
      .range(dari, sampai),
  );

  const currentRows = rows.filter(
    (r) => r.date >= currentStart && r.date <= currentEnd
  );
  const prevRows = rows.filter(
    (r) => r.date >= prevStart && r.date <= prevEnd
  );

  const currentTxCount = currentRows.length;

  let totalIncome = 0;
  let totalExpense = 0;
  for (const r of currentRows) {
    if (r.type === 'income') totalIncome += r.amount;
    else totalExpense += r.amount;
  }
  const net = totalIncome - totalExpense;

  let totalExpensePrev = 0;
  for (const r of prevRows) {
    if (r.type === 'expense') totalExpensePrev += r.amount;
  }

  // Pengeluaran per kategori, current period.
  const byCat = new Map<string, number>();
  for (const r of currentRows) {
    if (r.type !== 'expense') continue;
    const name = categoryNameOf(r);
    byCat.set(name, (byCat.get(name) ?? 0) + r.amount);
  }
  const expenseByCat = Array.from(byCat.entries())
    .map(([name, amount]) => ({
      name,
      amount,
      pct:
        totalExpense > 0
          ? Math.round((amount / totalExpense) * 100)
          : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Pengeluaran per kategori, previous period.
  const byCatPrev = new Map<string, number>();
  for (const r of prevRows) {
    if (r.type !== 'expense') continue;
    const name = categoryNameOf(r);
    byCatPrev.set(name, (byCatPrev.get(name) ?? 0) + r.amount);
  }

  // Cari kategori dengan perubahan absolut terbesar (|now - prev|).
  // Skip kalau dua-duanya 0. Kalo ada lebih dari satu dengan delta
  // sama, yang pertama menang (urutan Map insertion).
  const allNames = new Set<string>([...byCat.keys(), ...byCatPrev.keys()]);
  type TopChange = {
    name: string;
    prev: number;
    now: number;
    pct: number;
    dir: 'naik' | 'turun';
  };
  let topChange: TopChange | null = null;
  for (const name of allNames) {
    const now = byCat.get(name) ?? 0;
    const prev = byCatPrev.get(name) ?? 0;
    if (prev === 0 && now === 0) continue;
    const delta = now - prev;
    let pct = 0;
    if (prev > 0) {
      pct = Math.round((delta / prev) * 100);
    }
    if (!topChange || Math.abs(delta) > Math.abs(topChange.now - topChange.prev)) {
      topChange = { name, prev, now, pct, dir: delta >= 0 ? 'naik' : 'turun' };
    }
  }

  const lines: string[] = [];
  lines.push(`Periode saat ini: ${currentStart} – ${currentEnd}`);
  lines.push(`Periode sebelumnya: ${prevStart} – ${prevEnd}`);
  lines.push('');
  lines.push('Ringkasan periode saat ini:');
  lines.push(`- Total pemasukan: ${formatRupiah(totalIncome)}`);
  lines.push(`- Total pengeluaran: ${formatRupiah(totalExpense)}`);
  lines.push(`- Saldo bersih: ${formatRupiah(net)}`);
  lines.push('');
  lines.push('Pengeluaran per kategori (periode saat ini, urut dari terbesar):');
  if (expenseByCat.length === 0) {
    lines.push('- (tidak ada pengeluaran)');
  } else {
    for (const c of expenseByCat) {
      lines.push(
        `- ${c.name}: ${formatRupiah(c.amount)} (${c.pct}% dari total pengeluaran)`
      );
    }
  }
  lines.push('');
  lines.push('Perbandingan dengan periode sebelumnya:');

  const totalDir = totalExpense >= totalExpensePrev ? 'naik' : 'turun';
  if (totalExpensePrev === 0) {
    lines.push(
      `- Total pengeluaran: ${formatRupiah(totalExpensePrev)} → ${formatRupiah(totalExpense)} (periode sebelumnya kosong)`
    );
  } else {
    const totalDelta = ((totalExpense - totalExpensePrev) / totalExpensePrev) * 100;
    const totalPct = Math.abs(Math.round(totalDelta));
    lines.push(
      `- Total pengeluaran: ${formatRupiah(totalExpensePrev)} → ${formatRupiah(totalExpense)} (${totalDir} ${totalPct}%)`
    );
  }

  if (topChange) {
    if (topChange.prev === 0) {
      lines.push(
        `- ${topChange.name}: ${formatRupiah(topChange.prev)} → ${formatRupiah(topChange.now)} (periode sebelumnya kosong)`
      );
    } else {
      lines.push(
        `- ${topChange.name}: ${formatRupiah(topChange.prev)} → ${formatRupiah(topChange.now)} (${topChange.dir} ${Math.abs(topChange.pct)}%)`
      );
    }
  }

  return {
    period: { start: currentStart, end: currentEnd },
    periodPrev: { start: prevStart, end: prevEnd },
    currentTxCount,
    activeDays: tandaiHariAktif(
      currentRows.map((r) => r.date),
      currentStart,
    ),
    summaryText: lines.join('\n'),
  };
}
