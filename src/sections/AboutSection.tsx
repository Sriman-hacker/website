import { useRef } from 'react';
import { PortraitMedia } from '../components/layout/PortraitMedia';
import { Section } from '../components/layout/Section';
import { CountUp, ScrubParagraph, SplitHeading, TiltCard } from '../components/motion/SplitText';
import { PROFILE, STATS } from '../data/profile';
import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from '../lib/motion';

export function AboutSection() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion || !ref.current) return;
      gsap.fromTo(
        '.about__photo',
        { clipPath: 'inset(24% 24% 24% 24%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: '.about__photo', start: 'top 92%', end: 'top 35%', scrub: 0.5 },
        }
      );
      gsap.from('.about__skills li', {
        xPercent: 10,
        opacity: 0,
        stagger: 0.06,
        scrollTrigger: { trigger: '.about__skills', start: 'top 84%' },
      });
      gsap.from('.stat', {
        y: 70,
        opacity: 0,
        duration: 1.1,
        stagger: 0.08,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.stats', start: 'top 84%', once: true },
      });
    },
    { scope: ref }
  );

  const ripple = (scale: number) => {
    if (hasFinePointer && !prefersReducedMotion) {
      gsap.to('#warp-map', { attr: { scale }, duration: 0.65, ease: 'power2.out' });
    }
  };

  return (
    <Section id="about" tone="light" className="about">
      <div ref={ref}>
        <svg width="0" height="0" className="defs" aria-hidden="true">
          <filter id="warp">
            <feTurbulence type="fractalNoise" baseFrequency=".008 .014" numOctaves="2" seed="4" />
            <feDisplacementMap id="warp-map" in="SourceGraphic" scale="0" />
          </filter>
        </svg>

        <SplitHeading id="about-title" lines={['Beyond the', 'Ledger.']} className="about__h" />

        <div className="about__grid">
          <figure
            className="about__photo"
            onPointerEnter={() => {
              ripple(22);
              gsap.delayedCall(0.32, () => ripple(0));
            }}
          >
            <PortraitMedia src={PROFILE.aboutPortraitUrl} alt={PROFILE.portraitAlt} variant="card" />
          </figure>
          <div className="about__text">
            <ScrubParagraph className="about__lead">{PROFILE.description}</ScrubParagraph>
            <p className="about__now">
              {PROFILE.designation} in {PROFILE.specialisation}, {PROFILE.institution}, {PROFILE.city}.
            </p>
            <ul className="about__skills">
              {PROFILE.coreAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="stats-block">
          <p className="stats__eyebrow">One mark for every verified record</p>
          <ul className="stats" aria-label="Verified academic metrics">
            {STATS.map((stat, i) => (
              <li key={stat.label} className={`stat stat--${i}`}>
                <TiltCard className="stat__in">
                  <strong>
                    <CountUp value={stat.value} plus={stat.plus} delay={i * 0.08} />
                  </strong>
                  <span>{stat.label}</span>
                </TiltCard>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
