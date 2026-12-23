'use client';

import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { AnalysisPanel, type AnalysisState } from '@/components/ui/AnalysisPanel';
import { Card } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { formatPeriode } from '@/lib/format';
import {
  segarkanRiwayat,
  tambahTanpaDobel,
  type HalamanRiwayat,
} from '@/lib/insight-history';
import { exit as keluar, smooth, snappy } from '@/lib/motion';
import { useWaktuRelatif } from '@/lib/use-waktu-relatif';
import type { InsightQuota } from '@/lib/rate-limit';
import type { Insight } from '@/types';
import { InsightHistoryList, type ItemRiwayat } from './InsightHistoryList';

type Props = {
  insight: Insight | null;
  riwayat: HalamanRiwayat;
  quota: InsightQuota;
  activeDays: boolean[];
  txCount: number;
  minTx: number;
  zona: string;
  tahunIni: string;
};

// Isi respons POST /api/insights/generate yang dipakai di sini.
type Balasan = Partial<Insight> & {
  cached?: boolean;
  quota?: InsightQuota | null;
  currentTxCount?: number;
  activeDays?: boolean[];
  error?: string;
  reason?: string;
};

type Keadaan = {
  state: AnalysisState;
  insight: Insight | null;
  riwayat: { items: ItemRiwayat[]; nextBefore: string | null };
  quota: InsightQuota;
  activeDays: boolean[];
  txCount: number;
  /** Terisi kalau yang habis jatah semua pengguna. */
  pesanRamai?: string;
};

const KABAR: Partial<Record<AnalysisState, string>> = {
  loading: 'Analisis sedang dibuat',
  result: 'Analisis selesai',
  cached: 'Belum ada transaksi baru, hasil terakhir ditampilkan',
  limit: 'Jatah analisis hari ini sudah habis',
};

const KETERANGAN: { icon: IconName; teks: string }[] = [
  {
    icon: 'kalender',
    teks: 'Membaca transaksi 30 hari terakhir sampai hari ini, lalu membandingkannya dengan 30 hari sebelumnya.',
  },
  {
    icon: 'lihat',
    teks: 'Yang dikirim ke Gemini hanya ringkasan angka per kategori. Catatan di transaksi tidak ikut.',
  },
];

// Pasang hasil dari server. Kalau memang analisis lain, yang tadinya paling
// baru turun ke paling atas riwayat.
function gantiInsight(d: Keadaan, baru: Insight): Keadaan {
  const lama = d.insight;
  if (!lama || lama.id === baru.id) return { ...d, insight: baru };
  const turun: ItemRiwayat = { ...lama, masuk: { dari: 'atas', i: 0 } };
  return {
    ...d,
    insight: baru,
    riwayat: {
      ...d.riwayat,
      items: tambahTanpaDobel([turun], d.riwayat.items),
    },
  };
}

function keadaanAwal({
  insight,
  riwayat,
  quota,
  activeDays,
  txCount,
  minTx,
}: Props): Keadaan {
  return {
    state: txCount < minTx ? 'insufficient' : 'idle',
    insight,
    riwayat,
    quota,
    activeDays,
    txCount,
  };
}

