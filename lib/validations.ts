import { z } from 'zod';

export const transactionSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['income', 'expense']),
  category_id: z.string().uuid().nullable().optional(),
  note: z.string().nullable().optional(),
  date: z.string(),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['income', 'expense']),
});
