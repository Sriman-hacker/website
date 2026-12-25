import { Environment, Lightformer } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

export function StudioEnv({ warm = 1 }: { warm?: number }) {
  return (
    <Environment resolution={128} frames={1}>
      <color attach="background" args={['#0b1a44']} />
      <Lightformer
        intensity={5 * warm}
        color="#ffffff"
        position={[0, 5, 2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[8, 3, 1]}
      />
      <Lightformer
        intensity={3}
        color="#ffffff"
        position={[-6, 1, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[6, 1.2, 1]}
      />
      <Lightformer
        intensity={2.4}
        color="#ffb066"
        position={[6, 0, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[6, 1, 1]}
      />
      <Lightformer intensity={1.2} color="#5f9dff" position={[0, -3, 6]} scale={[8, 1, 1]} />
    </Environment>
  );
}

export function useSpin(maxTiltX = 0.5) {
  const parent = useThree((s) => s.gl.domElement.parentElement);
  const state = useRef({ x: 0, y: 0, vy: 0, drag: false });

  useEffect(() => {
    if (!parent) return;
    let last: [number, number] | null = null;
    const spin = state.current;

    const onDown = (e: PointerEvent) => {
      last = [e.clientX, e.clientY];
      spin.drag = true;
    };
    const onMove = (e: PointerEvent) => {
      if (!last) return;
      spin.vy = (e.clientX - last[0]) * 0.006;
      spin.y += spin.vy;
      if (e.pointerType === 'mouse') {
        spin.x = Math.max(-maxTiltX, Math.min(maxTiltX, spin.x + (e.clientY - last[1]) * 0.004));
      }
      last = [e.clientX, e.clientY];
    };
    const onUp = () => {
      last = null;
      spin.drag = false;
    };

    parent.style.touchAction = 'pan-y';
    parent.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      parent.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [parent, maxTiltX]);

  return state;
}
