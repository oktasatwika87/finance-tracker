import type { createClient } from '@/lib/supabase/server';
import { akhirBulan, awalBulan } from '@/lib/transaction-range';

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type TransaksiLaporan = {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  note: string | null;
  categories: { name: string } | { name: string }[] | null;
};

const UKURAN_HALAMAN = 1000;

// Semua transaksi satu bulan, dari tanggal paling awal. Yang bertanggal
// setelah hari ini tetap ikut, pemanggil yang memilah. Diambil bertahap
// karena Supabase membatasi jumlah baris per respons.
export async function ambilTransaksiBulan(
  supabase: Supabase,
  month: string,
): Promise<TransaksiLaporan[]> {
  const rows: TransaksiLaporan[] = [];

  for (;;) {
    const { data, error, count } = await supabase
      .from('transactions')
      .select('id, amount, type, date, note, categories(name)', {
        count: 'exact',
      })
      .gte('date', awalBulan(month))
      .lte('date', akhirBulan(month))
      .order('date', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(rows.length, rows.length + UKURAN_HALAMAN - 1);

    if (error) throw error;
    rows.push(...((data ?? []) as TransaksiLaporan[]));
    if (!data?.length || rows.length >= (count ?? 0)) break;
  }

  return rows;
}
