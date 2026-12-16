'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { authSchema } from '@/lib/validations';
import { fieldErrors, pesanAuth } from '@/lib/auth-errors';
import { createClient } from '@/lib/supabase/server';

export type LoginState = {
  /** Pesan umum, tampil di atas tombol. */
  error?: string;
  /** Pesan per field, tampil di bawah field. */
  fieldErrors?: Record<string, string>;
  /** True kalau kata sandinya salah, field kata sandi ikut bergetar. */
  getar?: boolean;
};

export async function login(
  prevState: LoginState | null,
  formData: FormData,
): Promise<LoginState> {
  const validated = authSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validated.success) {
    return { fieldErrors: fieldErrors(validated.error.issues) };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    return {
      error: pesanAuth(error),
      getar: error.code === 'invalid_credentials',
    };
  }

  redirect('/dashboard');
}

export async function loginWithGoogle() {
  const headersList = await headers();
  const origin = headersList.get('origin') || `https://${headersList.get('host')}`;

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    // Detail asli (bahasa Inggris) cuma ke console, gak pernah sampai
    // ke layar atau URL.
    console.error('Gagal login Google:', error.code, error.message);
    redirect('/login?error=google_gagal');
  }

  redirect(data.url)
}
