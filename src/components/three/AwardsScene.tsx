import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { AwardItem } from '../../data/types';
import { pointerNDC } from '../../lib/dustState';
import { prefersReducedMotion } from '../../lib/motion';
import { StudioEnv, useSpin } from './StudioEnv';
import { useSceneTimer } from './useSceneTimer';

const extrude = (shape: THREE.Shape, depth = 0.22) =>
  new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.04,
    bevelSegments: 4,
    curveSegments: 40,
  }).center();

const GoldMat = ({ side }: { side?: THREE.Side }) => (
  <meshStandardMaterial
    color="#ff9a3d"
    metalness={0.75}
    roughness={0.24}
    envMapIntensity={1.4}
    emissive="#c2530a"
    emissiveIntensity={0.4}
    side={side}
  />
);

const BlueMat = () => <meshStandardMaterial color="#2563eb" metalness={0.3} roughness={0.35} />;

function PosterTrophy() {
  return (
    <group rotation-x={-0.08}>
      <mesh><boxGeometry args={[1.5, 2, 0.09]} /><GoldMat /></mesh>
      <mesh position-z={0.045}><boxGeometry args={[1.32, 1.82, 0.03]} /><BlueMat /></mesh>
      <mesh position={[0, 0.68, 0.07]}><boxGeometry args={[1.05, 0.12, 0.02]} /><GoldMat /></mesh>
      {[0.3, 0.55, 0.42, 0.75].map((h, i) => (
        <mesh key={i} position={[-0.42 + i * 0.28, -0.5 + h / 2, 0.07]}>
          <boxGeometry args={[0.17, h, 0.03]} />
          <GoldMat />
        </mesh>
      ))}
      {[-0.62, -0.72].map((y) => (
        <mesh key={y} position={[0, y, 0.07]}><boxGeometry args={[1.05, 0.03, 0.02]} /><GoldMat /></mesh>
      ))}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, -0.3, -0.3]} rotation-x={0.28}>
          <cylinderGeometry args={[0.03, 0.03, 2.3]} />
          <GoldMat />
        </mesh>
      ))}
    </group>
  );
}

function GearTrophy() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = i % 4 < 2 ? 1.12 : 0.9;
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.holes.push(new THREE.Path().absarc(0, 0, 0.6, 0, Math.PI * 2, true));
    return extrude(s, 0.24);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group>
      <mesh geometry={geo}><GoldMat /></mesh>
      <mesh><boxGeometry args={[0.58, 0.58, 0.16]} /><BlueMat /></mesh>
      <mesh position-z={0.09}><boxGeometry args={[0.3, 0.3, 0.05]} /><GoldMat /></mesh>
      {[-0.18, 0, 0.18].flatMap((v) =>
        [
          [v, 0.38, 0],
          [v, -0.38, 0],
          [0.38, v, 1],
          [-0.38, v, 1],
        ].map(([x, y, horiz]) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0]}>
            <boxGeometry args={horiz ? [0.2, 0.05, 0.05] : [0.05, 0.2, 0.05]} />
            <GoldMat />
          </mesh>
        ))
      )}
    </group>
  );
}

function NibTrophy() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1.35);
    s.bezierCurveTo(0.22, -0.7, 0.62, -0.25, 0.6, 0.25);
    s.bezierCurveTo(0.58, 0.6, 0.38, 0.75, 0.34, 1.05);
    s.lineTo(-0.34, 1.05);
    s.bezierCurveTo(-0.38, 0.75, -0.58, 0.6, -0.6, 0.25);
    s.bezierCurveTo(-0.62, -0.25, -0.22, -0.7, 0, -1.35);
    s.holes.push(new THREE.Path().absarc(0, 0.12, 0.13, 0, Math.PI * 2, true));
    const slit = new THREE.Path();
    slit.moveTo(-0.012, -0.06);
    slit.lineTo(-0.012, -1.1);
    slit.lineTo(0.012, -1.1);
    slit.lineTo(0.012, -0.06);
    s.holes.push(slit);
    return extrude(s, 0.07);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group rotation-z={-0.42}>
      <mesh geometry={geo}><GoldMat /></mesh>
      <mesh position-y={1.35}><cylinderGeometry args={[0.33, 0.35, 0.6, 48]} /><BlueMat /></mesh>
      <mesh position-y={1.05} rotation-x={Math.PI / 2}><torusGeometry args={[0.35, 0.035, 12, 48]} /><GoldMat /></mesh>
    </group>
  );
}

