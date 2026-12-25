import { AnimatePresence, motion } from 'framer-motion';
import type { ComponentType } from 'react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CustomCursor } from './components/layout/CustomCursor';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { IntroCurtain, shouldShowIntro } from './components/layout/IntroCurtain';
import { audioEngine } from './lib/audioEngine';
import { dustState, setDustState, type DustConfig } from './lib/dustState';
import { initLenis, scrollToTarget, ScrollTrigger, supportsWebGL2 } from './lib/motion';

const DustCanvas = lazy<ComponentType>(() =>
  import('./components/three/DustCanvas').catch(() => ({ default: () => null }))
);
const HomeRoute = lazy(() => import('./routes/HomeRoute'));
const PublicationsRoute = lazy(() => import('./routes/PublicationsRoute'));
const ArchiveRoute = lazy(() => import('./routes/ArchiveRoute'));
const CvRoute = lazy(() => import('./routes/CvRoute'));
const NotFoundRoute = lazy(() => import('./routes/NotFoundRoute'));

function DustBackdrop() {
  const [front, setFront] = useState(dustState.front);
  useEffect(() => {
    const listener = (s: DustConfig) => setFront(s.front);
    dustState.listeners.add(listener);
    return () => {
      dustState.listeners.delete(listener);
    };
  }, []);

  if (!supportsWebGL2) return null;
  return (
    <div className={`dust ${front ? 'dust--front' : ''}`} aria-hidden="true">
      <Suspense fallback={null}>
        <DustCanvas />
      </Suspense>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const [showIntro] = useState(() => location.pathname === '/' && shouldShowIntro());
  const [heroPlay, setHeroPlay] = useState(!showIntro);
  const frontTimerRef = useRef<number | null>(null);

  const handleReveal = useCallback(() => {
    setHeroPlay(true);
    audioEngine.setScene('hero');
    if (frontTimerRef.current !== null) window.clearTimeout(frontTimerRef.current);
    frontTimerRef.current = window.setTimeout(() => {
      frontTimerRef.current = null;
      setDustState({ front: false });
    }, 750);
  }, []);

  useEffect(() => () => {
    if (frontTimerRef.current !== null) window.clearTimeout(frontTimerRef.current);
  }, []);

  useEffect(() => initLenis(), []);

  return (
    <>
      <DustBackdrop />
      <div className="grain" aria-hidden="true" />
      {showIntro && <IntroCurtain onReveal={handleReveal} />}
      <CustomCursor />
      <Header />
      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          scrollToTarget(0, true);
          ScrollTrigger.refresh();
        }}
      >
        <motion.main
          key={location.pathname}
          id="main"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32 }}
        >
          <Suspense fallback={<div className="loading" />}>
            <Routes location={location}>
              <Route path="/" element={<HomeRoute play={heroPlay} />} />
              <Route path="/publications" element={<PublicationsRoute />} />
              <Route path="/archive" element={<ArchiveRoute />} />
              <Route path="/cv" element={<CvRoute />} />
              <Route path="*" element={<NotFoundRoute />} />
            </Routes>
          </Suspense>
          <Footer />
          <motion.div
            className="wipe"
            initial={{ scaleY: location.key === 'default' ? 0 : 1 }}
            animate={{ scaleY: 0 }}
            exit={{ scaleY: [0, 1], transition: { duration: 0.32 } }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          />
        </motion.main>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
