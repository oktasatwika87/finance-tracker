// Service worker Keuanganku. Strategi:
// - Install: cache static shell aja (offline fallback, manifest, icon).
// - Activate: hapus cache lama.
// - Fetch:
//   * _next/static/* dan icon: cache-first (asset immutable).
//   * Navigasi HTML: network-first, fallback cache, fallback terakhir ke /offline.
//   * Lainnya: passthrough network.
//
// Catatan: SW ini gak ngecache response API (Supabase/Gemini), data
// realtime harus fresh, jadi biarin network handle.
//
// Precache sengaja HANYA static shell, bukan halaman aplikasi.
// /dashboard, /transactions, /insights dilindungi auth; kalau
// di-precache sebelum user login, fetch-nya bakal ke-redirect ke
// /login dan yang ke-cache jadi konten halaman login, bukan
// halaman aslinya. Route itu ke-cache natural lewat strategi
// network-first pas user beneran buka setelah login.
//
// / juga TIDAK di-precache: root sekarang di-redirect (307) dari
// next.config.ts ke /dashboard. Kalau di-precache saat install-time
// sebelum login, fetch bakal nge-follow redirect ke /login, dan yang
// ke-cache jadi halaman login di key /. Risiko sama persis dengan
// /dashboard//transactions//insights yang udah di-exclude sebelumnya.

const CACHE_NAME = 'finance-tracker-v3';
const APP_SHELL = [
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-512-maskable.png',
  '/apple-touch-icon.png',
];

const STATIC_DEST_PREFIXES = ['/_next/static/', '/icons/', '/apple-touch'];

// cache.add() (bukan addAll): kalo satu URL gagal, sisanya tetep
// ke-cache. addAll reject seluruhnya kalau ada satu non-2xx.
function simpanSemua(cache, urls) {
  return Promise.all(
    urls.map((url) =>
      cache.add(url).catch((err) => {
        console.warn('[SW] skip cache:', url, err.message);
      })
    )
  );
}

// Halaman offline ikut disimpan bareng CSS, JS, dan font-nya. Tanpa itu
// tampilannya polos dan tombol Coba lagi gak jalan. Nama filenya berubah
// tiap build, jadi dibaca dari HTML-nya.
async function simpanHalamanOffline(cache) {
  try {
    const response = await fetch('/offline', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const html = await response.clone().text();
    await cache.put('/offline', response);
    const aset = new Set(html.match(/\/_next\/static\/[^"'\\\s<>]+/g) ?? []);
    await simpanSemua(cache, [...aset]);
  } catch (err) {
    console.warn('[SW] skip cache:', '/offline', err.message);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all([simpanSemua(cache, APP_SHELL), simpanHalamanOffline(cache)])
      )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isStaticAsset(url) {
  return STATIC_DEST_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

function isNavigation(request) {
  return (
    request.mode === 'navigate' ||
    (request.method === 'GET' && request.headers.get('accept')?.includes('text/html'))
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Gak intercept method non-GET (POST/PUT/DELETE ke API dll).
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Gak intercept cross-origin, biarin browser handle (misal Google Fonts).
  if (url.origin !== self.location.origin) return;

  // API selalu langsung ke jaringan. Unduhan CSV bisa kebaca sebagai
  // navigasi, dan isinya gak boleh ketukar sama halaman offline.
  if (url.pathname.startsWith('/api/')) return;

  // Static asset: cache-first.
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response.ok) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => cached);
      })
    );
    return;
  }

  // Navigasi: network-first, fallback cache, fallback /offline.
  if (isNavigation(request)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const offline = await caches.match('/offline');
          if (offline) return offline;
          // Worst case: balikin response minimal biar gak stuck di pending.
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  // Default: passthrough.
});
