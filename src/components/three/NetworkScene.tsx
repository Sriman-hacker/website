import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../lib/motion';
import { bindLabel, LabelAnchor, useLabelMap, type LabelMap } from './ProjectedLabels';
import { StudioEnv, useSpin } from './StudioEnv';
import { useSceneTimer } from './useSceneTimer';

const NODE_COLORS = ['#ff923a', '#5aa9ff', '#ffc83d', '#2bd1bf', '#ff6f7d', '#ffffff'];

/**
 * Fix #6: Well-separated 3D constellation coordinates arranged in a staggered
 * hexagonal ring + offset depth so projected HTML pill labels do not overlap
 * at the default camera angle on desktop or mobile.
 */
const NODE_POSITIONS: [number, number, number][] = [
  [-2.15, 0.95, 0.45],
  [0.05, 1.65, -0.35],
  [2.15, 0.85, 0.35],
  [2.05, -1.05, -0.45],
  [0.0, -1.55, 0.6],
  [-2.05, -0.95, -0.25],
];

function PulseEdge({
  from,
  to,
  strength,
  mode,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  strength: number;
  mode: 'on' | 'off' | 'idle';
}) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const timer = useSceneTimer();

  const curve = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5).multiplyScalar(1.22);
    return new THREE.QuadraticBezierCurve3(from, mid, to);
  }, [from, to]);

  const offset = useMemo(() => Math.random(), []);

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    if (matRef.current) {
      matRef.current.opacity = THREE.MathUtils.damp(
        matRef.current.opacity,
        mode === 'on' ? 0.95 : mode === 'off' ? 0.1 : 0.45,
        6,
        dt
      );
    }
    if (pulseRef.current) {
      pulseRef.current.visible = mode !== 'off' && !prefersReducedMotion;
      curve.getPoint((t * 0.22 + offset) % 1, pulseRef.current.position);
    }
  });

  return (
    <>
      <mesh>
        <tubeGeometry args={[curve, 36, 0.008 + Math.min(strength, 6) * 0.004, 8]} />
        <meshBasicMaterial ref={matRef} color="#8db8ff" transparent opacity={0.4} />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color="#ffc83d" />
      </mesh>
    </>
  );
}

const isLinked = (
  field: string,
  active: string | null,
  links: { a: string; b: string }[]
) => !active || field === active || links.some((l) => (l.a === active && l.b === field) || (l.b === active && l.a === field));

function NetworkContent({
  fields,
  links,
  active,
  onSelect,
  labels,
}: {
  fields: readonly string[];
  links: { a: string; b: string; via: string[] }[];
  active: string | null;
  onSelect: (field: string) => void;
  labels: LabelMap;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spin = useSpin(0.55);
  const { viewport } = useThree();
  const timer = useSceneTimer();

  useEffect(() => {
    spin.current.y = 0.08;
    spin.current.x = 0.05;
  }, [spin]);

  const points = useMemo(
    () => fields.map((_, i) => new THREE.Vector3(...NODE_POSITIONS[i % NODE_POSITIONS.length])),
    [fields]
  );

  const degree = (field: string) => links.filter((l) => l.a === field || l.b === field).length;

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!spin.current.drag && !active && !prefersReducedMotion) {
      spin.current.y += dt * 0.055;
    }
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, spin.current.y, 6, dt);
      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, spin.current.x, 6, dt);
    }
  });

  const scale = Math.min(1, viewport.width / 6.8);

  return (
    <>
      <StudioEnv />
      <ambientLight intensity={0.7} />
      <group ref={groupRef} scale={scale}>
        {links.map((link) => {
          const iA = fields.indexOf(link.a);
          const iB = fields.indexOf(link.b);
          if (iA < 0 || iB < 0) return null;
          return (
            <PulseEdge
              key={`${link.a}|${link.b}`}
              from={points[iA]}
              to={points[iB]}
              strength={link.via.length}
              mode={active ? (link.a === active || link.b === active ? 'on' : 'off') : 'idle'}
            />
          );
        })}
        {fields.map((field, idx) => {
          const r = 0.13 + Math.min(degree(field), 5) * 0.028;
          return (
            <group key={field} position={points[idx]}>
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(field);
                }}
              >
                <icosahedronGeometry args={[r, 4]} />
                <meshStandardMaterial
                  color={NODE_COLORS[idx % NODE_COLORS.length]}
                  transparent
                  opacity={isLinked(field, active, links) ? 1 : 0.25}
                  metalness={0.35}
                  roughness={0.25}
                />
              </mesh>
              <LabelAnchor labels={labels} id={field} y={-r - 0.18} />
            </group>
          );
        })}
      </group>
    </>
  );
}

export default function NetworkScene({
  live,
  fields,
  links,
  active,
  onSelect,
}: {
  live: boolean;
  fields: readonly string[];
  links: { a: string; b: string; via: string[] }[];
  active: string | null;
  onSelect: (field: string) => void;
}) {
  const labels = useLabelMap();
  return (
    <>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={live ? 'always' : 'never'}
        camera={{ position: [0, 0, 7.6], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
      >
        <NetworkContent fields={fields} links={links} active={active} onSelect={onSelect} labels={labels} />
      </Canvas>
      <div className="labels">
        {fields.map((field) => (
          <button
            key={field}
            ref={bindLabel(labels, field)}
            type="button"
            className={`node-label ${active === field ? 'is-on' : ''} ${isLinked(field, active, links) ? '' : 'is-dim'}`}
            aria-pressed={active === field}
            onClick={() => onSelect(field)}
          >
            {field}
          </button>
        ))}
      </div>
    </>
  );
}
