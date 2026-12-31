/**
 * The logo as a place. The artwork is cut into layers that stand at their own depth in
 * front of a real camera. At rest they line up into the flat logo exactly. Woken, they
 * come apart, the mascot leans out, and the camera flies into the lens of the goggles,
 * where the slash of </> opens onto the page.
 */
import { PARTS, SHEET } from './parts';

export interface Place {
  /** The canvas in CSS pixels, and device pixels to each */
  width: number;
  height: number;
  ratio: number;
  /** Middle and size of the logo, in CSS pixels */
  logo: [x: number, y: number, size: number];
}
export type Order =
  | { type: 'start'; canvas: OffscreenCanvas; picture: ImageBitmap; place: Place }
  | { type: 'place'; place: Place }
  | { type: 'point'; x: number; y: number }
  | { type: 'wake' }
  | { type: 'skip' };
export type News = 'formed' | 'open' | 'left' | 'failed';

/** Seconds. After waking: the camera sets off, the page may appear, the slash opens, the end */
const FORM = 2.3;
const DIVE = 1.75;
const DIVING = 1.5;
const PAGE = 2.95;
const SLASH = 3.05;
const SLASHING = 1.25;
/** How far the camera stands from the logo, in logo widths */
const FAR = 2.4;
const ART = 1254;
const LENS = [638, 388, 50] as const;
const LENS2 = [775, 388, 48] as const;

type V3 = [number, number, number];
interface Pose {
  /** Where it goes when the logo wakes, on top of its place at rest */
  shift: V3;
  scale: number;
  turn?: number;
  /** The point it grows from, in pixels of the artwork */
  pivot: [number, number];
  /** Seconds after the start at which it lights up, and after waking at which it moves */
  lit: number;
  late: number;
  kind: number;
}
const LAYERS: [string, Pose][] = [
  ['plate', { shift: [0, 0.01, -0.35], scale: 1.07, pivot: [627, 640], lit: 0.5, late: 0, kind: 0 }],
  ['left', { shift: [-0.12, 0.055, -0.1], scale: 1.2, turn: 0.45, pivot: [330, 600], lit: 0.75, late: 0.06, kind: 1 }],
  ['right', { shift: [0.12, 0.055, -0.1], scale: 1.2, turn: -0.45, pivot: [930, 600], lit: 0.9, late: 0.1, kind: 1 }],
  ['mascot', { shift: [0, -0.06, 0.2], scale: 1.22, pivot: [620, 690], lit: 0.4, late: 0.04, kind: 2 }],
  ['cup', { shift: [-0.075, -0.052, 0.34], scale: 1.12, turn: 0.2, pivot: [290, 662], lit: 0.95, late: 0.14, kind: 3 }],
  ['laptop', { shift: [0.045, -0.052, 0.36], scale: 1.1, turn: -0.16, pivot: [800, 662], lit: 0.85, late: 0.1, kind: 4 }],
  ['panel', { shift: [0, -0.055, 0.3], scale: 1.05, pivot: [627, 660], lit: 0.8, late: 0.05, kind: 3 }],
  ...[0, 1, 2, 3, 4, 5].map((k): [string, Pose] => [
    'm' + k,
    { shift: [(k - 2.5) * 0.004, -0.06, 0.345], scale: 1.02, turn: (2.5 - k) * 0.05, pivot: [627, 780], lit: 0.95 + k * 0.075, late: 0.1 + Math.abs(k - 2.5) * 0.045, kind: 5 },
  ]),
  ['hack', { shift: [0, -0.063, 0.33], scale: 1.02, pivot: [627, 940], lit: 1.4, late: 0.17, kind: 5 }],
  ['year', { shift: [0, -0.07, 0.38], scale: 1.06, pivot: [640, 1040], lit: 1.58, late: 0.22, kind: 5 }],
];

