import { useEffect } from 'react';
import { MagneticButton } from '../components/motion/SplitText';
import { PROFILE } from '../data/profile';
import { setDustState } from '../lib/dustState';

export default function NotFoundRoute() {
  useEffect(() => {
    document.title = `Page not found | ${PROFILE.name}`;
    document.body.style.backgroundColor = '#061230';
    setDustState({ shape: 'book', opacity: 0.8, front: false });
  }, []);

  return (
    <div className="lost">
      <p className="lost__n" aria-hidden="true">
        <span>4</span>
        <span>0</span>
        <span>4</span>
      </p>
      <h1>This page isn&apos;t in the library.</h1>
      <MagneticButton to="/" variant="gold">
        Return home
      </MagneticButton>
    </div>
  );
}
