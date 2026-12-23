export type Platform = 'ios' | 'android' | 'komputer';

// Cuma buat milih kalimat dan cara pasang, bukan buat nentuin fitur.
export function bacaPlatform(ua: string, titikSentuh: number): Platform {
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  // iPad sekarang ngaku sebagai Mac. Bedanya, Mac gak punya layar sentuh.
  if (/Macintosh/.test(ua) && titikSentuh > 1) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'komputer';
}