const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; }
  return v;
}`;
const HEAD = `#version 300 es
precision highp float;
precision highp int;
`;

const LAYER_VERTEX = HEAD + /* glsl */ `
in vec2 grid;
uniform vec4 part;      // place in the artwork
uniform vec4 cut;       // place in the sheet, 0 to 1
uniform vec2 pivot, view, middle, look;
uniform vec3 shift, eye;
uniform float scale, turn, lean, size, dive;
uniform int kind;
out vec2 vUv, vArt;
out float vNear;
const float FAR = ${FAR.toFixed(1)}, ART = ${ART}.;
vec2 at(vec2 a){ return vec2(a.x - ART * .5, ART * .5 - a.y) / ART; }
void main(){
  vArt = part.xy + grid * part.zw;
  vUv = cut.xy + grid * cut.zw;
  vec2 c = at(pivot);
  vec2 q = (at(vArt) - c) * scale;
  float s = sin(lean), k = cos(lean);
  q = mat2(k, s, -s, k) * q;
  vec3 p = vec3(c + vec2(q.x * cos(turn), q.y), -q.x * sin(turn)) + shift;
  if (kind == 2){
    // The mascot is round: face forward, goggles further still, arm in front of the body
    vec2 f = (vArt - vec2(690., 345.)) / vec2(215., 260.);
    float round = max(0., 1. - dot(f, f));
    // This close to the camera a round face would fold over itself, so it flattens.
    float flat_ = 1. - .85 * smoothstep(0., .55, dive);
    p.z += .15 * round * round * (3. - 2. * round) * flat_;
    p.z += .035 * flat_ * (smoothstep(95., 40., distance(vArt, vec2(638., 388.))) + smoothstep(95., 40., distance(vArt, vec2(775., 388.))));
    p.z += .06 * flat_ * smoothstep(190., 20., distance(vArt, vec2(520., 600.)));
  }
  p.xy *= (FAR - p.z) / FAR;    // so that, seen from the front, depth alone moves nothing
  p = vec3(p.x * cos(look.x) + p.z * sin(look.x), p.y, p.z * cos(look.x) - p.x * sin(look.x));
  p = vec3(p.x, p.y * cos(look.y) - p.z * sin(look.y), p.z * cos(look.y) + p.y * sin(look.y));
  p -= eye;
  vNear = -p.z;
  gl_Position = vec4(p.xy * FAR * size * 2. / view + middle * vNear, 0., max(vNear, .001));
}`;
const LAYER_FRAGMENT = HEAD + NOISE + /* glsl */ `
in vec2 vUv, vArt;
in float vNear;
uniform sampler2D sheet;
uniform vec4 cut;
uniform float lit, shown, power, time, eyes, dive;
uniform int kind;
out vec4 color;
void main(){
  if (vNear < .01) discard;
  vec4 c = texture(sheet, vUv);
  float bright = max(c.r, max(c.g, c.b));
  vec3 glow = vec3(0.);
  float level = lit;
  if (kind == 0){
    // The room inside the badge fills with light
    vec2 q = (vArt - vec2(627., 470.)) / vec2(480., 430.);
    float n = fbm(q * 2.2 + vec2(time * .12, time * .45));
    float room = smoothstep(1.15, .0, length(q)) * smoothstep(.2, .02, bright) * c.a;
    glow = mix(vec3(.16, .03, .62), vec3(.95, .26, .66), smoothstep(.35, .8, n * (1.2 - length(q) * .5))) * room * (.3 + n * 1.5) * power;
    // The frame is drawn by a light running round it
    float round = atan(vArt.x - 627., vArt.y - 640.) / 6.2832 + .5;
    round = abs(round - .5) * 2.;
    float run = lit * 1.25 - round;
    level = smoothstep(0., .12, run);
    glow += vec3(.75, .5, 1.) * c.a * bright * exp(-pow((run - .06) * 14., 2.)) * step(lit, .999) * 1.6;
  } else if (kind == 1){
    // Screens: each line of code comes on by itself, then keeps running
    float row = floor((vArt.y + vArt.x * (vArt.x < 627. ? .16 : -.16)) / 17.);
    float on = smoothstep(hash(vec2(row, 3.)) * .7, hash(vec2(row, 3.)) * .7 + .12, lit);
    float code = smoothstep(.25, .6, bright);
    level = mix(smoothstep(.0, .3, lit), on, code);
    float beam = exp(-pow(fract(vArt.x / 260. - time * (.35 + .3 * hash(vec2(row, 1.))) + hash(vec2(row, 7.))) * 5., 2.));
    glow = c.rgb * code * (beam * .9 + power * .75) * on;
  } else if (kind == 2){
    float a = distance(vArt, vec2(${LENS[0]}., ${LENS[1]}.)), b = distance(vArt, vec2(${LENS2[0]}., ${LENS2[1]}.));
    float lens = smoothstep(49., 44., min(a, b));
    level = mix(lit, eyes, lens);
    glow = c.rgb * lens * max(0., eyes - 1.) + vec3(.1, .25, .9) * lens * c.a * max(0., eyes - 1.) * .25;
    // Light of the goggles on the face, and of the room on the hood
    glow += c.rgb * vec3(.25, .45, 1.) * smoothstep(150., 45., min(a, b)) * (1. - lens) * eyes * .45;
  } else if (kind == 4){
    float ring = smoothstep(64., 18., distance(vArt, vec2(818., 583.)));
    glow = c.rgb * ring * (.5 + .5 * sin(time * 2.2)) * .5;
  }
  if (kind != 0 && kind != 5){
    vec2 px = 1. / vec2(${SHEET[0]}., ${SHEET[1]}.);
    vec2 out_ = clamp(vUv + normalize(vArt - vec2(627., 560.)) * px * 13., cut.xy, cut.xy + cut.zw);
    float edge = c.a * (1. - textureLod(sheet, out_, 2.).a) * (kind == 2 ? smoothstep(640., 540., vArt.y) * (1. - smoothstep(470., 500., vArt.y) * step(640., vArt.x)) : 1.);
    glow += mix(vec3(.55, .22, 1.), vec3(1., .36, .66), smoothstep(300., 900., vArt.x)) * edge * (power * 1.15 + .9 * smoothstep(.0, .5, lit) * (1. - smoothstep(.5, 1., lit)));
  }
  if (kind == 5 || kind == 3){
    float x = (vArt.x + vArt.y * .5) / 1254.;
    float band = exp(-pow((x - fract(time / 5.5) * 3.2 + .7) * 9., 2.));
    glow += vec3(.55, .32, .85) * band * bright * c.a * .55;
    glow += vec3(.9, .5, 1.) * bright * c.a * smoothstep(1., .55, lit) * .8;
  }
  // Everything but the lens sinks into the dark on the way in
  if (kind == 2) { float dim = mix(1., smoothstep(330., 70., distance(vArt, vec2(638., 388.))), smoothstep(.35, .8, dive)); c.rgb *= dim; glow *= dim; }
  float near = kind == 2 ? 1. : smoothstep(.15, .55, vNear);
  color = vec4(c.rgb * level + glow, c.a) * shown * near;
}`;

const FULL_VERTEX = HEAD + /* glsl */ `
in vec2 grid;
void main(){ gl_Position = vec4(grid * 2. - 1., 0., 1.); }`;
/** Light burning behind the badge. Drawn small and enlarged: it has no sharp edges. */
const AURA_FRAGMENT = HEAD + NOISE + /* glsl */ `
uniform vec2 view, centre;
uniform float size, time, power, zoom;
out vec4 color;
void main(){
  vec2 q = (gl_FragCoord.xy - centre) / size / zoom;
  float r = length(q * vec2(.96, .93)), t = time;
  // Silk: folds of light that climb slowly behind the badge
  vec2 up = vec2(q.x * (1.25 - .3 * q.y), q.y * .62 - t * .13);
  vec2 warp = vec2(fbm(up * 1.7 + t * .05), fbm(up * 1.7 + 7.3 - t * .06)) - .5;
  float n = fbm(up * 1.9 + warp * 2.6);
  float fold = 1. - abs(fbm(up * vec2(2.7, 1.4) + warp * 3.4 + 2.) * 2. - 1.);
  fold = pow(fold, 3.);
  float reach = .12 + .74 * power * (.8 + .5 * smoothstep(-.35, .6, q.y));
  float body = smoothstep(reach, -.15, r - .40 - (n - .5) * .75 * power);
  float heat = body * body * (.18 + fold * 1.35 + n * .5);
  vec3 c = mix(vec3(.03, .008, .17), vec3(.26, .05, .78), smoothstep(.02, .5, heat));
  c = mix(c, vec3(.86, .17, .52), smoothstep(.45, .95, heat));
  c = mix(c, vec3(1., .42, .66), smoothstep(.95, 1.5, heat));
  heat = heat / (1. + heat * .45);
  float a = atan(q.x, q.y);
  float rays = pow(noise(vec2(a * 5., t * .22)) * noise(vec2(a * 11. + 4., -t * .3)), 1.4) * smoothstep(1.35, .25, r);
  vec3 l = c * heat * 1.25 * (.2 + power) + vec3(.22, .07, .7) * rays * .55 * power + vec3(.05, .015, .16) * exp(-r * r * 3.2) * (.6 + power);
  color = vec4(sqrt(l), 1.);
}`;
const COPY_FRAGMENT = HEAD + NOISE + /* glsl */ `
uniform sampler2D small;
uniform vec2 view;
uniform float shown;
out vec4 color;
void main(){
  vec3 c = texture(small, gl_FragCoord.xy / view).rgb;
  c = c * c * shown + (hash(gl_FragCoord.xy / 733.) - .5) / 255.;
  color = vec4(max(c, 0.), max(c.r, max(c.g, c.b)));
}`;

/** Pieces of code adrift around the logo, caught up by the camera on its way in */
const BITS_VERTEX = HEAD + /* glsl */ `
in vec4 seed;
uniform vec2 view, middle, look;
uniform vec3 eye;
uniform float size, time, wake;
out float vAlpha, vSoft, vTurn;
flat out int vSign;
flat out float vTint;
const float FAR = ${FAR.toFixed(1)};
void main(){
  float a = seed.x * 6.2832 + time * .02 * (seed.z - .5);
  float out_ = (.46 + .8 * seed.y) * (.72 + .28 * wake);
  vec3 p = vec3(cos(a) * out_ * 1.45, sin(a) * out_ * .85 + sin(time * .4 + seed.w * 40.) * .02, mix(-.7, 1.5, seed.z));
  p.y += mod(time * .03 * (.5 + seed.w), .3) - .15;
  p = vec3(p.x * cos(look.x) + p.z * sin(look.x), p.y - p.z * sin(look.y), p.z * cos(look.x) - p.x * sin(look.x));
  p -= eye;
  float near = -p.z;
  gl_Position = vec4(p.xy * FAR * size * 2. / view + middle * near, 0., max(near, .001));
  float blur = abs(near - FAR) * .5;
  gl_PointSize = near < .05 ? 0. : min(220., size * FAR / near * (.016 + .03 * seed.w * seed.w) * (1. + blur));
  vSoft = blur;
  float life = fract(time * .03 * (.5 + seed.w) / .3 + .5);
  vAlpha = wake * (.75 / (1. + blur * 2.6)) * smoothstep(.05, .5, near) * smoothstep(0., .15, life) * smoothstep(1., .85, life);
  vSign = int(floor(seed.w * 97.)) % 4;
  vTurn = (seed.y - .5) * 1.2 + sin(time * .3 + seed.x * 20.) * .3;
  vTint = seed.x;
}`;
const SIGNS = /* glsl */ `
float line(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
float left_(vec2 p){ return min(line(p, vec2(-.72, 0.), vec2(-.32, .29)), line(p, vec2(-.72, 0.), vec2(-.32, -.29))); }
float right_(vec2 p){ return left_(-p); }`;
const BITS_FRAGMENT = HEAD + SIGNS + /* glsl */ `
in float vAlpha, vSoft, vTurn;
flat in int vSign;
flat in float vTint;
out vec4 color;
void main(){
  vec2 p = (gl_PointCoord - .5) * vec2(2., -2.);
  p = mat2(cos(vTurn), sin(vTurn), -sin(vTurn), cos(vTurn)) * p;
  float d = vSign == 0 ? left_(p + vec2(-.5, 0.)) : vSign == 1 ? right_(p + vec2(.5, 0.)) : vSign == 2 ? line(p, vec2(-.2, -.46), vec2(.2, .46)) : line(p, vec2(-.4, 0.), vec2(.4, 0.));
  float w = .09, s = .05 + .22 * min(vSoft, 1.);
  float a = smoothstep(w + s, w - s, d) * vAlpha;
  vec3 c = vTint < .6 ? vec3(.55, .3, 1.) : vTint < .82 ? vec3(1., .42, .7) : vec3(.35, .6, 1.);
  color = vec4(c * a, 0.);
}`;

/** Light of the lenses, the inside of the lens, and the slash that opens onto the page */
const LENS_FRAGMENT = HEAD + NOISE + SIGNS + /* glsl */ `
uniform vec2 view;
uniform vec3 one, two;   // middle and radius of each lens, in pixels
uniform float eyes, inside, slash, time;
out vec4 color;
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 p = px - one.xy;
  float d = length(p), e = length(px - two.xy);
  vec3 light = vec3(.10, .30, 1.) * (one.z * one.z / (d * d + one.z * one.z * 1.4) * smoothstep(one.z * 9., 0., d) + two.z * two.z / (e * e + two.z * two.z * 1.4) * smoothstep(two.z * 9., 0., e)) * .38;
  light += vec3(.25, .5, 1.) * exp(-abs(p.y) / one.z * 9.) * smoothstep(one.z * 13., 0., abs(p.x - (two.x - one.x) * .5)) * .22;
  light *= eyes * (1. - inside);
  if (inside <= 0.){ color = vec4(light, 0.); return; }

  float R = one.z, H = min(view.x * .62, view.y) * .74;
  float G = R * H / sqrt(R * R + H * H);          // the sign floats deeper than the glass
  vec2 q = p / G, g = p / R;
  float disc = smoothstep(1., .985 - 1.5 / R, length(g)) * inside;
  vec2 far = p / view.y;
  float n = fbm(far * 2.4 + vec2(time * .1, -time * .16));
  float m = fbm(far * 5. + n * 2. + time * .1);
  vec3 c = mix(vec3(.004, .004, .05), vec3(.05, .07, .62), smoothstep(1.25, .1, length(q)) * (.35 + n));
  c = mix(c, vec3(.42, .1, .95), smoothstep(.45, .85, n) * smoothstep(.2, 1.2, length(far) * 1.6) * .75);
  c += vec3(.95, .25, .6) * pow(m, 4.) * .5 * smoothstep(.3, 1.1, length(far) * 1.6);
  c += vec3(.16, .3, .9) * smoothstep(.93, 1., length(g)) * .6;

  // The slash grows until it is the page
  float grow = slash * slash * (3. - 2. * slash);
  float reach = length(view) / G;
  float wide = .042 + (pow(grow, 1.7)) * reach * .62;
  float tall = 1. + smoothstep(0., .55, slash) * reach * 1.6;
  vec2 dir = normalize(vec2(.215, .47));
  float cut = line(q, -dir * .5 * tall, dir * .5 * tall) - wide;
  vec2 side = vec2(grow * reach * .72, 0.);
  float sign_ = min(left_(q + side), right_(q - side)) - .042;
  float aa = 1.6 / G;
  float lines = smoothstep(aa, -aa, min(sign_, cut));
  c += vec3(.12, .3, 1.) * (exp(-max(sign_, 0.) * 9.) + exp(-max(cut, 0.) * 9.)) * .85;
  c += vec3(.5, .4, 1.) * exp(-max(cut, 0.) * 26.) * slash * 1.2;
  c = mix(c, vec3(.86, .93, 1.), lines);
  // First white, then clear
  float hole = smoothstep(aa, -aa, cut + .012) * smoothstep(.04, .34, slash);
  color = vec4(c, 1.) * disc * (1. - hole) + vec4(light, 0.);
}`;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => ((x = clamp(x)), x * x * x * (x * (x * 6 - 15) + 10));
const soften = (x: number) => 1 - Math.pow(1 - clamp(x), 4);
/** A spring that settles after going a little too far */
const spring = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-4.6 * t) * (Math.cos(4.2 * t) + 1.09 * Math.sin(4.2 * t)));

export function createAlive(canvas: OffscreenCanvas | HTMLCanvasElement, picture: ImageBitmap, place: Place, say: (what: News) => void) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null;
  if (!gl) return null;
  const build = (vertex: string, fragment: string) => {
    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.bindAttribLocation(program, 0, 'grid');
    gl.bindAttribLocation(program, 1, 'seed');
    gl.linkProgram(program);
    const at: Record<string, WebGLUniformLocation> = {};
    return {
      program,
      at: (name: string) => (at[name] ??= gl.getUniformLocation(program, name)!),
      error: () => (gl.getProgramParameter(program, gl.LINK_STATUS) ? '' : gl.getProgramInfoLog(program) + gl.getAttachedShaders(program)!.map((s) => gl.getShaderInfoLog(s)).join('')),
    };
  };
  const layer = build(LAYER_VERTEX, LAYER_FRAGMENT);
  const aura = build(FULL_VERTEX, AURA_FRAGMENT);
  const copy = build(FULL_VERTEX, COPY_FRAGMENT);
  const bits = build(BITS_VERTEX, BITS_FRAGMENT);
  const lens = build(FULL_VERTEX, LENS_FRAGMENT);
  for (const p of [layer, aura, copy, bits, lens]) {
    const e = p.error();
    if (e) {
      console.error('Logo:', e);
      return null;
    }
  }

  gl.activeTexture(gl.TEXTURE1);
  const small = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, small);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const buffer = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  picture.close();
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // One fine sheet for every layer, one plain square, and the loose pieces of code
  const mesh = (values: number[], where: number, size: number) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(where);
    gl.vertexAttribPointer(where, size, gl.FLOAT, false, 0, 0);
    return vao;
  };
  const N = 32;
  const fine: number[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) fine.push((x + i) / N, (y + j) / N);
  const sheet = mesh(fine, 0, 2);
  const square = mesh([0, 0, 1, 0, 0, 1, 1, 1], 0, 2);
  const BITS = 90;
  const loose = mesh(Array.from({ length: BITS * 4 }, () => Math.random()), 1, 4);

  let [width, height, size] = [1, 1, 1];
  let middle = [0, 0];
  const lay = (p: Place) => {
    place = p;
    width = canvas.width = Math.round(p.width * p.ratio);
    height = canvas.height = Math.round(p.height * p.ratio);
    size = p.logo[2] * p.ratio;
    middle = [(p.logo[0] / p.width) * 2 - 1, 1 - (p.logo[1] / p.height) * 2];
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Math.ceil(width / 5), Math.ceil(height / 5), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  lay(place);

  let raf = 0;
  let last = 0;
  let time = 0;
  /** Seconds since the logo was woken, or -1 */
  let awake = -1;
  const told = new Set<News>();
  const tell = (what: News) => {
    if (told.has(what)) return;
    told.add(what);
    say(what);
  };
  const aim = [0, 0];
  const look = [0, 0];

  /** The same sum as in the layer shader, for one point of the mascot */
  const mascot = LAYERS.find(([n]) => n === 'mascot')![1];
  const find = (x: number, y: number, shift: V3, scale: number, lean: number, turn: number[], flat_: number): V3 => {
    const flat = (a: number, b: number) => [(a - ART / 2) / ART, (ART / 2 - b) / ART];
    const c = flat(...mascot.pivot);
    const f = flat(x, y);
    const [u, v] = [(f[0] - c[0]) * scale, (f[1] - c[1]) * scale];
    const [s, k] = [Math.sin(lean), Math.cos(lean)];
    const round = Math.max(0, 1 - ((x - 690) / 215) ** 2 - ((y - 345) / 260) ** 2);
    let z = shift[2] + (0.15 * round * round * (3 - 2 * round) + 0.035) * flat_;
    const near = (FAR - z) / FAR;
    let px = (c[0] + u * k - v * s + shift[0]) * near;
    let py = (c[1] + u * s + v * k + shift[1]) * near;
    [px, z] = [px * Math.cos(turn[0]) + z * Math.sin(turn[0]), z * Math.cos(turn[0]) - px * Math.sin(turn[0])];
    [py, z] = [py * Math.cos(turn[1]) - z * Math.sin(turn[1]), z * Math.cos(turn[1]) + py * Math.sin(turn[1])];
    return [px, py, z];
  };

  const step = (dt: number) => {
    time += dt;
    if (awake >= 0) awake += dt;
    const w = Math.max(0, awake);
    if (time > FORM) tell('formed');
    if (w > PAGE) tell('open');

    const dive = smooth((w - DIVE) / DIVING);
    const slash = clamp((w - SLASH) / SLASHING);
    const power = smooth(w / 1.3);
    const calm = 1 - smooth((w - DIVE + 0.35) / 0.9);
    const ease = 1 - Math.exp(-dt * 4.5);
    for (const i of [0, 1]) look[i] += (aim[i] - look[i]) * ease;
    const rest = clamp((time - 1.2) / 1.6);
    const turn = [(look[0] * 0.3 + Math.sin(time * 0.55) * 0.05 * rest + Math.sin(w * 1.5) * 0.085 * power) * calm, (look[1] * 0.17 + Math.sin(time * 0.42 + 1) * 0.025 * rest) * calm];

    // The mascot breathes and leans; its goggles catch, then burn
    const lean = Math.sin(time * 0.8) * 0.006 * rest - 0.02 * power * calm;
    const breath = 1 + Math.sin(time * 1.7) * 0.004 * rest;
    const on = clamp((time - 0.12) / 0.5);
    const eyes = (on < 1 ? on * (0.55 + 0.45 * Math.sin(on * 31)) : 1) + power * 1.1 + 0.14 * Math.sin(time * 2.1) * rest;

    const pose = (p: Pose) => {
      const open = spring((w - p.late) * 1.15);
      const come = soften((time - p.lit) / 0.95);
      const from = p.kind === 5 ? 1 - come : 0;
      const drop = p.kind === 2 ? breath : 1;
      const swell = 1 + (p.scale - 1) * open;
      return { come, scale: swell * drop * (1 + from * 0.3), shift: [p.shift[0] * open, p.shift[1] * open - from * 0.05, p.shift[2] * open + REST[p.kind]] as V3, turn: (p.turn ?? 0) * open };
    };

    // The camera: straight at the lens, and into it
    const f = clamp(dive / 0.55);
    const even = 1 - 0.85 * f * f * (3 - 2 * f);
    const m = pose(mascot);
    const goal = find(LENS[0], LENS[1], m.shift, m.scale, lean, turn, even);
    const back = FAR - goal[2] - 0.1 * power;
    const radius = (LENS[2] / ART) * m.scale * ((FAR - goal[2]) / FAR) * FAR * size;
    const end = radius / (Math.hypot(width, height) * 0.85);
    const dist = back * Math.pow(end / back, dive);
    const aside = (dist / back) * (1 - smooth(dive * 1.5));
    const eye: V3 = [goal[0] * (1 - aside), goal[1] * (1 - aside), goal[2] + dist];
    const mid = middle.map((v) => v * (1 - smooth((w - 0.1) / 2)));
    const show = (p: V3, r: number): V3 => {
      const near = Math.max(0.0001, eye[2] - p[2]);
      return [((((p[0] - eye[0]) / near) * FAR * size * 2) / width + mid[0] + 1) * 0.5 * width, ((((p[1] - eye[1]) / near) * FAR * size * 2) / height + mid[1] + 1) * 0.5 * height, (r / ART) * m.scale * ((FAR - p[2]) / FAR) * ((FAR * size) / near)];
    };
    const one = show(goal, LENS[2]);
    const two = show(find(LENS2[0], LENS2[1], m.shift, m.scale, lean, turn, even), LENS2[2]);
    const inside = clamp((one[2] / height - 0.06) / 0.13);
    const covered = inside >= 1 && one[2] * 0.97 > Math.hypot(Math.max(one[0], width - one[0]), Math.max(one[1], height - one[1]));

    gl.disable(gl.BLEND);
    gl.bindVertexArray(square);
    if (!covered) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.viewport(0, 0, Math.ceil(width / 5), Math.ceil(height / 5));
      gl.useProgram(aura.program);
      gl.uniform2f(aura.at('centre'), ((mid[0] + 1) / 2) * (width / 5) - (eye[0] * size * dive) / 5, ((mid[1] + 1) / 2) * (height / 5));
      gl.uniform1f(aura.at('size'), size / 5);
      gl.uniform1f(aura.at('time'), time);
      gl.uniform1f(aura.at('power'), power);
      gl.uniform1f(aura.at('zoom'), 1 + 0.12 * power + dive * 3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!covered) {
      gl.useProgram(copy.program);
      gl.uniform1i(copy.at('small'), 1);
      gl.uniform2f(copy.at('view'), width, height);
      gl.uniform1f(copy.at('shown'), smooth((time - 0.3) / 1.6));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.bindVertexArray(sheet);
      gl.useProgram(layer.program);
      gl.uniform2f(layer.at('view'), width, height);
      gl.uniform2f(layer.at('middle'), mid[0], mid[1]);
      gl.uniform2f(layer.at('look'), turn[0], turn[1]);
      gl.uniform3f(layer.at('eye'), ...eye);
      gl.uniform1f(layer.at('size'), size);
      gl.uniform1f(layer.at('time'), time);
      gl.uniform1f(layer.at('power'), power);
      gl.uniform1f(layer.at('eyes'), eyes);
      gl.uniform1f(layer.at('dive'), dive);
      for (const [name, p] of LAYERS) {
        const now = pose(p);
        if (!now.come) continue;
        const [x, y, a, b, u, v] = PARTS[name];
        gl.uniform4f(layer.at('part'), x, y, a, b);
        gl.uniform4f(layer.at('cut'), u / SHEET[0], v / SHEET[1], a / SHEET[0], b / SHEET[1]);
        gl.uniform2f(layer.at('pivot'), ...p.pivot);
        gl.uniform3f(layer.at('shift'), ...now.shift);
        gl.uniform1f(layer.at('scale'), now.scale);
        gl.uniform1f(layer.at('turn'), now.turn);
        gl.uniform1f(layer.at('lean'), p.kind === 2 ? lean : 0);
        gl.uniform1f(layer.at('lit'), p.kind < 2 ? clamp((time - p.lit) / 1.1) : now.come);
        gl.uniform1f(layer.at('shown'), p.kind === 5 ? now.come : 1);
        gl.uniform1i(layer.at('kind'), p.kind);
        gl.drawArrays(gl.TRIANGLES, 0, fine.length / 2);
      }

      gl.useProgram(bits.program);
      gl.bindVertexArray(loose);
      gl.uniform2f(bits.at('view'), width, height);
      gl.uniform2f(bits.at('middle'), mid[0], mid[1]);
      gl.uniform2f(bits.at('look'), turn[0], turn[1]);
      gl.uniform3f(bits.at('eye'), ...eye);
      gl.uniform1f(bits.at('size'), size);
      gl.uniform1f(bits.at('time'), time);
      gl.uniform1f(bits.at('wake'), 0.35 * rest + 0.65 * power);
      gl.drawArrays(gl.POINTS, 0, BITS);
    }
    gl.enable(gl.BLEND);
    gl.bindVertexArray(square);
    gl.useProgram(lens.program);
    gl.uniform2f(lens.at('view'), width, height);
    gl.uniform3f(lens.at('one'), ...one);
    gl.uniform3f(lens.at('two'), ...two);
    gl.uniform1f(lens.at('eyes'), Math.max(0, eyes));
    gl.uniform1f(lens.at('inside'), inside);
    gl.uniform1f(lens.at('slash'), slash);
    gl.uniform1f(lens.at('time'), time);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (slash >= 1) tell('left');
  };
  const frame = (now: number) => {
    // A late frame moves on by a little only, so nothing ever jumps
    step(Math.min(0.034, last ? (now - last) / 1000 : 0.016));
    last = now;
    if (!told.has('left')) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return {
    step,
    place: lay,
    point(x: number, y: number) {
      aim[0] = (x / place.width) * 2 - 1;
      aim[1] = (y / place.height) * 2 - 1;
    },
    wake() {
      if (awake < 0) awake = 0;
    },
    /** Straight to the page */
    skip() {
      awake = Math.max(awake, SLASH);
    },
    dispose() {
      cancelAnimationFrame(raf);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
/** Depth of each kind of layer at rest: unseen from the front, felt when the logo turns */
const REST = [-0.06, -0.03, 0.02, 0.09, 0.09, 0.13];
