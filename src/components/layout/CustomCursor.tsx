import { useEffect, useRef } from 'react';
import { gsap, hasFinePointer, prefersReducedMotion } from '../../lib/motion';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasFinePointer || prefersReducedMotion || !ringRef.current || !glowRef.current) return;
    const ring = ringRef.current;
    const glow = glowRef.current;
    gsap.set([ring, glow], { xPercent: -50, yPercent: -50 });

    const rx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
    const gx = gsap.quickTo(glow, 'x', { duration: 1.0, ease: 'power3' });
    const gy = gsap.quickTo(glow, 'y', { duration: 1.0, ease: 'power3' });

    const onMove = (e: PointerEvent) => {
      gx(e.clientX);
      gy(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest?.('[data-magnet], a, button');
      if (target) {
        const rect = target.getBoundingClientRect();
        const small = rect.width < 90;
        rx(small ? rect.left + rect.width / 2 : e.clientX);
        ry(small ? rect.top + rect.height / 2 : e.clientY);
      } else {
        rx(e.clientX);
        ry(e.clientY);
      }
      ring.classList.toggle('is-link', !!target);
      ring.classList.toggle('is-ink', !!(e.target as HTMLElement | null)?.closest?.('.section--light'));
      ring.style.opacity = '1';
      glow.style.opacity = '1';
    };

    const onLeave = () => {
      ring.style.opacity = '0';
      glow.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={glowRef} className="cursor-glow" aria-hidden="true" />
      <div ref={ringRef} className="cursor" aria-hidden="true" />
    </>
  );
}
