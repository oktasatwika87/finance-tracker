import type { createClient } from '@/lib/supabase/server';
import { ambilSemua } from '@/lib/ambil-semua';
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

// Semua transaksi satu bulan, dari tanggal paling awal. Yang bertanggal
// setelah hari ini tetap ikut, pemanggil yang memilah.
export async function ambilTransaksiBulan(
  supabase: Supabase,
  month: string,
): Promise<TransaksiLaporan[]> {
  return ambilSemua<TransaksiLaporan>((dari, sampai) =>
    supabase
      .from('transactions')
      .select('id, amount, type, date, note, categories(name)', {
        count: 'exact',
      })
      .gte('date', awalBulan(month))
      .lte('date', akhirBulan(month))
      .order('date', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(dari, sampai),
  );
}
