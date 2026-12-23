import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getToday } from '@/lib/date';
import { bulanRekapValid } from '@/lib/recap';
import { ambilRekap } from '@/lib/recap-data';

// GET /api/recap?month=YYYY-MM
// Dipakai waktu ganti bulan di halaman Rekap. RLS otomatis membatasi ke
// transaksi milik user yang sedang login.
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const today = getToday();
  const month = new URL(request.url).searchParams.get('month');
  if (!bulanRekapValid(month, today)) {
    return NextResponse.json({ error: 'Bulan tidak valid' }, { status: 400 });
  }

  try {
    return NextResponse.json(await ambilRekap(supabase, month, today));
  } catch (err) {
    console.error('Gagal memuat rekap', err);
    return NextResponse.json({ error: 'Gagal memuat rekap' }, { status: 500 });
  }
}
