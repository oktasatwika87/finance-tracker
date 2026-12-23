import type { createClient } from '@/lib/supabase/server';
import type { Insight } from '@/types';

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const KOLOM_INSIGHT =
  'id, user_id, content, model, prompt_version, period_start, period_end, created_at';

// Insight milik user dari yang paling baru, cuma yang lebih lama dari
// `before` kalau diisi. Dipakai page Analisis dan /api/insights/history.
export async function ambilInsight(
  supabase: Supabase,
  userId: string,
  jumlah: number,
  before?: string | null,
): Promise<Insight[]> {
  let query = supabase
    .from('insights')
    .select(KOLOM_INSIGHT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(jumlah);
  if (before) query = query.lt('created_at', before);

  const { data, error } = await query;
  if (error) throw error;
  return data as Insight[];
}
