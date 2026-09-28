// Halaman fallback offline. Disajikan oleh service worker waktu navigasi
// gagal (network down + gak ada cache). Gak di folder (dashboard)
// karena gak butuh session — biar service worker bisa render tanpa
// harus login dulu. Tema dark-only ngikut kanvas (lihat globals.css).

export const metadata = {
  title: 'Offline | Finance Tracker',
};

export default function OfflinePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-6 text-center bg-canvas text-fg">
      <div
        aria-hidden="true"
        className="w-16 h-16 rounded-full flex items-center justify-center text-[32px] leading-none mb-4 bg-[color-mix(in_oklab,var(--brand)_16%,transparent)]"
      >
        ⚡
      </div>
      <h1 className="m-0 text-[22px] font-semibold tracking-tight">
        Kamu lagi offline
      </h1>
      <p className="mt-2 text-fg-muted text-sm max-w-[360px]">
        Cek koneksi internet kamu, lalu coba lagi. Halaman yang udah dibuka
        sebelumnya masih bisa diakses dari tombol back.
      </p>
      <a
        href="/dashboard"
        className="mt-5 px-5 py-2.5 rounded-[var(--radius-control)] bg-brand text-on-brand no-underline text-sm font-semibold transition-transform active:scale-[0.97]"
      >
        Coba lagi
      </a>
    </main>
  );
}
