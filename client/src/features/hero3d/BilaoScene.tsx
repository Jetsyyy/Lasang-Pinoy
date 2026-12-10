import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  LatheGeometry,
  Line,
  LineBasicMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
} from 'three';
import type { Group, Mesh, PointLight, Points, Sprite } from 'three';
import { cameraAt, photoPose } from './motion';
import {
  bulbTexture,
  clayTexture,
  leafTexture,
  puffTexture,
  weaveTexture,
  woodTexture,
} from './textures';

export interface SceneInput {
  /** Scroll progress through the hero, 0–1. */
  progress: MutableRefObject<number>;
  /** Pointer position in -1…1, for a little parallax. */
  pointer: MutableRefObject<{ x: number; y: number }>;
}

/**
 * The home hero in real 3D, all built in code: a narra table at night, a woven bilao lined with
 * banana leaves holding prints of real dessert photos, and a palayok over glowing uling. Scrolling
 * lowers the camera and the photos rise out of the bilao to face you.
 */
export default function BilaoScene({
  photos,
  active,
  ...input
}: SceneInput & { photos: string[]; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.1, far: 60, position: [-1.4, 6.2, 5.6] }}
    >
      <color attach="background" args={['#15100c']} />
      <fog attach="fog" args={['#15100c', 9, 22]} />
      <ambientLight intensity={0.35} color="#ffe2b8" />
      <spotLight
        position={[-1.5, 9, 4]}
        angle={0.55}
        penumbra={0.9}
        intensity={90}
        decay={2}
        color="#ffe6c4"
      />
      <CameraRig {...input} />
      <Table />
      <Bilao />
      <Photos slugs={photos} progress={input.progress} />
      <Palayok />
      <Steam progress={input.progress} />
      <Embers progress={input.progress} />
      <FiestaString from={[-7.5, 3.7, -3.8]} to={[6, 3.9, -3.8]} sag={1} offset={0} />
      <FiestaString from={[-6.5, 4.9, -1.6]} to={[6.5, 5.1, -2.6]} sag={0.8} offset={3} />
      {/* Coloured spill from the fiesta lights onto the photos. */}
      <pointLight position={[-3, 3.4, -2]} color="#ff4f8b" intensity={6} distance={9} />
      <pointLight position={[2.5, 3.6, -2.4]} color="#3cc3ff" intensity={6} distance={9} />
      <pointLight position={[0, 4.2, 1]} color="#a3e048" intensity={3} distance={8} />
    </Canvas>
  );
}

function CameraRig({ progress, pointer }: SceneInput) {
  const target = useRef(new Vector3());
  useFrame(({ camera }, dt) => {
    const { position, target: look } = cameraAt(progress.current);
    const k = 1 - Math.exp(-dt * 4); // frame-rate independent smoothing
    camera.position.x += (position[0] + pointer.current.x * 0.5 - camera.position.x) * k;
    camera.position.y += (position[1] + pointer.current.y * 0.25 - camera.position.y) * k;
    camera.position.z += (position[2] - camera.position.z) * k;
    target.current.lerp(new Vector3(...look), k);
    camera.lookAt(target.current);
  });
  return null;
}

function Table() {
  const map = useMemo(() => woodTexture(), []);
  const shade = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(128, 128, 40, 128, 128, 128);
      g.addColorStop(0, 'rgba(0,0,0,0.7)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
    return new CanvasTexture(c);
  }, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.1}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={map} roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Soft contact shadow under the bilao. */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.095}>
        <planeGeometry args={[6.4, 6.4]} />
        <meshBasicMaterial map={shade} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Bilao() {
  const weave = useMemo(() => weaveTexture(), []);
  const leaf = useMemo(() => leafTexture(), []);
  return (
    <group>
      <mesh position-y={-0.04}>
        <cylinderGeometry args={[2.3, 2.2, 0.08, 72]} />
        <meshStandardMaterial map={weave} roughness={0.9} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={0.05}>
        <torusGeometry args={[2.3, 0.1, 14, 120]} />
        <meshStandardMaterial map={weave} roughness={0.85} color="#d9b47a" />
      </mesh>
      {[0, 1.15, 2.2].map((rot, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, rot]} position={[0, 0.012 + i * 0.004, 0]}>
          <planeGeometry args={[4.1, 1.7]} />
          <meshStandardMaterial
            map={leaf}
            transparent
            alphaTest={0.4}
            side={DoubleSide}
            roughness={0.45}
          />
        </mesh>
      ))}
    </group>
  );
}

