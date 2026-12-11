import { FRAMES } from '../config';
export type FrameSet = { dir: string; count: number };
export const pickSet = (): FrameSet => {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const small = matchMedia('(max-width: 820px)').matches || (nav.deviceMemory ?? 8) <= 4 || !!nav.connection?.saveData;
  return small ? FRAMES.mobile : FRAMES.desktop;
};
const url = (s: FrameSet, i: number) => `${s.dir}/${FRAMES.prefix}${String(i + 1).padStart(FRAMES.pad, '0')}.${FRAMES.ext}`;

export function loadFrames(set: FrameSet, onProgress: (p: number) => void) {
  const imgs: (HTMLImageElement | undefined)[] = new Array(set.count);
  const coarse: number[] = [], rest: number[] = [];
  for (let i = 0; i < set.count; i++) (i % FRAMES.coarseStep === 0 || i === set.count - 1 ? coarse : rest).push(i);
  let coarseDone = 0, cancelled = false;
  const load = (i: number) => new Promise<void>((res) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { imgs[i] = im; res(); };
    im.onerror = () => { console.warn('Missing frame', url(set, i)); res(); }; // nearest loaded frame is used instead
    im.src = url(set, i);
  });
  const pool = async (queue: number[], tick?: () => void) => {
    const q = [...queue];
    await Promise.all(Array.from({ length: FRAMES.concurrency }, async () => {
      while (q.length && !cancelled) { await load(q.shift()!); tick?.(); }
    }));
  };
  const ready = pool(coarse, () => onProgress(++coarseDone / coarse.length)).then(() => { void pool(rest); });
  return { imgs, ready, cancel: () => { cancelled = true; } };
}
