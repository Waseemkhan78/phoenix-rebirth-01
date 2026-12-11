import { useEffect, useRef } from 'react';
import gsap from 'gsap';
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    const el = ref.current!; el.style.display = 'block';
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    const mv = (e: MouseEvent) => { x(e.clientX); y(e.clientY); };
    const over = (e: MouseEvent) => el.classList.toggle('hot', !!(e.target as HTMLElement).closest('button'));
    addEventListener('mousemove', mv); addEventListener('mouseover', over);
    return () => { removeEventListener('mousemove', mv); removeEventListener('mouseover', over); };
  }, []);
  return <div ref={ref} className="cursor" />;
}
