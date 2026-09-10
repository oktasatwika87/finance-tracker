import { z } from 'zod';

export const authSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD');

export const transactionSchema = z.object({
  amount: z.number().positive('Jumlah harus lebih dari 0'),
  type: z.enum(['income', 'expense']),
  category_id: z.string().uuid().nullable().optional(),
  note: z.string().nullable().optional(),
  date: dateString,
});

// Partial schema untuk PATCH — semua field opsional, tapi kalau dikirim
// harus sesuai tipe aslinya.
export const transactionPatchSchema = transactionSchema.partial();

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['income', 'expense']),
});
