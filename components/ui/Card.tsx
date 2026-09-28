import type { ReactNode, HTMLAttributes } from 'react';

type CardProps = {
  children: ReactNode;
  // Varian interaktif: di desktop hover naik 2px + border line-strong.
  interactive?: boolean;
  // Padding lebih kecil di mobile biar muat di 360px.
  className?: string;
} & HTMLAttributes<HTMLDivElement>;

// Kartu standar. Mobile padding 16px, desktop 20px. Radius 20px, hairline
// border, inset highlight tipis biar kerasa "di atas" tanpa shadow tebal.
export function Card({
  children,
  interactive = false,
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      className={[
        'relative bg-surface text-fg rounded-[20px] border border-line p-4 md:p-5',
        'shadow-[inset_0_1px_0_rgb(255_255_255_0.04)]',
        interactive
          ? 'transition-[transform,border-color] duration-200 ease-[var(--ease-out)] md:hover:-translate-y-0.5 md:hover:border-line-strong'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
