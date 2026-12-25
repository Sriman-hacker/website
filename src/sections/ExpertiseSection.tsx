import { AnimatePresence, motion } from 'framer-motion';
import { List, Orbit } from 'lucide-react';
import { lazy, useState } from 'react';
import { Section } from '../components/layout/Section';
import { SplitHeading } from '../components/motion/SplitText';
import { Stage } from '../components/three/Stage';
import { getWorkForTopic, unique } from '../data/archive';
import { PROFILE } from '../data/profile';
import { SKILLS } from '../data/skills';
import { supportsWebGL2 } from '../lib/motion';

const SkillsScene = lazy(() => import('../components/three/SkillsScene'));

const SKILL_GROUPS = unique(SKILLS.map((s) => s.group)).map(
  (group): [string, typeof SKILLS] => [group, SKILLS.filter((s) => s.group === group)]
);

function SkillList() {
  return (
    <div className="skill-list">
      {SKILL_GROUPS.map(([group, items]) => (
        <section key={group}>
          <h3>{group}</h3>
          <dl>
            {items.map((skill) => (
              <div key={skill.name}>
                <dt>{skill.name}</dt>
                <dd>{skill.about}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

export function ExpertiseSection() {
  const [asList, setAsList] = useState(!supportsWebGL2);
  const [activeName, setActiveName] = useState('SPSS');
  const active = SKILLS.find((s) => s.name === activeName) ?? SKILLS[0];
  const related = unique(active.topics.flatMap((t) => getWorkForTopic(t).map((w) => w.title))).slice(0, 3);

  return (
    <Section id="expertise" bg="#123fa6" dust={{ shape: 'scatter', opacity: 0.4 }} className="expertise">
      <div className="expertise__head">
        <SplitHeading id="expertise-title" lines={['A constellation', 'of skills.']} />
        {supportsWebGL2 && (
          <button type="button" className="toggle" onClick={() => setAsList((v) => !v)}>
            {asList ? <Orbit size={17} aria-hidden="true" /> : <List size={17} aria-hidden="true" />}
            {asList ? 'Show constellation' : 'Show as list'}
          </button>
        )}
      </div>

      {asList ? (
        <SkillList />
      ) : (
        <div className="orrery">
          <Stage className="orrery__stage" fallback={<SkillList />} aria-label="Interactive 3D skills orrery">
            {(live) => (
              <SkillsScene
                live={live}
                groups={SKILL_GROUPS}
                active={activeName}
                onSelect={setActiveName}
              />
            )}
          </Stage>

          <div className="orrery__chips chips" role="group" aria-label="Choose a skill">
            {SKILLS.map((skill) => (
              <button
                key={skill.name}
                type="button"
                aria-pressed={skill.name === activeName}
                onClick={() => setActiveName(skill.name)}
              >
                {skill.name}
              </button>
            ))}
          </div>

          <aside className="orrery__panel" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.name}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
              >
                <small>{active.group}</small>
                <h3>{active.name}</h3>
                <p>{active.about}</p>
                {related.length > 0 && (
                  <>
                    <h4>Connected work</h4>
                    <ul>
                      {related.map((title) => (
                        <li key={title}>{title}</li>
                      ))}
                    </ul>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </aside>
        </div>
      )}

      <h3 className="sub tools__h">Digital toolkit</h3>
      <ul className="tools">
        {PROFILE.tools.map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
    </Section>
  );
}
