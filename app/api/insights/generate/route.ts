import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  checkInsightRateLimit,
  getInsightQuota,
  type InsightQuota,
} from '@/lib/rate-limit';
import { MIN_TX_FOR_INSIGHT } from '@/lib/insight-period';
import { buildInsightSummary } from '@/lib/insight-summary';
import {
  generateInsight,
  GEMINI_MODEL,
  PROMPT_VERSION,
} from '@/lib/gemini';

// Detail aslinya cuma ke console, yang sampai ke layar selalu kalimat ini.
const PESAN_GAGAL = 'Analisis gagal dibuat. Coba lagi sebentar lagi.';

// Sisa jatah ikut di tiap respons. Kalau hitungannya gagal, respons utamanya
// tetap dikirim tanpa jatah.
async function ambilJatah(userId: string): Promise<InsightQuota | null> {
  try {
    return await getInsightQuota(userId);
  } catch (err) {
    console.error('Gagal ambil jatah analisis', err);
    return null;
  }
}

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
    console.error('POST /api/insights/generate cek batas', err);
    return NextResponse.json(
      {
        error: PESAN_GAGAL,
        quota: await ambilJatah(user.id),
      },
      { status: 500 }
    );
  }

  if (!rateResult.allowed) {
    if (rateResult.cached) {
      return NextResponse.json(
        {
          ...rateResult.insight,
          cached: true,
          quota: await ambilJatah(user.id),
        },
        { status: 200 }
      );
    }
    return NextResponse.json(
      {
        error:
          rateResult.reason === 'global_cap'
            ? 'Analisis lagi ramai hari ini. Coba lagi besok.'
            : 'Batas harian tercapai (maksimal 3 insight per hari). Coba lagi besok.',
        reason: rateResult.reason,
        quota: await ambilJatah(user.id),
      },
      { status: 429 }
    );
  }

  // 2. Cek kecukupan data + bangun ringkasan.
  let summary;
  try {
    summary = await buildInsightSummary();
  } catch (err) {
    console.error('POST /api/insights/generate ringkasan', err);
    return NextResponse.json(
      {
        error: PESAN_GAGAL,
        quota: await ambilJatah(user.id),
      },
      { status: 500 }
    );
  }

  if (summary.currentTxCount < MIN_TX_FOR_INSIGHT) {
    return NextResponse.json(
      {
        error: 'data belum cukup untuk dianalisis',
        currentTxCount: summary.currentTxCount,
        minTxCount: MIN_TX_FOR_INSIGHT,
        activeDays: summary.activeDays,
        quota: await ambilJatah(user.id),
      },
      { status: 400 }
    );
  }

  // 3. Panggil Gemini.
  let content: string;
  try {
    content = await generateInsight(summary.summaryText);
  } catch (err) {
    console.error('POST /api/insights/generate gemini', err);
    return NextResponse.json(
      {
        error: PESAN_GAGAL,
        quota: await ambilJatah(user.id),
      },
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
    console.error('POST /api/insights/generate simpan', insertError);
    return NextResponse.json(
      {
        error: PESAN_GAGAL,
        quota: await ambilJatah(user.id),
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ...inserted, quota: await ambilJatah(user.id) },
    { status: 201 }
  );
}
