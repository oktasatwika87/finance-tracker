// Template (bukan layout): di-remount tiap navigasi, jadi animasi masuk
// halaman lagi setiap pindah tab. Layout tetap hidup, jadi state Sidebar dll gak
// ke-reset.
//
// Arah animasi dibaca dari NavDirectionProvider di layout: 'awal' saat
// aplikasi dibuka, k-masuk-kanan atau k-masuk-kiri kalau pindah tab ke
// kanan atau ke kiri. Render server dan render pertama client selalu
// 'awal', jadi hydration aman.
import { TransisiHalaman } from '@/components/layout/NavDirection';

export default function DashboardTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TransisiHalaman>{children}</TransisiHalaman>;
}
