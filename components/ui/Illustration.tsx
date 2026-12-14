import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type IllustrationName =
  | 'dompet'
  | 'struk'
  | 'amplop'
  | 'jampasir'
  | 'colokan'
  | 'target';

type IllustrationProps = {
  name: IllustrationName;
  /** Lebar px; tinggi 0,75 kali lebar. */
  size?: number;
  /** false = frame poster tanpa gerak. */
  play?: boolean;
  /** Isi kalau ilustrasi membawa makna; kosong = dekoratif. */
  title?: string;
  className?: string;
};

// Isi solid dari token permukaan, garis dari fg-muted.
const isi = (warna: string) => ({ fill: `var(--${warna})` });
const pekat = (warna: string) => ({
  fill: `var(--${warna})`,
  stroke: 'none',
});

// Bentuk dasar tiap ilustrasi. Semuanya di kanvas 160 kali 120.
function Dompet() {
  return (
    <g className="ill-wallet">
      <rect x="30" y="44" width="100" height="58" rx="10" style={isi('surface-sunken')} />
      <g className="ill-coin-x">
        <g className="ill-coin-y">
          <g className="ill-coin-spin" style={{ transformOrigin: '142px 18px' }}>
            <circle cx="142" cy="18" r="11" style={isi('warning')} />
            <circle cx="142" cy="18" r="5.5" style={{ stroke: 'var(--cat-4)' }} />
          </g>
        </g>
      </g>
      <rect x="30" y="58" width="100" height="44" rx="10" style={isi('surface-raised')} />
      <path d="M44 88h20" />
      <g className="ill-flap" transform="rotate(-14)" style={{ transformOrigin: '32px 46px' }}>
        <rect x="30" y="44" width="100" height="26" rx="10" style={isi('surface-high')} />
        <circle cx="116" cy="57" r="4" style={isi('brand')} />
      </g>
    </g>
  );
}

