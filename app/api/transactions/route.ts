import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ambilSemua } from '@/lib/ambil-semua';
import { transactionSchema } from '@/lib/validations';
import { cekTandaAnggaran } from '@/lib/budget-data';

function flattenZodIssues(issues: { message: string }[]): string[] {
  return issues.map((i) => i.message);
}

// GET /api/transactions
// Filter opsional via query string: category_id, type, date_from, date_to.
// RLS otomatis membatasi ke transaksi milik user yang sedang login.
// Hasil di-join dengan tabel categories untuk ikut nama kategori.
export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get('category_id');
  const type = searchParams.get('type');
  const dateFrom = searchParams.get('date_from');
  const dateTo = searchParams.get('date_to');

  try {
    const rows = await ambilSemua((dari, sampai) => {
      let query = supabase
        .from('transactions')
        .select(
          'id, user_id, amount, type, category_id, note, date, created_at, categories(name)',
          { count: 'exact' }
        )
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
        .order('id', { ascending: true })
        .range(dari, sampai);

      if (categoryId) query = query.eq('category_id', categoryId);
      if (type === 'income' || type === 'expense') query = query.eq('type', type);
      if (dateFrom) query = query.gte('date', dateFrom);
      if (dateTo) query = query.lte('date', dateTo);
      return query;
    });
    return NextResponse.json(rows);
  } catch (err) {
    console.error('GET /api/transactions', err);
    return NextResponse.json({ error: 'Gagal memuat transaksi' }, { status: 500 });
  }
}

// POST /api/transactions
// Buat transaksi baru. Validasi ulang di server, dan kalau category_id
// diisi, pastikan tipe kategori cocok dengan tipe transaksi.
// budgetAlert terisi kalau transaksi ini bikin anggarannya mepet atau lewat.
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body tidak valid (JSON)' }, { status: 400 });
  }

  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validasi gagal', issues: flattenZodIssues(parsed.error.issues) },
      { status: 400 }
    );
  }

  const { amount, type, category_id, note, date } = parsed.data;

  if (category_id) {
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('type')
      .eq('id', category_id)
      .single();

    if (categoryError || !category) {
      return NextResponse.json(
        { error: 'Kategori tidak ditemukan' },
        { status: 400 }
      );
    }

    if (category.type !== type) {
      return NextResponse.json(
        { error: `Kategori ini bertipe ${category.type}, tidak bisa dipakai untuk transaksi ${type}` },
        { status: 400 }
      );
    }
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
      amount,
      type,
      category_id: category_id ?? null,
      note: note ?? null,
      date,
    })
    .select('id, user_id, amount, type, category_id, note, date, created_at')
    .single();

  if (error) {
    console.error('POST /api/transactions', error);
    return NextResponse.json({ error: 'Gagal menyimpan transaksi' }, { status: 500 });
  }

  const budgetAlert = await cekTandaAnggaran(supabase, null, data);
  return NextResponse.json({ ...data, budgetAlert }, { status: 201 });
}
