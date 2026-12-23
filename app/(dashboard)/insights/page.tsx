import type { CSSProperties, ReactNode } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getInsightQuota } from '@/lib/rate-limit';
import { getActiveDays } from '@/lib/insight-summary';
import { MIN_TX_FOR_INSIGHT } from '@/lib/insight-period';
import { BATAS_RIWAYAT, potongHalaman } from '@/lib/insight-history';
import { ambilInsight } from '@/lib/insight-history-data';
import { getTimezone, getToday } from '@/lib/date';
import { AnalisisHalaman } from '@/components/insights/AnalisisHalaman';

export const metadata = { title: 'Analisis' };

// Data awal halaman: insight terakhir, 10 riwayat setelahnya, sisa jatah,
// dan hari yang punya transaksi. RLS otomatis batasin ke data milik user yang login.
async function ambilData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  try {
    const [insights, quota, hari] = await Promise.all([
      // Satu buat Hasil terakhir, satu lagi buat tahu masih ada sisanya.
      ambilInsight(supabase, user.id, BATAS_RIWAYAT + 2),
      getInsightQuota(user.id),
      getActiveDays(),
    ]);
    return {
      insight: insights[0] ?? null,
      riwayat: potongHalaman(insights.slice(1), BATAS_RIWAYAT),
      quota,
      zona: getTimezone(),
      tahunIni: getToday().slice(0, 4),
      ...hari,
    };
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