function Photos({ slugs, progress }: { slugs: string[]; progress: MutableRefObject<number> }) {
  const maps = useLoader(
    TextureLoader,
    slugs.map((s) => `/photos/${s}-640.webp`),
  );
  useEffect(() => {
    maps.forEach((m) => {
      m.colorSpace = SRGBColorSpace;
      m.anisotropy = 4;
    });
  }, [maps]);
  const groups = useRef<(Group | null)[]>([]);
  useFrame(() => {
    groups.current.forEach((g, i) => {
      if (!g) return;
      const pose = photoPose(i, slugs.length, progress.current);
      g.position.set(...pose.position);
      g.rotation.set(...pose.rotation);
    });
  });
  return (
    <>
      {maps.map((map, i) => (
        <group
          key={slugs[i]}
          ref={(el) => {
            groups.current[i] = el;
          }}
        >
          {/* White print border, then the photo just in front of it. */}
          <mesh>
            <planeGeometry args={[1.08, 1.34]} />
            <meshStandardMaterial color="#f3ecdf" roughness={0.6} side={DoubleSide} />
          </mesh>
          <mesh position-z={0.004}>
            <planeGeometry args={[0.96, 1.2]} />
            <meshStandardMaterial map={map} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Palayok() {
  const clay = useMemo(() => clayTexture(), []);
  const pot = useMemo(() => {
    const pts = [
      [0.0, 0.0],
      [0.55, 0.02],
      [0.82, 0.25],
      [0.9, 0.55],
      [0.78, 0.86],
      [0.6, 0.98],
      [0.64, 1.06],
      [0.6, 1.08],
    ].map(([x, y]) => new Vector2(x, y));
    return new LatheGeometry(pts, 48);
  }, []);
  const light = useRef<PointLight>(null);
  const coals = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const flicker =
      0.75 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 13.1) * 0.06 + Math.sin(t * 2.1) * 0.1;
    if (light.current) light.current.intensity = 9 * flicker;
    coals.current?.children.forEach((c, i) => {
      const m = (c as Mesh).material as { emissiveIntensity?: number };
      m.emissiveIntensity = 1.4 + Math.sin(t * (3 + i) + i) * 0.5;
    });
  });
  return (
    <group position={[3.1, -0.1, -2.4]}>
      {/* Kalan: a shallow clay dish of uling. */}
      <mesh position-y={0.12}>
        <cylinderGeometry args={[1.0, 0.85, 0.24, 40, 1, true]} />
        <meshStandardMaterial map={clay} side={DoubleSide} roughness={0.95} />
      </mesh>
      <group ref={coals} position-y={0.2}>
        {Array.from({ length: 11 }, (_, i) => {
          const a = i * 2.4;
          const r = 0.18 + (i % 4) * 0.17;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * r, (i % 3) * 0.03, Math.sin(a) * r]}
              rotation={[a, a * 2, 0]}
            >
              <dodecahedronGeometry args={[0.13 + (i % 3) * 0.03]} />
              <meshStandardMaterial
                color="#1a0c06"
                emissive="#ff5a14"
                emissiveIntensity={1.5}
                roughness={1}
              />
            </mesh>
          );
        })}
      </group>
      <pointLight
        ref={light}
        position={[0, 0.6, 0]}
        color="#ff8a3a"
        intensity={9}
        distance={9}
        decay={1.6}
      />
      <mesh geometry={pot} position-y={0.34} scale={0.95}>
        <meshStandardMaterial map={clay} roughness={0.9} side={DoubleSide} />
      </mesh>
    </group>
  );
}

const PUFFS = 14;

