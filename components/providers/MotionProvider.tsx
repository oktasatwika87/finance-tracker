'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

// reducedMotion="user" -> hormati prefers-reduced-motion sistem operasi.
// Pasang di root sekali, semua <motion.*> di bawah otomatis patuh.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
