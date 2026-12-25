import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import type { SkillNode } from '../../data/types';
import { prefersReducedMotion } from '../../lib/motion';
import { bindLabel, LabelAnchor, useLabelMap, type LabelMap } from './ProjectedLabels';
import { StudioEnv, useSpin } from './StudioEnv';
import { useSceneTimer } from './useSceneTimer';

const RINGS = [
  { r: 1.5, tilt: [0.95, 0.12] as [number, number], speed: 0.045, colour: '#ffc83d' },
  { r: 2.25, tilt: [0.8, -0.14] as [number, number], speed: 0.04, colour: '#ff923a' },
  { r: 3.0, tilt: [0.88, 0.16] as [number, number], speed: 0.036, colour: '#7fc4ff' },
  { r: 3.7, tilt: [0.78, -0.06] as [number, number], speed: 0.032, colour: '#3fdcca' },
];

function OrbitRing({
  ring,
  items,
  start,
  active,
  onSelect,
  paused,
  labels,
}: {
  ring: (typeof RINGS)[number];
  items: SkillNode[];
  start: number;
  active: string;
  onSelect: (name: string) => void;
  paused: MutableRefObject<boolean>;
  labels: LabelMap;
}) {
  const angleRef = useRef(start);
  const planetRefs = useRef<(THREE.Group | null)[]>([]);
  const timer = useSceneTimer();

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!paused.current && !prefersReducedMotion) angleRef.current += dt * ring.speed;
    planetRefs.current.forEach((group, idx) => {
      if (!group) return;
      const a = angleRef.current + (idx / items.length) * Math.PI * 2;
      group.position.set(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0);
    });
  });

  const hasActive = items.some((item) => item.name === active);

  return (
    <group rotation={[ring.tilt[0], ring.tilt[1], 0]}>
      <mesh>
        <torusGeometry args={[ring.r, hasActive ? 0.014 : 0.007, 8, 160]} />
        <meshStandardMaterial color={ring.colour} roughness={0.4} />
      </mesh>
      {items.map((item, idx) => (
        <group
          key={item.name}
          ref={(el) => {
            planetRefs.current[idx] = el;
          }}
        >
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item.name);
            }}
          >
            <sphereGeometry args={[active === item.name ? 0.14 : 0.09, 24, 24]} />
            <meshStandardMaterial color={ring.colour} metalness={0.3} roughness={0.2} />
          </mesh>
          <LabelAnchor labels={labels} id={item.name} />
        </group>
      ))}
    </group>
  );
}

function OrreryContent({
  groups,
  active,
  onSelect,
  paused,
  labels,
}: {
  groups: [string, SkillNode[]][];
  active: string;
  onSelect: (name: string) => void;
  paused: MutableRefObject<boolean>;
  labels: LabelMap;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const spin = useSpin(0.5);
  const { viewport } = useThree();
  const starts = useMemo(() => [0.4, 1.35, 3.0, 0.8], []);
  const timer = useSceneTimer();

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    const sway = prefersReducedMotion ? 0 : Math.sin(t * 0.25) * 0.14;
    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.damp(rigRef.current.rotation.y, spin.current.y + sway, 6, dt);
      rigRef.current.rotation.x = THREE.MathUtils.damp(rigRef.current.rotation.x, spin.current.x + 0.12, 6, dt);
    }
    if (coreRef.current && !prefersReducedMotion) coreRef.current.rotation.y += dt * 0.25;
  });

  return (
    <>
      <StudioEnv />
      <ambientLight intensity={0.8} />
      <group ref={rigRef} scale={Math.min(1.08, viewport.width / 10)}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshStandardMaterial color="#ff923a" metalness={0.45} roughness={0.25} flatShading />
        </mesh>
        <LabelAnchor labels={labels} id="core" />
        {groups.map(([group, items], idx) => (
          <OrbitRing
            key={group}
            ring={RINGS[idx % RINGS.length]}
            items={items}
            start={starts[idx % starts.length]}
            active={active}
            onSelect={onSelect}
            paused={paused}
            labels={labels}
          />
        ))}
      </group>
    </>
  );
}

export default function SkillsScene({
  live,
  groups,
  active,
  onSelect,
}: {
  live: boolean;
  groups: [string, SkillNode[]][];
  active: string;
  onSelect: (name: string) => void;
}) {
  const labels = useLabelMap();
  const paused = useRef(false);

  return (
    <>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={live ? 'always' : 'never'}
        camera={{ position: [0, 0, 9.6], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
      >
        <OrreryContent groups={groups} active={active} onSelect={onSelect} paused={paused} labels={labels} />
      </Canvas>
      <div className="labels">
        <span ref={bindLabel(labels, 'core')} className="core-label">
          Research Toolkit
        </span>
        {groups
          .flatMap(([, items], groupIdx) => items.map((item) => ({ name: item.name, groupIdx })))
          .map(({ name, groupIdx }) => (
            <button
              key={name}
              ref={bindLabel(labels, name)}
              type="button"
              className={`node-label node-label--skill ${groupIdx === 2 ? 'is-above' : ''} ${active === name ? 'is-on' : ''}`}
              aria-pressed={active === name}
              onPointerEnter={() => {
                paused.current = true;
              }}
              onPointerLeave={() => {
                paused.current = false;
              }}
              onClick={() => onSelect(name)}
            >
              {name}
            </button>
          ))}
      </div>
    </>
  );
}
