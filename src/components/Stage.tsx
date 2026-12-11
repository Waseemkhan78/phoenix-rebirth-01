import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CHAPTERS, FRAMES, SCROLL_VH } from '../config';
import { loadFrames, pickSet } from '../lib/frameLoader';
import { smooth, reduced, scrollToY, chapterY } from '../lib/smooth';
gsap.registerPlugin(ScrollTrigger);

const ease = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const d = (n: number) => ({ '--d': n } as CSSProperties);
const THUMBS = [
  { crop: '0.58,0.02,0.38', f: 0.68, head: 'Scroll / 01', cap: 'The Crest', stat: 'You steer' },
  { crop: '0.35,0.23,0.30', f: 0.9, head: 'Flame / 02', cap: 'The Eye', stat: 'Eye of Fire' },
];

export default function Stage() {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null), hero = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), lab = useRef<HTMLSpanElement>(null), word = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0), [ready, setReady] = useState(false), [failed, setFailed] = useState(false);

  useEffect(() => {
    const rm = reduced(), set = pickSet(), canvas = cv.current!, ctx = canvas.getContext('2d', { alpha: false })!;
    const dprMax = set === FRAMES.mobile ? 1.5 : 2;
    const { imgs, ready: coarse, cancel } = loadFrames(set, setPct);
    let progress = 0, cur = 0, last = -1, raf = 0, live = false, zoom = 1, lastZoom = 0;

    let lenis: Lenis | null = null;
    const tickFn = (t: number) => lenis?.raf(t * 1000);
    if (!rm) {
      lenis = new Lenis({ lerp: 0.09 }); smooth.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tickFn); gsap.ticker.lagSmoothing(0);
    }

    // Only touch the DOM when a value really changed.
    const els = new Map<string, HTMLElement>(), cache = new Map<string, number>();
    root.current!.querySelectorAll<HTMLElement>('[data-ch]').forEach((e) => els.set(e.dataset.ch!, e));
    const paint = () => {
      CHAPTERS.forEach((c, i) => {
        const el = els.get(c.id)!, [a, b] = c.range, f = (b - a) * 0.28;
        let o = 1;
        if (progress < a || progress > b) o = 0;
        else if (i > 0 && progress < a + f) o = (progress - a) / f;
        else if (i < CHAPTERS.length - 1 && progress > b - f) o = (b - progress) / f;
        o = Math.round(o * 100) / 100;
        if (cache.get(c.id) === o) return;
        cache.set(c.id, o);
        el.style.opacity = String(o); el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        el.style.transform = rm ? 'none' : `translate3d(0,${(1 - o) * 26}px,0)`;
        if (o > 0.5 && lab.current) lab.current.textContent = c.label;
      });
      const e0 = CHAPTERS[3].range[0];
      zoom = Math.round((1 + 0.05 * ease((progress - e0) / 0.2)) * 1000) / 1000;
      const g = Math.round(85 * ease((progress - (e0 - 0.05)) / 0.12) * (1 - ease((progress - 0.9) / 0.06))) / 100;
      if (cache.get('g') !== g) { cache.set('g', g); glow.current!.style.opacity = String(g); }
      const w = Math.round((1 - ease((progress - 0.08) / 0.1)) * 100) / 100;
      if (cache.get('w') !== w) { cache.set('w', w); word.current!.style.opacity = String(w); }
      bar.current!.style.transform = `scaleY(${progress.toFixed(3)})`;
    };

    const nearest = (i: number) => {
      for (let k = 0; k < set.count; k++) { const a = imgs[i - k] ?? imgs[i + k]; if (a) return a; }
      return undefined;
    };
    const draw = (i: number) => {
      const img = nearest(i); if (!img) return;
      const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
      const s = cw / ch >= 1 ? Math.max(cw / iw, ch / ih) : (cw / iw) * FRAMES.mobileZoom;
      ctx.drawImage(img, (cw - iw * s) / 2, (ch - ih * s) / 2, iw * s, ih * s);
    };
    const thumbs = () => root.current!.querySelectorAll<HTMLCanvasElement>('canvas[data-crop]').forEach((c) => {
      const [x, y, s] = c.dataset.crop!.split(',').map(Number);
      const img = nearest(Math.round(Number(c.dataset.f) * (set.count - 1))); if (!img) return;
      const iw = img.naturalWidth, ih = img.naturalHeight, side = s * iw;
      c.getContext('2d')!.drawImage(img, x * iw, y * ih, side, side, 0, 0, c.width, c.height);
      c.classList.add('ok');
    });

    // Render loop sleeps when the frame has settled; scroll wakes it.
    const loop = () => {
      raf = 0;
      const t = Math.round(progress * (set.count - 1));
      cur = rm ? t : cur + (t - cur) * 0.2;
      if (Math.abs(t - cur) < 0.5) cur = t;
      const idx = Math.round(cur);
      if (live && idx !== last) { draw(idx); last = idx; }
      if (zoom !== lastZoom) { canvas.style.transform = `scale(${zoom})`; lastZoom = zoom; }
      if (cur !== t) wake();
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const fit = () => {
      const dpr = Math.min(devicePixelRatio || 1, dprMax);
      canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr); last = -1; wake();
    };
    fit(); addEventListener('resize', fit);

    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => { progress = s.progress; paint(); wake(); },
    });
    paint();

    let timer = 0;
    coarse.then(() => {
      if (!imgs.some(Boolean)) { setFailed(true); }
      else { live = true; last = -1; setReady(true); thumbs(); wake(); }
      timer = window.setTimeout(() => hero.current?.classList.add('is-revealed'), rm ? 0 : 900);
    });
    return () => {
      cancel(); cancelAnimationFrame(raf); clearTimeout(timer); st.kill(); removeEventListener('resize', fit);
      if (lenis) { gsap.ticker.remove(tickFn); lenis.destroy(); smooth.lenis = null; }
    };
  }, []);

  return (
    <>
      <div className={`loader${ready ? ' done' : ''}`} role="status">
        <h1 className="display">PHOENIX</h1>
        <div className="line"><i style={{ transform: `scaleX(${pct})` }} /></div>
        <p className="mono">{failed ? 'Frames could not be loaded. Check /public/frames.' : `Igniting ${Math.round(pct * 100)}%`}</p>
      </div>
      <section ref={root} className="stage" style={{ height: `${SCROLL_VH}vh` }}>
        <div className="pin">
          <canvas ref={cv} />
          <div className="word" ref={word} aria-hidden><span className={ready ? 'in' : ''}>PHOENIX</span></div>
          <div className="eyeglow" ref={glow} />
          <div className="vignette" /><div className="grain" />
          <div className="ov hero" data-ch="awakening" ref={hero}>
            <div className="copy">
              <p className="eyebrow mono rv" style={d(1)}><i />Phoenix — Rebirth of Fire</p>
              <h1 className="h1 rv" style={d(2)}>Born from ashes.<br /><em>Destined to rise.</em></h1>
              <p className="lede rv" style={d(3)}>A cinematic journey through flame, flight and rebirth. Your scroll steers the Phoenix.</p>
              <div className="actions rv" style={d(4)}>
                <button className="gold-pill" onClick={() => scrollToY(chapterY('flight'))}>Begin the ascent<span>→</span></button>
                <button className="ulink" onClick={() => scrollToY(chapterY('eye'))}>See the eye ↗</button>
              </div>
              <div className="scroll rv" style={d(5)}><span className="mono">Scroll</span><i /></div>
            </div>
            <div className="cards">
              {THUMBS.map((t, i) => (
                <article className={`card rv${i ? ' drop' : ''}`} style={d(6 + i)} key={t.head}>
                  <header className="mono"><span>{t.head}</span></header>
                  <div className="thumb"><canvas width={360} height={360} data-crop={t.crop} data-f={t.f} /><b>{t.cap}</b></div>
                  <p className="stat">{t.stat}</p>
                  <div className="dots"><i className="on" /><i /><i /></div>
                </article>
              ))}
            </div>
          </div>
          <div className="ov" data-ch="flight"><p className="mono">The Flight</p><h3 className="display">Every wingbeat<br />obeys your hand.</h3></div>
          <div className="ov" data-ch="spirit">
            <h3 className="display">NOT EVERY END<br />IS THE END.</h3>
            <p className="tag">SOME ENDINGS<br />ARE BEGINNINGS.</p>
          </div>
          <div className="ov" data-ch="eye"><h3 className="display">WITHIN THE FLAME<br />LIVES IMMORTALITY.</h3></div>
          <div className="ov" data-ch="rebirth"><h3 className="display gold">FROM ASHES,<br />WE RISE.</h3></div>
          <div className="hud"><span className="mono" ref={lab}>{CHAPTERS[0].label}</span><div className="rail"><div ref={bar} /></div></div>
        </div>
      </section>
    </>
  );
}
