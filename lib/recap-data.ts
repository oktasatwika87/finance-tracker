import type { createClient } from '@/lib/supabase/server';
import { ambilSemua } from '@/lib/ambil-semua';
import { buildRecap, rentangRekap, type Recap, type RecapTx } from '@/lib/recap';

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Ambil transaksi buat satu rekap. Dipakai page server dan /api/recap.
export async function ambilRekap(
  supabase: Supabase,
  month: string,
  today: string,
): Promise<Recap> {
  const { start, end } = rentangRekap(month, today);
  const rows = await ambilSemua<RecapTx>((dari, sampai) =>
    supabase
      .from('transactions')
      .select('amount, type, date, categories(name)', { count: 'exact' })
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: true })
      .order('id', { ascending: true })
      .range(dari, sampai),
  );

  return buildRecap(rows, month, today);
}
