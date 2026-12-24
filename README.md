# Keuanganku

aplikasi buat nyatet pemasukan sama pengeluaran, plus analisis yang ngerangkum kebiasaan belanja 30 hari terakhir pakai gemini.

demo: https://keuanganku-okta.vercel.app

pilih "Coba tanpa daftar" aja, langsung keisi data contoh dan kehapus sendiri setelah 7 hari. daftar pakai email belum bisa di demo karena email konfirmasinya belum aku pasang.

<p>
  <img src="docs/hp-dashboard.png" width="240" alt="Beranda di HP">
  <img src="docs/hp-analisis.png" width="240" alt="Halaman analisis di HP">
</p>

![Beranda di desktop](docs/desktop-dashboard.png)

## isinya

- catat transaksi, yang kehapus bisa diurungkan
- beranda: pengeluaran bulan ini vs bulan lalu, arus kas, per kategori, tren 6 bulan
- analisis 30 hari, maksimal 3 kali sehari
- anggaran per kategori, ada peringatan kalau udah mepet
- rekap bulanan, ekspor csv, sama laporan buat dicetak
- bisa dipasang di hp (pwa), ada halaman offline juga

## stack

next.js 16, tailwind 4, motion, supabase (postgres, auth, rls), gemini 3.5 flash lite, vercel

## beberapa keputusan

- transaksi diringkas dulu di server baru dikirim ke gemini. catatan transaksinya gak ikut
- hasil analisis dipakai lagi sampai 24 jam selama gak ada transaksi baru. ada batas harian buat semua user juga, biar kuotanya gak habis
- rls nyala di semua tabel. kategori bawaan gak punya pemilik, jadi policy-nya dipisah
- "hari ini" ngikut zona waktu aplikasi, soalnya server jalan di utc
- hapus transaksi ditunda 5 detik, jadi kalau diurungkan gak perlu insert ulang
- service worker ditulis sendiri, yang disimpan dari awal cuma halaman offline sama ikon

## jalanin di lokal

butuh node 22.18 ke atas sama project supabase.

1. `npm install`
2. salin `.env.example` jadi `.env.local`, terus isi. `GEMINI_API_KEY` cuma dipakai di server, jangan dikasih awalan `NEXT_PUBLIC_`
3. `npx supabase link --project-ref <ref>` lalu `npx supabase db push`
4. nyalain anonymous sign-ins di dashboard supabase kalau mau pakai mode demo
5. `npm run dev`

test: `npm test`
