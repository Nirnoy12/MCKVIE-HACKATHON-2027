import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bone, Mesh, Object3D, PMREMGenerator, Vector3 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useMascot } from './mascot';
import type { Mood } from './MascotJourney';

/** Shared with the intro, so its particles land exactly on this mascot. */
export const HERO_CAMERA = { position: [0, 0, 6.4] as [number, number, number], fov: 22 };
const BLINK = 0.2;
const DELIGHT = 1.1;

/** Soft studio reflections, so the goggles, eyes and headphones read as real materials. */
const Studio: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

/** Publishes the mascot's on-screen silhouette, so the cursor swarm can hug it instead of the canvas box. */
const Outline: React.FC<{ model: Object3D }> = ({ model }) => {
  const { camera, size, gl } = useThree();
  useEffect(() => {
    const host = gl.domElement.closest('button');
    if (!host) return;
    camera.updateMatrixWorld();
    model.updateMatrixWorld(true);
    const v = new Vector3();
    const points: [number, number][] = [];
    model.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const position = mesh.geometry.getAttribute('position');
      for (let i = 0; i < position.count; i += 3) {
        v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).project(camera);
        points.push([((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height]);
      }
    });
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const cx = (xs.reduce((a, b) => Math.min(a, b)) + xs.reduce((a, b) => Math.max(a, b))) / 2;
    const cy = (ys.reduce((a, b) => Math.min(a, b)) + ys.reduce((a, b) => Math.max(a, b))) / 2;
    // The farthest point in each direction from the centre.
    const reach = new Array<number>(90).fill(0);
    for (const [x, y] of points) {
      const bin = Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2)) * 90) % 90;
      reach[bin] = Math.max(reach[bin], Math.hypot(x - cx, y - cy));
    }
    host.dataset.swarmOutline = reach
      .flatMap((r, i) => {
        if (!r) return [];
        const a = ((i + 0.5) / 90) * Math.PI * 2 - Math.PI;
        return [((cx + Math.cos(a) * r) / size.width).toFixed(4), ((cy + Math.sin(a) * r) / size.height).toFixed(4)];
      })
      .join(' ');
  }, [model, camera, size, gl]);
  return null;
};

interface MascotProps {
  still: boolean;
  /** Held in its rest pose while the intro's particles are landing on it. */
  resting: boolean;
  onReady?: () => void;
  poke: React.MutableRefObject<boolean>;
  mood?: React.MutableRefObject<Mood>;
}

