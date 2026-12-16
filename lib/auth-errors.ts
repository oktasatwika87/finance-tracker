// Pesan error Supabase diterjemahkan ke Bahasa Indonesia. Detail asli
// (bahasa Inggris) cuma dicatat ke console, tidak pernah sampai ke layar.
const PESAN: Record<string, string> = {
  invalid_credentials: 'Email atau kata sandi salah. Coba lagi.',
  email_not_confirmed:
    'Email kamu belum dikonfirmasi. Cek kotak masuk atau folder spam.',
  over_request_rate_limit:
    'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  over_email_send_rate_limit:
    'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  user_already_exists: 'Email ini sudah terdaftar. Coba masuk.',
  weak_password: 'Kata sandi terlalu lemah. Coba yang lebih panjang.',
  email_address_invalid: 'Alamat email ini tidak bisa dipakai. Coba email lain.',
};

export function pesanAuth(error: { code?: string; message: string }): string {
  const pesan = error.code ? PESAN[error.code] : undefined;
  if (pesan) return pesan;

  console.error('Gagal auth:', error.code, error.message);
  return 'Lagi ada gangguan. Coba lagi sebentar lagi.';
}

// Ambil satu pesan per field dari daftar issues zod. Field pertama yang
// bermasalah yang dipakai, jadi tiap field cuma punya satu pesan.
export function fieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const hasil: Record<string, string> = {};

  for (const issue of issues) {
    const key = String(issue.path[0] ?? '');
    if (key && !(key in hasil)) hasil[key] = issue.message;
  }

  return hasil;
}
