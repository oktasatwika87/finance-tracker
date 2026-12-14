import type { CSSProperties, ReactNode } from 'react';
import { Illustration, type IllustrationName } from './Illustration';

type EmptyStateProps = {
  illustration?: IllustrationName;
  title: string;
  body?: string;
  /** Satu aksi saja, mis. tombol "Tambah transaksi". */
  action?: ReactNode;
  /** Lebar ilustrasi; tinggi 0,75 kali lebar. */
  size?: number;
};

// Isi pengganti saat belum ada data: ilustrasi, judul, satu kalimat, aksi.
export function EmptyState({
  illustration,
  title,
  body,
  action,
  size = 160,
}: EmptyStateProps) {
  return (
    <div className="grid justify-items-center gap-3 px-5 py-8 text-center">
      {illustration ? (
        <Illustration name={illustration} size={size} className="mb-2" />
      ) : null}

      <h3 className="k-mask text-title">
        <span className="k-mask__in">{title}</span>
      </h3>

      {body ? (
        <p
          className="k-enter max-w-[34ch] text-body text-fg-muted"
          style={{ '--i': 1 } as CSSProperties}
        >
          {body}
        </p>
      ) : null}

      {action ? (
        <div
          className="k-enter mt-2"
          style={{ '--i': 2 } as CSSProperties}
        >
          {action}
        </div>
      ) : null}
    </div>
  );
}
