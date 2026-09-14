import { createClient } from '@/lib/supabase/server';
import { AIInsightPanel } from '@/components/insights/AIInsightPanel';

// Server component: query insight terakhir langsung ke Supabase
// (RLS otomatis filter ke data milik user yang sedang login) buat
// initial state panel. RLS ngejamin user lain gak bakal keliatan.
export default async function InsightsPage() {
  const supabase = await createClient();

  const { data: latestInsight, error } = await supabase
    .from('insights')
    .select(
      'id, user_id, content, model, prompt_version, period_start, period_end, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Insight</h1>

      {error && (
        <p style={{ color: 'crimson' }}>
          Gagal memuat insight: {error.message}
        </p>
      )}

      <AIInsightPanel initialInsight={(latestInsight ?? null) as import('@/types').Insight | null} />
    </div>
  );
}
