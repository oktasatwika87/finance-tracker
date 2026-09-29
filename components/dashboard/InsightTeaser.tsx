import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';

// Intl.RelativeTimeFormat dengan locale Indonesia, style long
// ("1 jam lalu", "2 hari lagi") — lebih natural dari "1 jam yang lalu".
const relFmt = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

function relativeTime(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now();
  const absSec = Math.abs(diffMs) / 1000;

  // Pilih unit terbesar yang masih ≥ 1.
  if (absSec < 60) return relFmt.format(Math.round(diffMs / 1000), 'second');
  if (absSec < 3600) return relFmt.format(Math.round(diffMs / 60000), 'minute');
  if (absSec < 86400) return relFmt.format(Math.round(diffMs / 3600000), 'hour');
  if (absSec < 86400 * 30)
    return relFmt.format(Math.round(diffMs / 86400000), 'day');
  if (absSec < 86400 * 365)
    return relFmt.format(Math.round(diffMs / (86400000 * 30)), 'month');
  return relFmt.format(Math.round(diffMs / (86400000 * 365)), 'year');
}

// "Insight terakhir" — kartu teaser di dashboard. Server component,
// langsung terima insight terakhir dari query parent (RLS sudah jalan).
// Border gradient statis, line-clamp 3 baris, link ke /insights.
//
// Output Gemini dirender sebagai plain text (React auto-escape). Tidak
// pernah pakai dangerouslySetInnerHTML.
export function InsightTeaser({
  insight,
  stagger,
  style,
}: {
  insight: {
    content: string;
    created_at: string;
  } | null;
  stagger?: string;
  style?: CSSProperties;
}) {
  const hasInsight = insight != null;

  return (
    <Card className={`relative overflow-hidden ${stagger ?? ''}`} style={style}>
      {/* Border gradient statis (statis → CSS, bukan animasi). */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-[20px] pointer-events-none"
        style={{
          padding: 1,
          background: 'var(--ai-gradient)',
          WebkitMask:
            'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          opacity: 0.7,
        }}
      />

      <div className="relative">
        <div className="flex items-center gap-2 text-[13px] text-fg-muted">
          <Sparkles className="w-3.5 h-3.5 text-fg" aria-hidden />
          {hasInsight ? 'Insight terakhir' : 'Analisis AI'}
        </div>

        {hasInsight ? (
          <>
            <p
              className="mt-2 text-sm text-fg leading-relaxed m-0"
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {insight.content}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[12px] text-fg-subtle">
                {relativeTime(insight.created_at)}
              </span>
              <Link
                href="/insights"
                className="text-[13px] text-fg hover:text-brand inline-flex items-center gap-1 transition-colors"
              >
                Lihat analisis
                <ArrowRight className="w-3.5 h-3.5" aria-hidden />
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-fg-muted leading-relaxed m-0">
              AI bisa ngasih ringkasan singkat tentang kebiasaan keuanganmu.
              Coba jalankan analisis pertamamu.
            </p>
            <Link
              href="/insights"
              className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-brand font-medium hover:underline"
            >
              Coba analisis AI pertamamu
              <ArrowRight className="w-3.5 h-3.5" aria-hidden />
            </Link>
          </>
        )}
      </div>
    </Card>
  );
}
