import type { SVGAttributes } from 'react';
import { cn } from '@/lib/cn';

export type IconName =
  | 'beranda'
  | 'transaksi'
  | 'analisis'
  | 'anggaran'
  | 'akun'
  | 'tambah'
  | 'hapus'
  | 'ubah'
  | 'urungkan'
  | 'putar'
  | 'centang'
  | 'tutup'
  | 'kiri'
  | 'kanan'
  | 'bawah'
  | 'kalender'
  | 'cari'
  | 'filter'
  | 'keluar'
  | 'naik'
  | 'turun'
  | 'jam'
  | 'info'
  | 'peringatan'
  | 'lihat'
  | 'sembunyi'
  | 'lainnya';

// Lingkaran penuh ditulis sebagai satu path, biar garisnya nempel sama-sama.
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

// Persegi panjang dengan sudut membulat.
const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}` +
  `a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}` +
  `v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

const ICONS: Record<IconName, string[]> = {
  beranda: [
    'M4.5 10.2 12 4l7.5 6.2V19a1.2 1.2 0 0 1-1.2 1.2h-3.8v-5.4h-5v5.4H5.7A1.2 1.2 0 0 1 4.5 19z',
  ],
  transaksi: [
    'M9 7h10.5',
    'M9 12h10.5',
    'M9 17h10.5',
    'M4.75 7h.01',
    'M4.75 12h.01',
    'M4.75 17h.01',
  ],
  analisis: [
    circle(10.5, 10.5, 6.75),
    'M15.5 15.5 20 20',
    'M8 12.75v-1.5',
    'M10.5 12.75v-4.5',
    'M13 12.75v-3',
  ],
  anggaran: ['M4.5 17a7.5 7.5 0 1 1 15 0', 'M12 17l3.25-4.25', 'M4.5 20h15'],
  akun: [circle(12, 8.5, 3.5), 'M5.5 19.5c.9-3.3 3.4-5 6.5-5s5.6 1.7 6.5 5'],
  tambah: ['M12 5v14', 'M5 12h14'],
  hapus: [
    'M4.5 7h15',
    'M9.75 7V5.25h4.5V7',
    'M6.5 7l.75 11.6a1.5 1.5 0 0 0 1.5 1.4h6.5a1.5 1.5 0 0 0 1.5-1.4L17.5 7',
    'M10.25 11v5',
    'M13.75 11v5',
  ],
  ubah: [
    'M5 19l.9-3.7L15.6 5.6a2 2 0 0 1 2.8 2.8l-9.7 9.7z',
    'M13.75 7.5l2.75 2.75',
  ],
  urungkan: ['M9 13.5 4.5 9 9 4.5', 'M4.5 9h10a5 5 0 0 1 0 10H11'],
  putar: ['M19.25 12a7.25 7.25 0 1 1-2.12-5.13', 'M19.25 4.75v4.5h-4.5'],
  centang: ['M5 12.5l4.25 4.25L19 7'],
  tutup: ['M6.5 6.5l11 11', 'M17.5 6.5l-11 11'],
  kiri: ['M14.5 6l-6 6 6 6'],
  kanan: ['M9.5 6l6 6-6 6'],
  bawah: ['M6 9.5l6 6 6-6'],
  kalender: [
    roundRect(4, 5.5, 16, 14.5, 2.5),
    'M4 10h16',
    'M8.5 3.5V7',
    'M15.5 3.5V7',
  ],
  cari: [circle(11, 11, 6.5), 'M16 16l4 4'],
  filter: ['M4.5 7h15', 'M7.5 12h9', 'M10.5 17h3'],
  keluar: [
    'M10 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H10',
    'M15 8l4 4-4 4',
    'M19 12H9.5',
  ],
  naik: ['M7 17 17 7', 'M9.5 7H17v7.5'],
  turun: ['M7 7l10 10', 'M17 9.5V17H9.5'],
  jam: [circle(12, 12, 8), 'M12 7.75V12l2.75 2.75'],
  info: [circle(12, 12, 8), 'M12 11v5', 'M12 8h.01'],
  peringatan: [
    'M10.3 4.9a2 2 0 0 1 3.4 0l6.5 11.3a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3z',
    'M12 10v3.5',
    'M12 16.25h.01',
  ],
  lihat: [
    'M2.75 12S6 5.75 12 5.75 21.25 12 21.25 12 18 18.25 12 18.25 2.75 12 2.75 12z',
    circle(12, 12, 2.75),
  ],
  sembunyi: [
    'M2.75 12S6 5.75 12 5.75 21.25 12 21.25 12 18 18.25 12 18.25 2.75 12 2.75 12z',
    circle(12, 12, 2.75),
    'M4.5 4.5l15 15',
  ],
  lainnya: ['M6 12h.01', 'M12 12h.01', 'M18 12h.01'],
};

type IconProps = Omit<SVGAttributes<SVGSVGElement>, 'name'> & {
  name: IconName;
  /** 16 di chip dan tombol kecil, 20 default, 24 di nav. */
  size?: number;
  /** Isi kalau ikon berdiri sendiri tanpa teks. */
  title?: string;
};

// Set ikon garis sendiri: grid 24, stroke 1,75, ujung bulat, currentColor.
export function Icon({ name, size = 20, title, className, ...rest }: IconProps) {
  const paths = ICONS[name];
  if (!paths) return null;

  // Titik "lainnya" dibuat lebih tebal biar kebaca di ukuran kecil.
  const strokeWidth = name === 'lainnya' ? 2.5 : 1.75;

  return (
    <svg
      className={cn('block shrink-0', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
