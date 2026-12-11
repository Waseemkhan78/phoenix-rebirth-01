import { useEffect, useRef } from 'react';
export default function Notes() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.querySelectorAll('.rise').forEach((n) => n.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18 });
    el.querySelectorAll('.rise').forEach((n, i) => { (n as HTMLElement).style.setProperty('--i', String(i % 4)); io.observe(n); });
    return () => io.disconnect();
  }, []);
  const arcs = [60, 85, 110, 135];
  return (
    <section id="notes" className="notes" ref={ref}>
      <div className="nhead">
        <p className="mono rise"><b>02</b> Field notes — why a phoenix</p>
        <h2 className="display rise">It burns, it settles, then it rises in full flame.</h2>
        <p className="rise">A phoenix never rises half-way. It ends, rests in the ash, and only then returns whole. Every chapter of this experience is paced the same way.</p>
      </div>
      <div className="bento">
        <article className="note dark tall rise">
          <p className="mono">Note 01 · Origin</p>
          <h3>One bird, many names</h3>
          <p>Egypt told of the Bennu, China of the Fenghuang, Persia of the Simurgh, and Slavic tales of the Firebird. Different skies, the same promise of return.</p>
          <svg viewBox="0 0 300 160" className="fan" aria-hidden>
            {arcs.map((r, i) => <path key={r} d={`M${150 - r} 150 A${r} ${r} 0 0 1 ${150 + r} 150`} pathLength={1} style={{ ['--k' as string]: i }} />)}
            {[...Array(9)].map((_, i) => { const a = Math.PI * (i + 1) / 10; return <circle key={i} cx={150 - Math.cos(a) * 135} cy={150 - Math.sin(a) * 135} r={4} style={{ ['--k' as string]: i }} />; })}
          </svg>
        </article>
        <article className="note rise"><p className="mono">Note 02 · Cycle</p><h3>Ashes are a beginning</h3>
          <p>In the classical telling the phoenix builds a nest, burns, and a new bird rises from what remains.</p><p className="mono lesson">→ End well. Rise again.</p></article>
        <article className="note rise"><p className="mono">Note 03 · Fire</p><h3>The colour of embers</h3>
          <p>Three tones carry this whole site, from the smoulder to the spark.</p>
          <div className="chips"><i style={{ background: '#7C2D12' }} /><i style={{ background: '#F97316' }} /><i style={{ background: '#F5C16C' }} /></div></article>
        <article className="note wide rise"><p className="mono">Note 04 · Legend</p><h3>A symbol that outlived empires</h3>
          <p>Roman coins carried the phoenix as a promise of renewal. The image has survived because its message is simple: nothing ends for good.</p>
          <svg viewBox="0 0 100 100" className="ring" aria-hidden>{[44, 32, 20, 8].map((r) => <circle key={r} cx="50" cy="50" r={r} />)}</svg></article>
      </div>
      <div className="stats rise">
        <div><p className="mono">Cycle</p><b>~500</b><small>years, classical telling</small><div className="ruler"><i /></div></div>
        <div><p className="mono">Traditions</p><b>4</b><small>cultures, one bird</small><div className="pops">{[...Array(4)].map((_, i) => <i key={i} style={{ ['--k' as string]: i }} />)}</div></div>
        <div><p className="mono">Endings</p><b>Zero</b><small>final ones</small><div className="shim" /></div>
        <div><p className="mono">Display</p><b className="it">One fire</b><small>one rebirth</small>
          <svg viewBox="0 0 100 40" className="arc" aria-hidden><path d="M5 38 A45 36 0 0 1 95 38" pathLength={1} /></svg></div>
      </div>
      <p className="closing display rise">Walk through the fire. Rise in full flame.</p>
    </section>
  );
}
