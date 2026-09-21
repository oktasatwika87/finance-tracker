'use client'

import { useActionState } from 'react'
import { login, loginWithGoogle } from './actions'

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, null)

  return (
    <div>
      <h1>Login</h1>
      <form action={formAction}>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" required />
        </div>
        {state?.error && <p style={{ color: 'red' }}>{state.error}</p>}
        <button type="submit" disabled={isPending}>
          {isPending ? 'Memproses...' : 'Login'}
        </button>
      </form>
      {/*
      {/* Google OAuth belum dikonfigurasi — sembunyikan tombol tanpa menghapus kode route/action
      <form action={loginWithGoogle}>
        <button type="submit">Login dengan Google</button>
      </form>
      */}
      <p>
        Belum punya akun? <a href="/register">Daftar di sini</a>
      </p>
    </div>
  )
}
