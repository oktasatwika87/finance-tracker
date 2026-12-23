'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { formatTanggalPendek } from '@/lib/format';
import { useWaktuRelatif } from '@/lib/use-waktu-relatif';

export type InsightRingkas = {
  content: string;
  created_at: string;
  period_start: string | null;
  period_end: string | null;
};

// Kartu Analisis ringkas: cuplikan analisis terakhir. Kalau belum pernah
// ada analisis, kartu ini nunjukin "Belum ada analisis.".
export function AnalisisRingkasCard({
  insight,
}: {
  insight: InsightRingkas | null;
}) {
  const waktu = useWaktuRelatif(insight?.created_at);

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
        <h2 className="flex-1 text-title">Analisis</h2>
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
      className="k-sentuh inline-flex h-(--control-s) items-center gap-1 rounded-control px-3 text-label font-semibold text-fg transition-colors hover:bg-surface-raised"
    >
      Buka analisis
      <Icon name="kanan" size={16} />
    </Link>
  );
}
