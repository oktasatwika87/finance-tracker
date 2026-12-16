'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useAuth, useSudahHidrasi } from '@/components/auth/AuthEmailContext';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Illustration } from '@/components/ui/Illustration';
import { PasswordInput, TextInput } from '@/components/ui/TextInput';
import { cn } from '@/lib/cn';
import { easeOut, exit, smooth } from '@/lib/motion';
import { register } from './actions';

// Fokus ke judul layar sukses. Dipakai sebagai callback ref, jadi
// dipanggil begitu judulnya terpasang, tanpa effect.
function fokusJudul(node: HTMLHeadingElement | null) {
  node?.focus({ preventScroll: true });
}

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(register, null);
  const { email, setEmail } = useAuth();

  // Kata sandi dikontrol, biar isinya gak hilang setelah form dikirim.
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const emailRef = useRef<HTMLInputElement>(null);
  const sandiRef = useRef<HTMLInputElement>(null);
  const ulangRef = useRef<HTMLInputElement>(null);

  // Field yang sudah diketik user: pesan errornya disembunyikan.
  const [sentuh, setSentuh] = useState({
    email: false,
    password: false,
    confirmPassword: false,
  });

  // Bikin Motion pakai ulang pengukuran tata letak tiap kali layar
  // berganti, jadi tinggi kartu desktop ikut bergeser pelan.
  const [kartuVersi, setKartuVersi] = useState(0);

  // Kalau halaman ini dibuka lewat navigasi dalam aplikasi (bukan load
  // baru), form-nya masuk dari sisi kanan.
  const hidrasi = useSudahHidrasi();
  const [dariNavigasi] = useState(hidrasi);

  const sukses = Boolean(state?.success);

  // Validasi gagal: fokus ke field pertama yang salah, soalnya field
  // dikunci saat form dikirim dan fokus jadi hilang ke body.
  useEffect(() => {
    const err = state?.fieldErrors;
    if (!err) return;

    if (err.email) {
      emailRef.current?.focus();
      return;
    }
    if (err.password) {
      sandiRef.current?.focus();
      return;
    }
    if (err.confirmPassword) {
      ulangRef.current?.focus();
    }
  }, [state]);

  const errorEmail =
    !isPending && state?.fieldErrors?.email && !sentuh.email
      ? state.fieldErrors.email
      : undefined;
  const errorSandi =
    !isPending && state?.fieldErrors?.password && !sentuh.password
      ? state.fieldErrors.password
      : undefined;
  const errorUlang =
    !isPending && state?.fieldErrors?.confirmPassword && !sentuh.confirmPassword
      ? state.fieldErrors.confirmPassword
      : undefined;

  return (
    <LayoutGroup>
      <div
        className={cn(
          'auth-kartu relative flex h-full flex-col lg:p-8',
          dariNavigasi && 'auth-pindah auth-pindah-kanan',
        )}
      >
        {/* Latar kartu dipisah dari isinya, jadi tinggi kartu desktop
            bisa ikut bergeser pelan saat form ganti ke layar sukses. */}
        <motion.div
          aria-hidden
          layout
          transition={smooth}
          layoutDependency={kartuVersi}
          className="pointer-events-none absolute inset-0 hidden lg:block border border-line bg-surface"
          style={{ borderRadius: 20 }}
        />

        <AnimatePresence
          mode="wait"
          initial={false}
          onExitComplete={() => setKartuVersi((v) => v + 1)}
        >
          {sukses ? (
            <motion.section
              key="sukses"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: easeOut }}
              className="relative grid content-start justify-items-center gap-3 pt-8 text-center"
            >
              <Illustration
                name="amplop"
                size={160}
                title="Amplop berisi surat terkirim"
              />

              <h1
                ref={fokusJudul}
                tabIndex={-1}
                className="k-mask mt-2 text-heading outline-none"
              >
                <span className="auth-mask-in" style={{ '--i': 3 } as CSSProperties}>
                  Cek email kamu
                </span>
              </h1>

              <p
                className="auth-enter mt-0 max-w-[34ch] text-body text-fg-muted"
                style={{ '--i': 4 } as CSSProperties}
              >
                Tautan verifikasi sudah dikirim ke{' '}
                <strong className="font-semibold break-words text-fg">{email}</strong>
                . Buka tautan itu, lalu masuk dengan email dan kata sandi tadi.
              </p>

              <p
                className="auth-enter mt-0 text-caption text-fg-muted"
                style={{ '--i': 5 } as CSSProperties}
              >
                Belum ada setelah beberapa menit? Cek folder spam.
              </p>

              <div
                className="auth-enter w-full pt-4"
                style={{ '--i': 6 } as CSSProperties}
              >
                <Link
                  href="/login"
                  className="inline-flex h-(--control-l) w-full items-center justify-center rounded-control border border-line-strong bg-surface-raised px-5 text-input font-semibold text-fg transition-colors duration-(--dur-instant) hover:bg-surface-high"
                >
                  Kembali ke Masuk
                </Link>
              </div>
            </motion.section>
          ) : (
            <motion.div
              key="form"
              initial={false}
              exit={{ opacity: 0, y: -12, transition: exit }}
              className="relative flex flex-1 flex-col gap-7"
            >
              <header className="grid gap-2">
                <h1 className="k-mask mt-0 text-heading">
                  <span className="auth-mask-in" style={{ '--i': 0 } as CSSProperties}>
                    Buat akun
                  </span>
                </h1>
                <p
                  className="auth-enter mt-0 text-body text-fg-muted"
                  style={{ '--i': 1 } as CSSProperties}
                >
                  Cukup email dan kata sandi. Setelah itu kami kirim tautan
                  verifikasi ke email kamu.
                </p>
              </header>

              <form
                action={formAction}
                className="grid gap-4"
                noValidate
                // Reset penanda "sudah diketik" tiap kali form dikirim, biar
                // pesan error yang baru muncul.
                onSubmit={() =>
                  setSentuh({ email: false, password: false, confirmPassword: false })
                }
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
                    disabled={isPending}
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
                    autoComplete="new-password"
                    hint="Minimal 6 karakter."
                    ref={sandiRef}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      // Mengetik di kata sandi juga menandai ulang kata
                      // sandi, soalnya yang diketik duluan bisa yang
                      // kedua.
                      setSentuh((s) => ({
                        ...s,
                        password: true,
                        confirmPassword: true,
                      }));
                    }}
                    disabled={isPending}
                    error={errorSandi}
                    shakeKey={state?.fieldErrors?.password ? state : undefined}
                  />
                </div>

                <div
                  className="auth-enter min-w-0"
                  style={{ '--i': 4 } as CSSProperties}
                >
                  <PasswordInput
                    id="confirmPassword"
                    name="confirmPassword"
                    label="Ulangi kata sandi"
                    autoComplete="new-password"
                    ref={ulangRef}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setSentuh((s) => ({ ...s, confirmPassword: true }));
                    }}
                    disabled={isPending}
                    error={errorUlang}
                    shakeKey={state?.fieldErrors?.confirmPassword ? state : undefined}
                  />
                </div>

                {state?.error ? (
                  <p
                    role="alert"
                    className="mt-0 flex items-center gap-1.5 text-caption text-danger"
                  >
                    <Icon name="peringatan" size={16} />
                    <span className="k-mask">
                      <span className="k-mask__in">{state.error}</span>
                    </span>
                  </p>
                ) : null}

                <div
                  className="auth-enter pt-2"
                  style={{ '--i': 5 } as CSSProperties}
                >
                  <Button type="submit" size="l" block loading={isPending}>
                    Daftar
                  </Button>
                </div>
              </form>

              <p
                className="auth-enter mt-auto flex items-center justify-center gap-1 text-body text-fg-muted lg:border-t lg:border-line lg:pt-4"
                style={{ '--i': 6 } as CSSProperties}
              >
                <span>Sudah punya akun?</span>
                <Link
                  href="/login"
                  className="inline-flex h-(--control-m) items-center rounded-control px-4 text-body-strong text-fg transition-colors duration-(--dur-instant) hover:bg-surface-raised"
                >
                  Masuk
                </Link>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
