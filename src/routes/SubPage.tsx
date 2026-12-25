import { useEffect, type ReactNode } from 'react';
import { SplitHeading } from '../components/motion/SplitText';
import { PROFILE } from '../data/profile';
import { setDustState } from '../lib/dustState';

export function SubPage({
  title,
  lines,
  children,
}: {
  title: string;
  lines: string[];
  children: ReactNode;
}) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} | ${PROFILE.name}`;
    document.body.style.backgroundColor = '#0a2566';
    setDustState({ shape: 'scatter', opacity: 0.35, front: false });
    return () => {
      document.title = prev;
    };
  }, [title]);

  return (
    <div className="page">
      <SplitHeading as="h1" lines={lines} />
      {children}
    </div>
  );
}
