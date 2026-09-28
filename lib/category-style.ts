// Pemetaan kategori → emoji + warna token. Hardcoded di kode (bukan DB)
// karena di tahap ini masih murni urusan tampilan dan user belum bisa
// kostumisasi. Saat fitur custom kategori jalan, pindah ke kolom DB.
//
// Palet warna mengikuti kategori, bukan urutan/ranking — kategori yang
// sama selalu berwarna sama di semua tempat (dashboard, list transaksi,
// form, dll).
//
// Eksplisit per nama kategori seed di 0002_seed_categories.sql:
//   Income : Gaji, Bonus, Investasi, Lainnya
//   Expense: Makanan, Transportasi, Belanja, Tagihan, Hiburan,
//            Kesehatan, Pendidikan, Lainnya
//
// null = "Tanpa Kategori". Fallback ("Lainnya" atau kategori custom)
// pakai chip netral surface-raised dengan emoji 🏷️.

export type CategoryStyle = {
  emoji: string;
  // Nama kelas warna Tailwind dari globals.css (--color-cat-N).
  colorVar: string;
  // Hex literal yang dipakai untuk tint background chip
  // (color-mix dengan 16% alpha). Sumber kebenaran tetap --color-cat-N.
  colorHex: string;
};

const INCOME_GREEN: CategoryStyle = {
  emoji: '💼',
  colorVar: '--color-income',
  colorHex: '#1baf7a',
};

const EXPENSE_MAP: Record<string, CategoryStyle> = {
  Makanan: { emoji: '🍜', colorVar: '--color-cat-2', colorHex: '#d95926' },
  Transportasi: { emoji: '🛵', colorVar: '--color-cat-1', colorHex: '#3987e5' },
  Belanja: { emoji: '🛍️', colorVar: '--color-cat-5', colorHex: '#d55181' },
  Tagihan: { emoji: '🧾', colorVar: '--color-cat-4', colorHex: '#c98500' },
  Hiburan: { emoji: '🎬', colorVar: '--color-cat-3', colorHex: '#9085e9' },
  Kesehatan: { emoji: '💊', colorVar: '--color-cat-7', colorHex: '#e66767' },
  Pendidikan: { emoji: '📚', colorVar: '--color-cat-6', colorHex: '#1fa3c4' },
};

// Emoji tambahan khusus income biar gak semuanya 💼. Gaji & Bonus paling
// umum, Investasi pake 📈, Lainnya → generic.
const INCOME_MAP: Record<string, CategoryStyle> = {
  Gaji: { emoji: '💼', colorVar: '--color-income', colorHex: '#1baf7a' },
  Bonus: { emoji: '🎁', colorVar: '--color-income', colorHex: '#1baf7a' },
  Investasi: { emoji: '📈', colorVar: '--color-income', colorHex: '#1baf7a' },
};

export const NEUTRAL_STYLE: CategoryStyle = {
  emoji: '🏷️',
  colorVar: '--color-surface-raised',
  colorHex: '#151d2c',
};

// getCategoryStyle dipanggil dengan nama kategori (string) atau null.
// `type` menentukan apakah kategori income (semua hijau) atau expense
// (warna spesifik per kategori).
export function getCategoryStyle(
  categoryName: string | null,
  type: 'income' | 'expense' | null
): CategoryStyle {
  if (!categoryName) return NEUTRAL_STYLE;

  if (type === 'income') {
    return INCOME_MAP[categoryName] ?? { ...INCOME_GREEN, emoji: '💼' };
  }

  // expense atau null → coba expense map, kalau gak ketemu fallback netral
  return EXPENSE_MAP[categoryName] ?? NEUTRAL_STYLE;
}

// Helper untuk tint background chip: warna kategori di-blend dengan alpha.
// Dipakai sebagai inline style karena Tailwind gak support color-mix di utility.
export function chipTintStyle(hex: string): React.CSSProperties {
  // color-mix di CSS modern (didukung di semua browser target: Chrome 111+,
  // Edge 111+, Firefox 111+, Safari 16.4+ per Next 16).
  return {
    background: `color-mix(in oklab, ${hex} 16%, transparent)`,
  };
}
