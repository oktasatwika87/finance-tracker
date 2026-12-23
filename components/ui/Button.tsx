import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'l' | 'm' | 's';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  /** L 52px buat tombol utama form, M 44px default, S 36px buat baris padat. */
  size?: ButtonSize;
  icon?: IconName;
  iconEnd?: IconName;
  /** Label disembunyikan, spinner muncul, lebar tetap. */
  loading?: boolean;
  block?: boolean;
};

// Tekan pegas snappy, warna ganti cepat. Warna hover cuma di perangkat yang
// punya hover, biar tidak nempel di HP setelah disentuh.
const VARIANT: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed',
  secondary:
    'bg-surface-raised border-line-strong text-fg hover:bg-surface-high',
  ghost: 'border-transparent bg-transparent text-fg hover:bg-surface-raised',
  destructive:
    'bg-surface-raised border-line-strong text-expense hover:bg-surface-high',
};

const SIZE: Record<ButtonSize, string> = {
  l: 'h-(--control-l) px-5 text-input font-semibold',
  m: 'h-(--control-m) px-4 text-body-strong',
  s: 'k-sentuh h-(--control-s) px-3 text-label font-semibold',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'm',
    icon,
    iconEnd,
    loading = false,
    disabled = false,
    block = false,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const iconSize = size === 's' ? 16 : 20;
  const gap = size === 's' ? 'gap-1.5' : 'gap-2';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'relative inline-flex items-center justify-center rounded-control',
        'border whitespace-nowrap select-none cursor-pointer',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear,border-color_var(--dur-instant)_linear,color_var(--dur-instant)_linear]',
        'active:scale-(--press-scale)',
        'motion-reduce:transition-colors',
        // Saat loading tombol tetap kelihatan hidup, jadi gaya disabled
        // cuma berlaku kalau bukan sedang memproses.
        loading
          ? 'cursor-progress'
          : cn(
              'disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:border-line disabled:text-fg-subtle',
              variant === 'ghost' && 'disabled:bg-transparent disabled:border-transparent',
            ),
        VARIANT[variant],
        SIZE[size],
        block && 'flex w-full',
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          'inline-flex items-center',
          'transition-opacity duration-(--dur-instant)',
          gap,
          loading && 'opacity-0',
        )}
      >
        {icon ? <Icon name={icon} size={iconSize} /> : null}
        {children != null ? <span>{children}</span> : null}
        {iconEnd ? <Icon name={iconEnd} size={iconSize} /> : null}
      </span>

      {loading ? (
        <span
          aria-hidden
          className="absolute inset-0 m-auto h-[18px] w-[18px] rounded-full border-2 border-current border-r-transparent k-spin"
        />
      ) : null}
    </button>
  );
});
