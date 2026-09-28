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
    <div className="px-4 md:px-6 py-5 md:py-6 max-w-[800px] mx-auto">
      <header className="mb-5">
        <h1 className="mt-0 mb-0.5 text-[22px] font-semibold tracking-tight">
          Analisis Keuanganku
        </h1>
        <p className="mt-0 text-sm text-fg-muted">
          30 hari terakhir dibanding 30 hari sebelumnya.
        </p>
      </header>

      {error && (
        <p className="text-expense text-sm mb-4" role="alert">
          Gagal memuat insight: {error.message}
        </p>
      )}

      <AIInsightPanel
        initialInsight={
          (latestInsight ?? null) as import('@/types').Insight | null
        }
      />
    </div>
  );
}
