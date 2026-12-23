import { createClient } from '@/lib/supabase/server';
import { getTodayRangeInTz } from '@/lib/date';
import type { Insight } from '@/types';

/** Maksimal analisis baru per hari. */
export const DAILY_INSIGHT_CAP = 3;

// Batas analisis baru per hari buat semua user, biar kuota Gemini gak habis.
// Env yang kosong atau ngaco dianggap 60.
function batasGlobal(): number {
  const nilai = Number(process.env.AI_GLOBAL_DAILY_CAP);
  return Number.isInteger(nilai) && nilai > 0 ? nilai : 60;
}

export type InsightQuota = { used: number; limit: number; remaining: number };

// Jumlah insight user yang dibuat hari ini (di APP_TIMEZONE).
export async function countInsightsToday(userId: string): Promise<number> {
  const supabase = await createClient();
  const { startIso, endIso } = getTodayRangeInTz();
  const { count, error } = await supabase
    .from('insights')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', startIso)
    .lt('created_at', endIso);

  if (error) {
    throw new Error(`Gagal hitung insight harian: ${error.message}`);
  }
  return count ?? 0;
}

export async function getInsightQuota(userId: string): Promise<InsightQuota> {
  const used = await countInsightsToday(userId);
  return {
    used,
    limit: DAILY_INSIGHT_CAP,
    remaining: Math.max(0, DAILY_INSIGHT_CAP - used),
  };
}

// Kalau hitungannya gagal, user jangan ikut diblokir. Batas per user tetap jalan.
async function jatahGlobalHabis(): Promise<boolean> {
  const supabase = await createClient();
  const { startIso, endIso } = getTodayRangeInTz();
  const { data, error } = await supabase.rpc('count_insights_between', {
    start_ts: startIso,
    end_ts: endIso,
  });

  if (error) {
    console.error('Gagal hitung analisis semua user', error);
    return false;
  }
  return Number(data) >= batasGlobal();
}

export type CheckInsightRateLimitResult =
  | { allowed: true }
  | { allowed: false; cached: true; insight: Insight }
  | { allowed: false; cached: false; reason: 'daily_cap' | 'global_cap' };

// Rate limit tiga lapis buat endpoint generate insight:
// 1. Cooldown 24 jam: kalau insight terakhir < 24 jam lalu DAN gak ada
//    transaksi baru sejak insight itu, return cached (pakai insight lama).
//    Kalau 24 jam udah lewat ATAU ada transaksi baru, izinin regenerate.
// 2. Daily cap 3: berapa pun kondisi cooldown, kalau hari ini (di APP_TIMEZONE)
//    user udah punya >= 3 insight, tolak.
// 3. Batas semua user per hari, lihat batasGlobal().
//
// Dicek semua di server, gak percaya flag apapun dari client.
export async function checkInsightRateLimit(
  userId: string
): Promise<CheckInsightRateLimitResult> {
  const supabase = await createClient();

  // 1. Ambil insight terakhir user.
  const { data: latestInsight, error: latestError } = await supabase
    .from('insights')
    .select('id, user_id, content, model, prompt_version, period_start, period_end, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestError) {
    throw new Error(`Gagal query insight terakhir: ${latestError.message}`);
  }

  if (latestInsight) {
    const insightTs = new Date(latestInsight.created_at).getTime();
    const twentyFourHoursAgoMs = Date.now() - 24 * 60 * 60 * 1000;
    const within24h = insightTs > twentyFourHoursAgoMs;

    // Apakah ada transaksi yang lebih baru dari insight ini?
    const { data: latestTx, error: txError } = await supabase
      .from('transactions')
      .select('created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (txError) {
      throw new Error(`Gagal query transaksi terakhir: ${txError.message}`);
    }

    const noNewTxSinceInsight =
      !latestTx || latestTx.created_at <= latestInsight.created_at;

    if (within24h && noNewTxSinceInsight) {
      return {
        allowed: false,
        cached: true,
        insight: latestInsight as Insight,
      };
    }
  }

  // 2. Daily cap.
  if ((await countInsightsToday(userId)) >= DAILY_INSIGHT_CAP) {
    return { allowed: false, cached: false, reason: 'daily_cap' };
  }

  // 3. Batas semua user.
  if (await jatahGlobalHabis()) {
    return { allowed: false, cached: false, reason: 'global_cap' };
  }

  return { allowed: true };
}
