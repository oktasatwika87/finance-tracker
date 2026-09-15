import type { MetadataRoute } from 'next';

// PWA web manifest. Warna ngikut brand hijau #1baf7a (sama kayak
// AIInsightPanel & Sidebar) dan --background putih di globals.css.
// start_url '/dashboard' biar pas dibuka dari home screen langsung ke
// halaman utama setelah login. scope '/' supaya user bisa navigate
// ke /transactions & /insights tanpa keluar scope PWA.
//
// File ini di-export sebagai default function — Next otomatis route
// hasil return-nya ke /manifest.webmanifest via MetadataRoute.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Finance Tracker',
    short_name: 'Keuanganku',
    description:
      'Catat pemasukan, pantau pengeluaran, dan dapat insight singkat dari AI.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    lang: 'id-ID',
    background_color: '#ffffff',
    theme_color: '#1baf7a',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
