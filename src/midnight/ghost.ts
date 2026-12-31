import * as THREE from 'three';

/**
 * A solid sign that bends as it drifts and leaves a stream of its own outlines
 * behind. The outlines repeat where the sign was a moment ago, so moving the cursor
 * draws a ribbon through space.
 */

type Loop = [number, number][];
interface Sign {
  shapes: { outer: Loop; hole?: Loop }[];
}

const slant = (points: Loop, by = 0.16): Loop => points.map(([x, y]) => [x + y * by, y]);
const mirror = (points: Loop): Loop => points.map(([x, y]) => [-x, y] as [number, number]).reverse();
const ring = (w: number, h: number): Loop =>
  Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * Math.PI * 2;
    const bend = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.72);
    return [bend(Math.cos(a)) * w, bend(Math.sin(a)) * h];
  });

const LESS: Loop = [[-1.5, 0.08], [-0.82, 0.62], [-0.62, 0.38], [-1.13, 0], [-0.62, -0.38], [-0.82, -0.62], [-1.5, -0.08]];
export const SIGNS: Record<'code' | 'zero' | 'one', Sign> = {
  code: {
    shapes: [
      { outer: LESS },
      { outer: [[0.1, 0.86], [0.42, 0.86], [-0.1, -0.86], [-0.42, -0.86]] },
      { outer: mirror(LESS) },
    ],
  },
  zero: { shapes: [{ outer: slant(ring(0.62, 0.9)), hole: slant(ring(0.27, 0.57)) }] },
  one: { shapes: [{ outer: slant([[-0.12, 0.9], [0.24, 0.9], [0.24, -0.58], [0.5, -0.58], [0.5, -0.9], [-0.42, -0.9], [-0.42, -0.58], [-0.12, -0.58], [-0.12, 0.48], [-0.42, 0.34], [-0.42, 0.62]]) }] },
};

// Even spacing, so long straight edges can bend too
const even = (loop: Loop, gap: number): Loop =>
  loop.flatMap((a, i) => {
    const b = loop[(i + 1) % loop.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
    return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n] as [number, number]);
  });

const COPIES = 46;
const move = /* glsl */ `
  uniform vec3 trail[${COPIES}];
  uniform float time, size, grow, bend;
  // Every copy bends the way the sign did when it was there.
  vec3 place(vec2 p, float i){
    float t = time - i * .07, k = i / ${(COPIES - 1).toFixed(1)};
    vec2 q = p;
    q.x += bend * (.13 * sin(p.y * 2.7 + t * 1.5) + .05 * sin(p.y * 6. - t * 1.1));
    q.y += bend * .09 * sin(p.x * 2.1 - t * 1.2);
    float a = bend * .12 * sin(t * .5) + k * .35, c = cos(a), s = sin(a);
    q = mat2(c, s, -s, c) * q * size * (1. + grow * k);
    return vec3(q, 0.) + trail[int(i + .5)];
  }`;

