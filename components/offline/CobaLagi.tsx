'use client';

import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

const HALAMAN_OFFLINE = '/offline';
const BATAS_CEK = 8000;
const JEDA_CEK = 10000;
// Waktu offline ceknya langsung gagal. Ditahan sebentar biar spinnernya
// sempat kelihatan.
const SPINNER_MINIMAL = 600;

// Ambil satu file kecil. Service worker gak ngasih file ini dari cache,
// jadi kalau berhasil berarti beneran tersambung.
async function cekKoneksi(): Promise<boolean> {
  try {
    const res = await fetch('/manifest.webmanifest', {
      cache: 'no-store',
      signal: AbortSignal.timeout(BATAS_CEK),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Alamat di browser masih alamat halaman yang tadi dibuka, jadi cukup
// dimuat ulang. Kalau yang dibuka memang /offline, pindah ke Beranda.
function bukaLagi() {
  if (window.location.pathname === HALAMAN_OFFLINE) {
    window.location.replace('/dashboard');
  } else {
    window.location.reload();
  }
}

export function CobaLagi() {
  const [mencoba, setMencoba] = useState(false);
  // Berapa kali gagal. Dipakai juga jadi key biar pesannya naik lagi.
  const [gagal, setGagal] = useState(0);

  // Muat ulang sendiri begitu internet kembali. Event online gak muncul
  // kalau Wi-Fi nyambung tapi internetnya mati, jadi dicek berkala juga.
  useEffect(() => {
    if (window.location.pathname === HALAMAN_OFFLINE) return;

    let batal = false;
    const cek = async () => {
      if (document.hidden) return;
      if ((await cekKoneksi()) && !batal) bukaLagi();
    };
    const timer = window.setInterval(cek, JEDA_CEK);
    window.addEventListener('online', cek);
    return () => {
      batal = true;
      window.clearInterval(timer);
      window.removeEventListener('online', cek);
    };
  }, []);

  async function cobaLagi() {
    setMencoba(true);
    const [tersambung] = await Promise.all([
      cekKoneksi(),
      new Promise((selesai) => setTimeout(selesai, SPINNER_MINIMAL)),
    ]);
    if (tersambung) {
      bukaLagi();
      return;
    }
    setMencoba(false);
    setGagal((n) => n + 1);
  }

  return (
    <div className="grid w-full justify-items-center">
      <div role="status">
        {gagal > 0 ? (
          <p
            key={gagal}
            className="mb-3 flex max-w-[32ch] items-start gap-2 text-caption text-fg-muted md:max-w-[34ch]"
          >
            <Icon name="info" size={16} className="mt-px shrink-0" />
            <span className="k-mask">
              <span
                className="k-mask__in"
                style={{ animationDuration: 'var(--dur-base)' }}
              >
                Masih belum tersambung. Halaman ini dimuat ulang sendiri begitu
                internet kembali.
              </span>
            </span>
          </p>
        ) : null}
      </div>

      <div
        className="k-enter w-full md:w-auto"
        style={{ '--i': 1 } as CSSProperties}
      >
        <Button
          size="l"
          block
          icon="putar"
          loading={mencoba}
          onClick={cobaLagi}
          className="md:h-(--control-m) md:w-auto md:px-4 md:text-body-strong"
        >
          Coba lagi
        </Button>
      </div>
    </div>
  );
}
