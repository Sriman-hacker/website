import { lazy, useRef, useState } from 'react';
import { Section } from '../components/layout/Section';
import { SplitHeading } from '../components/motion/SplitText';
import { Stage } from '../components/three/Stage';
import { AWARDS } from '../data/awards';
import { ScrollTrigger, useGSAP } from '../lib/motion';

const AwardsScene = lazy(() => import('../components/three/AwardsScene'));

export function AchievementsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      if (!ref.current) return;
      ref.current.querySelectorAll('.award').forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 58%',
          onToggle: (self) => {
            if (self.isActive) setActive(idx);
          },
        });
      });
    },
    { scope: ref }
  );

  return (
    <Section
      id="achievements"
      bg="#061230"
      dust={{ shape: 'scatter', opacity: 0.45 }}
      className="achievements"
    >
      <div
        ref={ref}
        className="awards"
        onPointerMove={(e) => {
          const el = ref.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          el.style.setProperty('--sx', `${e.clientX - rect.left}px`);
          el.style.setProperty('--sy', `${e.clientY - rect.top}px`);
        }}
      >
        <SplitHeading id="achievements-title" lines={['Patents &', 'Milestones.']} />
        <div className="awards__stage-wrap">
          <Stage className="awards__stage" aria-label="Interactive 3D trophy plinth">
            {(live) => <AwardsScene live={live} awards={AWARDS} active={active} />}
          </Stage>
        </div>
        <ol className="awards__list">
          {AWARDS.map((item, idx) => (
            <li key={item.title} className={`award ${idx === active ? 'is-on' : ''}`}>
              {item.placement && <b className="award__place">{item.placement}</b>}
              <h3>{item.title}</h3>
              {(item.organiser || item.date) && (
                <p>{[item.organiser, item.date].filter(Boolean).join(' · ')}</p>
              )}
              {item.details && <p>{item.details}</p>}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
