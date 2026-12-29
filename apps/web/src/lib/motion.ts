import type { CSSProperties } from 'react';

export function staggerDelay(index: number, step = 70, max = 6): CSSProperties {
  return { '--reveal-delay': `${Math.min(index, max) * step}ms` } as CSSProperties;
}

export function motionIndex(index: number): CSSProperties {
  return { '--bar-index': index } as CSSProperties;
}

export function chartDotDelay(index: number, max = 22): CSSProperties {
  return { '--dot-index': Math.min(index, max) } as CSSProperties;
}
