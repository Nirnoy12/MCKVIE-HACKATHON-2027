import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import type { V3 } from './parts';

/**
 * Particles that flow from one shape into the next. Every shape is a list of places,
 * one per particle; `mix` says how much each shape counts, so a change can turn back
 * halfway or skip ahead without a jump.
 */

type Spot = THREE.Vector3;
/** Fill a shape of `count` places by asking for them one at a time */
export function shape(count: number, place: (out: Spot, i: number) => void) {
  const list = new Float32Array(count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    place(p.set(0, 0, 0), i);
    p.toArray(list, i * 3);
  }
  return list;
}
const pick = <T>(list: T[], weight: (t: T) => number) => {
  const sums: number[] = [];
  let sum = 0;
  for (const t of list) sums.push((sum += weight(t)));
  return () => {
    const r = Math.random() * sum;
    let [a, b] = [0, sums.length - 1];
    while (a < b) {
      const m = (a + b) >> 1;
      if (sums[m] < r) a = m + 1;
      else b = m;
    }
    return list[a];
  };
};
/** Places on the edges and faces of boxes */
export function onBoxes(boxes: { at: V3; size: V3 }[], edges = 0.6) {
  const next = pick(boxes, ({ size: [x, y, z] }) => Math.pow(x * y + y * z + z * x, 0.6));
  return (out: Spot) => {
    const { at, size } = next();
    const v = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];
    const a = Math.floor(Math.random() * 3);
    v[a] = v[a] > 0 ? 0.5 : -0.5;
    if (Math.random() < edges) {
      const b = (a + 1 + Math.floor(Math.random() * 2)) % 3;
      v[b] = v[b] > 0 ? 0.5 : -0.5;
    }
    out.set(at[0] + v[0] * size[0], at[1] + v[1] * size[1], at[2] + v[2] * size[2]);
  };
}
/** Places along straight lines */
export function onLines(lines: [V3, V3][]) {
  const next = pick(lines, ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  return (out: Spot) => {
    const [a, b] = next();
    const t = Math.random();
    out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  };
}
/** Places on the surface of a whole model */
export function onModel(model: THREE.Object3D) {
  model.updateMatrixWorld(true);
  const list: { sampler: MeshSurfaceSampler; matrix: THREE.Matrix4; area: number }[] = [];
  const size = new THREE.Vector3();
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.computeBoundingBox();
    m.geometry.boundingBox!.getSize(size).multiply(m.scale);
    list.push({ sampler: new MeshSurfaceSampler(m).build(), matrix: m.matrixWorld.clone(), area: size.x * size.y + size.y * size.z + size.z * size.x });
  });
  const next = pick(list, (l) => l.area);
  return (out: Spot) => {
    const { sampler, matrix } = next();
    sampler.sample(out);
    out.applyMatrix4(matrix);
  };
}

export function createDust(shapes: Float32Array[], opt: { size: number; loose: number; swirl: number; solid?: boolean }) {
  const n = shapes.length;
  const count = shapes[0].length / 3;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
  shapes.forEach((s, i) => i && g.setAttribute('s' + i, new THREE.BufferAttribute(s, 3)));
  g.setAttribute('seed', new THREE.BufferAttribute(Float32Array.from({ length: count * 4 }, () => Math.random()), 4));
  const uniforms = {
    mix_: { value: new Float32Array(n).fill(0) },
    time: { value: 0 },
    alpha: { value: 1 },
    /** Pixels per unit at a distance of one */
    pixels: { value: 1000 },
    touch: { value: new THREE.Vector4(0, 0, 1, 0) },
    tint: { value: new THREE.Color('#8028ff') },
  };
  uniforms.mix_.value[0] = 1;
  const all = shapes.map((_, i) => i);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      ${all.slice(1).map((i) => `attribute vec3 s${i};`).join('\n')}
      attribute vec4 seed;
      uniform float mix_[${n}];
      uniform float time, pixels;
      uniform vec4 touch;
      varying float vHeat, vA;
      float late(float w){ return smoothstep(seed.x * .45, seed.x * .45 + .55, w); }
      void main(){
        vec3 p = vec3(0.);
        float sum = 0., top = 0., w;
        ${all.map((i) => `w = late(mix_[${i}]) + 1e-5; p += w * ${i ? 's' + i : 'position'}; sum += w; top = max(top, w);`).join('\n')}
        p /= sum;
        // Between shapes each one leaves the straight way and swirls.
        float out_ = 4. * (top / sum) * (1. - top / sum);
        vec3 q = p * .9 + seed.yzw * 5.;
        vec3 flow = vec3(sin(q.y * 1.7 + time * .5) + sin(q.z * 1.1 - time * .3), sin(q.z * 1.5 + time * .4) + sin(q.x * 1.3), sin(q.x * 1.6 - time * .35) + sin(q.y * 1.2 + time * .2));
        p += flow * (${opt.swirl.toFixed(3)} * out_ + ${opt.loose.toFixed(3)} * pow(seed.y, 6.) + .004);
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        float far = -eye.z;
        vec4 c = projectionMatrix * eye;
        // They step aside for the cursor.
        vec2 d = (c.xy / max(c.w, .2) - touch.xy) * vec2(touch.z, 1.);
        float close = exp(-dot(d, d) * 26.) * touch.w;
        c.xy += normalize(d + 1e-4) / vec2(touch.z, 1.) * close * .055 * c.w;
        gl_Position = c;
        float s = ${opt.size.toFixed(4)} * (.45 + 1.3 * seed.w * seed.w) * (1. + .5 * out_ + 1.1 * close);
        gl_PointSize = clamp(s * pixels / max(far, .3), 1., 16.);
        vHeat = seed.z + .6 * close + .12 * sin(time * 1.3 + seed.x * 30.);
        vA = smoothstep(.35, 1.6, far) * smoothstep(24., 11., far) * (.45 + .55 * seed.w);
      }`,
    fragmentShader: /* glsl */ `
      uniform float alpha;
      uniform vec3 tint;
      varying float vHeat, vA;
      void main(){
        float a = smoothstep(.5, .12, length(gl_PointCoord - .5)) * vA * alpha;
        if (a < .004) discard;
        vec3 c = mix(vec3(.16, .11, .95), tint, smoothstep(.1, .6, vHeat));
        c = mix(c, vec3(1., .3, .68), smoothstep(.72, 1., vHeat));
        c = mix(c, vec3(.3, .82, 1.), step(vHeat, .1) * .8);
        ${opt.solid ? 'c = tint * mix(.35, 1.25, vHeat); gl_FragColor = vec4(c * a, a);' : 'gl_FragColor = vec4(c * a * 1.25, a * .55);'}
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const points = new THREE.Points(g, material);
  points.frustumCulled = false;
  points.renderOrder = 4;
  return { points, uniforms, mix: uniforms.mix_.value };
}
