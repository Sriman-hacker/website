import { AnimatePresence, motion } from 'framer-motion';
import { lazy, useRef, useState } from 'react';
import { PublicationExplorer } from '../components/layout/ExplorerWidgets';
import { Section } from '../components/layout/Section';
import { CountUp, SplitHeading } from '../components/motion/SplitText';
import { Stage } from '../components/three/Stage';
import { getWorkForTopic, RESEARCH_LINKS } from '../data/archive';
import { OUTPUT_TALLY, RESEARCH_FIELDS } from '../data/publications';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion';

const NetworkScene = lazy(() => import('../components/three/NetworkScene'));

function OutputTally() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion || !ref.current) return;
      gsap.utils.toArray<HTMLElement>('.output__row').forEach((row, rowIdx) => {
        gsap.from(row.querySelectorAll('.output__marks i'), {
          scaleY: 0,
          opacity: 0,
          stagger: 0.022,
          duration: 0.7,
          delay: rowIdx * 0.06,
          ease: 'expo.out',
          scrollTrigger: { trigger: row, start: 'top 88%', once: true },
        });
      });
    },
    { scope: ref }
  );

  return (
    <figure ref={ref} className="output">
      <figcaption>One mark for every verified record</figcaption>
      {OUTPUT_TALLY.map((row, idx) => (
        <div key={row.id} className="output__row">
          <strong>
            <CountUp value={row.count} plus={row.plus} delay={idx * 0.08} />
          </strong>
          <span className="output__label">{row.label}</span>
          <span
            className={`output__marks ${row.plus ? 'is-open' : ''}`}
            aria-hidden="true"
          >
            {Array.from({ length: row.count }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </div>
      ))}
    </figure>
  );
}

export function ResearchSection() {
  const [active, setActive] = useState<string | null>(null);
  const toggle = (topic: string) => setActive((cur) => (cur === topic ? null : topic));
  const work = active ? getWorkForTopic(active) : [];

  return (
    <Section id="research" bg="#0a2566" dust={{ shape: 'scatter', opacity: 0.3 }} className="research">
      <SplitHeading id="research-title" lines={['Research That', 'Connects Domains.']} />

      <div className="network">
        <Stage
          className="network__stage"
          aria-label="Interactive 3D research topic constellation"
          fallback={
            <div className="chips">
              {RESEARCH_FIELDS.map((field) => (
                <button
                  key={field}
                  type="button"
                  aria-pressed={active === field}
                  onClick={() => toggle(field)}
                >
                  {field}
                </button>
              ))}
            </div>
          }
        >
          {(live) => (
            <NetworkScene
              live={live}
              fields={RESEARCH_FIELDS}
              links={RESEARCH_LINKS}
              active={active}
              onSelect={toggle}
            />
          )}
        </Stage>

        <div className="network__info" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={active || 'intro'}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.32 }}
            >
              {active ? (
                <>
                  <h3>{active}</h3>
                  <ul>
                    {work.slice(0, 7).map((item) => (
                      <li key={`${item.kind}-${item.title}`}>
                        <small>{item.kind}</small>
                        {item.title}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <h3>Six themes, one practice</h3>
                  <p>
                    Two themes connect whenever a publication or conference paper bridges both.
                    Thicker edges reflect more shared records. Select a node to inspect the work.
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <OutputTally />

      <div className="research__find">
        <h3 className="sub">Find a publication</h3>
        <PublicationExplorer />
      </div>
    </Section>
  );
}
