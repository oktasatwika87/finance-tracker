import type { createClient } from '@/lib/supabase/server';
import { buildRecap, rentangRekap, type Recap, type RecapTx } from '@/lib/recap';

type Supabase = Awaited<ReturnType<typeof createClient>>;

const UKURAN_HALAMAN = 1000;

// Ambil transaksi buat satu rekap. Dipakai page server dan /api/recap.
//
// Supabase membatasi jumlah baris per respons (bawaannya 1000), sedangkan
// rekap butuh 6 sampai 7 bulan sekaligus. Jadi diambil bertahap sampai
// jumlahnya pas, biar angkanya gak kepotong diam-diam.
export async function ambilRekap(
  supabase: Supabase,
  month: string,
  today: string,
): Promise<Recap> {
  const { start, end } = rentangRekap(month, today);
  const rows: RecapTx[] = [];

  for (;;) {
    const { data, error, count } = await supabase
      .from('transactions')
      .select('amount, type, date, categories(name)', { count: 'exact' })
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: true })
      .order('id', { ascending: true })
      .range(rows.length, rows.length + UKURAN_HALAMAN - 1);

    if (error) throw error;
    rows.push(...((data ?? []) as RecapTx[]));
    if (!data?.length || rows.length >= (count ?? 0)) break;
  }

  return buildRecap(rows, month, today);
}
