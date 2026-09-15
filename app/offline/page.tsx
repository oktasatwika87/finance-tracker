// Halaman fallback offline. Disajikan oleh service worker waktu navigasi
// gagal (network down + gak ada cache). Gak di folder (dashboard)
// karena gak butuh session — biar service worker bisa render tanpa
// harus login dulu. Brand color #1baf7a dipake ulang biar konsisten.

export const metadata = {
  title: 'Offline | Finance Tracker',
};

export default function OfflinePage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        textAlign: 'center',
        background: '#ffffff',
        color: '#171717',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: 'rgba(27, 175, 122, 0.12)',
          color: '#1baf7a',
          fontSize: 32,
          lineHeight: '64px',
          marginBottom: 16,
        }}
        aria-hidden="true"
      >
        ⚡
      </div>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
        Kamu lagi offline
      </h1>
      <p
        style={{
          marginTop: 8,
          color: '#52514e',
          fontSize: 14,
          maxWidth: 360,
        }}
      >
        Cek koneksi internet kamu, lalu coba lagi. Halaman yang udah dibuka
        sebelumnya masih bisa diakses dari tombol back.
      </p>
      <a
        href="/dashboard"
        style={{
          marginTop: 20,
          padding: '10px 20px',
          borderRadius: 6,
          background: '#1baf7a',
          color: '#ffffff',
          textDecoration: 'none',
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        Coba lagi
      </a>
    </main>
  );
}
