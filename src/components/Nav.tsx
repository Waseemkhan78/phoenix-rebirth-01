import { scrollToY, chapterY } from '../lib/smooth';
export default function Nav() {
  return (
    <nav className="nav">
      <button className="logo" onClick={() => scrollToY(0)} aria-label="Back to top">PHOENIX</button>
      <div className="links">
        <button onClick={() => scrollToY(chapterY('flight'))}>Flight</button>
        <button onClick={() => scrollToY(chapterY('spirit'))}>Spirit</button>
        <button onClick={() => scrollToY(chapterY('eye'))}>Eye</button>
        <button onClick={() => scrollToY(document.getElementById('notes')!.offsetTop)}>Notes</button>
        <button onClick={() => scrollToY(document.getElementById('legend')!.offsetTop)}>Legend</button>
      </div>
    </nav>
  );
}
