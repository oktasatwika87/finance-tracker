import { getCategoryStyle, toneClass } from '@/lib/category-style';

// Chip lingkaran 40px: background nada kategori (cat-N-soft, brand-soft
// untuk pemasukan, surface-high untuk netral), emoji di tengah. Dipakai di
// list, form, dan breakdown chart.
//
// Catatan: emoji "Tanpa Kategori" pakai 🏷️.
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
  const style = getCategoryStyle(categoryName, type);
  const dim = `${size}px`;
  const fontSize = Math.round(size * 0.45);

  const isNeutral = style.tone === 'neutral';

  return (
    <span
      aria-hidden
      className={[
        'inline-flex shrink-0 items-center justify-center rounded-full',
        toneClass(style.tone),
        ring || isNeutral ? 'border border-line' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        width: dim,
        height: dim,
        fontSize: `${fontSize}px`,
        lineHeight: 1,
      }}
    >
      {style.emoji}
    </span>
  );
}