const Mascot: React.FC<MascotProps> = ({ still, resting, onReady, poke, mood }) => {
  const { gl } = useThree();
  const seenPoke = useRef(mood?.current.poke ?? 0);
  const { scene } = useMascot();
  const frames = useRef(0);
  const wasResting = useRef(resting);
  const rig = useMemo(() => {
    const bone = (name: string) => {
      const b = scene.getObjectByName(name) as Bone;
      b.userData.rest ??= { p: b.position.clone(), r: b.rotation.clone() };
      return b;
    };
    const eyelids: Mesh[] = [];
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      if (mesh.morphTargetInfluences?.length) eyelids.push(mesh);
    });
    // GLTFLoader drops the dot from "eye.L".
    return { chest: bone('chest'), head: bone('head'), eyes: [bone('eyeL'), bone('eyeR')], eyelids };
  }, [scene]);

  const pointer = useRef({ x: 0, y: 0, at: -10 });
  const gaze = useRef({ x: 0, y: 0 });
  const nextBlink = useRef(1.5);
  const delightAt = useRef(-10);
  const clockNow = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      // Relative to where the mascot is now, not the window, so it still looks at the cursor when docked.
      const box = gl.domElement.getBoundingClientRect();
      const reach = (v: number) => Math.max(-1, Math.min(1, v));
      pointer.current.x = reach((e.clientX - box.left - box.width / 2) / (window.innerWidth / 2));
      pointer.current.y = reach((e.clientY - box.top - box.height / 2) / (window.innerHeight / 2));
      pointer.current.at = clockNow.current;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
    };
  }, [gl]);

  useFrame(({ viewport, setDpr }, frameDelta) => {
    // The second frame: the first one is on screen and its shaders are compiled.
    if (++frames.current === 2) onReady?.();
    if (still) return;
    // CSS shrinks the hero to the margin. Avoid shading a hero-sized buffer there.
    const dock = mood?.current.dock ?? 0;
    if (dock > 0.92 && viewport.dpr > 0.75) setDpr(0.75);
    if (dock < 0.8 && viewport.dpr < 1) setDpr(Math.min(1.5, Math.max(1, devicePixelRatio)));
    // Own clock: the canvas clock restarts at zero each time the hero scrolls back into view,
    // which turned stored times into huge bounces that threw the mascot off screen.
    const delta = Math.min(frameDelta, 1 / 30);
    const t = (clockNow.current += delta);
    if (poke.current) {
      poke.current = false;
      delightAt.current = t;
    }
    if (wasResting.current && !resting) nextBlink.current = t + 0.05; // opens its eyes on arrival
    wasResting.current = resting;
    if (resting) nextBlink.current = t + 1;
    if (mood && mood.current.poke !== seenPoke.current) {
      seenPoke.current = mood.current.poke;
      delightAt.current = t;
    }
    // Follows the cursor; looks around on its own once the cursor has been quiet.
    const idle = t - pointer.current.at > 3;
    // Docked beside a chapter title, it looks down and left, at the cards.
    const wander = { x: Math.sin(t * 0.55) * 0.6 * (1 - dock * 0.7) - 0.55 * dock, y: Math.sin(t * 0.37) * 0.3 + 0.4 * dock };
    const aim = resting ? { x: 0, y: 0 } : idle ? wander : pointer.current;
    const eyeEase = 1 - Math.exp(-delta * 16);
    const headEase = 1 - Math.exp(-delta * 5);
    gaze.current.x += (aim.x - gaze.current.x) * eyeEase;
    gaze.current.y += (aim.y - gaze.current.y) * eyeEase;
    for (const eye of rig.eyes) {
      eye.position.x = eye.userData.rest.p.x + gaze.current.x * 0.032;
      eye.position.y = eye.userData.rest.p.y - gaze.current.y * 0.024;
    }

    const happy = t - delightAt.current;
    const bounce = happy < DELIGHT ? Math.sin((happy / DELIGHT) * Math.PI * 3) * (1 - happy / DELIGHT) : 0;
    const { head, chest } = rig;
    const r = head.userData.rest.r;
    head.rotation.y += (r.y + aim.x * 0.38 - head.rotation.y) * headEase;
    head.rotation.x += (r.x + aim.y * 0.16 + bounce * 0.14 - head.rotation.x) * headEase * 2;
    head.rotation.z += (r.z - aim.x * 0.05 + (resting ? 0 : Math.sin(t * 0.8) * 0.02) + bounce * 0.09 - head.rotation.z) * headEase;
    chest.scale.y = 1 + (resting ? 0 : Math.sin(t * 1.9) * 0.01);
    scene.position.y = Math.abs(bounce) * 0.14;

    if (t > nextBlink.current + BLINK) {
      // Now and then a quick double blink.
      nextBlink.current = t + (Math.random() < 0.2 ? 0.12 : 2 + Math.random() * 3);
    }
    const phase = (t - nextBlink.current) / BLINK;
    let shut = phase > 0 && phase < 1 ? Math.sin(phase * Math.PI) : 0;
    if (happy < DELIGHT * 0.75) shut = 1;
    for (const lid of rig.eyelids) lid.morphTargetInfluences![0] = shut;
  });

  return (
    <>
      <primitive object={scene} />
      <Outline model={scene} />
    </>
  );
};

type HeroProps = Pick<MascotProps, 'still' | 'resting' | 'onReady' | 'mood'>;

const HeroScene: React.FC<HeroProps> = ({ still, resting, onReady, mood }) => {
  const ref = useRef<HTMLDivElement>(null);
  const poke = useRef(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full h-full">
      <button
        type="button"
        className="team-mascot"
        aria-label="Hooded coder mascot with headphones. Press to say hello."
        onClick={() => (poke.current = true)}
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={HERO_CAMERA}
          // Layout size, not the on-screen box: the intro scales this canvas while it settles.
          resize={{ offsetSize: true }}
          frameloop={!visible ? 'never' : still ? 'demand' : 'always'}
          gl={{ alpha: true, antialias: true }}
        >
          <Studio />
          <directionalLight position={[3, 4, 5]} intensity={1.6} color="#fff1df" />
          <directionalLight position={[-4, 1, -2]} intensity={1.2} color="#ffb99a" />
          <Suspense fallback={null}>
            <Mascot still={still} resting={resting} onReady={onReady} poke={poke} mood={mood} />
          </Suspense>
        </Canvas>
      </button>
    </div>
  );
};

export default HeroScene;
