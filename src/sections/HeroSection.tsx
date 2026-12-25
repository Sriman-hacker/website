import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { PROFILE, STATS } from '../data/profile';
import { setDustState } from '../lib/dustState';
import { gsap, hasFinePointer, prefersReducedMotion, scrollToTarget, ScrollTrigger, useGSAP, WIDE_QUERY } from '../lib/motion';
import { PortraitMedia } from '../components/layout/PortraitMedia';
import { Chars, CvButton, MagneticButton } from '../components/motion/SplitText';

const SYMBOLS: [string, number, number, number][] = [
  ['₹', 4, 20, 1.5],
  ['$', 88, 16, 1],
  ['%', 93, 52, 1.6],
  ['€', 2, 64, 1],
  ['GST', 1, 84, 0.65],
  ['AI', 0, 42, 1.05],
  ['£', 70, 5, 0.9],
  ['DeFi', 75, 22, 0.72],
  ['¥', 18, 6, 1],
];

const BARS = [22, 34, 30, 48, 58, 74, 92];
const ORBITS: [number, number, number, number][] = [
  [330, 74, -16, 15],
  [385, 104, 11, 21],
  [292, 128, -38, 27],
];

function RotatingTitle() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % PROFILE.titles.length), 2600);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="hero__title">
      <span className="sr-only">{PROFILE.titles.join(', ')}</span>
      <span aria-hidden="true" className="hero__title-win">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={idx}
            initial={{ y: '105%', rotateX: -70 }}
            animate={{ y: 0, rotateX: 0 }}
            exit={{ y: '-105%', rotateX: 70 }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {PROFILE.titles[idx]}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  );
}

