import type Lenis from 'lenis';
export const smooth: { lenis: Lenis | null } = { lenis: null };
export const scrollToY = (y: number) =>
  smooth.lenis ? smooth.lenis.scrollTo(y, { duration: 2.2 }) : window.scrollTo({ top: y, behavior: 'smooth' });
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
import { CHAPTERS, SCROLL_VH } from '../config';
export const chapterY = (id: string) => {
  const c = CHAPTERS.find((x) => x.id === id)!;
  return (c.range[0] + (c.range[1] - c.range[0]) * 0.35) * ((SCROLL_VH - 100) / 100) * innerHeight;
};
