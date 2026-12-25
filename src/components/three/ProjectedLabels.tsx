import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';

export type LabelMap = MutableRefObject<Record<string, HTMLElement>>;

export const useLabelMap = (): LabelMap => useRef<Record<string, HTMLElement>>({});

export const bindLabel =
  (map: LabelMap, id: string) =>
  (el: HTMLElement | null): void => {
    if (el) map.current[id] = el;
    else delete map.current[id];
  };

export function LabelAnchor({
  labels,
  id,
  y = 0,
}: {
  labels: LabelMap;
  id: string;
  y?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    const el = labels.current[id];
    const obj = ref.current;
    if (!el || !obj) return;
    obj.getWorldPosition(pos);
    const dist = pos.distanceTo(camera.position);
    pos.project(camera);
    const px = ((pos.x + 1) / 2) * size.width;
    const py = ((1 - pos.y) / 2) * size.height;
    el.style.transform = `translate(-50%, -50%) translate(${px}px, ${py}px)`;
    el.style.zIndex = String(Math.max(1, 40 - Math.round(dist * 2)));
    el.style.visibility = 'visible';
  });

  return <group ref={ref} position-y={y} />;
}
