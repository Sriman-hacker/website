import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../../data/profile';
import { setDustState } from '../../lib/dustState';
import { gsap, lockScroll, prefersReducedMotion } from '../../lib/motion';
import { Chars } from '../motion/SplitText';

export const INTRO_STORAGE_KEY = 'harikesavan-intro-seen';

export function shouldShowIntro(): boolean {
  if (prefersReducedMotion) return false;
  try {
    return !sessionStorage.getItem(INTRO_STORAGE_KEY);
  } catch {
    return false;
  }
}

/**
 * Fix #4: Fast, non-blocking split-curtain intro (~1.4s total vs ~4.6s originally).
 * The hero remains painted beneath at opacity 1 so LCP completes promptly,
 * while preserving the Dust morph, name rise, hairline rule, counter and Skip button.
 */
export function IntroCurtain({ onReveal }: { onReveal: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    lockScroll(true);
    const counter = { v: 0 };
    const q = gsap.utils.selector(rootRef);
    const finish = () => {
      lockScroll(false);
      setGone(true);
    };

    const ctx = gsap.context(() => {
      const tl = gsap
        .timeline({ onComplete: finish })
        .call(() => setDustState({ shape: 'book', duration: 0.7, opacity: 0.95, front: true }), undefined, 0)
        .to(
          counter,
          {
            v: 100,
            duration: 0.85,
            ease: 'power1.inOut',
            onUpdate: () => {
              const el = q('.intro__count')[0];
              if (el) el.textContent = String(Math.round(counter.v)).padStart(2, '0');
            },
          },
          0
        )
        .call(
          () => {
            if (tlRef.current && tlRef.current.time() < tlRef.current.labels.part) {
              setDustState({ shape: 'emblem', duration: 0.6 });
            }
          },
          undefined,
          0.45
        )
        .from(q('.chars__c i'), { yPercent: 115, stagger: 0.015, duration: 0.42 }, 0.05)
        .from(q('.intro__line'), { scaleX: 0, duration: 0.48, ease: 'expo.inOut' }, 0.28)
        .addLabel('part', 0.82)
        .call(
          () => {
            try {
              sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
            } catch {
              // ignore storage errors
            }
            onReveal();
          },
          undefined,
          'part'
        )
        .to(q('.intro__copy'), { opacity: 0, duration: 0.22, ease: 'power1.in' }, 'part-=0.08')
        .to(q('.intro__l'), { xPercent: -101, duration: 0.62, ease: 'expo.inOut' }, 'part')
        .to(q('.intro__r'), { xPercent: 101, duration: 0.62, ease: 'expo.inOut' }, 'part');

      tlRef.current = tl;
    }, rootRef);

    return () => {
      ctx.revert();
      lockScroll(false);
    };
  }, [onReveal]);

  if (gone) return null;

  return (
    <div ref={rootRef} className="intro" role="dialog" aria-label="Opening animation">
      <div className="intro__l" />
      <div className="intro__r" />
      <div className="intro__copy">
        <p className="intro__name">
          <Chars>{PROFILE.name}</Chars>
        </p>
        <span className="intro__line" />
        <span className="intro__count" aria-hidden="true">
          00
        </span>
      </div>
      <button
        type="button"
        className="intro__skip"
        onClick={() => {
          const tl = tlRef.current;
          if (!tl) {
            onReveal();
            setGone(true);
            return;
          }
          if (tl.time() < tl.labels.part) tl.seek('part', false);
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
