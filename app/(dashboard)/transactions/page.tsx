import { createClient } from '@/lib/supabase/server';
import { ambilSemua } from '@/lib/ambil-semua';
import { getToday, getTimezone } from '@/lib/date';
import { formatJam } from '@/lib/format';
import { parseRentang } from '@/lib/transaction-range';
import { TransaksiKonteks } from '@/components/transactions/TransaksiKonteks';
import {
  TransaksiDaftar,
  TransaksiJudul,
  TransaksiRingkasan,
} from '@/components/transactions/TransaksiHalaman';
import { TransaksiFilterPanel, TransaksiFilterSheet } from '@/components/transactions/TransaksiFilter';
import type { TransaksiBaris } from '@/components/transactions/TransaksiKonteks';

// Server component: rentang waktu dari searchParams, lalu transaksi di
// rentang itu diambil langsung dari Supabase (RLS otomatis filter ke data
// milik user yang sedang login). Kategori sudah ada di provider layout,
// jadi gak perlu query dua kali.
export default async function TransactionsPage({
  searchParams,
}: PageProps<'/transactions'>) {
  const params = await searchParams;
  const supabase = await createClient();

  const today = getToday();
  const zona = getTimezone();
  const rentang = parseRentang(
    {
      month: typeof params.month === 'string' ? params.month : undefined,
      from: typeof params.from === 'string' ? params.from : undefined,
      to: typeof params.to === 'string' ? params.to : undefined,
    },
    today,
  );

  const kolom =
    'id, user_id, amount, type, category_id, note, date, created_at, categories(name)';

  let baris: Omit<TransaksiBaris, 'jam'>[];
  try {
    baris = await ambilSemua<Omit<TransaksiBaris, 'jam'>>((dari, sampai) =>
      supabase
        .from('transactions')
        .select(kolom, { count: 'exact' })
        .gte('date', rentang.start)
        .lte('date', rentang.batas)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .order('id', { ascending: true })
        .range(dari, sampai),
    );
  } catch (err) {
    console.error('Gagal memuat transaksi', err);
    return (
      <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
        <p role="alert" className="text-body text-expense">
          Gagal memuat data. Coba muat ulang halaman.
        </p>
      </div>
    );
  }

  // Jam transaksi diformat di server, biar render client pertama sama
  // persis dengan server.
  const transaksi: TransaksiBaris[] = baris.map((b) => ({
    ...b,
    jam: formatJam(b.created_at, zona),
  }));

  // Ringkasan rentang ini, cuma transaksi yang sudah lewat (date <= today).
  let pemasukan = 0;
  let pengeluaran = 0;
  for (const b of transaksi) {
    if (b.date > today) continue;
    if (b.type === 'income') pemasukan += b.amount;
    else pengeluaran += b.amount;
  }

  return (
    <TransaksiKonteks
      transaksi={transaksi}
      today={today}
      rentang={rentang}
      ringkasan={{ pemasukan, pengeluaran }}
    >
      <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
        <TransaksiJudul />

        {/* Satu grid, urutan DOM sama di HP dan desktop. */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Kolom kanan: ringkasan sama panel filter. Di HP panel
              filter disembunyikan, filternya lewat sheet. Tanpa self-start
              tingginya ketarik sebaris grid, jadi gak bisa nempel. */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:sticky lg:top-8 lg:self-start">
            <TransaksiRingkasan />
            <div className="hidden lg:block">
              <TransaksiFilterPanel />
            </div>
          </div>

          <div className="min-w-0 lg:col-span-8 lg:col-start-1 lg:row-start-1">
            <TransaksiDaftar />
          </div>
        </div>

        {/* Filter HP lewat sheet. Di desktop panelnya ada di kolom kanan. */}
        <TransaksiFilterSheet />
      </div>
    </TransaksiKonteks>
  );
}
