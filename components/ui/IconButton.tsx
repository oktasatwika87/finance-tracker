import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from './Icon';

export type IconButtonVariant = 'ghost' | 'secondary';
export type IconButtonSize = 'm' | 's';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconName;
  /** Wajib: jadi aria-label sekaligus tooltip. */
  label: string;
  variant?: IconButtonVariant;
  /** M 44px default, S 36px buat baris padat. */
  size?: IconButtonSize;
};

const VARIANT: Record<IconButtonVariant, string> = {
  ghost: 'border-transparent bg-transparent text-fg-muted hover:bg-surface-raised hover:text-fg',
  secondary:
    'bg-surface-raised border-line-strong text-fg hover:bg-surface-high',
};

const SIZE: Record<IconButtonSize, string> = {
  m: 'h-(--control-m) w-(--control-m)',
  s: 'k-sentuh h-(--control-s) w-(--control-s)',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { icon, label, variant = 'ghost', size = 'm', className, type = 'button', ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        className={cn(
          'inline-grid place-items-center shrink-0 rounded-control',
          'border cursor-pointer',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear,border-color_var(--dur-instant)_linear,color_var(--dur-instant)_linear]',
          'active:scale-(--press-scale)',
          'motion-reduce:transition-colors',
          'disabled:cursor-not-allowed disabled:text-fg-subtle disabled:bg-transparent',
          VARIANT[variant],
          SIZE[size],
          className,
        )}
        {...rest}
      >
        <Icon name={icon} size={size === 's' ? 18 : 20} />
      </button>
    );
  },
);
