import { useEffect, useRef } from 'react';
import { reduced } from '../lib/smooth';
export default function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const n = matchMedia('(max-width: 820px)').matches ? 22 : 54;
    // one pre-rendered glow sprite instead of a path fill per particle
    const sp = document.createElement('canvas'); sp.width = sp.height = 32;
    const g = sp.getContext('2d')!, gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,200,120,1)'); gr.addColorStop(.35, 'rgba(249,115,22,.55)'); gr.addColorStop(1, 'rgba(249,115,22,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    let w = 0, h = 0, raf = 0;
    const fit = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
    fit();
    const mk = (init: boolean) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 10, r: Math.random() * 7 + 4,
      v: Math.random() * 0.45 + 0.2, s: Math.random() * 6.28, a: Math.random() * 0.55 + 0.2 });
    const ps = Array.from({ length: n }, () => mk(true));
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y -= p.v; p.s += 0.01; p.x += Math.sin(p.s) * 0.3;
        if (p.y < -10) Object.assign(p, mk(false));
        ctx.globalAlpha = p.a * Math.min(1, p.y / (h * 0.5));
        ctx.drawImage(sp, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      raf = requestAnimationFrame(tick);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) tick(); };
    tick(); addEventListener('resize', fit); document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} className="embers" aria-hidden />;
}
