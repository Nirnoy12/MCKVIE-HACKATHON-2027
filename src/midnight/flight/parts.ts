import * as THREE from 'three';
import { magma } from '../glsl';

/** What every chapter of the flight is made of: lit pieces and lines with signals */

export type V3 = [number, number, number];

export const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
export const ramp = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

/** Whatever passes behind the copy, right of the middle, dims so the words stay clear */
const quiet = /* glsl */ `
  float quiet(vec2 s){
    vec2 d = (s - vec2(.56, .02)) / vec2(.44, .36);
    return 1. - .9 * smoothstep(1.25, .8, length(d));
  }`;

/** How the scene answers the cursor. touch: its place on screen, the aspect, and how awake it is. */
const feel = /* glsl */ `
  uniform vec4 touch;
  float near(vec3 world){
    vec4 c = projectionMatrix * viewMatrix * vec4(world, 1.);
    if (c.w < .2) return 0.;
    vec2 d = (c.xy / c.w - touch.xy) * vec2(touch.z, 1.);
    return exp(-dot(d, d) * 9.) * touch.w;
  }
  vec3 part(vec3 world, float n){
    vec4 c = projectionMatrix * viewMatrix * vec4(world, 1.);
    vec2 d = (c.xy / max(c.w, .2) - touch.xy) * vec2(touch.z, 1.);
    d *= n * min(c.w, 9.) * .16 / (.18 + length(d));
    return (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * d.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * d.y);
  }`;

export interface Piece {
  at: V3;
  size: V3;
  turn?: V3;
  heat: number;
  glow: number;
  phase?: number;
  /** Where it flies in from, and when its turn comes while the chip is built (0 to 1) */
  from?: [number, number, number, number];
}
export type Shared = Record<'time' | 'warp' | 'build' | 'power' | 'cool' | 'touch', THREE.IUniform>;

/** Cools a colour towards violet, so each chapter has its own temperature */
const chill = /* glsl */ `
  uniform float cool;
  // Dim parts turn violet; only what is truly hot keeps its pink.
  vec3 chill(vec3 c){
    float l = dot(c, vec3(.42, .3, .34));
    return mix(c, l * vec3(.46, .27, 1.55), cool * (1. - .75 * smoothstep(.22, .75, l)));
  }`;

