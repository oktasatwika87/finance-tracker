import type { CSSProperties, ReactNode } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getInsightQuota } from '@/lib/rate-limit';
import { getActiveDays } from '@/lib/insight-summary';
import { MIN_TX_FOR_INSIGHT } from '@/lib/insight-period';
import { AnalisisHalaman } from '@/components/insights/AnalisisHalaman';
import type { Insight } from '@/types';

export const metadata = { title: 'Analisis' };

// Data awal halaman: insight terakhir, sisa jatah, dan hari yang punya
// transaksi. RLS otomatis batasin ke data milik user yang login.
async function ambilData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  try {
    const [terakhir, quota, hari] = await Promise.all([
      supabase
        .from('insights')
        .select(
          'id, user_id, content, model, prompt_version, period_start, period_end, created_at',
        )
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      getInsightQuota(user.id),
      getActiveDays(),
    ]);
    if (terakhir.error) throw new Error(terakhir.error.message);

    return { insight: terakhir.data as Insight | null, quota, ...hari };
  } catch (err) {
    console.error('Gagal memuat halaman analisis', err);
    return null;
  }
}

export default async function InsightsPage() {
  const data = await ambilData();

  return (
    <Halaman>
      {data ? (
        <AnalisisHalaman {...data} minTx={MIN_TX_FOR_INSIGHT} />
      ) : (
        <p role="alert" className="text-body text-expense">
          Gagal memuat data. Coba muat ulang halaman.
        </p>
      )}
    </Halaman>
  );
}

function Halaman({ children }: { children: ReactNode }) {
  return (
    <div className="px-4 py-4 md:px-8 md:pt-8 md:pb-12">
      <header
        className="k-enter-left mb-4 grid gap-1 md:mb-6"
        style={{ '--i': 0 } as CSSProperties}
      >
        <h1 className="text-heading">Analisis</h1>
        <p className="text-caption text-fg-muted">
          30 hari terakhir dibanding 30 hari sebelumnya
        </p>
      </header>
      {children}
    </div>
  );
}
