'use client';

import { useActionState } from 'react'
import { login, loginWithGoogle } from './actions'

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, null)

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-canvas text-fg">
      <div className="w-full max-w-sm bg-surface border border-line rounded-[var(--radius-card)] p-6 shadow-[inset_0_1px_0_rgb(255_255_255_0.04)]">
        <h1 className="mt-0 mb-1 text-[22px] font-semibold tracking-tight">
          Masuk
        </h1>
        <p className="mt-0 mb-6 text-sm text-fg-muted">
          Catat transaksi dan lihat insight keuanganmu.
        </p>

        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm text-fg-muted">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              className="w-full px-3.5 py-2.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg placeholder:text-fg-subtle focus:border-line-strong transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm text-fg-muted">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              className="w-full px-3.5 py-2.5 rounded-[var(--radius-control)] bg-surface-sunken border border-line text-fg placeholder:text-fg-subtle focus:border-line-strong transition-colors"
            />
          </div>

          {state?.error && (
            <p className="m-0 text-sm text-expense" role="alert">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 w-full px-4 py-2.5 rounded-[var(--radius-control)] bg-brand text-on-brand font-semibold transition-transform active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {/* Google OAuth belum dikonfigurasi — sembunyikan tombol tanpa menghapus kode route/action
        <form action={loginWithGoogle}>
          <button type="submit">Login dengan Google</button>
        </form>
        */}

        <p className="mt-6 mb-0 text-sm text-fg-muted text-center">
          Belum punya akun?{' '}
          <a href="/register" className="text-brand hover:underline">
            Daftar di sini
          </a>
        </p>
      </div>
    </main>
  )
}
