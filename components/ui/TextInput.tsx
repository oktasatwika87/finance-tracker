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
  /** Ganti nilainya untuk memicu getar. Boleh angka atau objek. */
  shakeKey?: number | object;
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
            'flex h-(--control-l) items-center gap-2 rounded-control border pr-2 pl-4',
            'transition-[border-color_var(--dur-instant)_linear,box-shadow_var(--dur-instant)_linear]',
            'focus-within:ring-1',
            // Border dan latar saling meniadakan, jadi error selalu
            // kelihatan dan gak ketimpa kelas lain.
            error
              ? 'border-danger bg-surface-sunken focus-within:border-danger focus-within:ring-danger'
              : disabled
                ? 'border-line bg-surface'
                : 'border-line-strong bg-surface-sunken focus-within:border-brand focus-within:ring-brand [@media(hover:hover)]:hover:border-fg-subtle',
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
export const PasswordInput = forwardRef<HTMLInputElement, TextInputProps>(
  function PasswordInput(props, ref) {
    const [show, setShow] = useState(false);
    const internalRef = useRef<HTMLInputElement>(null);

    // Ref dari luar dan ref internal dipakai bareng, supaya tombol mata
    // tetep bisa memfokuskan field.
    const setRef = (node: HTMLInputElement | null) => {
      internalRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <TextInput
        {...props}
        ref={setRef}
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
              internalRef.current?.focus();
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
  },
);
