import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PROFILE } from '../../data/profile';
import { SECTIONS, TOP_NAV_IDS } from '../../data/sections';
import { lockScroll, scrollToTarget } from '../../lib/motion';
import { AmbientSynth } from '../audio/AmbientSynth';
import { CvButton } from '../motion/SplitText';

const EASE_DRAWER: [number, number, number, number] = [0.76, 0, 0.24, 1];
const SUB_LINKS: [string, string][] = [
  ['/publications', 'Publication library'],
  ['/archive', 'Academic archive'],
  ['/cv', 'Printable profile'],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    menuRef.current?.querySelector('a')?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        burgerRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab' || !menuRef.current) return;
      const focusables = [
        ...(burgerRef.current ? [burgerRef.current] : []),
        ...Array.from(menuRef.current.querySelectorAll<HTMLElement>('a, button')),
      ];
      if (!focusables.length) return;
      const current = focusables.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      focusables[(current + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const jumpTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    lockScroll(false);
    if (pathname === '/') scrollToTarget(id);
    else navigate('/', { state: { section: id } });
  };

  const labelFor = (id: string) => SECTIONS.find((s) => s.id === id)?.label ?? id;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`nav ${compact ? 'is-compact' : ''} ${open ? 'is-open' : ''}`}>
        <a
          href="#home"
          className="nav__brand"
          onClick={jumpTo('home')}
          aria-label={`${PROFILE.name}, home`}
        >
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" />
            <path d="M13 12v16M27 12v16M13 20h14" />
          </svg>
          <span>{PROFILE.name}</span>
        </a>

        <nav className="nav__links" aria-label="Main">
          {TOP_NAV_IDS.map((id) => (
            <a key={id} href={`#${id}`} onClick={jumpTo(id)}>
              {labelFor(id)}
            </a>
          ))}
        </nav>

        <div className="nav__tools">
          <AmbientSynth />
          <CvButton variant="gold" className="nav__cv" />
          <button
            ref={burgerRef}
            type="button"
            className="burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="burger__t">{open ? 'Close' : 'Menu'}</span>
            <i aria-hidden="true" />
            <i aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="menu"
            data-lenis-prevent=""
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.72, ease: EASE_DRAWER }}
          >
            <ol className="menu__list">
              {SECTIONS.map((sec, idx) => (
                <li key={sec.id}>
                  <motion.a
                    href={`#${sec.id}`}
                    onClick={jumpTo(sec.id)}
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.72, ease: EASE_DRAWER, delay: 0.16 + idx * 0.03 }}
                  >
                    {sec.label}
                  </motion.a>
                </li>
              ))}
            </ol>
            <motion.div
              className="menu__side"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
            >
              {SUB_LINKS.map(([to, text]) => (
                <Link key={to} to={to} onClick={() => setOpen(false)}>
                  {text}
                </Link>
              ))}
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {compact && !open && (
          <motion.button
            type="button"
            className="to-top"
            aria-label="Back to top"
            onClick={() => scrollToTarget(0)}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <ArrowUp size={18} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
