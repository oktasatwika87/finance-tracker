# KeuanganKu — Personal Finance Tracker

Aplikasi pencatat keuangan pribadi dengan analitik berbasis AI, dibangun dengan Next.js 15 dan Supabase.

## Fitur

- **Transaksi** — catat pemasukan dan pengeluaran per kategori
- **Dashboard** — ringkasan saldo, tren bulanan, dan breakdown per kategori
- **Insights** — analitik berbasis AI (Gemini) dengan ringkasanfinansial personal
- **PWA** — dapat diinstal di perangkat mobile dan mendukung offline
- **Autentikasi** — login/register via email + password (Google OAuth dalam pengembangan)

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Database:** Supabase (PostgreSQL)
- **ORM:** Supabase JS client
- **AI:** Google Gemini (via server-side proxy API route)
- **Auth:** Supabase Auth (email/password; Google OAuth dalam pengembangan)
- **Styling:** Tailwind CSS
- **PWA:** next-pwa (Workbox, manual service worker)
- **Deployment:** Vercel (opsional)

## Setup Lokal

### 1. Clone & install

```bash
git clone <repo-url>
cd finance-tracker
npm install
```

### 2. Buat database Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Jalankan migration di folder `supabase/migrations/`:
   ```bash
   npx supabase db push
   ```
   Atau salin isi file migration ke SQL Editor di dashboard Supabase.

### 3. Buat project Google Cloud (untuk AI Insights)

1. Buat project di [Google Cloud Console](https://console.cloud.google.com)
2. Aktifkan **Gemini API**
3. Buat **API Key** dan salin nilainya ke `NEXT_PUBLIC_GEMINI_API_KEY`

### 4. Salin file environment

```bash
cp .env.example .env.local
```

### 5. Isi variabel environment

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>

# Gemini
NEXT_PUBLIC_GEMINI_API_KEY=<api-key>
```

> Untuk `SUPABASE_SERVICE_ROLE_KEY`, gunakan **Service Role key** (bukan `anon key`). Ini hanya diperlukan di server, jangan pernah expose ke client.

### 6. Jalankan development server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Deskripsi |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key Supabase (aman di client) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (hanya server, jangan expose) |
| `NEXT_PUBLIC_GEMINI_API_KEY` | API key Google Gemini |

## Keputusan Teknis

### Data diringkas di server sebelum ke Gemini

Prompt ke Gemini tidak pernah menerima data transaksi mentah. Seluruh transaksi pengguna dirangkum terlebih dahulu di server-side route (`/api/transactions/summary`) menjadi ringkasan terstruktur (total pemasukan, total pengeluaran, top kategori, tren) sebelum dikirim ke Gemini. Ini menjaga privacy dan mengurangi jumlah token per request.

### Rate limit dua lapis (cooldown 24 jam + cap 3/hari)

Endpoint `/api/ai/insights` dilindungi rate limit dua tingkat:
1. **Cooldown 24 jam** — pengguna tidak bisa memicu analisis baru dalam 24 jam setelah request terakhir.
2. **Cap 3 request/hari** — batas keras 3 request per hari per pengguna.

Implementasi ada di `app/api/ai/insights/route.ts`. Status rate limit dikembalikan ke client via header response (`X-RateLimit-Status`).

### RLS categories beda pola

Policy RLS untuk tabel `categories` menggunakan pola yang berbeda dari tabel transaksi:
- **Tabela `transactions`** — RLS berbasis `user_id` dari JWT, join ke `categories` untuk validasi kepemilikan.
- **Tabela `categories`** — menggunakan kolom `user_id` yang nullable. Kategori sistem (`user_id = NULL`) dapat dibaca semua pengguna; kategori custom hanya dibaca oleh pemiliknya.

### PWA dengan service worker manual

PWA diimplementasikan dengan `next-pwa` (Workbox) dan service worker manual (`public/sw.js`). Service worker:
- Melakukan **precache** hanya static shell (bundel utama, CSS critical) — _bukan_ route yang memerlukan autentikasi.
- Cache-first untuk asset statis; network-first untuk halaman.

Workerregister dan update logic ada di `public/sw.js`.

### Verifikasi session dengan `getUser()`

Autentikasi tidak menggunakan `getSession()` dari Supabase client yang bisa di-cache/stale. Seluruh endpoint API yang memerlukan validasi session menggunakan `getUser()` (dari `@supabase/supabase-js/server`) yang selalu melakukan round-trip ke Supabase untuk memvalidasi token secara fresh. Ini mencegah akses menggunakan token yang sudah di-revoke.
