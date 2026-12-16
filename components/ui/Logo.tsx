import { cn } from '@/lib/cn';

type LogoProps = {
  /** Sisi kotak logo dalam px. */
  size?: number;
  className?: string;
};

// Logo app: kotak brand dengan tiga bar naik dan panah. Bentuknya digambar
// ulang dari assets/icon-source.svg.
export function Logo({ size = 28, className }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={cn('block shrink-0', className)}
    >
      <rect width="100" height="100" rx="28.6" style={{ fill: 'var(--brand)' }} />
      <g
        fill="none"
        stroke="var(--on-brand)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="18" y="60" width="12" height="22" rx="2" fill="var(--on-brand)" stroke="none" />
        <rect x="44" y="46" width="12" height="36" rx="2" fill="var(--on-brand)" stroke="none" />
        <rect x="70" y="28" width="12" height="54" rx="2" fill="var(--on-brand)" stroke="none" />
        <path d="M20 50 L46 36 L72 22" />
        <path d="M62 22 L72 22 L72 32" />
      </g>
    </svg>
  );
}
