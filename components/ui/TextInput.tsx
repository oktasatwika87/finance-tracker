'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { shake, snappy } from '@/lib/motion';
import { Icon, type IconName } from './Icon';

export type TextInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size'
> & {
  id: string;
  label?: string;
  hint?: string;
  error?: string;
  /** Ikon di kiri field. */
  icon?: IconName;
  /** Elemen di ujung kanan field, mis. tombol tampilkan kata sandi. */
  end?: ReactNode;
  /** Ganti nilainya untuk memicu getar. */
  shakeKey?: number;
};

// Field teks 52px: label di atas, isi surface-sunken, border 1px
// line-strong. Fokus bikin border brand + ring 1px (total 2px).
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  function TextInput(
    {
      id,
      label,
      hint,
      error,
      icon,
      end,
      shakeKey,
      disabled = false,
      className,
      ...rest
    },
    ref,
  ) {
    const fieldRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (shakeKey == null) return;
      shake(fieldRef.current);
    }, [shakeKey]);

    const describedBy = error
      ? `${id}-error`
      : hint
        ? `${id}-hint`
        : undefined;

    return (
      <div className={cn('grid content-start gap-2', className)}>
        {label ? (
          <label htmlFor={id} className="text-label text-fg-muted">
            {label}
          </label>
        ) : null}

        <div
          ref={fieldRef}
          className={cn(
            'flex h-(--control-l) items-center gap-2 rounded-control border border-line-strong bg-surface-sunken pr-2 pl-4',
            'transition-[border-color_var(--dur-instant)_linear,box-shadow_var(--dur-instant)_linear]',
            'focus-within:border-brand focus-within:ring-1 focus-within:ring-brand',
            '[@media(hover:hover)]:hover:border-fg-subtle',
            error && 'border-danger focus-within:border-danger focus-within:ring-danger',
            disabled && 'border-line bg-surface',
          )}
        >
          {icon ? <Icon name={icon} size={20} className="text-fg-muted" /> : null}

          <input
            ref={ref}
            id={id}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className="h-full min-w-0 flex-1 bg-transparent pr-2 text-input text-fg outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed disabled:text-fg-subtle"
            {...rest}
          />

          {end}
        </div>

        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="flex items-center gap-1.5 text-caption text-danger"
          >
            <Icon name="peringatan" size={16} />
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="text-caption text-fg-muted">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

// Field kata sandi. Tombol lihat/sembunyikan di ujung kanan field; fokus
// tetap di field setelah tombol ditekan.
export function PasswordInput(props: TextInputProps) {
  const [show, setShow] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <TextInput
      {...props}
      ref={inputRef}
      type={show ? 'text' : 'password'}
      autoComplete={props.autoComplete ?? 'current-password'}
      end={
        <button
          type="button"
          aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          aria-pressed={show}
          // Mousedown dicegat supaya fokus gak pindah ke tombol, kursor
          // tetap di dalam field.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setShow((v) => !v);
            inputRef.current?.focus();
          }}
          className="grid size-9 shrink-0 place-items-center rounded-inner text-fg-muted transition-colors duration-(--dur-instant) [@media(hover:hover)]:hover:bg-surface-raised [@media(hover:hover)]:hover:text-fg"
        >
          <motion.span
            key={show ? 'sembunyi' : 'lihat'}
            initial={{ y: show ? -8 : 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={snappy}
            className="block"
          >
            <Icon name={show ? 'sembunyi' : 'lihat'} size={20} />
          </motion.span>
        </button>
      }
    />
  );
}
