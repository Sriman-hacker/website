import { useRef } from 'react';
import { Section } from '../components/layout/Section';
import { SplitHeading } from '../components/motion/SplitText';
import { JOURNEY_CHAPTERS } from '../data/profile';
import { gsap, prefersReducedMotion, scrollToTarget, ScrollTrigger, useGSAP, WIDE_QUERY } from '../lib/motion';

function ArcadePortal({ index }: { index: number }) {
  const focusX = [250, 330, 400][index % 3];
  const archPath = (k: number) => {
    const s = Math.pow(0.74, k);
    const r = 330 * s;
    const h = 380 * s;
    const cx = 400 + (focusX - 400) * (1 - s);
    const base = 620 - (1 - s) * 190;
    return `M${cx - r} ${base}V${base - h}A${r} ${r * 0.92} 0 0 1 ${cx + r} ${base - h}V${base}`;
  };
  const endS = Math.pow(0.74, 6);
  const endX = 400 + (focusX - 400) * (1 - endS);
  const endY = 620 - (1 - endS) * 190;

  return (
    <svg className={`arcade arcade--${index % 3}`} viewBox="0 -90 800 730" aria-hidden="true">
      <defs>
        <radialGradient id={`lamp-${index}`}>
          <stop offset="0" stopColor="#ffe6b4" />
          <stop offset="0.25" stopColor="#d4af72" stopOpacity="0.55" />
          <stop offset="1" stopColor="#d4af72" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="arcade__lamp" cx={endX} cy={endY - 90} r={150 + index * 60} fill={`url(#lamp-${index})`} />
      {Array.from({ length: 7 }, (_, k) => (
        <path
          key={k}
          d={archPath(k)}
          pathLength={1}
          style={{ '--k': k, opacity: 1 - k * 0.1 } as React.CSSProperties}
        />
      ))}
      {[-1, 1].map((side) => (
        <path
          key={side}
          d={`M${400 + side * 330} 620L${endX + side * 330 * endS} ${endY}`}
          pathLength={1}
          style={{ '--k': 2, opacity: 0.6 } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

export function ExperienceSection() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      const slides = gsap.utils.toArray<HTMLElement>('.chapter');
      const count = slides.length;
      const mm = gsap.matchMedia();
      mm.add({ wide: WIDE_QUERY, small: '(max-width: 899px)' }, ({ conditions }) => {
        if (!conditions?.wide || prefersReducedMotion) {
          slides.forEach((s) =>
            ScrollTrigger.create({
              trigger: s,
              start: 'top 72%',
              onEnter: () => s.classList.add('is-on'),
            })
          );
          return;
        }
        const stops = gsap.utils.toArray<HTMLButtonElement>('.route__stop');
        const ease = gsap.parseEase('power1.inOut');
        const apply = (prog: number) => {
          const idxFloat = prog * (count - 1);
          gsap.set('.chapters', { xPercent: -100 * idxFloat });
          gsap.set('.route__fill', { scaleX: prog });
          slides.forEach((slide, i) => {
            const d = i - idxFloat;
            slide.style.setProperty('--d', String(d));
            slide.classList.toggle('is-on', Math.abs(d) < 0.55);
            stops[i]?.classList.toggle('is-on', idxFloat >= i - 0.4);
          });
        };
        const remap = (p: number) => {
          const seg = p * (count - 1);
          const base = Math.min(count - 2, Math.floor(seg));
          return (base + ease(gsap.utils.clamp(0, 1, (seg - base - 0.14) / 0.72))) / (count - 1);
        };
        apply(0);
        ScrollTrigger.create({
          trigger: '.chapters-track',
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => apply(remap(self.progress)),
        });
        return () => {
          gsap.set('.chapters', { clearProps: 'all' });
        };
      });
    },
    { scope: ref }
  );

  const jumpChapter = (idx: number) => {
    const track = ref.current?.querySelector<HTMLElement>('.chapters-track');
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const span = track.offsetHeight - window.innerHeight;
    scrollToTarget(top + (idx / (JOURNEY_CHAPTERS.length - 1)) * span);
  };

  return (
    <Section id="experience" bg="#061230" dust={{ shape: 'wave', opacity: 0.55 }} className="experience">
      <div ref={ref}>
        <SplitHeading id="experience-title" lines={['A Journey of', 'Academic Growth.']} />
        <div className="chapters-track" style={{ '--n': JOURNEY_CHAPTERS.length } as React.CSSProperties}>
          <div className="chapters-view">
            <div className="chapters">
              {JOURNEY_CHAPTERS.map((ch, idx) => (
                <article
                  key={`${ch.institution}-${ch.from}`}
                  className={`chapter ${ch.current ? 'chapter--now' : ''}`}
                >
                  <span className="chapter__year" aria-hidden="true">
                    {ch.from}
                  </span>
                  <ArcadePortal index={idx} />
                  <div className="chapter__copy">
                    <p className="chapter__no">Chapter {String(idx + 1).padStart(2, '0')}</p>
                    <h3>{ch.institution}</h3>
                    <p className="chapter__city">{ch.city}</p>
                    <p className="chapter__role">{ch.role}</p>
                    <p className="chapter__when">
                      {ch.from}–{ch.to}
                      {ch.current && (
                        <span className="now">
                          <i aria-hidden="true" />
                          Current
                        </span>
                      )}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <div className="route" role="group" aria-label="Go to chapter">
              <span className="route__line" aria-hidden="true">
                <i className="route__fill" />
              </span>
              {JOURNEY_CHAPTERS.map((ch, idx) => (
                <button
                  key={`${ch.institution}-${idx}`}
                  type="button"
                  className="route__stop"
                  onClick={() => jumpChapter(idx)}
                >
                  <i aria-hidden="true" />
                  {ch.institution.split(' ')[0]} ({ch.from})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
