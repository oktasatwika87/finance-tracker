import { createClient } from '@/lib/supabase/server';
import { ambilSemua } from '@/lib/ambil-semua';
import { getLastNMonths, getToday } from '@/lib/date';
import { buildSpendingPace } from '@/lib/spending-pace';
import {
  formatBulanPanjang,
  formatTanggalPanjang,
  formatTanggalPendek,
} from '@/lib/format';
import { MasukKartu } from '@/components/ui/MasukKartu';
import { SpendingPaceCard } from '@/components/dashboard/SpendingPaceCard';
import { ArusKasCard } from '@/components/dashboard/ArusKasCard';
import { AnalisisRingkasCard } from '@/components/dashboard/AnalisisRingkasCard';
import { TransaksiTerbaruCard } from '@/components/dashboard/TransaksiTerbaruCard';
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown';
import { MonthlyTrendChart } from '@/components/dashboard/MonthlyTrendChart';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { AnalysisPanel } from '@/components/ui/AnalysisPanel';
import type { InsightRingkas } from '@/components/dashboard/AnalisisRingkasCard';
import type { TransaksiTerbaru } from '@/components/dashboard/TransaksiTerbaruCard';

// Server component: ambil transaksi + analisis terakhir. Semua query jalan
// paralel (Promise.all), bukan waterfall. Agregasi dilakukan di JS.
export default async function DashboardPage() {
  const supabase = await createClient();

  const today = getToday();
  const bulanEnam = getLastNMonths(6);
  const mulai = bulanEnam[0].start;
  const bulanIni = bulanEnam[bulanEnam.length - 1];

  const kolom =
    'id, user_id, amount, type, category_id, note, date, created_at, categories(name)';

  // Paralel: transaksi 6 bulan, transaksi terbaru, analisis terakhir.
  // Semua query dibatasi date <= today, jadi transaksi bertanggal masa
  // depan gak ikut dihitung.
  const [txResult, terbaruResult, insightResult] = await Promise.all([
    ambilSemua<TransaksiTerbaru>((dari, sampai) =>
      supabase
        .from('transactions')
        .select(kolom, { count: 'exact' })
        .gte('date', mulai)
        .lte('date', today)
        .order('id', { ascending: true })
        .range(dari, sampai),
    ).then(
      (data) => ({ data, error: null }),
      (error: unknown) => ({ data: null, error }),
    ),
    supabase
      .from('transactions')
      .select(kolom)
      .lte('date', today)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('insights')
      .select('content, created_at, period_start, period_end')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (txResult.error || terbaruResult.error) {
    console.error(
      'Gagal memuat data dashboard',
      txResult.error ?? terbaruResult.error,
    );
    return (
      <div className="px-4 py-4 md:px-8 md:py-8">
        <p role="alert" className="text-body text-expense">
          Gagal memuat data. Coba muat ulang halaman.
        </p>
      </div>
    );
  }

  if (insightResult.error) {
    console.error('Gagal memuat analisis terakhir', insightResult.error);
  }

  const rows = txResult.data ?? [];
  const terbaru = (terbaruResult.data ?? []) as TransaksiTerbaru[];
  const insight = (insightResult.data ?? null) as InsightRingkas | null;

  // Transaksi bulan ini, s.d. hari ini.
  const bulanIniRows = rows.filter(
    (r) => r.date >= bulanIni.start && r.date <= today,
  );

  let totalIncome = 0;
  let totalExpense = 0;
  for (const r of bulanIniRows) {
    if (r.type === 'income') totalIncome += r.amount;
    else totalExpense += r.amount;
  }

  // Pengeluaran per kategori, urut dari yang terbesar.
  const perKategori = new Map<string, number>();
  for (const r of bulanIniRows) {
    if (r.type !== 'expense') continue;
    const c = r.categories;
    const name = !c
      ? 'Tanpa kategori'
      : Array.isArray(c)
        ? (c[0]?.name ?? 'Tanpa kategori')
        : c.name;
    perKategori.set(name, (perKategori.get(name) ?? 0) + r.amount);
  }
  const kategoriAmount = Array.from(perKategori.entries())
    .map(([categoryName, amount]) => ({ categoryName, amount }))
    .sort((a, b) => b.amount - a.amount);

  // Tren per bulan, dihitung dari transaksi yang sama.
  const tren = bulanEnam.map((m) => {
    let income = 0;
    let expense = 0;
    for (const r of rows) {
      if (r.date < m.start || r.date > m.end) continue;
      if (r.type === 'income') income += r.amount;
      else expense += r.amount;
    }
    return { month: m.label, income, expense };
  });

  const pace = buildSpendingPace(rows, today);

  const kosong = rows.length === 0;

  return (
    <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
      <header className="md:mb-6">
        <h1 className="sr-only text-heading md:not-sr-only">Beranda</h1>
        <p className="hidden text-caption text-fg-muted md:block">
          {formatTanggalPanjang(today)}
        </p>
      </header>

      {kosong ? (
        // Belum ada transaksi: kartu sambutan + panel analisis yang
        // datanya belum cukup.
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <MasukKartu i={0} className="min-w-0 lg:col-span-8 *:h-full">
            <WelcomeCard />
          </MasukKartu>
          <MasukKartu i={1} className="min-w-0 lg:col-span-4 *:h-full">
            <AnalysisPanel
              state="insufficient"
              count={0}
              min={8}
              activeDays={new Array(30).fill(false)}
            />
          </MasukKartu>
        </div>
      ) : (
        // Satu grid, urutan DOM sama di HP dan desktop.
        // col-span & animasi masuk cuma di wrapper sini, bukan di dalam
        // komponen kartu. *:h-full bikin kartu sebaris tingginya rata;
        // min-w-0 biar chart bisa menyusut di layar sempit.
        // Tiap baris lg: 8 + 4 = 12, 6 + 6 = 12, 12.
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <MasukKartu i={0} className="min-w-0 lg:col-span-8 *:h-full">
            <SpendingPaceCard pace={pace} today={today} />
          </MasukKartu>

          {/* Kolom kanan: Arus kas sama Analisis, ditumpuk. */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
            <MasukKartu i={1} className="min-w-0 *:h-full">
              <ArusKasCard
                totalIncome={totalIncome}
                totalExpense={totalExpense}
              />
            </MasukKartu>
            <MasukKartu i={2} className="min-w-0 flex-1 *:h-full">
              <AnalisisRingkasCard insight={insight} />
            </MasukKartu>
          </div>

          <MasukKartu i={3} className="min-w-0 lg:col-span-6 *:h-full">
            <TransaksiTerbaruCard items={terbaru} today={today} />
          </MasukKartu>

          <MasukKartu i={4} className="min-w-0 lg:col-span-6 *:h-full">
            <CategoryBreakdown
              data={kategoriAmount}
              totalExpense={totalExpense}
            />
          </MasukKartu>

          <MasukKartu i={5} className="min-w-0 lg:col-span-12 *:h-full">
            <MonthlyTrendChart
              data={tren}
              catatan={`${formatBulanPanjang(bulanIni.start)} dihitung s.d. ${formatTanggalPendek(today)}.`}
            />
          </MasukKartu>
        </div>
      )}
    </div>
  );
}
