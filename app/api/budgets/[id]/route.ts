import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

// DELETE /api/budgets/[id]
// RLS membatasi ke anggaran milik sendiri, punya orang lain jadi 404.
export async function DELETE(
  _request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'Anggaran tidak ditemukan' }, { status: 404 });
  }

  const { error, count } = await supabase
    .from('budgets')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) {
    console.error('DELETE /api/budgets/[id]', error);
    return NextResponse.json({ error: 'Gagal menghapus anggaran' }, { status: 500 });
  }
  if (!count) {
    return NextResponse.json({ error: 'Anggaran tidak ditemukan' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
