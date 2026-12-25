import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

class SceneBoundary extends Component<
  { fallback?: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}

export function Stage({
  children,
  className = '',
  fallback,
  'aria-label': ariaLabel,
}: {
  children: (live: boolean) => ReactNode;
  className?: string;
  fallback?: ReactNode;
  'aria-label'?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mountObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: '80% 0px' }
    );
    const liveObs = new IntersectionObserver(
      ([entry]) => setLive(entry.isIntersecting),
      { rootMargin: '5% 0px' }
    );
    mountObs.observe(el);
    liveObs.observe(el);
    return () => {
      mountObs.disconnect();
      liveObs.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={`stage ${className}`} aria-label={ariaLabel}>
      <SceneBoundary fallback={fallback}>
        <Suspense fallback={<span className="stage__wait skeleton" aria-hidden="true" />}>
          {mounted && children(live)}
        </Suspense>
      </SceneBoundary>
    </div>
  );
}
