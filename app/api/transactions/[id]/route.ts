import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { transactionPatchSchema } from '@/lib/validations';
import { cekTandaAnggaran } from '@/lib/budget-data';

function flattenZodIssues(issues: { message: string }[]): string[] {
  return issues.map((i) => i.message);
}

// PATCH /api/transactions/[id]
// Update sebagian field. Kalau category_id diubah, tipe kategori
// harus cocok dengan tipe transaksi (yang sudah ada atau yang dikirim
// di body PATCH ini).
export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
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

  const parsed = transactionPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validasi gagal', issues: flattenZodIssues(parsed.error.issues) },
      { status: 400 }
    );
  }

  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: 'Tidak ada field yang dikirim' }, { status: 400 });
  }

  // Ambil transaksi existing untuk cek keberadaan + tipe lama. Nominal,
  // kategori, dan tanggal lamanya dipakai buat hitungan anggaran.
  // RLS otomatis filter ke milik user sendiri.
  const { data: existing, error: fetchError } = await supabase
    .from('transactions')
    .select('id, amount, type, category_id, date')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    console.error('PATCH /api/transactions/[id]', fetchError);
    return NextResponse.json({ error: 'Gagal menyimpan perubahan' }, { status: 500 });
  }
  if (!existing) {
    return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
  }

  // Kalau category_id dikirim, validasi kecocokan tipe.
  if (parsed.data.category_id) {
    const targetType = parsed.data.type ?? existing.type;

    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('type')
      .eq('id', parsed.data.category_id)
      .single();

    if (categoryError || !category) {
      return NextResponse.json({ error: 'Kategori tidak ditemukan' }, { status: 400 });
    }

    if (category.type !== targetType) {
      return NextResponse.json(
        { error: `Kategori ini bertipe ${category.type}, tidak bisa dipakai untuk transaksi ${targetType}` },
        { status: 400 }
      );
    }
  }

  // Kalau tipe transaksi diubah DAN ada kategori attached, validasi ulang.
  if (
    parsed.data.type &&
    parsed.data.category_id === undefined
  ) {
    const { data: current } = await supabase
      .from('transactions')
      .select('category_id')
      .eq('id', id)
      .single();

    if (current?.category_id) {
      const { data: category } = await supabase
        .from('categories')
        .select('type')
        .eq('id', current.category_id)
        .single();

      if (category && category.type !== parsed.data.type) {
        return NextResponse.json(
          { error: `Kategori saat ini bertipe ${category.type}, tidak cocok dengan tipe baru ${parsed.data.type}` },
          { status: 400 }
        );
      }
    }
  }

  const { data, error } = await supabase
    .from('transactions')
    .update(parsed.data)
    .eq('id', id)
    .select('id, user_id, amount, type, category_id, note, date, created_at')
    .single();

  if (error) {
    console.error('PATCH /api/transactions/[id]', error);
    return NextResponse.json({ error: 'Gagal menyimpan perubahan' }, { status: 500 });
  }

  const budgetAlert = await cekTandaAnggaran(supabase, existing, data);
  return NextResponse.json({ ...data, budgetAlert });
}

// DELETE /api/transactions/[id]
// RLS otomatis filter ke milik user sendiri. Kalau bukan miliknya,
// query tidak akan mengembalikan baris dan kita return 404.
export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { error, count } = await supabase
    .from('transactions')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) {
    console.error('DELETE /api/transactions/[id]', error);
    return NextResponse.json({ error: 'Gagal menghapus transaksi' }, { status: 500 });
  }

  if (!count) {
    return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
