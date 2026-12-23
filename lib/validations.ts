import { z } from 'zod';

export const authSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

// Daftar pakai tiga field, jadi kata sandi ulang dicek di sini.
export const registerSchema = z
  .object({
    email: z.string().email('Email tidak valid'),
    password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
    confirmPassword: z.string().min(1, 'Ulangi kata sandinya dulu'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Kata sandi tidak cocok',
  });

// z.iso.date() ngecek tanggalnya beneran ada (2026-02-31 ditolak),
// bukan cuma bentuk YYYY-MM-DD. Regex doang bikin tanggal ngawur lolos
// ke Postgres terus balik 500.
const dateString = z.iso.date('Tanggal tidak valid (format YYYY-MM-DD)');

export const transactionSchema = z.object({
  // Batas atas ngikutin kolom numeric(14,2), biar gak overflow di DB.
  amount: z
    .number()
    .positive('Jumlah harus lebih dari 0')
    .max(999_999_999_999.99, 'Jumlah terlalu besar'),
  type: z.enum(['income', 'expense']),
  category_id: z.string().uuid().nullable().optional(),
  note: z.string().max(500, 'Catatan maksimal 500 karakter').nullable().optional(),
  date: dateString,
});

// Partial schema untuk PATCH: semua field opsional, tapi kalau dikirim
// harus sesuai tipe aslinya.
export const transactionPatchSchema = transactionSchema.partial();

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['income', 'expense']),
});

// category_id null artinya anggaran total. Minimal 1 karena kolomnya
// numeric(14,2): 0.001 bakal dibulatkan jadi 0 terus ditolak DB.
export const budgetSchema = z.object({
  category_id: z
    .string('Kategori tidak valid')
    .uuid('Kategori tidak valid')
    .nullable(),
  monthly_limit: z
    .number('Anggaran harus berupa angka')
    .min(1, 'Anggaran harus lebih dari 0')
    .max(999_999_999_999.99, 'Anggaran terlalu besar'),
});
