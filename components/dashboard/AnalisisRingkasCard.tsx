'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { formatTanggalPendek } from '@/lib/format';

export type InsightRingkas = {
  content: string;
  created_at: string;
  period_start: string | null;
  period_end: string | null;
};

// Intl.RelativeTimeFormat dengan locale Indonesia, style long
// ("1 jam lalu", "2 hari lagi"), lebih natural dari "1 jam yang lalu".
const relFmt = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

function relativeTime(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now();
  const absSec = Math.abs(diffMs) / 1000;

  // Pilih unit terbesar yang masih >= 1.
  if (absSec < 60) return relFmt.format(Math.round(diffMs / 1000), 'second');
  if (absSec < 3600) return relFmt.format(Math.round(diffMs / 60000), 'minute');
  if (absSec < 86400) return relFmt.format(Math.round(diffMs / 3600000), 'hour');
  if (absSec < 86400 * 30)
    return relFmt.format(Math.round(diffMs / 86400000), 'day');
  if (absSec < 86400 * 365)
    return relFmt.format(Math.round(diffMs / (86400000 * 30)), 'month');
  return relFmt.format(Math.round(diffMs / (86400000 * 365)), 'year');
}

// Kartu Analisis ringkas: cuplikan analisis terakhir. Kalau belum pernah
// ada analisis, kartu ini nunjukin "Belum ada analisis.".
//
// Waktu relatifnya dihitung setelah mount, biar render pertama client
// sama dengan server.
export function AnalisisRingkasCard({
  insight,
}: {
  insight: InsightRingkas | null;
}) {
  const [waktu, setWaktu] = useState<string | null>(null);

  useEffect(() => {
    if (!insight) return;
    // Ditunda sebentar, biar waktu relatifnya dihitung setelah mount.
    const timer = setTimeout(
      () => setWaktu(relativeTime(insight.created_at)),
      0,
    );
    return () => clearTimeout(timer);
  }, [insight]);

  const periode =
    insight?.period_start && insight.period_end
      ? `${formatTanggalPendek(insight.period_start)} – ${formatTanggalPendek(insight.period_end)}`
      : null;

  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
          <Icon name="analisis" size={18} />
        </span>
        <h3 className="flex-1 text-title">Analisis</h3>
        {waktu ? (
          <span className="text-caption text-fg-muted">{waktu}</span>
        ) : null}
      </div>

      {insight ? (
        <>
          <p className="line-clamp-3 text-body text-fg">{insight.content}</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-caption text-fg-muted">{periode}</span>
            <TautanBuka />
          </div>
        </>
      ) : (
        <>
          <p className="text-body text-fg-muted">Belum ada analisis.</p>
          <div className="mt-3 flex justify-end">
            <TautanBuka />
          </div>
        </>
      )}
    </Card>
  );
}

function TautanBuka() {
  return (
    <Link
      href="/insights"
      className="inline-flex h-(--control-s) items-center gap-1 rounded-control px-3 text-label font-semibold text-fg transition-colors hover:bg-surface-raised"
    >
      Buka analisis
      <Icon name="kanan" size={16} />
    </Link>
  );
}
