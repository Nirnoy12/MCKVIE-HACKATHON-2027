import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial, PerspectiveCamera, Vector2, Vector3 } from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { useMascot } from './mascot';
import { HERO_CAMERA } from './HeroScene';

/* Timeline in seconds. */
const SPLIT = 1.25; // particles start leaving the outline for the surface
const FORMED = 2.65; // the last particle has landed
const SWEEP_END = 3.2; // the diagonal has turned every dot into the solid model
const GLIDE_START = 3.05;
const DURATION = 3.8;
/** The page's diagonal: the same lean as the chapter slash. */
const SLOPE = 0.24;
/** How much larger, and how far towards the middle of the screen, the mascot assembles. */
const LARGE = 1.12;
const PULL = 0.3;
/** Points in the silhouette the swarm circles: the same number the cursor's outline is built from. */
const RIM = 90;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const travel = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/* The look and movement follow the cursor swarm: cobalt streaks with bright heads that
   circle the mascot's outline, then split off it and settle on its surface. */
const vertex = `
  attribute vec3 aColor;
  attribute float aSeed, aOrder;
  uniform float uTime, uScale, uSize, uFront, uLarge, uRatio, uRimOn;
  uniform vec2 uView, uCentre, uBox, uShift;
  uniform vec2 uRim[${RIM}];
  varying vec3 vColor;
  varying float vAlpha, vLit, vSize, vHalf, vRadius;
  varying vec2 vDir;

  float hash(float n) { return fract(sin(n * 91.345 + 17.13) * 47453.55); }

  vec2 rim(float u) {
    float at = fract(u) * float(${RIM});
    int i = int(at);
    return mix(uRim[i], uRim[(i + 1) % ${RIM}], fract(at));
  }

  // A damped spring released at t = 0: how far it has gone from rest (0) to its target (1).
  float spring(float t, float w, float z) {
    if (t <= 0.0) return 0.0;
    float wd = w * sqrt(1.0 - z * z);
    return 1.0 - exp(-z * w * t) * (cos(wd * t) + z * w / wd * sin(wd * t));
  }
  // The same spring's answer to a push: what a starting velocity of 1 adds over time.
  float push(float t, float w, float z) {
    if (t <= 0.0) return 0.0;
    float wd = w * sqrt(1.0 - z * z);
    return exp(-z * w * t) * sin(wd * t) / wd;
  }
  // Seconds since this particle was let go towards the surface. Outer parts first, the face last.
  float release(float t) { return t - ${SPLIT.toFixed(2)} - aOrder * 0.45 - hash(aSeed + 3.1) * 0.15; }
  float arrival(float t) { return spring(release(t), 7.6 + hash(aSeed + 1.7) * 1.4, 0.86); }

  vec2 along(float t, vec2 target) {
    float r1 = hash(aSeed), r2 = hash(aSeed + 1.7), r3 = hash(aSeed + 3.1);
    // Loose in the air to begin with.
    vec2 from = vec2(fract(aSeed * 113.1), fract(aSeed * 271.7)) * uView
      + vec2(sin(aSeed * 40.0 + t * 1.6), cos(aSeed * 31.0 + t * 1.3)) * 26.0;

    // Its place in the ring: running round the outline, wobbling within a band just outside it.
    vec2 local = (rim(r1 + t * (0.13 + r3 * 0.05)) - 0.5) * uBox;
    vec2 out_ = normalize(local + vec2(0.001));
    float band = 5.0 + r2 * r2 * 30.0 + sin(t * 3.0 + aSeed * 60.0) * 6.0;
    vec2 ring = uCentre + uShift + local * uScale + out_ * band
      + vec2(sin(local.y * 0.03 + t * 2.2), cos(local.x * 0.03 - t * 1.8)) * 5.0;
    ring = mix(target, ring, uRimOn);

    // Two spring releases, added together, so velocity never jumps: pulled to the ring with a
    // sideways push (the swirl), then pulled on to the surface.
    float t1 = t - 0.05 - r2 * 0.35;
    float w1 = 5.6 + r1 * 2.0;
    vec2 gap = ring - from;
    vec2 p = from + gap * spring(t1, w1, 0.76) + vec2(-gap.y, gap.x) * 1.5 * push(t1, w1, 0.76);
    vec2 gap2 = target - ring;
    return p + gap2 * arrival(t) + vec2(-gap2.y, gap2.x) * 1.4 * push(release(t), 8.0, 0.86);
  }

  void main() {
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 n = clip.xy / clip.w;
    // Pixels inside the hero canvas, before it is moved: the same space as its clip-path.
    vec2 home = (vec2(n.x, -n.y) * 0.5 + 0.5) * uBox;
    vec2 target = uCentre + (home - uBox * 0.5) * uScale + uShift;

    vec2 screen = along(uTime, target);
    vec2 velocity = screen - along(uTime - 0.035, target);
    float speed = length(velocity);
    float landed = smoothstep(0.6, 0.98, arrival(uTime));

    // Flying particles are the size of the swarm's; landed ones are fine enough to model the surface.
    float diameter = mix(2.6 * (0.65 + hash(aSeed + 5.0) * 0.8), uSize * uLarge * (0.7 + aSeed * 0.6), landed);
    float tail = min(speed * 0.9, 18.0) * (1.0 - landed);
    vDir = speed > 0.001 ? velocity / speed : vec2(1.0, 0.0);
    vHalf = tail * 0.5 * uRatio;
    vRadius = diameter * 0.5 * uRatio;
    vSize = (diameter + tail + 2.0) * uRatio;

    gl_Position = vec4(screen.x / uView.x * 2.0 - 1.0, 1.0 - screen.y / uView.y * 2.0, 0.0, 1.0);
    gl_PointSize = vSize;

    // The swarm's two cobalts (#2563EB, #1D4ED8, in linear light), giving way to the mascot's own colours as each one lands.
    vec3 swarm = mix(vec3(0.019, 0.125, 0.831), vec3(0.012, 0.076, 0.687), hash(aSeed + 9.0));
    vColor = mix(swarm, aColor, landed);
    // Only some show while circling, so the ring reads as a swarm; the rest appear as they split off.
    float shown = hash(aSeed + 11.0) < 0.06 ? 0.95 : 0.0;
    float split = smoothstep(${SPLIT.toFixed(2)} - 0.1, ${SPLIT.toFixed(2)} + 0.7, uTime - aOrder * 0.3);
    vAlpha = smoothstep(0.0, 0.3, uTime) * mix(shown, mix(0.55, 1.0, landed), split);
    // Once the sweep has passed, the solid model is there instead.
    float line = uFront - ${SLOPE} * home.x;
    vAlpha *= step(line, home.y);
    vLit = 1.0 - clamp((home.y - line) / 26.0, 0.0, 1.0);
  }
`;

