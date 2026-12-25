import { Fragment, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CV_PDF_PATH } from '../../data/profile';
import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from '../../lib/motion';

export function Chars({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span className={`chars ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(' ').map((word, wIdx) => (
          <Fragment key={`${word}-${wIdx}`}>
            {wIdx > 0 && ' '}
            <span className="chars__word">
              {[...word].map((ch, cIdx) => (
                <span className="chars__c" key={cIdx}>
                  <i>{ch}</i>
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}

export function SplitHeading({
  as = 'h2',
  lines,
  className = '',
  id,
}: {
  as?: 'h1' | 'h2';
  lines: string[];
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion || !ref.current) return;
      gsap.from(ref.current.querySelectorAll('.chars__c i'), {
        yPercent: 115,
        rotate: 7,
        duration: 1.15,
        stagger: 0.02,
        scrollTrigger: { trigger: ref.current, start: 'top 88%' },
      });
    },
    { scope: ref }
  );

  const Tag = as;
  return (
    <Tag ref={ref} id={id} className={`display ${className}`}>
      {lines.map((line, i) => (
        <Fragment key={line}>
          {i > 0 && ' '}
          <Chars className="line">{line}</Chars>
        </Fragment>
      ))}
    </Tag>
  );
}

export function ScrubParagraph({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion || !ref.current) return;
      gsap.fromTo(
        ref.current.children,
        { opacity: 0.25 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 86%',
            end: 'bottom 60%',
            scrub: 0.4,
          },
        }
      );
    },
    { scope: ref }
  );
  return (
    <p ref={ref} className={className}>
      {children.split(' ').map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          {idx > 0 && ' '}
          <span>{word}</span>
        </Fragment>
      ))}
    </p>
  );
}

const GLYPHS = '₹$€£¥%&@#';

export function ScrambleEyebrow({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion || !ref.current) return;
      const target = children;
      const state = { v: 0 };
      gsap.to(state, {
        v: target.length,
        duration: 0.95,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 92%' },
        onUpdate: () => {
          if (!ref.current) return;
          const idx = Math.floor(state.v);
          const tail = [...target.slice(idx, idx + 4)]
            .map((ch) => (ch === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join('');
          ref.current.textContent =
            target.slice(0, idx) + tail + target.slice(idx + 4).replace(/\S/g, '\u2007');
        },
        onComplete: () => {
          if (ref.current) ref.current.textContent = target;
        },
      });
    },
    { scope: ref }
  );
  return (
    <span className={className} aria-label={children} role="text">
      <span ref={ref} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

export function CountUp({
  value,
  pad = 1,
  plus,
  delay = 0,
  duration = 1.8,
}: {
  value: number;
  pad?: number;
  plus?: boolean;
  delay?: number;
  duration?: number;
}) {
  const numRef = useRef<HTMLSpanElement>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const fmtNum = (n: number) => String(Math.round(n)).padStart(pad, '0');
  const finalLabel = `${fmtNum(value)}${plus ? '+' : ''}`;

  useGSAP(
    () => {
      if (prefersReducedMotion || !numRef.current || !wrapRef.current) return;
      const numEl = numRef.current;
      numEl.textContent = fmtNum(0);
      const state = { v: 0 };
      const tween = gsap.to(state, {
        v: value,
        duration,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 92%',
          once: true,
        },
        onUpdate: () => {
          numEl.textContent = fmtNum(state.v);
        },
        onComplete: () => {
          numEl.textContent = fmtNum(value);
        },
      });
      return () => {
        tween.kill();
      };
    },
    { scope: wrapRef, dependencies: [value, pad, delay, duration] }
  );

  return (
    <span ref={wrapRef} className="count-up" aria-label={finalLabel}>
      <span ref={numRef} className="count-up__n" aria-hidden="true">
        {fmtNum(value)}
      </span>
      {plus && (
        <span className="count-up__plus" aria-hidden="true">
          +
        </span>
      )}
    </span>
  );
}

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  to?: string;
  state?: unknown;
  href?: string;
  download?: boolean;
  variant?: 'gold' | 'line' | 'text';
  children: ReactNode;
}

export function MagneticButton({
  to,
  state,
  href,
  download,
  variant = 'line',
  children,
  className = '',
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);

  const setOrigin = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--y', `${e.clientY - rect.top}px`);
    return rect;
  };

  const handlers =
    hasFinePointer && !prefersReducedMotion
      ? {
          onPointerEnter: (e: React.PointerEvent) => {
            setOrigin(e);
          },
          onPointerMove: (e: React.PointerEvent) => {
            const el = ref.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            gsap.to(el, {
              x: (e.clientX - rect.left - rect.width / 2) * 0.2,
              y: (e.clientY - rect.top - rect.height / 2) * 0.28,
              duration: 0.45,
            });
          },
          onPointerLeave: (e: React.PointerEvent) => {
            setOrigin(e);
            if (ref.current) {
              gsap.to(ref.current, { x: 0, y: 0, duration: 0.85, ease: 'elastic.out(1,.45)' });
            }
          },
        }
      : {};

  const cls = `btn btn--${variant} ${className}`;
  const inner = (
    <>
      <span className="btn__fill" aria-hidden="true" />
      <span className="btn__label">{children}</span>
    </>
  );

  if (to) {
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        to={to}
        state={state}
        className={cls}
        data-magnet=""
        {...(handlers as Record<string, unknown>)}
      >
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        download={download}
        className={cls}
        data-magnet=""
        {...(handlers as Record<string, unknown>)}
      >
        {inner}
      </a>
    );
  }
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      className={cls}
      data-magnet=""
      {...handlers}
      {...rest}
    >
      {inner}
    </button>
  );
}

export function CvButton({
  children = 'Download CV',
  variant = 'line',
  className = '',
}: {
  children?: ReactNode;
  variant?: 'gold' | 'line' | 'text';
  className?: string;
}) {
  return (
    <MagneticButton href={CV_PDF_PATH} download variant={variant} className={className}>
      {children}
    </MagneticButton>
  );
}

export function TiltCard({
  children,
  className = '',
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const interactive = hasFinePointer && !prefersReducedMotion;
  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={
        interactive
          ? (e) => {
              const el = ref.current;
              if (!el) return;
              const rect = el.getBoundingClientRect();
              const rx = (e.clientX - rect.left) / rect.width;
              const ry = (e.clientY - rect.top) / rect.height;
              el.style.setProperty('--mx', `${rx * 100}%`);
              el.style.setProperty('--my', `${ry * 100}%`);
              gsap.to(el, {
                rotateY: (rx - 0.5) * max * 2,
                rotateX: (0.5 - ry) * max * 2,
                transformPerspective: 900,
                duration: 0.6,
              });
            }
          : undefined
      }
      onPointerLeave={
        interactive
          ? () => {
              if (ref.current) gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.9 });
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
