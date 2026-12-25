import { useRef } from 'react';
import { Section } from '../components/layout/Section';
import { SplitHeading } from '../components/motion/SplitText';
import { EDUCATION } from '../data/profile';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion';

export function EducationSection() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ref.current) return;
      if (prefersReducedMotion) {
        gsap.utils.toArray<HTMLElement>('.edu').forEach((el) => el.classList.add('is-lit'));
        return;
      }
      gsap.fromTo(
        '.edu-line i',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.edu-list', start: 'top 62%', end: 'bottom 62%', scrub: 0.3 },
        }
      );
      gsap.utils.toArray<HTMLElement>('.edu').forEach((row) => {
        const q = gsap.utils.selector(row);
        gsap.fromTo(
          q('.edu__year'),
          { yPercent: 38 },
          {
            yPercent: -38,
            ease: 'none',
            scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: 'top 64%', toggleActions: 'play none none reverse' },
        });
        tl.call(() => row.classList.toggle('is-lit', !tl.reversed()), undefined, 0.01)
          .from(q('.edu__card'), { x: row.matches(':nth-child(even)') ? 64 : -64, opacity: 0, duration: 0.95 }, 0)
          .from(q('.edu__more'), { clipPath: 'inset(0% 0% 100% 0%)', y: -14, opacity: 0, duration: 0.85 }, 0.18);

        const b = q('.edu__score b')[0] as HTMLElement | undefined;
        if (b) {
          const target = Number(b.dataset.v);
          const state = { v: 0 };
          tl.fromTo(q('.edu__bar i'), { scaleX: 0 }, { scaleX: target / 100, duration: 1.3 }, 0.25).to(
            state,
            {
              v: target,
              duration: 1.3,
              onUpdate: () => {
                b.textContent = `${state.v.toFixed(Number.isInteger(target) ? 0 : 2)}%`;
              },
            },
            0.25
          );
        }
      });
    },
    { scope: ref }
  );

  return (
    <Section id="education" bg="#123fa6" dust={{ shape: 'bars', opacity: 0.55 }} className="education">
      <div ref={ref}>
        <SplitHeading id="education-title" lines={['Educational', 'journey.']} />
        <div className="edu-wrap">
          <span className="edu-line" aria-hidden="true">
            <i />
          </span>
          <ol className="edu-list">
            {EDUCATION.map((item) => (
              <li key={`${item.year}-${item.degree}`} className="edu">
                <span className="edu__year" aria-hidden="true">
                  {item.year === 'Pursuing' ? 'PhD' : item.year.slice(-4)}
                </span>
                <span className="edu__node" aria-hidden="true" />
                <article className="edu__card">
                  <p className="edu__when">{item.year}</p>
                  <h3>
                    {item.degree}
                    {item.field && <em>{item.field}</em>}
                  </h3>
                  <div className="edu__more">
                    <p>{item.institution}</p>
                    <p>{item.boardOrStatus}</p>
                    {item.score !== undefined && (
                      <div className="edu__score">
                        <b data-v={item.score}>{item.score}%</b>
                        <span className="edu__bar">
                          <i style={{ transform: `scaleX(${item.score / 100})` }} />
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
