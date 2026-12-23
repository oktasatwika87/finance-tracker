'use client';

import { Icon } from '@/components/ui/Icon';
import { useTransactionSheet } from './TransactionSheetContext';

// Tombol tambah di tengah bottom nav.
export function AddButton() {
  const { openAdd, addButtonRef, tambahTerbuka } = useTransactionSheet();

  return (
    <button
      ref={addButtonRef}
      type="button"
      onClick={openAdd}
      aria-label="Tambah transaksi"
      aria-haspopup="dialog"
      aria-expanded={tambahTerbuka}
      className={[
        'k-tambah grid h-(--add-btn) w-(--add-btn) place-items-center rounded-control',
        'bg-brand text-on-brand',
        'transition-[scale_var(--spring-snappy-dur)_var(--spring-snappy),background-color_var(--dur-instant)_linear]',
        'hover:bg-brand-hover active:scale-(--press-scale) active:bg-brand-pressed',
        'motion-reduce:transition-colors',
      ].join(' ')}
    >
      <Icon name="tambah" size={24} />
    </button>
  );
}
