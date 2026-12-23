import { cn } from '@/lib/cn';

type AvatarProps = {
  email?: string | null;
  /** Akun demo gak punya email, jadi inisialnya selalu D. */
  demo?: boolean;
  /** 32 di header dan sidebar, 44 di sheet akun. */
  size?: 32 | 44;
  className?: string;
};

// Inisial dari nama email, dua huruf pertama bagian sebelum '@'.
export function initials(email?: string | null): string {
  const nama = String(email ?? '').split('@')[0];
  const bagian = nama.split(/[._-]+/).filter(Boolean);
  return ((bagian[0] || '?')[0] + (bagian[1] ? bagian[1][0] : '')).toUpperCase();
}

// Avatar bulat berisi inisial email.
export function Avatar({ email, demo = false, size = 32, className }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full border border-line-strong',
        'bg-surface-high font-semibold tracking-[0.02em] text-fg',
        size === 44 ? 'h-11 w-11 text-[15px] leading-[22px]' : 'h-8 w-8 text-[12px] leading-4',
        className,
      )}
    >
      {demo ? 'D' : initials(email)}
    </span>
  );
}
