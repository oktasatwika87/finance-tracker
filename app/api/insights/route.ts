import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/insights
// Return insight TERAKHIR milik user (atau null kalau belum pernah).
// Yang lebih lama ada di /api/insights/history.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('insights')
    .select(
      'id, user_id, content, model, prompt_version, period_start, period_end, created_at'
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('GET /api/insights', error);
    return NextResponse.json({ error: 'Gagal memuat analisis' }, { status: 500 });
  }

  return NextResponse.json(data ?? null);
}
