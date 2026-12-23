import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { toCsv } from '@/lib/csv';
import { getToday } from '@/lib/date';
import { bulanRekapValid, namaKategoriTx } from '@/lib/recap';
import { ambilTransaksiBulan } from '@/lib/report-data';

const KOLOM = ['Tanggal', 'Jenis', 'Kategori', 'Jumlah', 'Catatan'];

// GET /api/export/transactions?month=YYYY-MM
// Unduh transaksi satu bulan sebagai CSV, termasuk yang bertanggal setelah
// hari ini. RLS otomatis membatasi ke transaksi milik user yang login.
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const month = new URL(request.url).searchParams.get('month');
  if (!bulanRekapValid(month, getToday())) {
    return NextResponse.json({ error: 'Bulan tidak valid' }, { status: 400 });
  }

  try {
    const transaksi = await ambilTransaksiBulan(supabase, month);
    const csv = toCsv(
      KOLOM,
      transaksi.map((t) => [
        t.date,
        t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        namaKategoriTx(t.categories),
        Number(t.amount),
        t.note,
      ]),
    );
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="transaksi-${month}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Gagal mengekspor transaksi', err);
    return NextResponse.json(
      { error: 'Gagal mengekspor transaksi' },
      { status: 500 },
    );
  }
}
