'use client';

import { useActionState } from 'react'
import { register } from './actions'

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(register, null)

  if (state?.success) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-canvas text-fg">
        <div className="w-full max-w-sm bg-surface border border-line rounded-[var(--radius-card)] p-6 text-center shadow-[inset_0_1px_0_rgb(255_255_255_0.04)]">
          <h1 className="mt-0 mb-2 text-[22px] font-semibold tracking-tight">
            Registrasi Berhasil
          </h1>
          <p className="mt-0 mb-4 text-sm text-fg-muted">
            Cek email kamu untuk verifikasi akun.
          </p>
          <p className="mt-0 mb-0 text-sm text-fg-muted">
            Sudah punya akun?{' '}
            <a href="/login" className="text-brand hover:underline">
              Login di sini
            </a>
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-canvas text-fg">
      <div className="w-full max-w-sm bg-surface border border-line rounded-[var(--radius-card)] p-6 shadow-[inset_0_1px_0_rgb(255_255_255_0.04)]">
        <h1 className="mt-0 mb-1 text-[22px] font-semibold tracking-tight">
          Daftar
        </h1>
        <p className="mt-0 mb-6 text-sm text-fg-muted">
          Bikin akun baru untuk mulai catat transaksi.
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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirmPassword" className="text-sm text-fg-muted">
              Konfirmasi Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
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
            {isPending ? 'Memproses...' : 'Daftar'}
          </button>
        </form>

        <p className="mt-6 mb-0 text-sm text-fg-muted text-center">
          Sudah punya akun?{' '}
          <a href="/login" className="text-brand hover:underline">
            Login di sini
          </a>
        </p>
      </div>
    </main>
  )
}
