import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { bacaBatas, kursorValid, potongHalaman } from '@/lib/insight-history';
import { ambilInsight } from '@/lib/insight-history-data';

// GET /api/insights/history?before=<ISO>&limit=10
// Analisis lama milik user, dari yang paling baru. before = nextBefore dari
// respons sebelumnya.
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const before = params.get('before');
  if (before !== null && !kursorValid(before)) {
    return NextResponse.json({ error: 'Tanggal tidak valid' }, { status: 400 });
  }
  const batas = bacaBatas(params.get('limit'));
  if (batas === null) {
    return NextResponse.json({ error: 'Limit tidak valid' }, { status: 400 });
  }

  try {
    const rows = await ambilInsight(supabase, user.id, batas + 1, before);
    return NextResponse.json(potongHalaman(rows, batas));
  } catch (err) {
    console.error('GET /api/insights/history', err);
    return NextResponse.json({ error: 'Gagal memuat riwayat' }, { status: 500 });
  }
}
