import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

type SkeletonProps = {
  className?: string;
  width?: number | string;
  height?: number | string;
  /** Nama token radius. Default xs, dipakai buat bar chart dan sel kisi. */
  radius?: 'xs' | 'inner' | 'control' | 'card' | 'full';
};

const RADIUS: Record<NonNullable<SkeletonProps['radius']>, string> = {
  xs: 'var(--radius-xs)',
  inner: 'var(--radius-inner)',
  control: 'var(--radius-control)',
  card: 'var(--radius-card)',
  full: 'var(--radius-full)',
};

// Placeholder yang denyut pelan lewat opacity. Nggak ada efek kilau atau
// gradient, bentuknya harus sama dengan isi aslinya.
export function Skeleton({
  className,
  width,
  height,
  radius = 'xs',
}: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn('block bg-surface-raised k-skeleton', className)}
      style={
        {
          width,
          height,
          borderRadius: RADIUS[radius],
        } as CSSProperties
      }
    />
  );
}
