'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { formatAngka } from '@/lib/format';
import { shake } from '@/lib/motion';
import { Icon } from './Icon';

export type AmountInputProps = {
  id?: string;
  /** Angka tanpa format; null = kosong. */
  value: number | null;
  onChange?: (value: number | null) => void;
  /** 'income' mewarnai angka dengan income. */
  type?: 'expense' | 'income';
  error?: string;
  label?: string;
  autoFocus?: boolean;
  /** Ganti nilainya untuk memicu getar. */
  shakeKey?: number;
  className?: string;
};

// Input nominal besar di tengah sheet. Hanya digit, maks. 12, tampilan
// id-ID. Lebar input diukur dari span bayangan supaya "Rp" nempel.
export function AmountInput({
  id = 'nominal',
  value,
  onChange,
  type = 'expense',
  error,
  label = 'Nominal',
  autoFocus = false,
  shakeKey,
  className,
}: AmountInputProps) {
  const [focus, setFocus] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const text = value ? formatAngka(value) : '';

  // Lebar input ikut isi teks yang tampil.
  useLayoutEffect(() => {
    const m = mirrorRef.current;
    const i = inputRef.current;
    if (!m || !i) return;
    i.style.width = `${Math.ceil(m.getBoundingClientRect().width) + 4}px`;
  }, [text]);

  useEffect(() => {
    if (shakeKey == null) return;
    shake(rowRef.current);
  }, [shakeKey]);

  return (
    <div className={cn('grid justify-items-center gap-2', className)}>
      <label htmlFor={id} className="text-label text-fg-muted">
        {label}
      </label>

      <div
        ref={rowRef}
        className="relative flex w-full max-w-full items-baseline justify-center gap-2"
      >
        <span className="text-heading font-semibold text-fg-muted">Rp</span>

        {/* Bayangan: mengukur lebar teks tanpa kelihatan. */}
        <span
          ref={mirrorRef}
          aria-hidden
          className="pointer-events-none invisible absolute left-0 top-0 whitespace-pre text-display font-semibold"
        >
          {text || '0'}
        </span>

        <input
          ref={inputRef}
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={text}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            const d = e.target.value
              .replace(/\D/g, '')
              .replace(/^0+/, '')
              .slice(0, 12);
            onChange?.(d ? Number(d) : null);
          }}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          className={cn(
            'min-w-[0.7em] max-w-full border-0 bg-transparent p-0 text-left text-display font-semibold tabular-nums outline-none',
            'placeholder:text-fg-subtle',
            'caret-brand',
            type === 'income' ? 'text-income' : 'text-fg',
          )}
        />
      </div>

      {/* Garis bawah tumbuh dari tengah saat fokus. */}
      <span
        aria-hidden
        className="relative block h-0.5 w-[min(280px,100%)] overflow-hidden rounded-[1px] bg-line-strong"
      >
        <span
          className={cn(
            'absolute inset-0 origin-center scale-x-0 bg-brand',
            'transition-transform duration-(--spring-smooth-dur) ease-(--spring-smooth)',
            'motion-reduce:transition-none',
            (focus || error) && 'scale-x-100',
            error && 'bg-danger',
          )}
        />
      </span>

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 text-caption text-danger"
        >
          <Icon name="peringatan" size={16} />
          {error}
        </p>
      ) : null}
    </div>
  );
}
