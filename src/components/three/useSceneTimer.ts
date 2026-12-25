import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Fix #5: Uses Three.js r188's supported THREE.Timer API instead of deprecated THREE.Clock
 * for all application-level animation timing inside useFrame callbacks.
 */
export function useSceneTimer() {
  const timer = useMemo(() => new THREE.Timer(), []);
  useEffect(() => {
    timer.connect(document);
    return () => {
      timer.dispose();
    };
  }, [timer]);
  return timer;
}
