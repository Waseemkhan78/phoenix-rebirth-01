import { scrollToY } from '../lib/smooth';
export default function Legend() {
  return (
    <section id="legend" className="legend">
      <p className="mono">06 — The Final Legend</p>
      <h2 className="display">PHOENIX<br /><span>REBIRTH OF FIRE</span></h2>
      <p className="tag">A LEGEND NEVER DIES.<br />IT RISES AGAIN.</p>
      <button className="cta" onClick={() => scrollToY(0)}><span>Rise Again</span><i /></button>
      <footer className="mono">© 2026 PHOENIX — REBIRTH OF FIRE</footer>
    </section>
  );
}
