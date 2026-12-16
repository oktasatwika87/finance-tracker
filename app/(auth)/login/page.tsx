import { LoginForm } from './LoginForm';

// Pesan dari callback auth. Kode lain diabaikan, jadi pesan bahasa
// Inggris dari Supabase gak pernah sampai ke layar.
const PESAN_KONFIRMASI =
  'Link konfirmasi sudah tidak berlaku. Coba masuk, atau daftar ulang.';
const PESAN_GOOGLE =
  'Gagal masuk dengan Google. Coba lagi, atau pakai email dan kata sandi.';

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const params = await searchParams;
  const kode = typeof params.error === 'string' ? params.error : '';

  // Perbandingan langsung, jangan lewat indeks objek. Kode aneh kayak
  // "toString" cuma akan dianggap kode yang gak dikenal.
  let pesan: string | undefined;
  if (kode === 'auth_callback_failed') pesan = PESAN_KONFIRMASI;
  else if (kode === 'google_gagal') pesan = PESAN_GOOGLE;

  return <LoginForm pesanCallback={pesan} />;
}
