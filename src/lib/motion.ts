import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, useGSAP };

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const hasFinePointer =
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const WIDE_QUERY = '(min-width: 900px)';
export const isWide = () =>
  typeof window !== 'undefined' && window.matchMedia(WIDE_QUERY).matches;

export const supportsWebGL2 = (() => {
  if (typeof document === 'undefined') return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
})();

let lenisInstance: Lenis | null = null;

export function initLenis(): () => void {
  if (prefersReducedMotion || lenisInstance) return () => {};
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenisInstance = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenisInstance = null;
  };
}

export function lockScroll(locked: boolean): void {
  if (locked) lenisInstance?.stop();
  else lenisInstance?.start();
  document.documentElement.classList.toggle('is-locked', locked);
}

export function scrollToTarget(target: string | number | HTMLElement, immediate = false): void {
  const node =
    typeof target === 'string' ? document.getElementById(target) : target;
  if (node == null) return;
  if (immediate) lenisInstance?.resize();
  if (lenisInstance) {
    lenisInstance.scrollTo(node as HTMLElement | number, {
      immediate,
      duration: 1.5,
      force: true,
    });
  } else if (typeof node === 'number') {
    window.scrollTo(0, node);
  } else {
    node.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  }
}

export const getScrollVelocity = (): number => lenisInstance?.velocity ?? 0;