const fragment = `
  uniform float uRatio;
  varying vec3 vColor;
  varying float vAlpha, vLit, vSize, vHalf, vRadius;
  varying vec2 vDir;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * vSize;
    float x = dot(p, vDir);
    float y = dot(p, vec2(-vDir.y, vDir.x));
    float d = length(vec2(max(abs(x) - vHalf, 0.0), y)) - vRadius;
    float edge = 0.6 * uRatio;
    float cover = 1.0 - smoothstep(-edge, edge, d);
    // Bright at the head, fading down the tail, as the swarm draws its streaks.
    float stretch = vHalf / (vHalf + vRadius);
    float head = clamp((x + vHalf + vRadius) / (2.0 * (vHalf + vRadius)), 0.0, 1.0);
    cover *= mix(1.0, 0.12 + 0.88 * head * head, stretch);
    gl_FragColor = vec4(mix(vColor, vec3(0.040, 0.509, 0.939), vLit), vAlpha * cover);
    #include <colorspace_fragment>
  }
`;

/** The silhouette the cursor swarm traces on hover, as RIM evenly indexed points in box fractions. */
const readRim = (stage: HTMLElement) => {
  const raw = stage.querySelector<HTMLElement>('[data-swarm-outline]')?.dataset.swarmOutline;
  if (!raw) return null;
  const v = raw.split(' ').map(Number);
  const n = v.length / 2;
  return Array.from({ length: RIM }, (_, i) => {
    const at = (i / RIM) * n;
    const a = Math.floor(at) % n;
    const b = (a + 1) % n;
    const f = at - Math.floor(at);
    return new Vector2(v[a * 2] + (v[b * 2] - v[a * 2]) * f, v[a * 2 + 1] + (v[b * 2 + 1] - v[a * 2 + 1]) * f);
  });
};

/** Points scattered over the mascot's surface, each taking its colour from the texture there. */
const sampleMascot = (body: Mesh, count: number) => {
  const map = (body.material as MeshStandardMaterial).map!;
  const image = map.image as ImageBitmap;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, 512, 512);
  const pixels = ctx.getImageData(0, 0, 512, 512).data;
  map.updateMatrix();

  body.updateWorldMatrix(true, false);
  const sampler = new MeshSurfaceSampler(body).build();
  const position = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const order = new Float32Array(count);
  const p = new Vector3();
  const uv = new Vector2();
  const wrap = (v: number) => Math.min(511, Math.floor((v - Math.floor(v)) * 512));
  const linear = (v: number) => (v / 255) ** 2.2;
  let far = 0;
  for (let i = 0; i < count; i++) {
    sampler.sample(p, undefined, undefined, uv);
    p.applyMatrix4(body.matrixWorld).toArray(position, i * 3);
    uv.applyMatrix3(map.matrix);
    const at = (wrap(uv.y) * 512 + wrap(uv.x)) * 4;
    color.set([linear(pixels[at]), linear(pixels[at + 1]), linear(pixels[at + 2])], i * 3);
    seed[i] = Math.random();
    order[i] = Math.hypot(p.x * 1.3, p.y);
    far = Math.max(far, order[i]);
  }
  for (let i = 0; i < count; i++) order[i] = 1 - order[i] / far;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aColor', new BufferAttribute(color, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seed, 1));
  geometry.setAttribute('aOrder', new BufferAttribute(order, 1));
  return geometry;
};

