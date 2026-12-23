import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { budgetSchema } from '@/lib/validations';

const KOLOM = 'id, category_id, monthly_limit, created_at, categories(name)';

// GET /api/budgets
// Semua anggaran milik user (dibatasi RLS). category_id null = total.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('budgets')
    .select(KOLOM)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('GET /api/budgets', error);
    return NextResponse.json({ error: 'Gagal memuat anggaran' }, { status: 500 });
  }

  return NextResponse.json(data);
}

// PUT /api/budgets
// Bikin anggaran, atau ganti batasnya kalau kategori itu sudah punya.
export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body tidak valid (JSON)' }, { status: 400 });
  }

  const parsed = budgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validasi gagal', issues: parsed.error.issues.map((i) => i.message) },
      { status: 400 }
    );
  }

  const { category_id, monthly_limit } = parsed.data;

  if (category_id) {
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('type')
      .eq('id', category_id)
      .maybeSingle();

    if (categoryError) {
      console.error('PUT /api/budgets kategori', categoryError);
      return NextResponse.json({ error: 'Gagal menyimpan anggaran' }, { status: 500 });
    }
    if (!category) {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 400 });
    }
    if (category.type !== 'expense') {
      return NextResponse.json(
        { error: 'Anggaran cuma bisa buat kategori pengeluaran' },
        { status: 400 }
      );
    }
  }

  // Upsert ke constraint di migrasi 0003, jadi dua simpan yang barengan
  // gak bikin baris dobel. Berlaku juga buat total (category_id null).
  const { data, error } = await supabase
    .from('budgets')
    .upsert(
      { user_id: user.id, category_id, monthly_limit },
      { onConflict: 'user_id,category_id' }
    )
    .select(KOLOM)
    .single();

  if (error) {
    console.error('PUT /api/budgets', error);
    return NextResponse.json({ error: 'Gagal menyimpan anggaran' }, { status: 500 });
  }

  return NextResponse.json(data);
}
