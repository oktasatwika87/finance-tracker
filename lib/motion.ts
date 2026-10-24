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
