// Central frame + chapter configuration. Change paths/counts here only.
export const FRAMES = {
  desktop: { dir: '/frames', count: 240 },
  mobile: { dir: '/frames-m', count: 120 },
  prefix: 'phoenix_', pad: 3, ext: 'webp',
  coarseStep: 6,      // first pass loads every Nth frame so scrolling works early
  concurrency: 6,
  mobileZoom: 1.45,   // portrait screens: width-fit multiplier (tune to taste)
};
export const SCROLL_VH = 800; // total height of the pinned stage
// Chapter windows as fraction of stage scroll progress. Eye close-up begins ~0.69.
export const CHAPTERS = [
  { id: 'awakening', label: '01 — The Awakening', range: [0, 0.13] },
  { id: 'flight',    label: '02 — The Flight',    range: [0.15, 0.36] },
  { id: 'spirit',    label: '03 — The Spirit',    range: [0.4, 0.62] },
  { id: 'eye',       label: '04 — The Eye of Fire', range: [0.7, 0.89] },
  { id: 'rebirth',   label: '05 — Rebirth',       range: [0.91, 1] },
] as const;