// Isi halaman Analisis: panel, hasil terakhir, riwayat, kartu penjelasan.
export function AnalisisHalaman(props: Props) {
  const { minTx } = props;
  const router = useRouter();
  const [data, setData] = useState<Keadaan>(() => keadaanAwal(props));
  const fokus = useRef<HTMLDivElement>(null);

  // Transaksi ditambah dari tombol plus: data server ganti, jadi panelnya
  // balik ke awal. Hasil yang lagi tampil gak keganggu kalau datanya sama.
  const kunci = `${props.txCount}|${props.activeDays.map(Number).join('')}`;
  const [kunciLama, setKunciLama] = useState(kunci);
  if (kunci !== kunciLama && data.state !== 'loading') {
    setKunciLama(kunci);
    setData({
      ...keadaanAwal(props),
      riwayat: segarkanRiwayat(props.riwayat, data.riwayat, props.insight?.id),
    });
  }

  const waktu = useWaktuRelatif(data.insight?.created_at);
  const periode = formatPeriode(
    data.insight?.period_start,
    data.insight?.period_end,
  );

  const analisis = async () => {
    if (data.state === 'loading') return;
    // Tombolnya hilang waktu memuat, jadi fokus dipindah ke panel.
    fokus.current?.focus({ preventScroll: true });
    setData((d) => ({ ...d, state: 'loading' }));

    try {
      const res = await fetch('/api/insights/generate', { method: 'POST' });
      const isi = (await res.json()) as Balasan;

      setData((d) => {
        const baru = { ...d, quota: isi.quota ?? d.quota };
        if (res.status === 201 && isi.content) {
          return { ...gantiInsight(baru, isi as Insight), state: 'result' };
        }
        if (res.status === 200 && isi.cached) {
          return { ...gantiInsight(baru, isi as Insight), state: 'cached' };
        }
        if (res.status === 429) {
          return {
            ...baru,
            state: 'limit',
            pesanRamai: isi.reason === 'global_cap' ? isi.error : undefined,
          };
        }
        if (res.status === 400 && isi.currentTxCount != null) {
          return {
            ...baru,
            state: 'insufficient',
            txCount: isi.currentTxCount,
            activeDays: isi.activeDays ?? d.activeDays,
          };
        }
        return { ...baru, state: 'error' };
      });
      // Tanpa ini, balik ke sini lewat tombol back masih dapat hasil lama.
      if (isi.content) router.refresh();
    } catch {
      setData((d) => ({ ...d, state: 'error' }));
    }
  };

  const tambahRiwayat = (halaman: HalamanRiwayat) =>
    setData((d) => ({
      ...d,
      riwayat: {
        items: tambahTanpaDobel(
          d.riwayat.items,
          halaman.items.map(
            (x, i): ItemRiwayat => ({ ...x, masuk: { dari: 'bawah', i } }),
          ),
        ),
        nextBefore: halaman.nextBefore,
      },
    }));

  // Di state lain isinya sudah ada di panel, atau memang belum ada.
  const adaHasilLama =
    data.insight !== null &&
    ['idle', 'loading', 'insufficient', 'error'].includes(data.state);

  return (
    // Tinggi panel dan item riwayat berubah sendiri-sendiri. Satu grup bikin
    // kartu di bawahnya ikut bergeser, bukan loncat.
    <LayoutGroup>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <div
            ref={fokus}
            tabIndex={-1}
            className="k-enter min-w-0 rounded-card outline-none"
            style={{ '--i': 1 } as CSSProperties}
          >
            <AnalysisPanel
              state={data.state}
              text={data.insight?.content}
              createdLabel={waktu ?? undefined}
              period={periode}
              count={data.txCount}
              min={minTx}
              limit={data.quota.limit}
              pesanRamai={data.pesanRamai}
              activeDays={data.activeDays}
              onAnalyze={analisis}
              onRetry={analisis}
            />
            <p role="status" className="sr-only">
              {(data.state === 'limit' && data.pesanRamai) ||
                (KABAR[data.state] ?? '')}
            </p>
          </div>

          <AnimatePresence initial={false} mode="popLayout">
            {adaHasilLama ? (
              <motion.div
                key="hasil-terakhir"
                layout="position"
                transition={smooth}
                exit={{ opacity: 0, y: 12, transition: keluar }}
              >
                <div className="k-enter" style={{ '--i': 2 } as CSSProperties}>
                  <Card
                    title="Hasil terakhir"
                    action={
                      waktu ? (
                        <span className="text-caption text-fg-muted">{waktu}</span>
                      ) : null
                    }
                  >
                    <p className="max-w-[68ch] text-body text-fg">
                      {data.insight?.content}
                    </p>
                    {periode ? (
                      <p className="mt-3 text-caption text-fg-muted">{periode}</p>
                    ) : null}
                  </Card>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {data.riwayat.items.length > 0 ? (
            <div
              className="k-enter min-w-0"
              style={{ '--i': 3 } as CSSProperties}
            >
              <InsightHistoryList
                {...data.riwayat}
                onMuat={tambahRiwayat}
                zona={props.zona}
                tahunIni={props.tahunIni}
              />
            </div>
          ) : null}
        </div>

        <div className="min-w-0 lg:sticky lg:top-8 lg:col-span-4 lg:self-start">
          <motion.div layout="position" transition={smooth}>
            <div className="k-enter [--i:4] lg:[--i:2]">
              <TentangAnalisis quota={data.quota} />
            </div>
          </motion.div>
        </div>
      </div>
    </LayoutGroup>
  );
}

function TentangAnalisis({ quota }: { quota: InsightQuota }) {
  const { remaining, limit } = quota;
  const keterangan = [
    ...KETERANGAN,
    {
      icon: 'jam' as const,
      teks: `Kalau belum ada transaksi baru, hasil terakhir dipakai lagi sampai 24 jam dan tidak memakai jatah. Maksimal ${limit} analisis baru per hari.`,
    },
  ];

  return (
    <Card title="Tentang analisis">
      <div className="grid gap-2">
        <div className="flex justify-between gap-3 text-caption">
          <span className="text-fg-muted">Jatah hari ini</span>
          <span className="relative flex overflow-hidden font-semibold tabular-nums">
            Tersisa&nbsp;
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={remaining}
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '-100%' }}
                transition={snappy}
                className="inline-block"
              >
                {remaining}
              </motion.span>
            </AnimatePresence>
            &nbsp;dari {limit}
          </span>
        </div>

        <div
          role="img"
          aria-label={`Tersisa ${remaining} dari ${limit} analisis hari ini`}
          className="flex gap-1"
        >
          {Array.from({ length: limit }, (_, i) => (
            <span
              key={i}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken"
            >
              <span
                className="k-jatah block h-full rounded-full bg-brand"
                style={
                  {
                    '--d': i,
                    transform: `scaleX(${i < remaining ? 1 : 0})`,
                  } as CSSProperties
                }
              />
            </span>
          ))}
        </div>

        {remaining === 0 ? (
          <p className="k-mask text-caption text-fg-muted">
            <span className="k-naik">Jatah kembali besok.</span>
          </p>
        ) : null}
      </div>

      <ul className="mt-4 grid gap-3 border-t border-line pt-4">
        {keterangan.map((k) => (
          <li
            key={k.icon}
            className="grid grid-cols-[20px_minmax(0,1fr)] gap-3 text-caption text-fg-muted"
          >
            <Icon name={k.icon} size={20} />
            <span>{k.teks}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
