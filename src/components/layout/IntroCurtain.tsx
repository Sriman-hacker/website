import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../../data/profile';
import { audioEngine } from '../../lib/audioEngine';
import { dustState, setDustState } from '../../lib/dustState';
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
 * Reconstructs the source website's exact 4.6s cinematic split-curtain intro:
 * - Waits up to 1.6s for Dust WebGL canvas ready (polling every 60ms)
 * - 0.05s: Dust morphs scatter -> open book (1.5s, opacity 1, z-index 61)
 * - 0.10s: Counter 00 -> 100 (3.0s, power1.inOut)
 * - 1.70s: Dust morphs book -> ₹ laurel emblem (1.2s)
 * - 2.10s: Name characters rise (yPercent: 120, stagger: 0.035, duration: 0.8)
 * - 2.70s: Amber hairline scales X 0 -> 1 (0.9s, expo.inOut)
 * - 3.50s ('part'): sessionStorage saved, onReveal() fires hero entrance & audio swell,
 *                   copy fades out, left/right curtains slide ±101% (1.1s, expo.inOut)
 * Runs once per tab session; skipped on sub-routes and prefers-reduced-motion.
 */
export function IntroCurtain({ onReveal }: { onReveal: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    lockScroll(true);
    audioEngine.setScene('intro');
    const counter = { v: 0 };
    const q = gsap.utils.selector(rootRef);
    const finish = () => {
      lockScroll(false);
      setGone(true);
    };

    const ctx = gsap.context(() => {
      const tl = gsap
        .timeline({ paused: true, onComplete: finish })
        .call(
          () => setDustState({ shape: 'book', duration: 1.5, opacity: 1, front: true }),
          undefined,
          0.05
        )
        .to(
          counter,
          {
            v: 100,
            duration: 3.0,
            ease: 'power1.inOut',
            onUpdate: () => {
              const el = q('.intro__count')[0];
              if (el) el.textContent = String(Math.round(counter.v)).padStart(2, '0');
            },
          },
          0.1
        )
        .call(
          () => {
            if (tlRef.current && tlRef.current.time() < tlRef.current.labels.part) {
              setDustState({ shape: 'emblem', duration: 1.2 });
            }
          },
          undefined,
          1.7
        )
        .from(q('.chars__c i'), { yPercent: 120, stagger: 0.035, duration: 0.8 }, 2.1)
        .from(q('.intro__line'), { scaleX: 0, duration: 0.9, ease: 'expo.inOut' }, 2.7)
        .addLabel('part', 3.5)
        .call(
          () => {
            try {
              sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
            } catch {
              // ignore storage errors
            }
            audioEngine.setScene('hero');
            onReveal();
          },
          undefined,
          'part'
        )
        .to(q('.intro__copy'), { opacity: 0, duration: 0.35, ease: 'power1.in' }, 'part-=0.15')
        .to(q('.intro__l'), { xPercent: -101, duration: 1.1, ease: 'expo.inOut' }, 'part')
        .to(q('.intro__r'), { xPercent: 101, duration: 1.1, ease: 'expo.inOut' }, 'part');

      tlRef.current = tl;
    }, rootRef);

    const startedAt = Date.now();
    const poll = window.setInterval(() => {
      if (dustState.ready || Date.now() - startedAt > 1600) {
        window.clearInterval(poll);
        tlRef.current?.play();
      }
    }, 60);

    return () => {
      window.clearInterval(poll);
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
            audioEngine.setScene('hero');
            onReveal();
            setGone(true);
            return;
          }
          tl.play();
          if (tl.time() < tl.labels.part) tl.seek('part', false);
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
