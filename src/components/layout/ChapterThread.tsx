import { useRef } from 'react';
import { SECTIONS } from '../../data/sections';
import { gsap, scrollToTarget, ScrollTrigger, useGSAP } from '../../lib/motion';

export function ChapterThread() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.fromTo(
        '.thread__line i',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } }
      );
      const stops = gsap.utils.toArray<HTMLButtonElement>('.thread__stop');
      SECTIONS.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (!el || !stops[idx]) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            stops[idx].classList.toggle('is-here', self.isActive);
            stops[idx].toggleAttribute('aria-current', self.isActive);
            if (self.isActive && ref.current) {
              ref.current.classList.toggle('on-light', el.classList.contains('section--light'));
            }
          },
          onEnter: () => stops[idx].classList.add('is-lit'),
          onLeaveBack: () => stops[idx].classList.remove('is-lit'),
        });
      });
    },
    { scope: ref }
  );

  return (
    <nav ref={ref} className="thread" aria-label="Chapters">
      <span className="thread__line" aria-hidden="true">
        <i />
      </span>
      {SECTIONS.map((sec) => (
        <button
          key={sec.id}
          type="button"
          className="thread__stop"
          aria-label={`Jump to ${sec.label}`}
          onClick={() => scrollToTarget(sec.id)}
        >
          <span>{sec.label}</span>
        </button>
      ))}
    </nav>
  );
}
