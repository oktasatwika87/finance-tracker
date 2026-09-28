// Preset motion bersama. Dipakai konsisten di semua komponen interaktif
// supaya gerakan kerasa satu sistem, bukan angka acak per komponen.
//
// Tiga preset:
// - snappy: tap/toggle. Cepat + bounce kecil biar kerasa "klik".
// - smooth: layout transition. Lebih pelan dan bounce lebih lembut.
// - easeOut: helper tuple buat prop `ease` di animate/initial/exit.
//
// stagger: delay antar anak saat render list/grid.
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

export const stagger = 0.04;