export function createGhost(sign: Sign, opt: { grow?: number; stream: (i: number, time: number, out: THREE.Vector3) => void }) {
  const uniforms = {
    trail: { value: Array.from({ length: COPIES }, () => new THREE.Vector3()) },
    time: { value: 0 },
    size: { value: 1 },
    grow: { value: opt.grow ?? 0 },
    bend: { value: 1 },
    alpha: { value: 1 },
  };
  const blend = {
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  } as const;

  const spot: number[] = [];
  const next: number[] = [];
  const side: number[] = [];
  const index: number[] = [];
  const solids = sign.shapes.map(({ outer, hole }) => {
    const loops = [even(outer, 0.09), ...(hole ? [even(hole, 0.09)] : [])];
    for (const loop of loops)
      loop.forEach((a, i) => {
        const b = loop[(i + 1) % loop.length];
        const n = side.length;
        for (const [p, s] of [[a, -1], [a, 1], [b, -1], [b, 1]] as [[number, number], number][]) {
          spot.push(p[0], p[1], 0);
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          next.push((a[1] - b[1]) / l, (b[0] - a[0]) / l);
          side.push(s);
        }
        index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      });
    const shape = new THREE.Shape(loops[0].map((p) => new THREE.Vector2(...p)));
    if (loops[1]) shape.holes.push(new THREE.Path(loops[1].map((p) => new THREE.Vector2(...p))));
    return shape;
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(spot, 3));
  g.setAttribute('off', new THREE.Float32BufferAttribute(next, 2));
  g.setAttribute('side', new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute('copy', new THREE.InstancedBufferAttribute(Float32Array.from({ length: COPIES }, (_, i) => COPIES - 1 - i), 1));
  g.setIndex(index);
  g.instanceCount = COPIES;
  const lines = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec2 off;
        attribute float side, copy;
        varying float vK, vSide, vFar;
        ${move}
        void main(){
          vec4 eye = modelViewMatrix * vec4(place(position.xy, copy), 1.);
          eye.xy += off * side * max(.0045, -eye.z * .00125);
          vK = copy / ${(COPIES - 1).toFixed(1)};
          vSide = side;
          vFar = -eye.z;
          gl_Position = projectionMatrix * eye;
        }`,
      fragmentShader: /* glsl */ `
        uniform float alpha;
        varying float vK, vSide, vFar;
        void main(){
          vec3 c = mix(vec3(.86, .4, .86), vec3(.4, .1, .72), smoothstep(0., .35, vK));
          c = mix(c, vec3(.12, .05, .5), smoothstep(.35, 1., vK));
          float a = alpha * pow(1. - vK, 1.15) * smoothstep(1., .3, abs(vSide)) * smoothstep(.4, 2.6, vFar);
          gl_FragColor = vec4(c * a, a * .7);
        }`,
      depthWrite: false,
      ...blend,
    })
  );
  const face = new THREE.Mesh(
    new THREE.ShapeGeometry(solids),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        varying vec2 vP;
        varying float vFar;
        ${move}
        void main(){
          vP = position.xy;
          vec4 eye = modelViewMatrix * vec4(place(position.xy, 0.), 1.);
          vFar = -eye.z;
          gl_Position = projectionMatrix * eye;
        }`,
      fragmentShader: /* glsl */ `
        uniform float alpha, time;
        varying vec2 vP;
        varying float vFar;
        void main(){
          // One soft light slides across the face.
          float sheen = exp(-pow((vP.x + vP.y * .5 - 2.6 * sin(time * .45)) * 1.1, 2.));
          vec3 c = mix(vec3(.05, .012, .17), vec3(.4, .05, .4), smoothstep(-1.05, .85, vP.y + .25 * sin(vP.x * 2. + time * .6)));
          c = mix(c, vec3(.86, .5, .92), sheen * .6);
          float a = alpha * smoothstep(1.3, 2.9, vFar);
          gl_FragColor = vec4(c * a, a);
        }`,
      ...blend,
    })
  );
  lines.frustumCulled = face.frustumCulled = false;
  lines.renderOrder = 1;
  face.renderOrder = 2;
  const group = new THREE.Group().add(lines, face);

  // Where the sign was during the last few seconds, one entry per sixtieth
  const past = Array.from({ length: 160 }, () => new THREE.Vector3());
  let last = -1;
  const flow = new THREE.Vector3();
  return {
    group,
    uniforms,
    /** head is where the sign wants to be now */
    update(time: number, head: THREE.Vector3, still?: boolean) {
      const steps = last < 0 || still || time - last > 1 ? past.length : Math.min(past.length, Math.round((time - last) * 60));
      if (steps) last = time;
      for (let n = 0; n < steps; n++) {
        const p = past.pop()!;
        // The oldest entry is reused as the newest.
        p.copy(past[0]).lerp(head, 0.075);
        past.unshift(p);
      }
      if (steps >= past.length) past.forEach((p) => p.copy(head));
      uniforms.time.value = time;
      uniforms.trail.value.forEach((p, i) => {
        opt.stream(i, time, flow);
        p.copy(past[Math.min(past.length - 1, i * 3)]).add(flow);
      });
    },
    dispose() {
      for (const m of [lines, face]) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
}
export type Ghost = ReturnType<typeof createGhost>;
