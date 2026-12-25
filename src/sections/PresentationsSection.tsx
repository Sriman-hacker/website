import { useRef, useState } from 'react';
import { FilterChips } from '../components/layout/ExplorerWidgets';
import { Section } from '../components/layout/Section';
import { MagneticButton, SplitHeading } from '../components/motion/SplitText';
import { unique } from '../data/archive';
import { PAPERS_PRESENTED, PRESENTATION_LEVEL_COUNTS } from '../data/presentations';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion';

const TOPICS = unique(PAPERS_PRESENTED.flatMap((p) => p.topics));
const LEVELS = ['National', 'International', 'Unspecified'];
const YEARS = unique(PAPERS_PRESENTED.map((p) => p.year)).sort().reverse();

export function PresentationsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('');
  const [year, setYear] = useState('');
  const [expanded, setExpanded] = useState(false);

  const filtered = PAPERS_PRESENTED.filter(
    (p) =>
      (!topic || p.topics.includes(topic)) &&
      (!level || p.level === level) &&
      (!year || p.year === year)
  );
  const visible = expanded || topic || level || year ? filtered : filtered.slice(0, 6);

  useGSAP(
    () => {
      if (!prefersReducedMotion) {
        const cards = gsap.utils.toArray<HTMLElement>('.talk');
        cards.slice(0, -1).forEach((card, i) => {
          const inner = card.firstElementChild;
          if (!inner || !cards[i + 1]) return;
          gsap.to(inner, {
            scale: 0.94 - Math.min(cards.length - i, 6) * 0.005,
            rotate: i % 2 ? 0.7 : -0.7,
            '--shade': 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: cards[i + 1],
              start: 'top 85%',
              end: 'top 15%',
              scrub: true,
            },
          });
        });
      }
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(raf);
    },
    { scope: ref, dependencies: [topic, level, year, expanded], revertOnUpdate: true }
  );

  return (
    <Section id="presentations" tone="light" className="lectures">
      <div ref={ref}>
        <SplitHeading id="presentations-title" lines={['Papers Presented', 'Across Forums.']} />
        <p style={{ color: 'var(--soft)', marginTop: 18, maxWidth: '64ch' }}>
          {PRESENTATION_LEVEL_COUNTS.total} detailed paper presentations ({PRESENTATION_LEVEL_COUNTS.national}{' '}
          National, {PRESENTATION_LEVEL_COUNTS.international} International,{' '}
          {PRESENTATION_LEVEL_COUNTS.unspecified} level not stated in source CV).
        </p>

        <div className="lectures__bar">
          <FilterChips label="Filter by theme" options={TOPICS} value={topic} onChange={setTopic} all="All themes" />
          <FilterChips label="Filter by level" options={LEVELS} value={level} onChange={setLevel} all="All levels" />
          <FilterChips label="Filter by year" options={YEARS} value={year} onChange={setYear} all="All years" />
        </div>

        <ol className="talks">
          {visible.map((item, idx) => (
            <li
              key={item.id}
              className="talk"
              style={{ '--i': Math.min(idx, 6) } as React.CSSProperties}
            >
              <article className={`talk__card talk__card--${idx % 4}`}>
                <span className="talk__glyph" aria-hidden="true">
                  {item.glyph}
                </span>
                <h3>{item.title}</h3>
                <p className="talk__where">
                  {[
                    item.level === 'Unspecified' ? 'Conference / Seminar' : `${item.level} level`,
                    item.institution,
                    item.date,
                  ].join(' · ')}
                </p>
                <details>
                  <summary>Forum details</summary>
                  <p>{item.event}</p>
                </details>
                <p className="talk__topics">
                  {item.topics.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </p>
              </article>
            </li>
          ))}
        </ol>

        {!visible.length && (
          <p className="empty">
            No presentations match those filters.{' '}
            <button
              type="button"
              onClick={() => {
                setTopic('');
                setLevel('');
                setYear('');
              }}
            >
              Clear filters
            </button>
          </p>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {!topic && !level && !year && filtered.length > 6 && (
            <MagneticButton onClick={() => setExpanded((e) => !e)}>
              {expanded ? 'Show featured 6' : `Show all ${filtered.length} presentations`}
            </MagneticButton>
          )}
          <MagneticButton to="/archive" state={{ type: 'Papers presented' }}>
            View in academic archive
          </MagneticButton>
        </div>
      </div>
    </Section>
  );
}