function Orbits({ front = false }: { front?: boolean }) {
  return (
    <svg className={`orbits ${front ? 'orbits--front' : ''}`} viewBox="-440 -440 880 880" aria-hidden="true">
      {front && (
        <defs>
          <clipPath id="near-orbit">
            <rect x="-440" y="0" width="880" height="440" />
          </clipPath>
        </defs>
      )}
      {ORBITS.map(([rx, ry, rot, dur]) => (
        <g key={rx} transform={`rotate(${rot})`} clipPath={front ? 'url(#near-orbit)' : undefined}>
          <ellipse rx={rx} ry={ry} className="orbits__track" />
          <ellipse
            rx={rx}
            ry={ry}
            pathLength={100}
            className="orbits__beam"
            style={{ animationDuration: `${dur}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

export function HeroSection({ play }: { play: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!play || !ref.current) return;
      const activateHalo = () => setDustState({ shape: 'halo', opacity: 0.8, duration: 2 });
      activateHalo();
      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: 'bottom 60%',
        onEnterBack: activateHalo,
      });

      if (prefersReducedMotion) return;

      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(
          '.hero__portrait',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(-10% -10% 0% -10%)', duration: 1.9, ease: 'expo.inOut' },
          0
        )
        .from('.hero__portrait img', { scale: 1.16, duration: 2.4 }, 0.3)
        .from('.hero__beam', { opacity: 0, scale: 0.6, duration: 1.8 }, 0.5)
        .from('.hero__bars i', { scaleY: 0, stagger: 0.09, duration: 1.3, ease: 'back.out(1.3)' }, 0.5)
        .from('.hero__h .chars__c i', { yPercent: 118, rotate: 8, stagger: 0.045, duration: 1.4 }, 0.45)
        .from('.hero__fade', { y: 26, opacity: 0, stagger: 0.09, duration: 1.1 }, 1)
        .from('.orbits', { opacity: 0, scale: 0.8, transformOrigin: '50% 50%', duration: 1.8 }, 0.9)
        .from('.hero__sym', { opacity: 0, scale: 0, stagger: 0.06, duration: 1.2 }, 1.2);

      gsap.utils.toArray<HTMLElement>('.hero__sym i').forEach((node, idx) => {
        gsap.to(node, {
          y: idx % 2 ? 20 : -20,
          rotate: idx % 2 ? 10 : -9,
          duration: 3.4 + idx * 0.32,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });
      });

      gsap.matchMedia().add(WIDE_QUERY, () => {
        const about = document.getElementById('about');
        if (!about) return;
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: about, start: 'top bottom', end: 'top top', scrub: 0.5 },
          })
          .to('.hero__h', { scale: 1.32, transformOrigin: '0% 60%', x: '-1vw' }, 0)
          .to('.hero__p2', { y: -56, opacity: 0, duration: 0.35 }, 0)
          .to('.hero__stage', { yPercent: -8, scale: 1.08 }, 0)
          .to('.hero__ghost', { xPercent: -24 }, 0);
      });
    },
    { scope: ref, dependencies: [play] }
  );

  useEffect(() => {
    if (!hasFinePointer || prefersReducedMotion || !ref.current) return;
    const root = ref.current;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
      qx: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }),
      qy: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3' }),
      depth: Number(el.dataset.depth),
    }));
    const onMove = (e: PointerEvent) => {
      const rx = e.clientX / window.innerWidth - 0.5;
      const ry = e.clientY / window.innerHeight - 0.5;
      items.forEach(({ qx, qy, depth }) => {
        qx(rx * depth);
        qy(ry * depth);
      });
      root.style.setProperty('--lx', `${(e.clientX / window.innerWidth) * 100}%`);
      root.style.setProperty('--ly', `${(e.clientY / window.innerHeight) * 100}%`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <section id="home" ref={ref} className={`hero ${play ? '' : 'is-waiting'}`} aria-labelledby="home-title">
      <div className="hero__ghost" aria-hidden="true">
        COMMERCE
      </div>

      <div className="hero__stage">
        <div className="hero__beam" data-depth="-14" />
        <div className="hero__bars" data-depth="-34" aria-hidden="true">
          {BARS.map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
        <div data-depth="-22" className="hero__layer">
          <Orbits />
        </div>
        <div className="hero__layer" data-depth="16">
          <div className="hero__portrait">
            <PortraitMedia
              src={PROFILE.heroPortraitUrl}
              alt={PROFILE.portraitAlt}
              variant="hero"
              eager
            />
            <span className="hero__glint" aria-hidden="true" />
          </div>
        </div>
        <div data-depth="34" className="hero__layer">
          <Orbits front />
        </div>
        {SYMBOLS.map(([sym, left, top, size]) => (
          <span
            key={sym}
            className="hero__sym"
            data-depth={size * 44}
            style={{ left: `${left}%`, top: `${top}%`, fontSize: `${1.1 + size * 1.15}rem` }}
            aria-hidden="true"
          >
            <i>{sym}</i>
          </span>
        ))}
      </div>

      <div className="hero__shade" aria-hidden="true" />

      <div className="hero__copy">
        <p className="hero__roles hero__fade hero__p2">
          {PROFILE.roles.map((r) => (
            <span key={r}>{r}</span>
          ))}
        </p>
        <h1 id="home-title" className="hero__h">
          <Chars className="line">{PROFILE.displayLines[0]}</Chars>{' '}
          <Chars className="line">{PROFILE.displayLines[1]}</Chars>
        </h1>
        <div className="hero__p2">
          <p className="hero__quals hero__fade">{PROFILE.qualifications.join('  ·  ')}</p>
          <div className="hero__fade">
            <RotatingTitle />
          </div>
          <p className="hero__tagline hero__fade">
            {PROFILE.tagline.map((t) => (
              <span key={t}>{t} </span>
            ))}
          </p>
          <p className="hero__desc hero__fade">{PROFILE.description}</p>
          <div className="hero__cta hero__fade">
            <MagneticButton variant="gold" onClick={() => scrollToTarget('about')}>
              Explore my journey
            </MagneticButton>
            <CvButton />
            <MagneticButton variant="text" onClick={() => scrollToTarget('contact')}>
              Get in touch
            </MagneticButton>
          </div>
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        {[0, 1].map((dup) => (
          <ul key={dup}>
            {STATS.map((stat) => (
              <li key={stat.label}>
                <b>
                  {stat.value}
                  {stat.plus && '+'}
                </b>
                {stat.label}
              </li>
            ))}
          </ul>
        ))}
      </div>

      <button type="button" className="hero__scroll hero__fade" onClick={() => scrollToTarget('about')}>
        <span>Scroll</span>
        <i aria-hidden="true" />
      </button>
    </section>
  );
}
