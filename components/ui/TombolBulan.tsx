import { IconButton } from './IconButton';

// Tombol pindah bulan: kecil di HP, versi berbingkai di desktop. Yang
// disembunyikan pembungkusnya, soalnya IconButton sudah bawa display sendiri.
export function TombolBulan({
  icon,
  label,
  disabled,
  sibuk,
  onClick,
}: {
  icon: 'kiri' | 'kanan';
  label: string;
  disabled?: boolean;
  /** Lagi menunggu data. Ketukan diabaikan, tapi fokusnya tetap di sini. */
  sibuk?: boolean;
  onClick: () => void;
}) {
  const props = {
    icon,
    label,
    disabled,
    'aria-disabled': sibuk || undefined,
    onClick,
  };
  return (
    <>
      <span className="grid lg:hidden">
        <IconButton {...props} size="s" />
      </span>
      <span className="hidden lg:grid">
        <IconButton {...props} variant="secondary" />
      </span>
    </>
  );
}
