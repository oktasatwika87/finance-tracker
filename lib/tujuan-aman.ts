const BAWAAN = '/dashboard';

// Tujuan pindah halaman yang datang dari URL. Cuma alamat di aplikasi ini
// yang boleh, biar link konfirmasi gak bisa dipakai buat melempar orang ke
// situs lain.
//
// Dicek lewat URL, bukan awalan "/" doang: "//situs.com", "/\situs.com",
// sama "/<tab>/situs.com" semuanya dibaca browser sebagai situs lain.
export function tujuanAman(next: string | null): string {
  if (!next?.startsWith('/')) return BAWAAN;
  try {
    const url = new URL(next, 'http://lokal');
    if (url.origin !== 'http://lokal' || url.pathname.startsWith('//')) {
      return BAWAAN;
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return BAWAAN;
  }
}