function Struk({ uid }: { uid: string }) {
  const baris = (d: string, i: number, brand = false) => (
    <path
      key={d}
      className="ill-line"
      pathLength="1"
      d={d}
      style={
        {
          ...(brand ? { stroke: 'var(--brand)' } : null),
          '--d': i,
        } as CSSProperties
      }
    />
  );

  return (
    <>
      <defs>
        <clipPath id={`${uid}c`}>
          <rect x="0" y="30" width="160" height="90" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}c)`}>
        <g className="ill-receipt">
          <path
            d="M48 30H112V98L106.67 103L101.33 98L96 103L90.67 98L85.33 103L80 98L74.67 103L69.33 98L64 103L58.67 98L53.33 103L48 98Z"
            style={isi('surface-raised')}
          />
          {baris('M58 46h28', 0)}
          {baris('M58 56h44', 1)}
          {baris('M58 64h36', 2)}
          {baris('M58 72h40', 3)}
          <path className="ill-dash" d="M58 81h44" strokeDasharray="2 4" />
          {baris('M58 90h16', 4, true)}
          {baris('M86 90h16', 5, true)}
        </g>
        <rect x="34" y="22" width="92" height="14" rx="7" style={isi('surface-high')} />
        <path d="M46 30h68" style={{ stroke: 'var(--canvas)', strokeWidth: 3 }} />
      </g>
    </>
  );
}

function Amplop({ uid }: { uid: string }) {
  const jalur = 'M84 76C96 74 110 58 120 36';

  return (
    <>
      <defs>
        <mask
          id={`${uid}m`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="160"
          height="120"
        >
          <path
            className="ill-trail-draw"
            d={jalur}
            pathLength="1"
            style={{ stroke: '#ffffff', strokeWidth: 6, fill: 'none' }}
          />
        </mask>
      </defs>
      <g className="ill-trail" opacity="0">
        <path d={jalur} mask={`url(#${uid}m)`} strokeDasharray="2 5" />
      </g>
      <g className="ill-env-x">
        <g className="ill-env-y">
          <g className="ill-env-s" style={{ transformOrigin: '80px 73px' }}>
            <rect x="40" y="48" width="80" height="50" rx="6" style={isi('surface-sunken')} />
            <g className="ill-flap-back" opacity="0" style={{ transformOrigin: '80px 49px' }}>
              <path d="M42 49L80 22L118 49Z" style={isi('surface-high')} />
            </g>
            <g className="ill-letter" transform="translate(0 30)">
              <rect x="52" y="30" width="56" height="38" rx="4" style={isi('surface-high')} />
              <path d="M60 40h24" style={{ stroke: 'var(--brand)' }} />
              <path d="M60 48h40" />
              <path d="M60 56h30" />
            </g>
            <rect x="40" y="56" width="80" height="42" rx="6" style={isi('surface-raised')} />
            <path d="M42 96L74 72M118 96L86 72" />
            <g className="ill-flap-front" style={{ transformOrigin: '80px 49px' }}>
              <path d="M42 49L80 78L118 49Z" style={isi('surface-high')} />
              <circle cx="80" cy="70" r="4" style={isi('brand')} />
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

const TUMPUK = 'M63 94C65 85 72 80 80 78C88 80 95 85 97 94Z';
const ATAS = 'M97 26C95 35 88 40 80 42C72 40 65 35 63 26Z';

function JamPasir() {
  return (
    <>
      <g className="ill-hg-rot" style={{ transformOrigin: '80px 60px' }}>
        <path
          d="M60 24C60 44 74 52 78 60C74 68 60 76 60 96H100C100 76 86 68 82 60C86 52 100 44 100 24Z"
          style={isi('surface-raised')}
        />
        <g className="ill-sand-rot" opacity="0">
          <path d={TUMPUK} style={pekat('warning')} />
        </g>
        <rect x="54" y="16" width="52" height="8" rx="4" style={isi('surface-high')} />
        <rect x="54" y="96" width="52" height="8" rx="4" style={isi('surface-high')} />
      </g>
      <g className="ill-sand-top" transform="scale(1 0.5)" style={{ transformOrigin: '80px 42px' }}>
        <path d={ATAS} style={pekat('warning')} />
      </g>
      <path
        className="ill-stream"
        d="M80 61V92"
        strokeDasharray="2 4"
        style={{ stroke: 'var(--warning)' }}
      />
      <g className="ill-sand-bot" transform="scale(1 0.5)" style={{ transformOrigin: '80px 94px' }}>
        <path d={TUMPUK} style={pekat('warning')} />
      </g>
    </>
  );
}

function Colokan() {
  return (
    <>
      <g className="ill-plug">
        <path d="M68 56H82M68 66H82" />
        <path d="M110 61C126 61 132 98 166 98" />
        <rect x="82" y="47" width="28" height="28" rx="8" style={isi('surface-high')} />
      </g>
      <rect x="18" y="40" width="40" height="42" rx="10" style={isi('surface-raised')} />
      <circle cx="32" cy="61" r="2.5" style={isi('canvas')} />
      <circle cx="44" cy="61" r="2.5" style={isi('canvas')} />
      <path
        className="ill-spark"
        pathLength="1"
        d="M63 45l3-6 2 4 3-7"
        style={{ stroke: 'var(--warning)', '--d': 0 } as CSSProperties}
      />
      <path
        className="ill-spark"
        pathLength="1"
        d="M63 77l3 6 2-4 3 7"
        style={{ stroke: 'var(--warning)', '--d': 1 } as CSSProperties}
      />
    </>
  );
}

function Target() {
  return (
    <>
      <path d="M24 96h112" />
      <path
        className="ill-bar"
        d="M40 96V66a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v30z"
        style={{ ...isi('surface-high'), '--d': 0 } as CSSProperties}
      />
      <path
        className="ill-bar"
        d="M70 96V52a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v44z"
        style={{ ...isi('surface-high'), '--d': 1 } as CSSProperties}
      />
      <path
        className="ill-bar"
        d="M100 96V60a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v36z"
        style={{ ...pekat('brand'), '--d': 2 } as CSSProperties}
      />
      <path className="ill-target" d="M28 40h104" strokeDasharray="4 4" />
      <circle
        className="ill-ring"
        pathLength="1"
        cx="126"
        cy="22"
        r="12"
        transform="rotate(-90 126 22)"
        style={{ stroke: 'var(--brand)' }}
      />
      <path
        className="ill-check"
        pathLength="1"
        d="M120.5 22.5l3.75 3.75 7-8"
        style={{ stroke: 'var(--brand)' }}
      />
    </>
  );
}

// Set ilustrasi. Tiap gambar punya geometri dan gerak sendiri.
const ILUSTRASI: Record<IllustrationName, (uid: string) => ReactNode> = {
  dompet: () => <Dompet />,
  struk: (uid) => <Struk uid={uid} />,
  amplop: (uid) => <Amplop uid={uid} />,
  jampasir: () => <JamPasir />,
  colokan: () => <Colokan />,
  target: () => <Target />,
};

// Gambar garis di kanvas 160 kali 120. Ukuran dikunci supaya layout tidak loncat.
export function Illustration({
  name,
  size = 160,
  play = true,
  title,
  className,
}: IllustrationProps) {
  const uid = `ill${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const gambar = ILUSTRASI[name];

  if (!gambar) return null;

  return (
    <svg
      className={cn('k-ill', play && 'is-play', className)}
      width={size}
      height={Math.round(size * 0.75)}
      viewBox="0 0 160 120"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <g
        fill="none"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ stroke: 'var(--fg-muted)' }}
      >
        {gambar(uid)}
      </g>
    </svg>
  );
}
