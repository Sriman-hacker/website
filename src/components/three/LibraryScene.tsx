import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { PROFILE } from '../../data/profile';
import type { FeaturedBook } from '../../data/types';
import { prefersReducedMotion } from '../../lib/motion';
import { StudioEnv, useSpin } from './StudioEnv';
import { useSceneTimer } from './useSceneTimer';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return [...lines, line];
}

function makeCanvasTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeCover(book: FeaturedBook) {
  return makeCanvasTex(720, 1040, (ctx) => {
    ctx.fillStyle = book.colour;
    ctx.fillRect(0, 0, 720, 1040);
    const grad = ctx.createRadialGradient(480, 260, 20, 420, 420, 820);
    grad.addColorStop(0, 'rgba(255,255,255,.16)');
    grad.addColorStop(1, 'rgba(0,0,0,.3)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1040);

    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.fillRect(38, 0, 5, 1040);
    ctx.strokeStyle = book.foil;
    ctx.fillStyle = book.foil;
    ctx.lineWidth = 3;
    ctx.strokeRect(78, 40, 602, 960);
    ctx.lineWidth = 1;
    ctx.strokeRect(90, 52, 578, 936);

    // Original geometric motif per chapter
    ctx.save();
    ctx.translate(379, 750);
    ctx.lineWidth = 2.4;
    if (book.id.includes('e-banking')) {
      for (let i = 0; i < 8; i++) {
        ctx.strokeRect(-180 + i * 48, 120 - (38 + i * 22), 32, 38 + i * 22);
      }
    } else if (book.id.includes('commodity')) {
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 16, Math.abs(i) * 42 + 2, 122, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (book.id.includes('bnpl')) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(0, 20, 32 + i * 26, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        for (let x = -200; x <= 200; x += 8) {
          const y = 90 - i * 24 - Math.sin(((x + 200) / 400) * Math.PI) * (50 + i * 10);
          if (x === -200) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();

    let size = 70;
    let lines: string[] = [];
    ctx.textBaseline = 'alphabetic';
    do {
      size -= 4;
      ctx.font = `600 ${size}px "Playfair Display Variable", Georgia, serif`;
      lines = wrapLines(ctx, book.title, 495);
    } while (size > 28 && (lines.length * size * 1.15 > 410 || lines.some((l) => ctx.measureText(l).width > 500)));

    lines.forEach((l, i) => ctx.fillText(l, 124, 165 + i * size * 1.15));
    ctx.font = '500 28px "Space Grotesk Variable", sans-serif';
    ctx.fillText(PROFILE.name, 124, 952);
  });
}

function makeSpine(book: FeaturedBook) {
  return makeCanvasTex(130, 1040, (ctx) => {
    ctx.fillStyle = book.colour;
    ctx.fillRect(0, 0, 130, 1040);
    ctx.fillStyle = book.foil;
    ctx.fillRect(0, 60, 130, 3);
    ctx.fillRect(0, 975, 130, 3);
    ctx.translate(65, 95);
    ctx.rotate(Math.PI / 2);
    ctx.textBaseline = 'middle';
    let size = 46;
    do {
      ctx.font = `600 ${--size}px "Playfair Display Variable", Georgia, serif`;
    } while (size > 18 && ctx.measureText(book.title).width > 840);
    ctx.fillText(book.title, 0, 0);
  });
}

function makeTitlePage(book: FeaturedBook) {
  return makeCanvasTex(720, 1040, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 720, 1040);
    ctx.fillStyle = '#0b1f52';
    ctx.textAlign = 'center';
    ctx.font = '500 24px "Space Grotesk Variable", sans-serif';
    ctx.fillText(book.kind, 360, 165);
    ctx.font = '600 46px "Playfair Display Variable", Georgia, serif';
    const lines = wrapLines(ctx, book.title, 560);
    lines.forEach((l, i) => ctx.fillText(l, 360, 290 + i * 58));
    ctx.fillStyle = '#ff7a1a';
    ctx.fillRect(310, 310 + lines.length * 58, 100, 2);
    ctx.fillStyle = '#0b1f52';
    ctx.font = 'italic 500 38px "Cormorant Garamond Variable", Georgia, serif';
    ctx.fillText(PROFILE.name, 360, 390 + lines.length * 58);
    ctx.font = '500 22px "Space Grotesk Variable", sans-serif';
    ctx.fillText(book.publisher, 360, 860);
    if (book.isbn) ctx.fillText(`ISBN ${book.isbn}`, 360, 905);
    ctx.fillText(`${book.year} · pp. ${book.pages}`, 360, 945);
  });
}

function makeEdge() {
  return makeCanvasTex(64, 256, (ctx) => {
    ctx.fillStyle = '#efe5cf';
    ctx.fillRect(0, 0, 64, 256);
    for (let x = 0; x < 64; x += 2) {
      ctx.fillStyle = `rgba(110,85,45,${0.08 + Math.random() * 0.22})`;
      ctx.fillRect(x, 0, 1, 256);
    }
  });
}

const BOOK_H = 2.08;
const PAGE_COUNT = 5;
const damp = THREE.MathUtils.damp;

interface FlipState {
  open: boolean;
  wait: number[];
  goal: number[];
}

function PageLeaf({ i, thickness, flip, width }: { i: number; thickness: number; flip: FlipState; width: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(width, 1.98, 14, 1).translate(width / 2, 0, 0), [width]);
  const prog = useRef(0);
  const timer = useSceneTimer();

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const target = flip.open && i < PAGE_COUNT ? 1 : 0;
    const delay = flip.open ? i * 0.16 : (PAGE_COUNT - i) * 0.05;
    flip.wait[i] = target === flip.goal[i] ? Math.max(0, flip.wait[i] - dt) : delay;
    flip.goal[i] = target;
    if (flip.wait[i] === 0) prog.current = damp(prog.current, target, 3.4, dt);
    const u = prog.current;
    if (ref.current) ref.current.rotation.y = -u * (2.92 - i * 0.05);
    const bend = Math.sin(u * Math.PI) * 0.34 + u * 0.05;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      pos.setZ(k, Math.sin((pos.getX(k) / width) * Math.PI) * bend);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh
      ref={ref}
      geometry={geo}
      position={[0.02, 0, thickness / 2 - 0.012 - i * 0.004]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color="#f4ecda" side={THREE.DoubleSide} roughness={0.95} />
    </mesh>
  );
}

function BookMesh({
  book,
  slot,
  selected,
  anySelected,
  onSelect,
  spin,
}: {
  book: FeaturedBook;
  slot: number;
  selected: boolean;
  anySelected: boolean;
  onSelect: (id: string) => void;
  spin: ReturnType<typeof useSpin>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coverRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const timer = useSceneTimer();

  const width = 1.44;
  const thick = 0.24;
  const tex = useMemo(
    () => ({
      cover: makeCover(book),
      spine: makeSpine(book),
      title: makeTitlePage(book),
      edge: makeEdge(),
    }),
    [book]
  );

  useEffect(
    () => () => {
      tex.cover.dispose();
      tex.spine.dispose();
      tex.title.dispose();
      tex.edge.dispose();
    },
    [tex]
  );

  const flip = useMemo<FlipState>(
    () => ({ open: false, wait: Array(PAGE_COUNT).fill(0), goal: Array(PAGE_COUNT).fill(0) }),
    []
  );
  flip.open = selected;

  const baseX = slot * 2.08 - 0.56;

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();
    const bob = prefersReducedMotion ? 0 : Math.sin(t * 0.7 + slot) * 0.025;
    const goal = selected
      ? { x: -0.92, y: 0.2, z: 1.15, ry: 0.12 + spin.current.y, rx: -0.12 + spin.current.x }
      : { x: baseX, y: hovered ? 0.1 : 0, z: anySelected ? -0.35 : hovered ? 0.45 : 0, ry: (hovered ? 0.04 : 0.46) + bob, rx: 0 };

    if (groupRef.current) {
      groupRef.current.position.x = damp(groupRef.current.position.x, goal.x, 4.5, dt);
      groupRef.current.position.y = damp(groupRef.current.position.y, goal.y, 4.5, dt);
      groupRef.current.position.z = damp(groupRef.current.position.z, goal.z, 4.5, dt);
      groupRef.current.rotation.y = damp(groupRef.current.rotation.y, goal.ry, 4.5, dt);
      groupRef.current.rotation.x = damp(groupRef.current.rotation.x, goal.rx, 4.5, dt);
    }
    if (coverRef.current) {
      coverRef.current.rotation.y = damp(coverRef.current.rotation.y, selected ? -3 : hovered ? -0.14 : 0, 3.2, dt);
    }
  });

  const cloth = { roughness: 0.55, metalness: 0.12 };

  return (
    <group
      ref={groupRef}
      position={[baseX, 0, 0]}
      rotation-y={0.46}
      onClick={(e) => {
        e.stopPropagation();
        if (!selected) onSelect(book.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = selected ? 'grab' : 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
    >
      {/* Back cover */}
      <mesh position={[width / 2, 0, -thick / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, BOOK_H, 0.035]} />
        <meshStandardMaterial color={book.colour} {...cloth} />
      </mesh>
      {/* Spine */}
      <mesh position={[-0.012, 0, 0]} rotation-y={-Math.PI / 2} castShadow>
        <boxGeometry args={[thick + 0.035, BOOK_H, 0.03]} />
        <meshStandardMaterial map={tex.spine} {...cloth} />
      </mesh>
      {/* Page block */}
      <mesh position={[width / 2 - 0.02, 0, -0.01]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.07, BOOK_H - 0.09, thick - 0.055]} />
        <meshStandardMaterial attach="material-0" map={tex.edge} />
        <meshStandardMaterial attach="material-1" map={tex.edge} />
        <meshStandardMaterial attach="material-2" color="#ece1c8" />
        <meshStandardMaterial attach="material-3" color="#ece1c8" />
        <meshStandardMaterial attach="material-4" map={tex.title} roughness={0.95} />
        <meshStandardMaterial attach="material-5" color="#ece1c8" />
      </mesh>
      {/* Animated turning pages */}
      {Array.from({ length: PAGE_COUNT }, (_, i) => (
        <PageLeaf key={i} i={i} thickness={thick} flip={flip} width={width - 0.07} />
      ))}
      {/* Front cover hinge */}
      <group ref={coverRef} position={[0, 0, thick / 2]}>
        <mesh position={[width / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, BOOK_H, 0.035]} />
          {[0, 1, 2, 3].map((face) => (
            <meshStandardMaterial key={face} attach={`material-${face}`} color={book.colour} {...cloth} />
          ))}
          <meshStandardMaterial attach="material-4" map={tex.cover} roughness={0.42} metalness={0.18} />
          <meshStandardMaterial attach="material-5" color="#d9c7a0" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function ShelfContent({
  books,
  selected,
  onSelect,
}: {
  books: FeaturedBook[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  const spin = useSpin(0.35);
  const { viewport } = useThree();
  useEffect(() => {
    spin.current.x = 0;
    spin.current.y = 0;
  }, [selected, spin]);

  const scale = Math.min(1, viewport.width / 9.2);

  return (
    <>
      <StudioEnv />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[-3.5, 6, 6]}
        intensity={2.4}
        color="#fff1d8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-radius={6}
      >
        <orthographicCamera attach="shadow-camera" args={[-6.5, 6.5, 5, -4, 0.1, 20]} />
      </directionalLight>
      <group scale={scale} position-y={-0.12}>
        {books.map((book, idx) => (
          <BookMesh
            key={book.id}
            book={book}
            slot={idx - (books.length - 1) / 2}
            selected={selected === book.id}
            anySelected={!!selected}
            onSelect={(id) => onSelect(id)}
            spin={spin}
          />
        ))}
        <RoundedBox args={[9.4, 0.16, 1.9]} radius={0.03} position={[0, -BOOK_H / 2 - 0.09, 0.1]} receiveShadow castShadow>
          <meshStandardMaterial color="#0f3a9c" roughness={0.4} metalness={0.05} />
        </RoundedBox>
        <mesh position={[0, -BOOK_H / 2 - 0.09, 1.056]}>
          <boxGeometry args={[9.34, 0.028, 0.01]} />
          <meshStandardMaterial color="#ff8a2b" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.85]} receiveShadow>
          <planeGeometry args={[26, 14]} />
          <shadowMaterial opacity={0.2} color="#0b2a66" />
        </mesh>
      </group>
    </>
  );
}

export default function LibraryScene({
  live,
  books,
  selected,
  onSelect,
}: {
  live: boolean;
  books: FeaturedBook[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.75]}
      frameloop={live ? 'always' : 'never'}
      camera={{ position: [0, 0.35, 8.2], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
      onPointerMissed={() => onSelect(null)}
    >
      <ShelfContent books={books} selected={selected} onSelect={onSelect} />
    </Canvas>
  );
}
