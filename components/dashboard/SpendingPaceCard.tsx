'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Stat } from '@/components/ui/Stat';
import { puncakSumbu } from '@/lib/chart-axis';
import { cn } from '@/lib/cn';
import {
  formatBulan,
  formatRupiah,
  formatRupiahRingkas,
  formatTanggalPendek,
} from '@/lib/format';
import { getSpendingComparison, type SpendingPace } from '@/lib/spending-pace';

// Tinggi chart, garis bantu, dan titik sumbu X. Label tanggal di 1, 8,
// 15, 22, 29 sama di semua lebar layar.
const TINGGI = 220;
const ATAS = 28.5;
const BAWAH = 196.5;
const KIRI = 8;
const TIK = [1, 8, 15, 22, 29];

type Titik = { x: number; y: number };

// Garis halus: tiap titik dibelokkan pakai titik sebelum & sesudahnya,
// jadi kurvanya tidak patah-patah.
function jalurHalus(titik: Titik[]): string {
  if (titik.length === 0) return '';
  if (titik.length === 1) return `M${titik[0].x},${titik[0].y}`;

  let d = `M${titik[0].x},${titik[0].y}`;
  for (let i = 0; i < titik.length - 1; i++) {
    const p0 = titik[i - 1] ?? titik[i];
    const p1 = titik[i];
    const p2 = titik[i + 1];
    const p3 = titik[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
}

// Kartu utama: pengeluaran bulan ini dan grafik kumulatif bulan ini
// dibandingkan bulan lalu. Nilainya ikut geser kalau grafiknya digeser.
export function SpendingPaceCard({
  pace,
  today,
}: {
  pace: SpendingPace;
  today: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [lebar, setLebar] = useState(0);

  // Lebar chart diukur, biar titik dan teksnya pas sama artboard.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ukur = () => setLebar(el.clientWidth);
    ukur();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const jumlahHari = pace.points.length;
  const hariIni = Number(today.slice(8, 10));

  // Hari terakhir yang disentuh tetap diingat, biar garis bantunya memudar
  // di tempat waktu jari atau kursornya pergi.
  const [hariSentuh, setHariSentuh] = useState(hariIni);
  const [disentuh, setDisentuh] = useState(false);
  const hariAktif = disentuh ? hariSentuh : null;

  const maks = useMemo(() => {
    let maks = 0;
    for (const p of pace.points) {
      if (p.current != null) maks = Math.max(maks, p.current);
      if (p.previous != null) maks = Math.max(maks, p.previous);
    }
    return maks;
  }, [pace]);
  const atas = puncakSumbu(maks, 3);

  const x = (hari: number) =>
    KIRI + ((hari - 1) * (lebar - 2 * KIRI)) / Math.max(1, jumlahHari - 1);
  const y = (nilai: number) => BAWAH - (nilai / atas) * (BAWAH - ATAS);

  const titikIni = pace.points
    .filter((p) => p.current != null)
    .map((p) => ({ x: x(p.day), y: y(p.current as number) }));
  const titikLalu = pace.points
    .filter((p) => p.previous != null)
    .map((p) => ({ x: x(p.day), y: y(p.previous as number) }));

  const area =
    titikIni.length > 1
      ? `${jalurHalus(titikIni)} L${titikIni[titikIni.length - 1].x},${BAWAH} L${titikIni[0].x},${BAWAH} Z`
      : '';

  // Angka header ngikutin hari yang digeser, defaultnya hari ini.
  const hariTampil = Math.min(hariAktif ?? hariIni, hariIni);
  const { current, previous, matchedDay } = getSpendingComparison(
    pace,
    hariTampil,
  );
  const tanggalTampil = pace.points[hariTampil - 1]?.date ?? today;

  const adaBulanLalu = pace.prevMonthTotal > 0;
  const bulanLalu = formatBulan(
    `${pace.prevYear}-${String(pace.prevMonth).padStart(2, '0')}-01`,
  );
  const rentangLalu =
    matchedDay > 1 ? `1–${matchedDay} ${bulanLalu}` : `1 ${bulanLalu}`;

  const selisih = current - previous;
  const delta = !adaBulanLalu
    ? undefined
    : selisih < 0
      ? {
          direction: 'down' as const,
          text: `${formatRupiah(-selisih)} lebih hemat dari bulan lalu`,
        }
      : selisih > 0
        ? {
            direction: 'up' as const,
            text: `${formatRupiah(selisih)} lebih banyak dari bulan lalu`,
          }
        : { direction: 'same' as const, text: 'Sama dengan bulan lalu' };

  const catatan = `s.d. ${formatTanggalPendek(tanggalTampil)}${
    adaBulanLalu ? `, dibanding ${rentangLalu}` : ''
  }`;

  const geser = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (lebar <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const hari =
      Math.round(((px - KIRI) / (lebar - 2 * KIRI)) * (jumlahHari - 1)) + 1;
    setHariSentuh(Math.min(Math.max(hari, 1), hariIni));
    setDisentuh(true);
  };

  const nilaiTitikAktif = pace.points[(hariAktif ?? hariIni) - 1]?.current ?? 0;

  return (
    <Card>
      <Stat
        label="Pengeluaran bulan ini"
        value={current}
        size="l"
        delta={delta}
        note={catatan}
      />

      <div ref={wrapRef} className="relative mt-4 h-[220px] w-full">
        {lebar > 0 ? (
          <svg
            width={lebar}
            height={TINGGI}
            viewBox={`0 0 ${lebar} ${TINGGI}`}
            className="block touch-pan-y"
            aria-hidden="true"
            onPointerMove={geser}
            onPointerLeave={() => setDisentuh(false)}
            onPointerCancel={() => setDisentuh(false)}
          >
            <g strokeWidth="1" stroke="var(--grid)">
              {[0, 1, 2, 3].map((k) => {
                const yy = BAWAH - (k / 3) * (BAWAH - ATAS);
                return <line key={k} x1="0" x2={lebar} y1={yy} y2={yy} />;
              })}
            </g>

            <g fill="var(--fg-muted)" fontSize="12">
              {(maks > 0 ? [1, 2, 3] : []).map((k) => {
                const yy = BAWAH - (k / 3) * (BAWAH - ATAS);
                return (
                  <text key={k} x="0" y={yy - 6}>
                    {formatRupiahRingkas((k / 3) * atas)}
                  </text>
                );
              })}
              {TIK.filter((d) => d <= jumlahHari).map((d) => (
                <text key={d} x={x(d)} y="214" textAnchor="middle">
                  {d}
                </text>
              ))}
            </g>

            {titikLalu.length > 1 ? (
              <path
                d={jalurHalus(titikLalu)}
                fill="none"
                stroke="var(--fg-subtle)"
                strokeWidth="2"
                strokeDasharray="4 4"
                className="k-chart-lama"
              />
            ) : null}

            {area ? (
              <path
                d={area}
                fill="var(--brand)"
                fillOpacity="0.12"
                className="k-chart-masuk"
              />
            ) : null}

            {titikIni.length > 1 ? (
              <path
                d={jalurHalus(titikIni)}
                fill="none"
                stroke="var(--brand)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="1"
                className="k-chart-draw"
              />
            ) : null}

            <line
              x1={x(hariSentuh)}
              x2={x(hariSentuh)}
              y1={ATAS}
              y2={BAWAH}
              stroke="var(--line-strong)"
              strokeWidth="1"
              className={cn('k-bantu', disentuh && 'is-aktif')}
            />

            {hariAktif != null ? (
              <circle
                cx={x(hariAktif)}
                cy={y(nilaiTitikAktif)}
                r="5"
                fill="var(--brand)"
                stroke="var(--surface)"
                strokeWidth="2"
              />
            ) : null}

            {/* Titik hari ini muncul sekali, tanpa denyut. Kelasnya tetap,
                biar geraknya gak keulang tiap chart selesai disentuh. */}
            <circle
              className="k-dot-in"
              opacity={hariAktif != null ? 0 : 1}
              cx={x(hariIni)}
              cy={y(pace.points[hariIni - 1]?.current ?? 0)}
              r="5"
              fill="var(--brand)"
              stroke="var(--surface)"
              strokeWidth="2"
            />
          </svg>
        ) : null}

        {/* Tanggal di atas garis bantu, desktop saja. Mundurnya seporsi
            dengan posisinya, jadi gak pernah keluar dari chart. */}
        {lebar > 0 ? (
          <span
            aria-hidden
            className={cn(
              'k-bantu pointer-events-none absolute top-0 left-0 hidden rounded-inner border border-line-strong bg-surface-high px-2 py-0.5 text-caption whitespace-nowrap text-fg lg:block',
              disentuh && 'is-aktif',
            )}
            style={{
              transform: `translateX(${x(hariSentuh)}px) translateX(-${(x(hariSentuh) / lebar) * 100}%)`,
            }}
          >
            {formatTanggalPendek(pace.points[hariSentuh - 1]?.date ?? today)}
          </span>
        ) : null}
      </div>

      <p className="sr-only">
        Pengeluaran kumulatif s.d. {formatTanggalPendek(tanggalTampil)}{' '}
        {formatRupiah(current)}
        {adaBulanLalu
          ? `. Pada ${rentangLalu} ${formatRupiah(previous)}. Total ${bulanLalu} ${formatRupiah(pace.prevMonthTotal)}.`
          : '.'}
      </p>

      <div className="mt-3 flex items-center gap-4 text-caption text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-4 rounded-full bg-brand" />
          Bulan ini
        </span>
        {adaBulanLalu ? (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="w-4 border-t-2 border-dashed border-fg-subtle" />
            Bulan lalu
          </span>
        ) : null}
      </div>
    </Card>
  );
}
