'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { useAuth, useSudahHidrasi } from '@/components/auth/AuthEmailContext';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PesanGalat } from '@/components/ui/PesanGalat';
import { PasswordInput, TextInput } from '@/components/ui/TextInput';
import { cn } from '@/lib/cn';
import { login, startDemo } from './actions';
import type { LoginState } from './actions';

type Props = {
  /** Pesan dari callback auth, mis. link konfirmasi kedaluwarsa. */
  pesanCallback?: string;
};

// Kalau koneksinya putus, action-nya gak sempat membalas. Tanpa ditangkap
// halamannya jadi error. Pindah halaman dari server juga lewat sini, makanya
// harus dilempar lagi.
async function mulaiDemo(): Promise<LoginState> {
  try {
    return await startDemo();
  } catch (e) {
    unstable_rethrow(e);
    return { error: 'Tidak bisa tersambung. Cek koneksi, lalu coba lagi.' };
  }
}

export function LoginForm({ pesanCallback }: Props) {
  const [state, formAction, isPending] = useActionState(login, null);
  const [demo, demoAction, demoPending] = useActionState(mulaiDemo, null);
  const sibuk = isPending || demoPending;
  // Yang tampil cuma pesan dari tombol yang terakhir dipakai.
  const [lewatDemo, setLewatDemo] = useState(false);
  const { email, setEmail } = useAuth();

  // Kata sandi dikontrol, biar isinya gak hilang setelah form dikirim.
  const [password, setPassword] = useState('');

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  // Field yang sudah diketik user: pesan errornya disembunyikan biar
  // user bisa lihat sendiri kalau isiannya sudah bener.
  const [sentuh, setSentuh] = useState({ email: false, password: false });

  // Kalau halaman ini dibuka lewat navigasi dalam aplikasi (bukan load
  // baru), form-nya masuk dari sisi kiri.
  const hidrasi = useSudahHidrasi();
  const [dariNavigasi] = useState(hidrasi);

  // Salah sandi: fokus balik ke field kata sandi dan isinya dipilih.
  // Kalau validasi gagal, fokus ke field pertama yang salah.
  useEffect(() => {
    if (!state) return;

    if (state.getar) {
      const field = passwordRef.current;
      field?.focus();
      field?.select();
      return;
    }

    const err = state.fieldErrors;
    if (!err) return;

    if (err.email) {
      emailRef.current?.focus();
      return;
    }
    if (err.password) {
      const field = passwordRef.current;
      field?.focus();
      field?.select();
    }
  }, [state]);

  const errorEmail =
    !isPending && !lewatDemo && state?.fieldErrors?.email && !sentuh.email
      ? state.fieldErrors.email
      : undefined;
  const errorSandi =
    !isPending && !lewatDemo && state?.fieldErrors?.password && !sentuh.password
      ? state.fieldErrors.password
      : undefined;

  return (
    <div
      className={cn(
        'auth-kartu flex h-full flex-col gap-7 lg:rounded-card lg:border lg:border-line lg:bg-surface lg:p-8',
        dariNavigasi && 'auth-pindah auth-pindah-kiri',
      )}
    >
      <header className="grid gap-2">
        <h1 className="k-mask mt-0 text-heading">
          <span className="auth-mask-in" style={{ '--i': 0 } as CSSProperties}>
            Masuk
          </span>
        </h1>
        <p
          className="auth-enter mt-0 text-body text-fg-muted"
          style={{ '--i': 1 } as CSSProperties}
        >
          Lanjut catat pemasukan dan pengeluaranmu.
        </p>
      </header>

      {pesanCallback ? (
        <p
          role="alert"
          className="mt-0 flex items-center gap-1.5 text-caption text-danger"
        >
          <Icon name="peringatan" size={16} />
          {pesanCallback}
        </p>
      ) : null}

      <form
        action={formAction}
        className="relative grid gap-4"
        noValidate
        // Reset penanda "sudah diketik" tiap kali form dikirim, biar
        // pesan error yang baru muncul.
        onSubmit={() => {
          setSentuh({ email: false, password: false });
          setLewatDemo(false);
        }}
      >
        <div
          className="auth-enter min-w-0"
          style={{ '--i': 2 } as CSSProperties}
        >
          <TextInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="nama@email.com"
            label="Email"
            ref={emailRef}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSentuh((s) => ({ ...s, email: true }));
            }}
            disabled={sibuk}
            error={errorEmail}
            shakeKey={state?.fieldErrors?.email ? state : undefined}
          />
        </div>

        <div
          className="auth-enter min-w-0"
          style={{ '--i': 3 } as CSSProperties}
        >
          <PasswordInput
            id="password"
            name="password"
            label="Kata sandi"
            autoComplete="current-password"
            ref={passwordRef}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setSentuh((s) => ({ ...s, password: true }));
            }}
            disabled={sibuk}
            error={errorSandi}
            shakeKey={
              state?.fieldErrors?.password || state?.getar ? state : undefined
            }
          />
        </div>

        <PesanGalat teks={sibuk || lewatDemo ? null : state?.error} />

        <div
          className="auth-enter pt-2"
          style={{ '--i': 4 } as CSSProperties}
        >
          <Button
            type="submit"
            size="l"
            block
            loading={isPending}
            disabled={demoPending}
          >
            Masuk
          </Button>
        </div>

        {/* Tombol Google belum aktif, jadi disembunyikan tanpa menghapus
            kode actionnya. */}
      </form>

      <div
        className="auth-enter grid gap-4"
        style={{ '--i': 5 } as CSSProperties}
      >
        <div className="flex items-center gap-3 text-label text-fg-muted">
          <span aria-hidden className="h-px flex-1 bg-line" />
          atau
          <span aria-hidden className="h-px flex-1 bg-line" />
        </div>

        <form
          action={demoAction}
          className="relative grid gap-3"
          onSubmit={() => setLewatDemo(true)}
        >
          <PesanGalat teks={sibuk || !lewatDemo ? null : demo?.error} />
          <Button
            type="submit"
            variant="secondary"
            size="l"
            block
            loading={demoPending}
            disabled={isPending}
            aria-describedby="demo-keterangan"
          >
            Coba tanpa daftar
          </Button>
          <p
            id="demo-keterangan"
            className="text-center text-label text-fg-muted"
          >
            Langsung masuk dengan data contoh. Data demo dihapus otomatis
            setelah 7 hari.
          </p>
        </form>
      </div>

      <p
        className="auth-enter mt-auto flex items-center justify-center gap-1 text-body text-fg-muted lg:border-t lg:border-line lg:pt-4"
        style={{ '--i': 6 } as CSSProperties}
      >
        <span>Belum punya akun?</span>
        <Link
          href="/register"
          className="inline-flex h-(--control-m) items-center rounded-control px-4 text-body-strong text-fg transition-colors duration-(--dur-instant) hover:bg-surface-raised"
        >
          Daftar
        </Link>
      </p>
    </div>
  );
}