function ScrollTrophy() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.45, 1.75, 1, 30);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getY(i) * 2.2) * 0.12);
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} roughness={0.8} /></mesh>
      {[0.55, 0.35, 0.15, -0.05, -0.25, -0.45].map((y, i) => (
        <mesh key={y} position={[i % 2 ? -0.06 : 0, y, Math.sin(y * 2.2) * 0.12 + 0.012]}>
          <boxGeometry args={[i % 2 ? 0.9 : 1.02, 0.028, 0.012]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
      ))}
      {[0.93, -0.93].map((y) => (
        <group key={y} position={[0, y, 0]} rotation-z={Math.PI / 2}>
          <mesh><cylinderGeometry args={[0.13, 0.13, 1.55, 40]} /><meshStandardMaterial color="#dfeaff" roughness={0.7} /></mesh>
          <mesh><cylinderGeometry args={[0.055, 0.055, 2.05, 24]} /><GoldMat /></mesh>
          {[1.03, -1.03].map((py) => (
            <mesh key={py} position-y={py}><sphereGeometry args={[0.1, 24, 24]} /><GoldMat /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function ShieldMaskTrophy() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.95, 0.85);
    s.bezierCurveTo(-0.4, 1.02, 0.4, 1.02, 0.95, 0.85);
    s.bezierCurveTo(1.02, 0, 0.75, -0.95, 0, -1.25);
    s.bezierCurveTo(-0.75, -0.95, -1.02, 0, -0.95, 0.85);
    const eye = (cx: number) => {
      const p = new THREE.Path();
      p.moveTo(cx - 0.24, 0.25);
      p.quadraticCurveTo(cx, 0.52, cx + 0.24, 0.25);
      p.quadraticCurveTo(cx, 0.34, cx - 0.24, 0.25);
      return p;
    };
    const smile = new THREE.Path();
    smile.moveTo(-0.48, -0.3);
    smile.quadraticCurveTo(0, -0.52, 0.48, -0.3);
    smile.quadraticCurveTo(0, -1, -0.48, -0.3);
    s.holes.push(eye(-0.42), eye(0.42), smile);
    const g = extrude(s, 0.1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - Math.pow(pos.getX(i), 2) * 0.32);
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo}><GoldMat side={THREE.DoubleSide} /></mesh>;
}

function CupTrophy() {
  const geo = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, -1.25], [0.62, -1.25], [0.62, -1.08], [0.2, -0.92], [0.13, -0.5],
          [0.2, -0.3], [0.62, 0], [0.8, 0.45], [0.84, 1.05], [0.76, 1.05],
          [0.7, 0.45], [0.5, 0.08], [0, -0.12],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        72
      ),
    []
  );
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group>
      <mesh geometry={geo}><GoldMat side={THREE.DoubleSide} /></mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[side * 0.86, 0.5, 0]} rotation-z={side > 0 ? -Math.PI / 2 : Math.PI / 2}>
          <torusGeometry args={[0.34, 0.06, 14, 40, Math.PI]} />
          <GoldMat />
        </mesh>
      ))}
      <mesh position-y={-1.38}><boxGeometry args={[1.35, 0.26, 1.35]} /><BlueMat /></mesh>
    </group>
  );
}

function MedalTrophy() {
  return (
    <group>
      {[1, -1].map((side) => (
        <mesh key={side} position={[side * 0.34, 0.92, -0.06]} rotation-z={side * -0.42}>
          <boxGeometry args={[0.36, 1.35, 0.05]} />
          <BlueMat />
        </mesh>
      ))}
      <mesh position-y={-0.35} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.86, 0.86, 0.15, 80]} /><GoldMat /></mesh>
      <mesh position={[0, -0.35, 0.08]}><torusGeometry args={[0.7, 0.03, 12, 80]} /><GoldMat /></mesh>
      <mesh position={[0, -0.35, 0.1]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.42, 0.42, 0.08, 5]} /><BlueMat /></mesh>
    </group>
  );
}

const SYMBOLS = {
  poster: PosterTrophy,
  gear: GearTrophy,
  nib: NibTrophy,
  scroll: ScrollTrophy,
  mask: ShieldMaskTrophy,
  cup: CupTrophy,
  medal: MedalTrophy,
};

function TrophySlot({ symbol, on }: { symbol: AwardItem['symbol']; on: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const timer = useSceneTimer();
  const Comp = SYMBOLS[symbol] || PosterTrophy;

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const g = ref.current;
    if (!g) return;
    const s = THREE.MathUtils.damp(g.scale.x, on ? 1 : 0.0001, on ? 5 : 9, dt);
    g.scale.setScalar(s);
    g.visible = s > 0.01;
    g.rotation.y = (1 - s) * (on ? -3.4 : 2.4);
  });

  return (
    <group ref={ref} scale={0.0001}>
      <Comp />
    </group>
  );
}

function AwardsContent({ awards, active }: { awards: AwardItem[]; active: number }) {
  const rigRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const spin = useSpin(0.4);
  const timer = useSceneTimer();

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    if (rigRef.current) {
      const targetY = spin.current.y + (prefersReducedMotion ? -0.35 : Math.sin(t * 0.55) * 0.55);
      rigRef.current.rotation.y = THREE.MathUtils.damp(rigRef.current.rotation.y, targetY, 5, dt);
      rigRef.current.rotation.x = THREE.MathUtils.damp(rigRef.current.rotation.x, spin.current.x, 5, dt);
      if (!prefersReducedMotion) rigRef.current.position.y = 0.32 + Math.sin(t * 0.9) * 0.05;
    }
    lightRef.current?.position.set(pointerNDC.x * 4, 2 + pointerNDC.y * 2, 4);
  });

  return (
    <>
      <StudioEnv warm={1.3} />
      <pointLight ref={lightRef} intensity={45} color="#ffffff" />
      <group ref={rigRef} position-y={0.32}>
        {awards.map((award, idx) => (
          <TrophySlot key={award.title} symbol={award.symbol} on={idx === active} />
        ))}
      </group>
      <group position-y={-1.62}>
        <mesh><cylinderGeometry args={[0.95, 1.02, 0.22, 80]} /><BlueMat /></mesh>
        <mesh position-y={0.115} rotation-x={Math.PI / 2}><torusGeometry args={[0.93, 0.018, 12, 100]} /><GoldMat /></mesh>
        <mesh position-y={-0.2}><cylinderGeometry args={[1.18, 1.24, 0.2, 80]} /><BlueMat /></mesh>
        <mesh position-y={-0.1} rotation-x={Math.PI / 2}><torusGeometry args={[1.18, 0.014, 12, 100]} /><GoldMat /></mesh>
      </group>
    </>
  );
}

export default function AwardsScene({
  live,
  awards,
  active,
}: {
  live: boolean;
  awards: AwardItem[];
  active: number;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={live ? 'always' : 'never'}
      camera={{ position: [0, 0.35, 6.6], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
    >
      <AwardsContent awards={awards} active={active} />
    </Canvas>
  );
}
