'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';

type Opsi = {
  /** Alamat API tanpa id, mis. /api/transactions. */
  api: string;
  /** Isi toast waktu dihapus. */
  pesan: string;
  pesanGagal: string;
  /** Dipanggil dengan id yang diurungkan. Harus stabil. */
  onUrungkan?: (id: string) => void;
};

// true kalau datanya sudah gak ada di server. 404 juga dihitung berhasil,
// soalnya memang sudah hilang.
async function hapusDiServer(api: string, id: string): Promise<boolean> {
  try {
    const res = await fetch(`${api}/${id}`, {
      method: 'DELETE',
      keepalive: true,
    });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

// Hapus yang masih bisa diurungkan. DELETE baru dikirim waktu toast-nya
// habis atau halamannya ditinggal.
export function useHapusTertunda({ api, pesan, pesanGagal, onUrungkan }: Opsi) {
  const router = useRouter();
  const { push, dismiss } = useToast();
  // Yang disembunyikan dari daftar. Id tetap di sini setelah DELETE
  // berhasil, sampai data server gak memuatnya lagi, jadi baris gak
  // berkedip muncul.
  const [pending, setPending] = useState<string[]>([]);

  // Id yang hapusnya masih bisa diurungkan. Dikeluarkan tepat sebelum
  // DELETE dikirim, jadi satu id gak mungkin terkirim dua kali walau
  // pagehide, unmount, dan hitung mundur toast kejadian berdekatan.
  const menunggu = useRef(new Set<string>());
  const toastIds = useRef(new Map<string, number>());
  const jalan = useRef(new Map<string, Promise<boolean>>());

  const lepas = useCallback((id: string) => {
    setPending((p) => p.filter((x) => x !== id));
  }, []);

  const urungkan = useCallback(
    (id: string) => {
      // Kalau permintaannya sudah terkirim, baris gak bisa balik lagi.
      if (!menunggu.current.delete(id)) return;
      lepas(id);
      onUrungkan?.(id);
    },
    [lepas, onUrungkan],
  );

  const kabariGagal = useCallback(() => {
    push({ message: pesanGagal, icon: 'peringatan', tone: 'warning' });
  }, [push, pesanGagal]);

  const kirim = useCallback(
    async (id: string) => {
      if (!menunggu.current.delete(id)) return;
      const proses = hapusDiServer(api, id);
      jalan.current.set(id, proses);
      const berhasil = await proses;
      jalan.current.delete(id);
      if (berhasil) {
        router.refresh();
        return;
      }
      lepas(id);
      kabariGagal();
    },
    [api, kabariGagal, lepas, router],
  );

  const hapus = useCallback(
    (id: string) => {
      menunggu.current.add(id);
      setPending((p) => (p.includes(id) ? p : [...p, id]));
      const toast = push({
        message: pesan,
        icon: 'hapus',
        duration: 5000,
        action: {
          label: 'Urungkan',
          icon: 'urungkan',
          onClick: () => urungkan(id),
        },
        onTimeout: () => {
          void kirim(id);
        },
      });
      toastIds.current.set(id, toast);
    },
    [push, pesan, urungkan, kirim],
  );

  // Batalkan hapus karena datanya mau dipakai lagi. Kalau DELETE-nya sudah
  // telanjur jalan, ditunggu sampai selesai.
  const batalkan = useCallback(
    async (id: string) => {
      if (menunggu.current.delete(id)) {
        const toast = toastIds.current.get(id);
        if (toast !== undefined) dismiss(toast);
        lepas(id);
        return;
      }
      await jalan.current.get(id);
    },
    [dismiss, lepas],
  );

  // Kirim semua yang masih nunggu, termasuk yang lagi gak tampil, lalu
  // tutup toast-nya supaya tombol Urungkan tidak menggantung.
  const kirimSisa = useCallback(() => {
    const ids = [...menunggu.current];
    menunggu.current.clear();
    for (const toast of toastIds.current.values()) dismiss(toast);
    toastIds.current.clear();
    return Promise.all(ids.map((id) => hapusDiServer(api, id)));
  }, [api, dismiss]);

  // Halaman ditinggal. Semua fungsi di sini stabil, jadi cleanup cuma
  // jalan waktu unmount.
  useEffect(() => {
    const onPageHide = () => {
      void kirimSisa();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      void kirimSisa().then((hasil) => {
        if (hasil.length === 0) return;
        // Halaman tujuan bisa keburu dimuat sebelum hapusnya selesai, jadi
        // datanya diambil ulang.
        router.refresh();
        if (hasil.includes(false)) kabariGagal();
      });
    };
  }, [kirimSisa, kabariGagal, router]);

  return { pending, hapus, batalkan };
}
