import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Ambil daftar kategori. Karena RLS, Supabase otomatis filter:
//   - kategori global (user_id IS NULL)
//   - kategori milik user yang sedang login
// Query ?type=income|expense untuk memfilter berdasarkan tipe.
export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  let query = supabase
    .from('categories')
    .select('id, user_id, name, type')
    .order('name', { ascending: true });

  if (type === 'income' || type === 'expense') {
    query = query.eq('type', type);
  }

  const { data, error } = await query;
  if (error) {
    console.error('GET /api/categories', error);
    return NextResponse.json({ error: 'Gagal memuat kategori' }, { status: 500 });
  }

  return NextResponse.json(data);
}
