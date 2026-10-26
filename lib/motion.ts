// Preset motion bersama. Dipakai konsisten di semua komponen interaktif
// supaya gerakan kerasa satu sistem, bukan angka acak per komponen.
//
// Preset dan helper:
// - snappy: tap/toggle. Cepat + bounce kecil biar kerasa "klik".
// - smooth: layout transition. Lebih pelan dan bounce lebih lembut.
// - easeOut: helper tuple buat prop `ease` di animate/initial.
// - exit: keluar selalu lebih cepat dari masuk.
//
// Durasi diambil dari token yang sama dengan CSS, biar gerak DOM dan
// gerak Motion gak beda.
import type { Transition } from 'motion/react';

export const snappy: Transition = {
  type: 'spring',
  visualDuration: 0.25,
  bounce: 0.15,
};

export const smooth: Transition = {
  type: 'spring',
  visualDuration: 0.4,
  bounce: 0.1,
};

export const easeOut: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const easeIn: [number, number, number, number] = [0.55, 0, 1, 0.45];

export const DUR = {
  instant: 100,
  fast: 160,
  base: 250,
  smooth: 400,
  enter: 560,
  draw: 700,
  shake: 300,
  undo: 5000,
} as const;

// Keluar pakai ease-in dan durasi paling pendek yang masih terbaca.
export const exit: Transition = {
  duration: DUR.fast / 1000,
  ease: easeIn,
};

// stagger: delay antar anak saat render list/grid.
export const stagger = 0.04;

// Getar satu elemen. Class k-shake diputar ulang dengan memaksa reflow,
// jadi elemennya gak dirombak (fokus dan nilai input tetap aman).
export function shake(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove('k-shake');
  void el.offsetWidth;
  el.classList.add('k-shake');
}

// Ambil easing dan durasi pegas dari token --spring-* di globals.css.
// Dipakai kalau sebuah library butuh string easing, bukan objek spring
// Motion. Sumber kebenaran tetap di CSS.
export function springEasing(name: 'snappy' | 'smooth'): {
  easing: string;
  duration: number;
} {
  if (typeof window === 'undefined') {
    return { easing: 'cubic-bezier(0.22, 1, 0.36, 1)', duration: 600 };
  }
  const styles = getComputedStyle(document.documentElement);
  const easing = styles.getPropertyValue(`--spring-${name}`).trim();
  const dur = Number.parseFloat(
    styles.getPropertyValue(`--spring-${name}-dur`),
  );
  return {
    easing: easing || 'cubic-bezier(0.22, 1, 0.36, 1)',
    duration: Number.isFinite(dur) ? dur : 600,
  };
}
