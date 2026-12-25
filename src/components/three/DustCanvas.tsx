import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { dustState, pointerNDC, setDustState, type DustConfig, type DustShape } from '../../lib/dustState';
import { getScrollVelocity, gsap, isWide, prefersReducedMotion } from '../../lib/motion';
import { useSceneTimer } from './useSceneTimer';

const TAU = Math.PI * 2;
const rand = (max = 1, min = 0) => min + Math.random() * (max - min);

function makePoints(count: number, fn: (idx: number, total: number) => [number, number, number]): Float32Array {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) arr.set(fn(i, count), i * 3);
  return arr;
}

function transform(
  arr: Float32Array,
  { x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0 }
): Float32Array {
  const [cx, sx, cy, sy, cz, sz] = [
    Math.cos(rx), Math.sin(rx),
    Math.cos(ry), Math.sin(ry),
    Math.cos(rz), Math.sin(rz),
  ];
  for (let i = 0; i < arr.length; i += 3) {
    let [px, py, pz] = [arr[i] * s, arr[i + 1] * s, arr[i + 2] * s];
    [py, pz] = [py * cx - pz * sx, py * sx + pz * cx];
    [px, pz] = [px * cy + pz * sy, -px * sy + pz * cy];
    [px, py] = [px * cz - py * sz, px * sz + py * cz];
    arr[i] = px + x;
    arr[i + 1] = py + y;
    arr[i + 2] = pz + z;
  }
  return arr;
}

const scatterPts = (count: number, width: number) =>
  makePoints(count, () => [rand(width * 0.75, -width * 0.75), rand(5.5, -5.5), rand(2, -5)]);

const bookPts = (count: number) =>
  makePoints(count, (idx) => {
    const side = idx % 2 ? 1 : -1;
    const r1 = Math.random();
    const stack = Math.floor(Math.random() * 5);
    let u = Math.random();
    let v = rand(1, -1);
    if (r1 < 0.62) {
      v = -0.86 + Math.round(Math.random() * 13) * (1.72 / 13);
      u = 0.1 + u * (0.8 - (Math.round(v * 40) % 3) * 0.07);
    } else if (r1 < 0.78) {
      v = v > 0 ? 1 : -1;
    } else if (r1 < 0.86) {
      u = 1;
    }
    const lift = 0.62 * Math.sin(Math.PI * Math.pow(u, 0.62)) * (1 - 0.25 * u);
    return [side * u * 2.35, lift - (r1 < 0.62 ? 0 : stack * 0.055) + rand(0.02, -0.02), -v * 1.55];
  });

/** Laurel crest enclosing the Rupee (₹) commerce emblem, matching the reference intro */
const emblemPts = (count: number) =>
  makePoints(count, (idx) => {
    const t = idx / count;
    const jit = () => rand(0.018, -0.018);
    if (t < 0.26) {
      const a = rand(TAU);
      return [Math.cos(a) * 2.3 + jit(), Math.sin(a) * 2.3 + jit(), jit()];
    }
    if (t < 0.38) {
      const a = rand(TAU);
      return [Math.cos(a) * 2.08 + jit(), Math.sin(a) * 2.08 + jit(), jit()];
    }
    if (t < 0.46) {
      const a = (Math.floor(rand(72)) / 72) * TAU;
      const rr = rand(2.26, 2.12);
      return [Math.cos(a) * rr, Math.sin(a) * rr, 0];
    }
    if (t < 0.62) {
      const side = Math.random() < 0.5 ? 1 : -1;
      const leaf = Math.floor(rand(9));
      const baseAngle = -Math.PI / 2 + side * (0.28 + leaf * 0.2);
      const u = rand(1);
      const w = Math.sin(Math.PI * u) * 0.09 * rand(1, -1);
      const dir = baseAngle + side * 0.75;
      const bx = Math.cos(baseAngle) * 1.62;
      const by = Math.sin(baseAngle) * 1.62;
      return [bx + Math.cos(dir) * u * 0.42 - Math.sin(dir) * w, by + Math.sin(dir) * u * 0.42 + Math.cos(dir) * w, 0];
    }
    const bar = () => rand(0.085, -0.085);
    const u = Math.random();
    if (t < 0.7) return [-0.68 + u * 1.36, 0.92 + bar(), jit()];
    if (t < 0.78) return [-0.68 + u * 1.36, 0.44 + bar(), jit()];
    if (t < 0.9) {
      const a = Math.PI / 2 - u * Math.PI;
      const rr = 0.48 + bar();
      return [-0.02 + Math.cos(a) * rr * 1.05, 0.44 + Math.sin(a) * rr, jit()];
    }
    if (t < 0.93) return [-0.68 + u * 0.7, -0.04 + bar(), jit()];
    return [-0.5 + u * 0.98 + bar(), -0.04 - u * 1.05, jit()];
  });

