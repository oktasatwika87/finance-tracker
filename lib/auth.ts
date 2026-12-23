import type { User } from '@supabase/supabase-js';

// Akun dari tombol coba tanpa daftar.
export function isDemoUser(
  user: Pick<User, 'is_anonymous'> | null | undefined,
): boolean {
  return user?.is_anonymous === true;
}
