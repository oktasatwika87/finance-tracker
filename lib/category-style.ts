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
// "Lainnya" pakai chip netral dengan 📦. null = "Tanpa Kategori" dan
// kategori buatan sendiri pakai chip netral dengan 🏷️.

// Nada warna kategori: 1–7 = cat-1..cat-7, 'income' = brand-soft,
// 'neutral' = surface-high.
export type CategoryTone = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 'income' | 'neutral';

export type CategoryStyle = {
  emoji: string;
  tone: CategoryTone;
  // Nama kelas warna Tailwind dari globals.css (--color-cat-N).
  colorVar: string;
  // Hex literal yang dipakai untuk tint background chip
  // (color-mix dengan 16% alpha). Sumber kebenaran tetap --color-cat-N.
  colorHex: string;
};

// Peta kelas statis: Tailwind cuma lihat nama kelas utuh, jadi nama kelas
// gak boleh dirangkai dari potongan string.
const TONE_CLASS: Record<CategoryTone, string> = {
  1: 'bg-cat-1-soft',
  2: 'bg-cat-2-soft',
  3: 'bg-cat-3-soft',
  4: 'bg-cat-4-soft',
  5: 'bg-cat-5-soft',
  6: 'bg-cat-6-soft',
  7: 'bg-cat-7-soft',
  income: 'bg-brand-soft',
  neutral: 'bg-surface-high',
};

// Kelas latar lingkaran kategori untuk nada tertentu.
export function toneClass(tone: CategoryTone): string {
  return TONE_CLASS[tone];
}

// Kelas bar solid per nada, buat bar per kategori.
const TONE_BAR: Record<CategoryTone, string> = {
  1: 'bg-cat-1',
  2: 'bg-cat-2',
  3: 'bg-cat-3',
  4: 'bg-cat-4',
  5: 'bg-cat-5',
  6: 'bg-cat-6',
  7: 'bg-cat-7',
  income: 'bg-income',
  neutral: 'bg-fg-muted',
};

export function toneBarClass(tone: CategoryTone): string {
  return TONE_BAR[tone];
}

const INCOME_GREEN: CategoryStyle = {
  emoji: '💼',
  tone: 'income',
  colorVar: '--color-income',
  colorHex: '#1baf7a',
};

const EXPENSE_MAP: Record<string, CategoryStyle> = {
  Makanan: { emoji: '🍜', tone: 2, colorVar: '--color-cat-2', colorHex: '#d95926' },
  Transportasi: { emoji: '🛵', tone: 1, colorVar: '--color-cat-1', colorHex: '#3987e5' },
  Belanja: { emoji: '🛍️', tone: 5, colorVar: '--color-cat-5', colorHex: '#d55181' },
  Tagihan: { emoji: '🧾', tone: 4, colorVar: '--color-cat-4', colorHex: '#c98500' },
  Hiburan: { emoji: '🎬', tone: 3, colorVar: '--color-cat-3', colorHex: '#9085e9' },
  Kesehatan: { emoji: '💊', tone: 6, colorVar: '--color-cat-6', colorHex: '#1fa3c4' },
  Pendidikan: { emoji: '📚', tone: 7, colorVar: '--color-cat-7', colorHex: '#e66767' },
  Lainnya: { emoji: '📦', tone: 'neutral', colorVar: '--color-surface-raised', colorHex: '#151d2c' },
};

// Emoji tambahan khusus income biar gak semuanya 💼. Gaji & Bonus paling
// umum, Investasi pake 📈, Lainnya netral.
const INCOME_MAP: Record<string, CategoryStyle> = {
  Gaji: { emoji: '💼', tone: 'income', colorVar: '--color-income', colorHex: '#1baf7a' },
  Bonus: { emoji: '🎁', tone: 'income', colorVar: '--color-income', colorHex: '#1baf7a' },
  Investasi: { emoji: '📈', tone: 'income', colorVar: '--color-income', colorHex: '#1baf7a' },
  Lainnya: { emoji: '📦', tone: 'neutral', colorVar: '--color-surface-raised', colorHex: '#151d2c' },
};

export const NEUTRAL_STYLE: CategoryStyle = {
  emoji: '🏷️',
  tone: 'neutral',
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

// Data buat chip kategori: nama, emoji, dan nada. Dipakai ChipGroup dan
// CategoryChip supaya pemetaannya cuma di satu tempat.
export type CategoryChipData = {
  label: string;
  emoji: string | null;
  tone: CategoryTone;
};

export function getCategoryChip(
  categoryName: string | null,
  type: 'income' | 'expense' | null
): CategoryChipData {
  const style = getCategoryStyle(categoryName, type);
  return {
    label: categoryName ?? 'Tanpa kategori',
    emoji: style.emoji,
    tone: style.tone,
  };
}
