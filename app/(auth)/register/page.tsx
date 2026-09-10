'use client'

import { useActionState } from 'react'
import { register } from './actions'

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(register, null)

  if (state?.success) {
    return (
      <div>
        <h1>Registrasi Berhasil</h1>
        <p>Cek email kamu untuk verifikasi akun.</p>
        <p>
          Sudah punya akun? <a href="/login">Login di sini</a>
        </p>
      </div>
    )
  }

  return (
    <div>
      <h1>Register</h1>
      <form action={formAction}>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" required />
        </div>
        <div>
          <label htmlFor="confirmPassword">Konfirmasi Password</label>
          <input type="password" id="confirmPassword" name="confirmPassword" required />
        </div>
        {state?.error && <p style={{ color: 'red' }}>{state.error}</p>}
        <button type="submit" disabled={isPending}>
          {isPending ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
      <p>
        Sudah punya akun? <a href="/login">Login di sini</a>
      </p>
    </div>
  )
}