const haloPts = (count: number, width: number) =>
  makePoints(count, (idx) => {
    if (idx % 5 === 0) return [rand(width * 0.7, -width * 0.7), rand(5, -5), rand(1, -5)];
    const a = rand(TAU);
    const ring = idx % 3;
    const rr = [3.05, 3.5, 4.25][ring] + (Math.random() + Math.random() - 1) * [0.12, 0.3, 0.6][ring];
    return [Math.cos(a) * rr, Math.sin(a) * rr, rand(0.5, -0.5) - 1];
  });

const barsPts = (count: number) =>
  makePoints(count, (idx) => {
    const col = idx % 6;
    const h = 1.2 + col * 1.25;
    const edge = Math.random() < 0.6;
    const dx = edge ? (Math.random() < 0.5 ? 0.36 : -0.36) : rand(0.36, -0.36);
    const dy = edge ? rand(h) : Math.random() < 0.6 ? h : rand(h);
    return [-3 + col * 1.15 + dx, -4.2 + dy, rand(0.36, -0.36)];
  });

const wavePts = (count: number, width: number) =>
  makePoints(count, () => {
    const x = rand(width * 0.85, -width * 0.85);
    const z = rand(3, -9);
    return [x, -3 + Math.sin(x * 0.8) * 0.35 + Math.cos(z * 0.9 + x * 0.3) * 0.4, z];
  });

function buildShape(shape: DustShape, count: number, width: number, wide: boolean): Float32Array {
  switch (shape) {
    case 'book':
      return transform(bookPts(count), { y: wide ? 0.55 : 0.7, s: Math.min(1, width / 6), rx: 0.78 });
    case 'emblem':
      return transform(emblemPts(count), { y: 0.95, s: Math.min(0.92, width / 6) });
    case 'halo':
      return transform(haloPts(count, width), { x: wide ? width * 0.235 : 0, y: wide ? 0 : 1.2, s: wide ? 1 : 0.62 });
    case 'bars':
      return transform(barsPts(count), { x: wide ? width * 0.16 : 0, y: wide ? 0 : 0.6, z: -2, s: wide ? 1.15 : 0.7, ry: -0.35 });
    case 'wave':
      return wavePts(count, width);
    default:
      return scatterPts(count, width);
  }
}

const VERT = /* glsl */ `
  attribute vec3 aTo;
  attribute vec3 aSeed;
  uniform float uMix, uTime, uSize, uFlow;
  uniform vec2 uMouse;
  varying float vGlow;
  varying float vTone;
  void main() {
    vTone = fract(aSeed.z * 7.31);
    float m = smoothstep(0., 1., clamp(uMix * 1.45 - aSeed.x * .45, 0., 1.));
    vec3 p = mix(position, aTo, m);
    float mid = sin(m * 3.14159);
    p += mid * vec3(sin(aSeed.y * 40.), cos(aSeed.z * 40.), sin(aSeed.x * 40.)) * .7;
    p += .035 * vec3(sin(uTime * .6 + aSeed.y * 30.), cos(uTime * .5 + aSeed.z * 30.), 0.);
    p.y += uFlow * (.15 + aSeed.z * .85);
    vec2 d = p.xy - uMouse;
    float l = length(d);
    p.xy += normalize(d + .0001) * .5 * smoothstep(1.5, 0., l);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.55 + aSeed.y * aSeed.y * 1.7) * (10. / -mv.z);
    vGlow = .45 + .55 * sin(uTime * (.8 + aSeed.z * 1.6) + aSeed.x * 60.);
  }
`;