/** Steam curling up off the bilao, as if the kakanin just came out of the steamer. */
function Steam({ progress }: { progress: MutableRefObject<number> }) {
  const map = useMemo(() => puffTexture(), []);
  const sprites = useRef<(Sprite | null)[]>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: PUFFS }, (_, i) => ({
        x: Math.sin(i * 12.9) * 1.1,
        z: Math.cos(i * 7.7) * 0.9,
        o: i / PUFFS,
      })),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.12;
    const fade = 1 - progress.current * 0.7;
    sprites.current.forEach((s, i) => {
      if (!s) return;
      const seed = seeds[i];
      if (!seed) return;
      const life = (t + seed.o) % 1;
      s.position.set(
        seed.x + Math.sin(life * 6 + i) * 0.35,
        0.2 + life * 3.4,
        seed.z + Math.cos(life * 4 + i) * 0.2,
      );
      const size = 0.8 + life * 2.2;
      s.scale.set(size, size, 1);
      s.material.opacity = Math.sin(life * Math.PI) * 0.32 * fade;
    });
  });
  return (
    <>
      {seeds.map((_, i) => (
        <sprite
          key={i}
          ref={(el) => {
            sprites.current[i] = el;
          }}
        >
          <spriteMaterial map={map} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </>
  );
}

/** Fiesta colours: rosas, mangga, dayap, langit, dalandan, ube. */
const FIESTA = ['#ff4f8b', '#ffc629', '#a3e048', '#3cc3ff', '#ff9a2e', '#9b6bff'];

/**
 * A rope of banderitas with a glowing bulb between every pair of flags, sagging between two
 * points behind the table. Seen once the camera has come down to table height.
 */
function FiestaString({
  from,
  to,
  sag,
  offset,
}: {
  from: [number, number, number];
  to: [number, number, number];
  sag: number;
  offset: number;
}) {
  const N = 22;
  const glow = useMemo(() => bulbTexture(), []);
  const flags = useRef<(Mesh | null)[]>([]);
  const bulbs = useRef<(Sprite | null)[]>([]);
  const triangle = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute(
      'position',
      new BufferAttribute(new Float32Array([-0.17, 0, 0, 0.17, 0, 0, 0, -0.38, 0]), 3),
    );
    g.computeVertexNormals();
    return g;
  }, []);
  const at = (t: number): [number, number, number] => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t - 4 * sag * t * (1 - t),
    from[2] + (to[2] - from[2]) * t,
  ];
  const rope = useMemo(() => {
    const g = new BufferGeometry();
    const pts = new Float32Array(41 * 3);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.set(
        [
          from[0] + (to[0] - from[0]) * t,
          from[1] + (to[1] - from[1]) * t - 4 * sag * t * (1 - t),
          from[2] + (to[2] - from[2]) * t,
        ],
        i * 3,
      );
    }
    g.setAttribute('position', new BufferAttribute(pts, 3));
    return new Line(g, new LineBasicMaterial({ color: '#5a4636' }));
  }, [from, to, sag]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flags.current.forEach((f, i) => {
      if (f) f.rotation.x = Math.sin(t * 1.6 + i * 0.9) * 0.35;
    });
    bulbs.current.forEach((b, i) => {
      if (!b) return;
      const k = 0.75 + Math.sin(t * 3 + i * 2.1) * 0.25;
      b.scale.set(0.55 * k, 0.55 * k, 1);
    });
  });
  return (
    <group>
      <primitive object={rope} />
      {Array.from({ length: N }, (_, i) => {
        const t = (i + 0.5) / N;
        const color = FIESTA[(i + offset) % FIESTA.length] ?? '#ffc629';
        return i % 2 === 0 ? (
          <mesh
            key={i}
            position={at(t)}
            geometry={triangle}
            ref={(el) => {
              flags.current[i] = el;
            }}
          >
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.35}
              side={DoubleSide}
              roughness={0.7}
            />
          </mesh>
        ) : (
          <sprite
            key={i}
            position={at(t)}
            ref={(el) => {
              bulbs.current[i] = el;
            }}
          >
            <spriteMaterial
              map={glow}
              color={color}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </sprite>
        );
      })}
    </group>
  );
}

const EMBERS = 140;

/** Deterministic 0–1 noise, so the scene is the same on every render. */
const hash = (n: number): number => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Sparks lifting off the uling; they rush upward while the visitor scrolls. */
function Embers({ progress }: { progress: MutableRefObject<number> }) {
  const points = useRef<Points>(null);
  const last = useRef(0);
  const speed = useRef(1);
  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    const pos = new Float32Array(EMBERS * 3);
    for (let i = 0; i < EMBERS; i++) {
      pos[i * 3] = 3.1 + (hash(i) - 0.5) * 1.6;
      pos[i * 3 + 1] = hash(i + 0.5) * 6;
      pos[i * 3 + 2] = -2.4 + (hash(i + 0.25) - 0.5) * 1.6;
    }
    g.setAttribute('position', new BufferAttribute(pos, 3));
    return g;
  }, []);
  useFrame(({ clock }, dt) => {
    const p = progress.current;
    const velocity = Math.abs(p - last.current) / Math.max(dt, 0.001);
    last.current = p;
    speed.current += (1 + Math.min(velocity * 6, 6) - speed.current) * 0.08;
    const attr = geometry.getAttribute('position') as BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = clock.elapsedTime;
    for (let i = 0; i < EMBERS; i++) {
      const y = (arr[i * 3 + 1] ?? 0) + dt * (0.35 + (i % 5) * 0.08) * speed.current;
      arr[i * 3 + 1] = y > 6 ? 0.3 : y;
      arr[i * 3] =
        (arr[i * 3] ?? 0) + Math.sin(t * 1.3 + i) * dt * 0.12 - dt * 0.05 * speed.current;
      if (y > 6) arr[i * 3] = 3.1 + (Math.random() - 0.5) * 1.4;
    }
    attr.needsUpdate = true;
  });
  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color="#ffb15a"
        size={0.05}
        transparent
        opacity={0.9}
        blending={AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