interface Props {
  /** The hero canvas wrapper. It fills its parent, and is moved and revealed from here. */
  stage: React.RefObject<HTMLDivElement>;
  /** The hero canvas has drawn the mascot, so there is something to hand over to. */
  ready: boolean;
  onStart: () => void;
  onDone: () => void;
}

const Sequence: React.FC<Props> = ({ stage, ready, onStart, onDone }) => {
  const { scene } = useMascot();
  const { size, gl } = useThree();
  const geometry = useMemo(() => {
    let body: Mesh | undefined;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh && (mesh.material as MeshStandardMaterial).map) body = mesh;
    });
    return sampleMascot(body!, window.innerWidth < 768 ? 10000 : 26000);
  }, [scene]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScale: { value: 1 },
      uLarge: { value: 1 },
      uSize: { value: 2 },
      uFront: { value: 0 },
      uView: { value: new Vector2(1, 1) },
      uCentre: { value: new Vector2() },
      uBox: { value: new Vector2(1, 1) },
      uShift: { value: new Vector2() },
      uRatio: { value: 1 },
      uRimOn: { value: 0 },
      uRim: { value: Array.from({ length: RIM }, () => new Vector2()) },
    }),
    [],
  );
  const time = useRef(0);
  const done = useRef(false);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // A skip can land between frames, so the hero is put back here, after the last frame has run.
  useEffect(() => () => stage.current?.removeAttribute('style'), [stage]);

  useFrame(({ camera }, delta) => {
    const el = stage.current;
    if (!ready || done.current || !el?.parentElement) return;
    const box = el.parentElement.getBoundingClientRect();
    if (time.current === 0) {
      const seen = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
      // The mascot is mostly off screen (a short phone): nothing worth animating.
      if (seen < box.height * 0.35) {
        done.current = true;
        onDone();
        return;
      }
      const outline = readRim(el);
      if (outline) {
        uniforms.uRim.value = outline;
        uniforms.uRimOn.value = 1;
      }
      onStart();
    }
    // Clamped, so a slow frame cannot skip part of the sequence.
    const t = (time.current += Math.min(delta, 1 / 30));

    const lens = camera as PerspectiveCamera;
    lens.aspect = box.width / box.height;
    lens.updateProjectionMatrix();

    const glide = travel(clamp((t - GLIDE_START) / (DURATION - GLIDE_START)));
    const scale = LARGE + (1 - LARGE) * glide;
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const dx = (size.width / 2 - cx) * PULL * (1 - glide);
    const dy = (size.height / 2 - cy) * PULL * (1 - glide);
    const sweep = travel(clamp((t - FORMED) / (SWEEP_END - FORMED)));
    const front = sweep * (box.height + SLOPE * box.width);

    uniforms.uTime.value = t;
    uniforms.uScale.value = scale;
    uniforms.uLarge.value = scale;
    uniforms.uSize.value = box.height * gl.getPixelRatio() * 0.0052;
    uniforms.uFront.value = front;
    uniforms.uRatio.value = gl.getPixelRatio();
    uniforms.uView.value.set(size.width, size.height);
    uniforms.uCentre.value.set(cx, cy);
    uniforms.uBox.value.set(box.width, box.height);
    uniforms.uShift.value.set(dx, dy);

    el.style.transition = 'none';
    el.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    if (t >= FORMED) {
      el.style.opacity = '1';
      el.style.clipPath = `polygon(0 0, 100% 0, 100% ${front - SLOPE * box.width}px, 0 ${front}px)`;
    }
    if (t >= DURATION) {
      done.current = true;
      onDone();
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
    </points>
  );
};

/**
 * The swarm circles the hero mascot's outline, splits into its 3D shape, a diagonal turns that solid,
 * and the solid one settles into place. It draws over the page and never takes the pointer.
 */
const TeamIntro: React.FC<Props> = (props) => (
  <Canvas
    dpr={[1, 1.5]}
    camera={{ ...HERO_CAMERA, manual: true }}
    gl={{ alpha: true, antialias: false }}
    style={{ pointerEvents: 'none' }}
  >
    <Suspense fallback={null}>
      <Sequence {...props} />
    </Suspense>
  </Canvas>
);

export default TeamIntro;
