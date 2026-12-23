import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from './Icon';

type CardProps = HTMLAttributes<HTMLElement> & {
  children?: ReactNode;
  /** Judul kartu, tampil di kepala kartu. */
  title?: ReactNode;
  /** Ikon di sebelah judul. */
  icon?: IconName;
  /** Elemen di kanan judul, mis. tombol ghost kecil atau tautan. */
  action?: ReactNode;
  /** Kartu yang bisa diklik: hover naik ke surface-raised, ditekan 0,99. */
  interactive?: boolean;
  /** Elemen yang dipakai, default section. */
  as?: 'div' | 'section' | 'article' | 'aside';
};

// Wadah konten: surface, border hairline, radius 20, tanpa bayangan.
export function Card({
  children,
  title,
  icon,
  action,
  interactive = false,
  as: As = 'section',
  className,
  ...rest
}: CardProps) {
  const hasHead = title != null || action != null;

  return (
    <As
      tabIndex={interactive ? 0 : undefined}
      className={cn(
        'bg-surface text-fg rounded-card border border-line p-4 md:p-5',
        interactive &&
          cn(
            'cursor-pointer',
            'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear,border-color_var(--dur-instant)_linear]',
            'hover:bg-surface-raised hover:border-line-strong',
            'active:scale-(--press-scale-card)',
            'motion-reduce:transition-colors',
          ),
        className,
      )}
      {...rest}
    >
      {hasHead ? (
        <div className="flex items-center justify-between gap-3 min-h-8 mb-3">
          <h2 className="flex items-center gap-2 text-title">
            {icon ? (
              <Icon name={icon} size={18} className="text-fg-muted" />
            ) : null}
            {title}
          </h2>
          {action}
        </div>
      ) : null}
      {children}
    </As>
  );
}
