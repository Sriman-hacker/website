import { useRef, type ReactNode } from 'react';
import { SECTIONS } from '../../data/sections';
import { setDustState, type DustShape } from '../../lib/dustState';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/motion';
import { ScrambleEyebrow } from '../motion/SplitText';

export function Section({
  id,
  tone = 'dark',
  bg = '#061230',
  dust,
  className = '',
  children,
  bare = false,
}: {
  id: string;
  tone?: 'dark' | 'light';
  bg?: string;
  dust?: { shape: DustShape; opacity: number };
  className?: string;
  children: ReactNode;
  bare?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const idx = SECTIONS.findIndex((s) => s.id === id);

  useGSAP(
    () => {
      if (!ref.current) return;
      const activate = () => {
        if (dust) setDustState(dust);
        if (tone === 'dark') {
          gsap.to(document.body, {
            backgroundColor: bg,
            duration: prefersReducedMotion ? 0 : 0.85,
            ease: 'power1.out',
            overwrite: 'auto',
          });
        }
      };

      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top 60%',
        end: 'bottom 60%',
        onEnter: activate,
        onEnterBack: activate,
      });

      if (tone === 'light' && !prefersReducedMotion) {
        gsap.fromTo(
          ref.current,
          { clipPath: 'inset(0% 6% 0% 6% round 48px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top bottom',
              end: 'top 15%',
              scrub: true,
            },
          }
        );
      }
    },
    { scope: ref }
  );

  return (
    <section
      id={id}
      ref={ref}
      className={`section section--${tone} ${className}`}
      aria-labelledby={`${id}-title`}
    >
      {!bare && idx >= 0 && (
        <div className="section-tag">
          <span className="section-tag__n">
            <ScrambleEyebrow>{String(idx + 1).padStart(2, '0')}</ScrambleEyebrow>
          </span>
          <ScrambleEyebrow>{SECTIONS[idx].label}</ScrambleEyebrow>
        </div>
      )}
      {children}
    </section>
  );
}
