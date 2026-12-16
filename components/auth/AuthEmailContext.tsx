'use client';

import { createContext, useContext, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

type AuthState = {
  /** Email yang sudah diketik. Ikut terbawa antara Masuk dan Daftar. */
  email: string;
  setEmail: (value: string) => void;
};

const AuthContext = createContext<AuthState>({
  email: '',
  setEmail: () => {},
});

// Layout auth hidup selama perpindahan antara /login dan /register, jadi
// state di sini bertahan. Email ikut terbawa lewat state, bukan lewat URL.
export function AuthEmailProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState('');

  return (
    <AuthContext.Provider value={{ email, setEmail }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

// Tanpa langganan apa pun, tapi tetap memberi tahu kalau halaman sudah
// pernah di-hidrasi di browser.
function subscribe() {
  return () => {};
}

// True kalau halaman ini sudah di-hidrasi: artinya user pindah halaman
// di dalam aplikasi, bukan baru membuka halaman dari awal.
export function useSudahHidrasi() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
