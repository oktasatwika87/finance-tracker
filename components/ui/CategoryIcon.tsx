import {
  getCategoryStyle,
  chipTintStyle,
  type CategoryStyle,
} from '@/lib/category-style';

// Chip lingkaran 40px: background warna kategori ±16% opacity, emoji di
// tengah. Dipakai di list, form, dan breakdown chart.
//
// Catatan: emoji "Tanpa Kategori" pakai 🏷️. Warna income semua hijau
// brand (lihat category-style.ts).
export function CategoryIcon({
  categoryName,
  type,
  size = 40,
  // Ring border tipis di sekitar chip untuk kategori netral (Tanpa
  // Kategori / Lainnya / custom) — kasih sedikit definisi tanpa
  // nge-rugi-kan efek warna di kategori lain.
  ring = false,
}: {
  categoryName: string | null;
  type: 'income' | 'expense' | null;
  size?: number;
  ring?: boolean;
}) {
  const style: CategoryStyle = getCategoryStyle(categoryName, type);
  const dim = `${size}px`;
  const fontSize = Math.round(size * 0.45);

  const isNeutral = style.colorVar === '--color-surface-raised';

  return (
    <span
      aria-hidden="true"
      className={[
        'inline-flex shrink-0 items-center justify-center rounded-full',
        ring || isNeutral ? 'border border-line' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        width: dim,
        height: dim,
        fontSize: `${fontSize}px`,
        lineHeight: 1,
        ...chipTintStyle(style.colorHex),
      }}
    >
      {style.emoji}
    </span>
  );
}
