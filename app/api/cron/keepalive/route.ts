import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const TANPA_CACHE = { 'Cache-Control': 'no-store' };

// GET /api/cron/keepalive
// Dipanggil cron Vercel tiap hari (vercel.json). Project Supabase gratis
// dijeda kalau 7 hari sepi, jadi cukup satu query kecil biar tetap nyala.
export async function GET(request: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia) {
    console.error('GET /api/cron/keepalive: CRON_SECRET belum diisi');
    return NextResponse.json(
      { error: 'Cron belum disiapkan' },
      { status: 500, headers: TANPA_CACHE },
    );
  }
  if (request.headers.get('authorization') !== `Bearer ${rahasia}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: TANPA_CACHE },
    );
  }

  // Tanpa cookie, gak ada user di sini. Kategori bawaan memang boleh dibaca
  // siapa aja.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { error } = await supabase.from('categories').select('id').limit(1);
  if (error) {
    console.error('GET /api/cron/keepalive', error);
    return NextResponse.json(
      { error: 'Gagal menghubungi database' },
      { status: 500, headers: TANPA_CACHE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: TANPA_CACHE });
}
