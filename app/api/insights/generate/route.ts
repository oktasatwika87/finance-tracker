import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkInsightRateLimit } from '@/lib/rate-limit';
import { buildInsightSummary } from '@/lib/insight-summary';
import {
  generateInsight,
  GEMINI_MODEL,
  PROMPT_VERSION,
} from '@/lib/gemini';

const MIN_TX_FOR_INSIGHT = 8;

// POST /api/insights/generate
// Validasi (rate limit + kecukupan data) semua di server; client
// cuma boleh trigger.
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 1. Rate limit.
  let rateResult;
  try {
    rateResult = await checkInsightRateLimit(user.id);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: `Gagal cek rate limit: ${message}` },
      { status: 500 }
    );
  }

  if (!rateResult.allowed) {
    if (rateResult.cached) {
      return NextResponse.json(
        { ...rateResult.insight, cached: true },
        { status: 200 }
      );
    }
    return NextResponse.json(
      {
        error: 'Batas harian tercapai (maksimal 3 insight per hari). Coba lagi besok.',
        reason: 'daily_cap',
      },
      { status: 429 }
    );
  }

  // 2. Cek kecukupan data + bangun ringkasan.
  let summary;
  try {
    summary = await buildInsightSummary();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: `Gagal membangun ringkasan: ${message}` },
      { status: 500 }
    );
  }

  if (summary.currentTxCount < MIN_TX_FOR_INSIGHT) {
    return NextResponse.json(
      {
        error: 'data belum cukup untuk dianalisis',
        currentTxCount: summary.currentTxCount,
        minTxCount: MIN_TX_FOR_INSIGHT,
      },
      { status: 400 }
    );
  }

  // 3. Panggil Gemini.
  let content: string;
  try {
    content = await generateInsight(summary.summaryText);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: `Gagal menghasilkan insight: ${message}` },
      { status: 500 }
    );
  }

  // 4. Insert ke tabel insights.
  const { data: inserted, error: insertError } = await supabase
    .from('insights')
    .insert({
      user_id: user.id,
      content,
      model: GEMINI_MODEL,
      prompt_version: PROMPT_VERSION,
      period_start: summary.period.start,
      period_end: summary.period.end,
    })
    .select(
      'id, user_id, content, model, prompt_version, period_start, period_end, created_at'
    )
    .single();

  if (insertError || !inserted) {
    const message = insertError?.message ?? 'Insert mengembalikan null';
    return NextResponse.json(
      { error: `Gagal menyimpan insight: ${message}` },
      { status: 500 }
    );
  }

  return NextResponse.json(inserted, { status: 201 });
}
