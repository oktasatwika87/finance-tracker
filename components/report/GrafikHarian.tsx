import { puncakSumbu } from '@/lib/chart-axis';
import {
  formatDay,
  formatRentang,
  formatRupiah,
  formatRupiahRingkas,
} from '@/lib/format';
import type { Recap } from '@/lib/recap';

const LEBAR = 327;
const KIRI = 44;
const ATAS = 8.5;
const DASAR = 130.5;
const TEMPAT = 31;
const TIK = [1, 8, 15, 22, 29];
const GARIS = 4;
const LEBAR_BAR = 5;

const TINGGI = DASAR - ATAS;
const PER_HARI = (LEBAR - KIRI) / TEMPAT;
const tengah = (hari: number) => KIRI + (hari - 0.5) * PER_HARI;

// Bar pengeluaran per tanggal versi cetak: SVG diam, digambar di server.
export function GrafikHarian({ rekap }: { rekap: Recap }) {
  const { daily, dailyAverage, biggestDay } = rekap;
  const maks = daily.reduce((m, d) => Math.max(m, d.expense ?? 0), 0);
  const atas = puncakSumbu(maks, GARIS);
  const y = (nilai: number) => DASAR - (nilai / atas) * TINGGI;

  return (
    <svg
      viewBox={`0 0 ${LEBAR} 150`}
      role="img"
      aria-label={
        `Pengeluaran per hari ${formatRentang(rekap.start, rekap.end)}, ` +
        `rata-rata ${formatRupiah(dailyAverage)}` +
        (biggestDay
          ? `, terbesar ${formatDay(biggestDay.date)} ${formatRupiah(biggestDay.expense)}`
          : '')
      }
      className="block h-auto w-full max-w-[420px]"
    >
      {Array.from({ length: GARIS + 1 }, (_, k) => {
        const tinggi = DASAR - (k / GARIS) * TINGGI;
        return (
          <g key={k}>
            <path d={`M${KIRI} ${tinggi}H${LEBAR}`} stroke="#ddd" />
            {k > 0 ? (
              <text x="0" y={tinggi + 3.5} fill="#555" fontSize="11">
                {formatRupiahRingkas((k / GARIS) * atas)}
              </text>
            ) : null}
          </g>
        );
      })}

      {TIK.filter((d) => d <= daily.length).map((d) => (
        <text
          key={d}
          x={tengah(d)}
          y="146"
          fill="#555"
          fontSize="11"
          textAnchor="middle"
        >
          {d}
        </text>
      ))}

      {daily.map(({ day, expense }) =>
        expense ? (
          <rect
            key={day}
            x={tengah(day) - LEBAR_BAR / 2}
            y={y(expense)}
            width={LEBAR_BAR}
            height={DASAR - y(expense)}
            fill="#555"
          />
        ) : null,
      )}

      <path
        d={`M${KIRI} ${y(dailyAverage)}H${LEBAR}`}
        stroke="#767676"
        strokeDasharray="4 3"
      />
    </svg>
  );
}