const FRAG = /* glsl */ `
  uniform float uOpacity;
  varying float vGlow;
  varying float vTone;
  void main() {
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .0, d);
    a *= a;
    vec3 c = vTone < .5 ? vec3(1., .56, .2) : vTone < .78 ? vec3(.36, .67, 1.) : vTone < .9 ? vec3(1., .8, .3) : vec3(1.);
    gl_FragColor = vec4(mix(c * .8, mix(c, vec3(1.), .3), vGlow), a * uOpacity * (.45 + vGlow * .55));
  }
`;

function DustPoints({ count }: { count: number }) {
  const { viewport, gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const vpRef = useRef(viewport);
  const timer = useSceneTimer();
  vpRef.current = viewport;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const initial = buildShape('scatter', count, 14, true);
    const seed = Float32Array.from({ length: count * 3 }, Math.random);
    geo.setAttribute('position', new THREE.BufferAttribute(initial, 3));
    geo.setAttribute('aTo', new THREE.BufferAttribute(initial.slice(), 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMix: { value: 1 },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uFlow: { value: 0 },
        uSize: { value: 5 },
        uMouse: { value: new THREE.Vector2(99, 99) },
      },
    });
    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    let activeShape: DustShape = 'scatter';
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const to = geometry.attributes.aTo as THREE.BufferAttribute;
    const seed = geometry.attributes.aSeed as THREE.BufferAttribute;

    const morph = (shape: DustShape, dur: number) => {
      activeShape = shape;
      const mix = material.uniforms.uMix.value as number;
      for (let i = 0; i < count; i++) {
        const m = Math.min(1, Math.max(0, mix * 1.45 - seed.array[i * 3] * 0.45));
        const s = m * m * (3 - 2 * m);
        for (let k = i * 3; k < i * 3 + 3; k++) {
          pos.array[k] += (to.array[k] - pos.array[k]) * s;
        }
      }
      to.array.set(buildShape(shape, count, vpRef.current.width, isWide()));
      pos.needsUpdate = true;
      to.needsUpdate = true;
      gsap.fromTo(
        material.uniforms.uMix,
        { value: 0 },
        { value: 1, duration: prefersReducedMotion ? 0.01 : dur, ease: 'power2.inOut', overwrite: true }
      );
    };

    const listener = (cfg: DustConfig) => {
      if (cfg.shape !== activeShape) morph(cfg.shape, cfg.duration ?? 1.5);
      gsap.to(material.uniforms.uOpacity, {
        value: cfg.opacity,
        duration: 0.7,
        ease: 'power1.out',
        overwrite: true,
      });
    };

    dustState.listeners.add(listener);
    listener(dustState);
    setDustState({ ready: true });

    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== lastW) {
        lastW = window.innerWidth;
        morph(activeShape, 0.7);
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      dustState.listeners.delete(listener);
      window.removeEventListener('resize', onResize);
    };
  }, [geometry, material, count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const pts = pointsRef.current;
    if (!pts) return;
    const u = material.uniforms;
    pts.visible = (u.uOpacity.value as number) > 0.01;
    if (!prefersReducedMotion) u.uTime.value = (u.uTime.value as number) + dt;
    u.uSize.value = 4.6 * gl.getPixelRatio();
    const k = 1 - Math.exp(-dt * 6);
    const flow = THREE.MathUtils.clamp(getScrollVelocity() * 0.02, -1.6, 1.6);
    u.uFlow.value = (u.uFlow.value as number) + (flow - (u.uFlow.value as number)) * k;
    const mouse = u.uMouse.value as THREE.Vector2;
    mouse.x += (pointerNDC.x * vpRef.current.width * 0.5 - mouse.x) * k;
    mouse.y += ((pointerNDC.active ? pointerNDC.y * vpRef.current.height * 0.5 : 99) - mouse.y) * k;
    pts.rotation.y += (pointerNDC.x * 0.06 - pts.rotation.y) * k * 0.5;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}

export default function DustCanvas() {
  const count = isWide() ? 9000 : 3800;
  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
    >
      <DustPoints count={count} />
    </Canvas>
  );
}