/** Lit pieces: nodes, shards, blocks. Drawn in one style, so the three worlds belong together. */
export function pieces(geometry: THREE.BufferGeometry, list: Piece[], shared: Shared, rim = 0.3, smear = 0, mode = 0) {
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, rim: { value: rim }, smear: { value: smear }, mode: { value: mode } },
    vertexShader: /* glsl */ `
      attribute vec3 look; // heat, glow, phase
      attribute vec4 from; // where it flies in from, and when
      uniform float warp, smear, mode, build;
      varying float vNear, vCome;
      varying vec3 vSpot, vTop;
      ${feel}
      varying vec3 vN, vEye, vLook;
      varying vec3 vAt;
      void main(){
        vec3 k = vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz));
        vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * (normal / k));
        vec4 p = instanceMatrix * vec4(position, 1.);
        vSpot = p.xyz;
        vTop = normal;
        vCome = 0.;
        vec3 centre = instanceMatrix[3].xyz;
        if (mode > 1.5) {
          // Each part flies in when its turn comes, turning as it lands.
          float k = 1. - smoothstep(from.w, from.w + .2, build);
          vCome = k;
          float turn = k * k * 2.4 * sign(from.x + .001), cs = cos(turn), sn = sin(turn);
          vec3 r = p.xyz - centre;
          r.xz = mat2(cs, -sn, sn, cs) * r.xz;
          centre += from.xyz * k * k;
          p.xyz = centre + r * (1. - .85 * smoothstep(.8, 1., k));
        }
        p = modelMatrix * p;
        vec3 middle = (modelMatrix * vec4(centre, 1.)).xyz;
        vNear = 0.;
        if (mode > .5) {
          vNear = near(middle);
          // Nodes swell and part round the cursor; the chip's cells rise under it.
          if (mode < 1.5) { p.xyz = middle + (p.xyz - middle) * (1. + .5 * vNear); p.xyz += part(middle, vNear); }
          else if (look.y > .3) p.xyz += normalize(modelMatrix[1].xyz) * .13 * vNear * (1. - vCome);
        }
        // Rushing past, things smear along the way you travel.
        p.z += (p.z - middle.z) * warp * smear;
        vec4 eye = viewMatrix * p;
        vEye = eye.xyz;
        vLook = look;
        gl_Position = projectionMatrix * eye;
        vAt = gl_Position.xyw;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time, rim, mode, power, smear, warp;
      varying float vNear, vCome;
      varying vec3 vSpot, vTop;
      varying vec3 vN, vEye, vLook, vAt;
      ${magma}
      ${quiet}
      ${chill}
      float seed(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      // Etched lines on the flat faces: tracks along one way, then the other
      float etch(vec2 q){
        vec2 cell = floor(q * 5.), f = fract(q * 5.);
        float way = step(.5, seed(cell)), across = way > .5 ? f.x : f.y;
        float line = abs(fract(across * 4.) - .5);
        float w = fwidth(across * 4.) + .02;
        return smoothstep(.09 + w, .09, line) * step(.35, seed(cell + 7.)) / (1. + 6. * w);
      }
      void main(){
        vec3 n = normalize(vN), v = normalize(-vEye);
        float far = -vEye.z, edge = pow(1. - max(dot(n, v), 0.), 2.4);
        float key = max(dot(n, normalize(vec3(-.4, .8, .5))), 0.);
        float shine = pow(max(dot(reflect(-v, n), normalize(vec3(-.3, .75, .6))), 0.), 48.);
        vec3 c = vec3(.012, .006, .024) + vec3(.045, .02, .075) * key;
        c += edge * mix(vec3(.95, .2, .26), vec3(.34, .13, .95), smoothstep(-.5, .5, n.x)) * rim * (mode > 1.5 ? .25 : 1.) + shine * vec3(1., .62, .5) * (.12 + .6 * rim);
        // Firing runs through the scene in waves, away from the camera.
        float wave = pow(.5 + .5 * sin(time * 2.3 - vLook.z * 6.283), 4.);
        float beat = .5 + .22 * sin(time * 1.7 + vLook.z * 6.283) + (mode > .5 ? .6 * wave - .1 : .25);
        float on = mode > 1.5 ? mix(.14, 1.45, power) + 1.2 * vCome * (1. - vCome) : 1.;
        c += magma(vLook.x) * vLook.y * on * beat * (.12 + .7 * pow(max(dot(n, v), 0.), 2.));
        c += magma(.72 + .3 * vNear) * vNear * (mode > 1.5 ? (vLook.y > .3 ? .5 : .02) : .1 + .6 * pow(max(dot(n, v), 0.), 2.));
        if (mode > 1.5 && vLook.y < .1) {
          float top = step(.9, vTop.y);
          c *= mix(1., .45, top);
          c += top * etch(vSpot.xz) * mix(vec3(.05, .03, .13), vec3(.42, .1, .5), power * (.55 + .45 * sin(time * 1.4 - length(vSpot.xz) * 3.)));
        }
        c = chill(c);
        float a = smoothstep(24., 13., far) * smoothstep(.25, 1.1, far) * quiet(vAt.xy / vAt.z);
        // Streaks exist only while you travel.
        if (smear > .5) a *= smoothstep(.4, 3.5, warp) * .7;
        gl_FragColor = vec4(c * a, a);
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  const look = new Float32Array(list.length * 3);
  geometry.setAttribute('from', new THREE.InstancedBufferAttribute(Float32Array.from(list.flatMap((p) => p.from ?? [0, 0, 0, -1])), 4));
  const o = new THREE.Object3D();
  list.forEach((p, i) => {
    o.position.set(...p.at);
    o.scale.set(...p.size);
    o.rotation.set(...(p.turn ?? [0, 0, 0]));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    look.set([p.heat, p.glow, p.phase ?? Math.random()], i * 3);
  });
  geometry.setAttribute('look', new THREE.InstancedBufferAttribute(look, 3));
  mesh.frustumCulled = false;
  return mesh;
}

/** Fine lines that always face the camera, with signals running along them */
export function threads(list: { a: V3; b: V3; from: number; to: number; id: number }[], width: number, shared: Shared, mode = 0) {
  const spot: number[] = [];
  const next: number[] = [];
  const info: number[] = [];
  const index: number[] = [];
  list.forEach(({ a, b, from, to, id }, i) => {
    for (const [p, along] of [[a, from], [b, to]] as [V3, number][])
      for (const side of [-1, 1]) {
        spot.push(...p);
        next.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        info.push(side, along, id);
      }
    const n = i * 4;
    index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(spot, 3));
  g.setAttribute('way', new THREE.Float32BufferAttribute(next, 3));
  g.setAttribute('info', new THREE.Float32BufferAttribute(info, 3));
  g.setIndex(index);
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, width: { value: width }, mode: { value: mode }, alpha: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 way, info;
      uniform float width, mode;
      ${feel}
      varying vec3 vInfo, vAt;
      varying float vFar;
      void main(){
        vec3 at = (modelMatrix * vec4(position, 1.)).xyz;
        if (mode > .5 && mode < 1.5) at += part(at, near(at));
        vec4 eye = viewMatrix * vec4(at, 1.);
        vec3 d = mat3(modelViewMatrix) * way;
        vec3 off = cross(d, eye.xyz);
        // Never thinner than a pixel or so, however far away.
        eye.xyz += off / max(length(off), 1e-5) * info.x * max(width, -eye.z * .0011);
        vFar = -eye.z;
        vInfo = info;
        gl_Position = projectionMatrix * eye;
        vAt = gl_Position.xyw;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time, power, mode, alpha;
      uniform vec4 touch;
      varying vec3 vInfo, vAt;
      varying float vFar;
      ${magma}
      ${quiet}
      ${chill}
      void main(){
        float when = fract(time * .23 + vInfo.z), d = when * 1.3 - .15 - vInfo.y;
        float signal = d > 0. ? exp(-d * 9.) : exp(-d * d * 900.);
        float a = smoothstep(1., .3, abs(vInfo.x)) * smoothstep(24., 12., vFar) * smoothstep(.2, 1.4, vFar) * quiet(vAt.xy / vAt.z);
        vec3 c = mix(vec3(.17, .035, .26), magma(.72 + .45 * signal), signal) * (.42 + 1.9 * signal);
        // Rings of current spread from the cursor along every line.
        vec2 e = (vAt.xy / vAt.z - touch.xy) * vec2(touch.z, 1.);
        float close = exp(-dot(e, e) * 5.) * touch.w, ripple = pow(.5 + .5 * sin(length(e) * 16. - time * 6.), 3.);
        c += magma(.75 + .4 * ripple) * close * (.35 + 1.3 * ripple);
        a *= (1. + .5 * close) * alpha;
        // The board's lines wake up when the chip is whole.
        if (mode > 1.5) { a *= .25 + .75 * power; c *= .4 + .6 * power; }
        c = chill(c);
        gl_FragColor = vec4(c * a, a * (.35 + .5 * signal));
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

/** Free everything a chapter drew with */
export function release(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const x of [m.material].flat()) {
      if (!x) continue;
      (x as THREE.MeshBasicMaterial).map?.dispose();
      x.dispose();
    }
  });
}
