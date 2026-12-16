'use server';

import { registerSchema } from '@/lib/validations';
import { fieldErrors, pesanAuth } from '@/lib/auth-errors';
import { createClient } from '@/lib/supabase/server';

export type RegisterState = {
  /** Pesan umum, tampil di atas tombol. */
  error?: string;
  /** Pesan per field, tampil di bawah field. */
  fieldErrors?: Record<string, string>;
  /** True kalau pendaftaran berhasil, layar ganti ke "Cek email kamu". */
  success?: boolean;
};

export async function register(
  prevState: RegisterState | null,
  formData: FormData,
): Promise<RegisterState> {
  const validated = registerSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!validated.success) {
    return { fieldErrors: fieldErrors(validated.error.issues) };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
  });

  if (error) {
    return { error: pesanAuth(error) };
  }

  // Supabase bisa saja membalas sukses untuk email yang sudah terdaftar,
  // supaya email gak bisa ditebak. Itu bukan bug, tetap layar "Cek email kamu".
  return { success: true };
}
