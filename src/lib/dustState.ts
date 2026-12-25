export type DustShape = 'scatter' | 'book' | 'emblem' | 'halo' | 'bars' | 'wave';

export interface DustConfig {
  shape: DustShape;
  opacity: number;
  duration?: number;
  front: boolean;
  ready: boolean;
}

type Listener = (state: DustConfig) => void;

export const dustState: DustConfig & { listeners: Set<Listener> } = {
  shape: 'scatter',
  opacity: 0,
  front: false,
  ready: false,
  listeners: new Set(),
};

export function setDustState(patch: Partial<DustConfig>): void {
  Object.assign(dustState, patch);
  dustState.listeners.forEach((fn) => fn(dustState));
}

export const pointerNDC = { x: 0, y: 0, active: false };

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointerNDC.active = e.pointerType === 'mouse';
      pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );
}
