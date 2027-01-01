import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createHeadline } from './headline';
import { createLife } from './life';
import { createJourney } from './journey';
import { noise3 } from './glsl';
import { createRig, FULL, HALF, REST } from './rig';
import { createGhost, SIGNS } from './ghost';
import { createTopics } from './topics';
import { COUNTING, DAYS, PINNED, SHAPED, WORLDS } from './worlds';

/**
 * One character, two models. The half one dozes to his music in the first scene; the
 * full one presents the problems, counts the seconds and says goodbye.
 */
const DOZING = '/mascot-half.glb';
const AWAKE = '/mascot-full.glb';
/** Their sizes in bytes, for servers that do not say */
const BYTES = [2_343_388, 2_375_908];

type V3 = [number, number, number];

interface Shot {
  /** Whether the mascot is in this section */
  him?: boolean;
  /** Horizontal place of the mascot on wide screens, 0 to 1 */
  x: number;
  /** Vertical shift, as a share of screen height (positive is lower) */
  y?: number;
  /** How far it rises while its section is being read */
  pan: number;
  dist: number;
  look: number;
  camY: number;
  yaw: number;
  /** Arm that waves, picked so it never covers the copy */
  waves?: 'left' | 'right';
  nod?: number;
  tilt?: number;
  /** Phones: vertical shift and distance multiplier */
  phoneY?: number;
  phoneDist?: number;
}

// One entry per page section, in page order. Without him, whatever stands there is
// centred on `look`.
export const SHOTS: Shot[] = [
  { him: true, x: 0.5, y: 0.15, pan: 0.04, dist: 4.15, look: 1.24, camY: 1.3, yaw: 0, tilt: 0, phoneY: 0.12, phoneDist: 1.52 },
  // Phones and tablets only; wide screens get the flight.
  { x: 0.5, y: -0.05, pan: 0, dist: 4.4, look: 1.24, camY: 1.3, yaw: 0, phoneY: -0.22, phoneDist: 1.9 },
  { him: true, x: 0.38, y: 0.13, pan: 0, dist: 4.1, look: 1.0, camY: 1.3, yaw: 0.14, nod: 0.03, phoneDist: 1.6, phoneY: -0.1 },
  { x: 0.27, y: 0, pan: 0, dist: 3.5, look: 1.2, camY: 1.2, yaw: 0, phoneY: -0.24, phoneDist: 1.6 },
  { him: true, x: 0.71, y: 0.05, pan: 0.06, dist: 2.5, look: 1.4, camY: 1.36, yaw: -0.2, tilt: 0.03, phoneY: 0.2, phoneDist: 1.35 },
  { him: true, x: 0.5, y: 0.4, pan: 0, dist: 3.7, look: 1.2, camY: 0.95, yaw: 0.05, nod: -0.05, tilt: -0.05, phoneY: 0.34, phoneDist: 1.4 },
];

/** Where the flight rests when motion is reduced, one stop per step of the copy */
const STOPS = [0, 0.23, 0.33, 0.47, 0.69, 0.79, 1];

const ramp = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

export interface Frame {
  /** Section shown above the liquid edge */
  index: number;
  /** How far the reader is through that section, 0 to 1 */
  hold: number;
  /** 0 while the statement is read, 1 once the mascot and its points are in */
  arrive: number;
  /** Liquid edge position from the top of the screen, 1 or more when it is off screen */
  seam: number;
  time: number;
  pointer: { x: number; y: number };
  /** 1 while the cursor moves, fading to 0 when it rests */
  stir: number;
  /** 1 hides everything behind the loading colour, 0 shows the scene */
  curtain: number;
  /** Cursor position as it is right now, -1 to 1 */
  look: { x: number; y: number };
  /** Seconds since the cursor last moved */
  quiet: number;
  /** Seconds since the visitor touched the mascot or picked something */
  cheer: number;
  /** Scroll speed in screens per second */
  speed: number;
  /** 0 arms down, 1 waving */
  wave: number;
  /** Reduced motion: change shape without the flight */
  still?: boolean;
  /** Where he should point, -1 to 1 on screen, or nothing to keep his hands together */
  point?: { x: number; y: number } | null;
  /** The problem on show, counted from 0, with fractions on the way to the next */
  topic?: number;
  /** Seconds left on the clock, 0 to 59 */
  count?: number;
  /** The options the visitor chose in the inference scene */
  picks?: number[];
  /** How far the visitor turned the model, in radians */
  spin?: { x: number; y: number };
}

/** What the mascot in the footer needs to know */
export interface SeatFrame {
  time: number;
  look: { x: number; y: number };
  quiet: number;
  cheer: number;
  at: { x: number; y: number };
  wave: number;
  /** 1 while he is carried through the air */
  held: number;
  still?: boolean;
}

// Tone mapping runs on the figure only, so the palette behind it stays exact.
const neutral = /* glsl */ `
  vec3 neutral(vec3 c){
    float x = min(c.r, min(c.g, c.b));
    c -= x < .08 ? x - 6.25 * x * x : .04;
    float peak = max(c.r, max(c.g, c.b));
    if (peak < .76) return c;
    float n = 1. - .0576 / (peak + .24 - .76);
    return mix(c * n / peak, vec3(n), 1. - 1. / (.15 * (peak - n) + 1.));
  }
`;

const noise = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;

const vertexShader = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';

// The water is soft, so it is drawn small and scaled up: far cheaper on laptop graphics.
const waterShader = /* glsl */ `
  varying vec2 u;
  uniform vec3 bg[4];
  uniform vec4 beam;
  uniform vec3 pool;
  uniform vec2 pointer;
  uniform float time, aspect, gain, hush, haze, fill;
  ${noise}
  float cloud(vec2 q, vec2 at, vec2 size){ q = (q - at) / size; return exp(-dot(q, q)); }
  void main(){
    float wide = min(aspect, 1.9);
    vec2 q = vec2((u.x - pool.x) * wide, u.y - .5);
    // The cursor stirs the colour round itself.
    vec2 d = q - vec2((pointer.x - pool.x) * wide, pointer.y - .5);
    float turn = 1.1 * exp(-dot(d, d) * 7.);
    float cs = cos(turn), sn = sin(turn);
    q += mat2(cs, sn, -sn, cs) * d - d;
    // The whole mesh bends slowly, so no cloud keeps a round outline.
    vec2 w = q;
    w += .27 * (vec2(noise(q * 1.7 + time * .09), noise(q * 1.7 + 9. - time * .08)) - .5) * 2.;
    w += .05 * vec2(sin(q.y * 6. + time * .33), sin(q.x * 5. - time * .27));

    // beam: lean, reach of the main cloud, spread of the others, power
    float t = time * .16;
    vec2 lean = vec2(beam.x * .5, 0.);
    float size = .36 + beam.y * .6;
    float core = cloud(w, lean + vec2(.16 * sin(t * 1.3), mix(.13, -.5, hush) + .1 * cos(t) * (1. - .7 * hush)), vec2(size, size * 1.15) * pool.z * mix(1.35, .62, hush));
    float left = cloud(w, vec2(-.52 + .13 * cos(t * .9), -.24 + .16 * sin(t * 1.1)), vec2(.3 + beam.z * .3, .32)) * (1. - .9 * hush);
    float right = cloud(w, vec2(.55 + .12 * sin(t * .8 + 2.), .26 + .14 * cos(t * 1.2 + 1.)), vec2(.24 + beam.z * .3, .3)) * (1. - .82 * hush);
    // One dark cloud travels too and keeps the mesh from ever filling the screen.
    float hole = cloud(w, vec2(.34 * sin(t * .7 + 4.), -.3 + .1 * sin(t)), vec2(.26, .22));
    float power = beam.w * gain;
    vec3 c = mix(bg[3], bg[2], fill);
    c = mix(c, bg[2], min(1., (left * .95 + core * .9) * power));
    c = mix(c, mix(bg[2], bg[1], .55), min(1., right * .8 * power));
    c = mix(c, bg[1], smoothstep(.12, .85, core + .35 * left) * .92 * power);
    c = mix(c, bg[0], smoothstep(.55, 1.15, core + .22 * noise(w * 3. - time * .1)) * .8 * power);
    c = mix(c, bg[3], hole * mix(.5, .25, fill));
    if (haze > 0.) {
      // Thin smoke, two layers sliding past each other
      vec2 s = vec2(q.x * 1.3 - time * .035, q.y * 2.6);
      float smoke = noise(s * 1.4 + 1.6 * noise(s * 1.1 + time * .05)) * .62 + noise(s * 3.3 - time * .06) * .38;
      c += (bg[1] * .5 + bg[0] * .12) * smoothstep(.38, .95, smoke) * haze * smoothstep(-.75, .35, .2 - q.y);
    }
    gl_FragColor = vec4(c, 1.);
  }`;

const fragmentShader = /* glsl */ `
  varying vec2 u;
  uniform sampler2D figA, figB, waterA, waterB;
  uniform vec3 bgA[4], bgB[4];
  uniform vec2 pointer;
  uniform float seam, crest, time, aspect, curtain;
  uniform vec2 light;
  uniform vec2 detailA, detailB, grain;
  uniform vec2 shadeA, shadeB, frameA, frameB;
  uniform sampler2D title;
  uniform vec2 titled; // how far it has come in, how far it has scrolled up
  float inked = 0.;
  ${noise}
  // A few slow motes, like silt catching the light.
  float motes(vec2 p){
    vec2 g = vec2(p.x * aspect, p.y - time * .008) * 7.;
    vec2 cell = floor(g);
    if (hash(cell + 4.) < .8) return 0.;
    vec2 at = vec2(hash(cell), hash(cell + 9.)) * .7 + .15;
    return smoothstep(.045, 0., length(fract(g) - at)) * (.35 + .3 * sin(time + 20. * hash(cell)));
  }

  vec3 scene(vec2 p, sampler2D fig, sampler2D water, vec3 bg[4], float split, vec2 shade, float rise, vec2 frame, vec2 detail, float headline, float bright){
    // The mascot is drawn in a narrow strip, everything else across the full screen.
    vec2 q = vec2((p.x - frame.x) / frame.y, p.y);
    split /= frame.y;
    vec2 k = vec2(split * detail.x, 0.), at = clamp(q, 0., 1.) * detail;
    vec4 f = texture2D(fig, at);
    float inside = frame.y > .995 ? 1. : smoothstep(0., .09, q.x) * smoothstep(1., .91, q.x);
    if (split > .0003) {
      vec4 l = texture2D(fig, at + k), r = texture2D(fig, at - k);
      f = vec4(l.r, f.g, r.b, max(f.a, .5 * (l.a + r.a)));
    }
    f *= inside;
    vec3 back = texture2D(water, p).rgb;
    float mote = motes(p);
    back = bright > .5 ? mix(back, bg[3] * .45, clamp(mote * 1.3, 0., .6)) : back + mote * (bg[0] * .7 + .12);
    if (headline > 0. && p.y - titled.y > .2 && f.a < .995) {
      // It stands behind him, so it shifts a little less than he does.
      vec2 t = p - vec2(0., titled.y) + (pointer - .5) * vec2(-.006, .004);
      // Fixed sharpness: letting the card pick it draws a line where two letters meet.
      float turn = textureLod(title, t, 0.).g, k = smoothstep(0., .42, titled.x * 1.42 - turn);
      float ink = textureLod(title, t + vec2(0., -.03 * (1. - k)), (1. - k) * 3.5).r * k;
      // One flat pale tone like a poster, falling into his shade where he stands.
      vec2 b = (p - vec2(.5, .46)) * vec2(aspect, 1.) / vec2(.27, .36);
      vec3 face = vec3(.86, .80, .95) * (1. - .78 * exp(-dot(b, b) * 1.1));
      back = mix(back, face, ink);
      inked = ink * (1. - f.a);
    }
    vec3 c = back * (1. - f.a) + f.rgb;
    // Phones: fade the lower half so copy stays readable over the mascot's legs.
    return mix(c, bg[3], shade.x * smoothstep(shade.y, shade.y + .24, 1. - p.y + rise));
  }
  float wave(float x){
    return .055 * (noise(vec2(x * 2.2 * min(aspect, 1.6) + time * .16, time * .11)) - .5) * 2. + .012 * sin(x * 9. + time * .7);
  }
  void main(){
    float top = 1. - u.y;
    float lively = smoothstep(0., .16, seam) * smoothstep(1., .84, seam);
    float dx = (u.x - crest) * aspect, px = (u.x - pointer.x) * aspect;
    float edge = seam + lively * (wave(u.x) - .085 * exp(-dx * dx * 16.) - .03 * exp(-px * px * 34.) * exp(-14. * abs(pointer.y - seam)));
    float d = top - edge;
    float near = lively * exp(-abs(d) * 13.);
    // Surface tension: whatever touches the edge is dragged along it.
    float drag = noise(vec2(u.x * 6., time * .22)) - .5 + .5 * (noise(vec2(u.x * 21., time * .3)) - .5);
    vec2 p = u + near * vec2(.075 * drag, d < 0. ? -.05 - .05 * drag : .035 + .04 * drag);
    // Sharp in places, out of focus in others.
    float soft = mix(.0016, .034, smoothstep(.5, .85, noise(vec2(u.x * 2.6 + time * .09, 4.))) * lively);
    float below = smoothstep(-soft, soft, d);
    vec3 a = vec3(0.), b = vec3(0.);
    if (below < 1.) a = scene(p, figA, waterA, bgA, near * .0035, shadeA, 1. - min(seam, 1.), frameA, detailA, titled.x, light.x);
    if (below > 0.) b = scene(p, figB, waterB, bgB, near * .0035, shadeB, -seam, frameB, detailB, 0., light.y);
    a *= mix(1., .7, lively * exp(min(d, 0.) * 14.));
    b += lively * exp(-max(d, 0.) * 48.) * bgB[0] * .5;
    vec3 c = mix(a, b, below);

    // Edges fall away into the shade of whichever world they belong to.
    vec2 v = abs(u - .5) * 2.;
    float dark = smoothstep(.42, 1.36, length(v * vec2(1., .86)));
    c = mix(c, mix(bgA[3], bgB[3], below), dark * mix(.93, .75, mix(light.x, light.y, below)) * (1. - .85 * inked * (1. - below)));

    if (curtain > 0.) {
      float line = curtain * 1.2 - .1 + wave(u.x) * smoothstep(1., .85, curtain);
      c = mix(c, bgA[3], smoothstep(.0, .02, line - top));
    }
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (hash(gl_FragCoord.xy + fract(time)) - .5) * mix(grain.x, grain.y, below);
  }`;

// The eyes are drawn behind the glass, so they shift a little as the head turns.
const eyes = /* glsl */ `
  float stroke(vec2 p, vec4 s){
    vec2 a = p - s.xy, b = s.zw - s.xy;
    return length(a - b * clamp(dot(a, b) / max(dot(b, b), 1e-5), 0., 1.));
  }
  vec3 eye(vec3 spot, vec3 n){
    vec2 e = (vLens - .5) * vec2(2.1, -2.1);
    vec3 v = normalize(spot), px = dFdx(spot), py = dFdy(spot);
    float face = max(dot(v, n), .3);
    vec3 slide = (v - n * dot(v, n)) * (.03 / face);
    float a = dot(px, px), b = dot(px, py), c = dot(py, py), d = dot(slide, px), g = dot(slide, py);
    float det = max(a * c - b * b, 1e-14);
    e += dFdx(e) * (d * c - g * b) / det + dFdy(e) * (g * a - d * b) / det;
    vec2 p = (e - uGaze) * .8;
    float near = 9.;
    for (int i = 0; i < 7; i++) near = min(near, stroke(p, uStroke[vSide < 0. ? i : i + 7]));
    float soft = fwidth(near) + .012;
    float inside = smoothstep(1.02, .86, length(e));
    return inside * (vec3(.05, .62, 1.) * (exp(-near * 11.) * .3 + exp(-near * 3.) * .03) + vec3(.12, .8, 1.) * smoothstep(.07 + soft, .07 - soft, near) * 1.3);
  }
`;

/** Soft lamps in the page's colours, reflected by the glass and metal */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#0b0512');
  const panel = (color: string, power: number, w: number, h: number, at: V3) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })
    );
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel('#fff1e6', 7, 3.2, 2.2, [-2.6, 3.6, 3.4]);
  panel('#ffe0ee', 2.2, 5, 1.2, [0, 4.6, -1]);
  panel('#ff4f93', 5, 1, 5, [-4.8, 0.6, -0.6]);
  panel('#9a6bff', 6, 1, 5, [4.8, 0.8, -0.4]);
  panel('#f3d3ff', 1.1, 5, 3, [1.6, -0.6, 5.2]);
  panel('#7a2382', 1.2, 7, 7, [0, -5, 0]);
  const maker = new THREE.PMREMGenerator(renderer);
  const made = maker.fromScene(room, 0.02);
  maker.dispose();
  room.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    o.material.dispose();
  });
  return made;
}

export async function createStage(
  canvas: HTMLCanvasElement,
  onProgress: (share: number) => void
) {
  // The app in the About flight is drawn with the page's own typeface.
  const type = Promise.all([
    document.fonts.load('24px "Hedvig Letters Sans"'),
    document.fonts.load('24px Federant'),
    document.fonts.load('24px Anton'),
    document.fonts.load('24px Metamorphous', 'V'),
  ]).catch(() => []);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const loaded = [0, 0];
  let files;
  try {
    files = await Promise.all(
      [DOZING, AWAKE].map((url, i) =>
        loader.loadAsync(url, (e) => {
          loaded[i] = Math.min(1, e.loaded / Math.max(e.total, BYTES[i]));
          onProgress(0.06 + 0.72 * ((loaded[0] + loaded[1]) / 2));
        })
      )
    );
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  onProgress(0.8);
  await Promise.race([type, new Promise((done) => setTimeout(done, 1500))]);
  onProgress(0.83);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0, 0);

  const dozing = createRig(files[0].scene, HALF);
  const awake = createRig(files[1].scene, FULL);
  const rigs = [dozing, awake];
  const clock = { value: 0 };
  const life = createLife();
  const eye = { uStroke: { value: life.strokes }, uGaze: { value: life.gaze } };
  // Outline glow in the colours of the two lamps, added to every material.
  const glow = {
    uRimL: { value: new THREE.Color() },
    uRimR: { value: new THREE.Color() },
    uRim: { value: 1 },
  };
  rigs.flatMap((r) => r.skins).forEach((o) => {
    // The half mascot has no legs: his lower edge burns away into embers.
    const hem = { value: dozing.skins.includes(o) ? 1 : 0 };
    o.castShadow = o.receiveShadow = true;
    const m = o.material as THREE.MeshStandardMaterial;
    if (m.map) m.map.anisotropy = 8;
    const glass = m.name === 'lens';
    if (glass) m.customProgramCacheKey = () => 'lens';
    m.envMapIntensity = glass ? 1.15 : m.name === 'rim' ? 1.25 : 0.55;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, glow, { ...eye, uHem: hem, uTime: clock });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n varying float vSide;\n varying vec3 vSpot;\n varying vec2 vLens;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n vSpot = (modelMatrix * vec4(transformed, 1.)).xyz;\n vLens = uv;\n vSide = (bindMatrix * vec4(position, 1.)).x;');
      s.fragmentShader =
        'uniform float uRim, uHem, uTime;\nuniform vec3 uRimL, uRimR;\nuniform vec4 uStroke[14];\nuniform vec2 uGaze;\nvarying float vSide;\nvarying vec3 vSpot;\nvarying vec2 vLens;\n' +
        (glass ? eyes : '') +
        neutral +
        noise3 +
        s.fragmentShader
          // Cloth and skin stay soft; only the goggles are polished.
          .replace(
            '#include <roughnessmap_fragment>',
            '#include <roughnessmap_fragment>\n ' +
              (m.map ? 'roughnessFactor = max(roughnessFactor, .42);' : '')
          )
          .replace(
            '#include <metalnessmap_fragment>',
            '#include <metalnessmap_fragment>\n ' + (m.map ? 'metalnessFactor = min(metalnessFactor, .7);' : '')
          )
          .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = neutral(gl_FragColor.rgb);\n if (uHem > 0.) gl_FragColor.rgb *= smoothstep(.5, .95, vSpot.y);')
          .replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>' +
              (glass ? '\n totalEmissiveRadiance += eye(vViewPosition, normal);' : '') +
              '\n float edge = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6);' +
              '\n totalEmissiveRadiance += mix(uRimL, uRimR, smoothstep(-.5, .5, normal.x)) * edge * uRim;' +
              // His lower edge dissolves softly into the dark.
              '\n if (uHem > 0.) { float base = vSpot.y - .5 - .08 * noise3(vSpot * 7. - vec3(0., uTime * .12, 0.)); if (base < 0.) discard; totalEmissiveRadiance *= smoothstep(.0, .3, base); }'
          );
    };
  });

  const scene = new THREE.Scene();
  const air = studio(renderer);
  scene.environment = air.texture;
  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 40);
  const hemi = new THREE.HemisphereLight('#ffe6f3', '#0a0410', 0.42);
  // One key light per figure, so each keeps its own shadow between refreshes.
  const keys = [0, 1].map(() => new THREE.DirectionalLight('#fff0e4', 2.3));
  const rimL = new THREE.DirectionalLight(0xffffff, 5.2);
  const rimR = new THREE.DirectionalLight(0xffffff, 5);
  for (const light of [...keys, rimL, rimR]) {
    light.target.position.set(0, 1, 0);
    scene.add(light, light.target);
  }
  rimL.position.set(-2.6, 1.9, -2.1);
  rimR.position.set(2.6, 1.9, -2.1);
  for (const key of keys) {
    key.position.set(-2.4, 3.4, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(768);
    Object.assign(key.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.1, far: 10 });
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.012;
    key.shadow.radius = 4;
    key.shadow.autoUpdate = false;
  }
  scene.add(hemi, dozing.root, awake.root);

  onProgress(0.86);
  const topics = createTopics(1000);
  // The day signs, and the code sign for phones: their outlines stream up and away.
  const streams = [SIGNS.zero, SIGNS.one, SIGNS.code].map((sign, i) =>
    createGhost(sign, {
      grow: 0.25,
      stream: (n, t, out) => {
        const k = n / 45;
        out.set((0.5 * Math.sin(k * 3.4 + t * 0.4 + i) - 0.5 * Math.sin(t * 0.4 + i) - 0.35) * k, 0.85 * k + 0.12 * k * Math.sin(k * 5 - t * 0.6), -3.4 * k);
      },
    })
  );
  const palm = new THREE.Vector3();
  /** 0 while he holds a problem, 1 while it is in the air on its way to the next */
  let passing = 0;
  /** Where it is on screen (-1 to 1) */
  const held = { x: 0, y: 9 };
  const head = new THREE.Vector3();
  let frameTime = 0;
  scene.add(topics.root, ...streams.map((g) => g.group));
  let journey: ReturnType<typeof createJourney> | undefined;

  const makeTarget = () =>
    new THREE.WebGLRenderTarget(4, 4, { colorSpace: THREE.SRGBColorSpace, samples: 4 });
  const targets = [makeTarget(), makeTarget()];
  const waters = [0, 1].map(
    () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })
  );
  const headline = createHeadline();
  let shown = 0;
  const palettes = WORLDS.map((w) => w.bg.map((hex) => new THREE.Color(hex)));
  const uniforms = {
    figA: { value: targets[0].texture },
    figB: { value: targets[1].texture },
    bgA: { value: palettes[0] },
    bgB: { value: palettes[1] },
    waterA: { value: waters[0].texture },
    waterB: { value: waters[1].texture },
    pointer: { value: new THREE.Vector2(0.5, 0.5) },
    seam: { value: 2 },
    crest: { value: 0.5 },
    time: { value: 0 },
    aspect: { value: 1 },
    curtain: { value: 1 },
    /** Share of each figure's picture in use */
    /** Film grain above and below the edge */
    grain: { value: new THREE.Vector2(0.034, 0.034) },
    detailA: { value: new THREE.Vector2(1, 1) },
    detailB: { value: new THREE.Vector2(1, 1) },
    shadeA: { value: new THREE.Vector2() },
    shadeB: { value: new THREE.Vector2() },
    frameA: { value: new THREE.Vector2(0, 1) },
    frameB: { value: new THREE.Vector2(0, 1) },
    title: { value: headline.map },
    titled: { value: new THREE.Vector2() },
    /** 1 for a bright room, above and below the edge */
    light: { value: new THREE.Vector2() },
  };
  const screenMaterial = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false });
  const waterMaterial = new THREE.ShaderMaterial({
    uniforms: {
      bg: { value: palettes[0] },
      pool: { value: new THREE.Vector3() },
      gain: { value: 1 },
      /** 1 leaves black with one small light at the foot of the screen */
      hush: { value: 0 },
      haze: { value: 0 },
      fill: { value: 0 },
      beam: { value: new THREE.Vector4() },
      pointer: { value: new THREE.Vector2(0.5, 0.5) },
      time: uniforms.time,
      aspect: uniforms.aspect,
    },
    vertexShader,
    fragmentShader: waterShader,
    depthTest: false,
  });
  const quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>(
    new THREE.PlaneGeometry(2, 2),
    screenMaterial
  );
  quad.frustumCulled = false;
  const screen = new THREE.Scene().add(quad);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const spot = new THREE.Vector3();
  const aimAt = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const hang = new THREE.Vector3();
  const socket = new THREE.Vector3();
  /** Where his face is on screen (-1 to 1), and his reach as a share of half the height */
  const stand = { x: 0, y: 0, tall: 1 };
  let lastTime = 0;
  /** Which hand points and how far each arm has left its fold; one state for every section */
  const arms = { hand: 0, left: 0, right: 0, x: 0, y: 0, beatAt: -9, second: -1 };
  const gesture = (f: Frame, dt: number) => {
    const ease = (rate: number) => (f.still ? 1 : 1 - Math.exp(-dt * rate));
    if (f.point) {
      // A small dead zone, so he does not swap hands while something crosses his middle.
      const across = f.point.x - stand.x;
      const from = arms.hand;
      if (!arms.hand || across * arms.hand < -0.12) arms.hand = across > 0 ? 1 : -1;
      if (from !== arms.hand && arms.left + arms.right < 0.1) Object.assign(arms, f.point);
      arms.x += (f.point.x - arms.x) * ease(9);
      arms.y += (f.point.y - arms.y) * ease(9);
    } else if (arms.left + arms.right < 0.05) arms.hand = 0;
    arms.left += ((f.point && arms.hand > 0 ? 1 : 0) - arms.left) * ease(6);
    arms.right += ((f.point && arms.hand < 0 ? 1 : 0) - arms.right) * ease(6);
    // Every second of the countdown runs down the orb.
    const second = Math.floor(Date.now() / 1000);
    if (second !== arms.second) {
      arms.second = second;
      arms.beatAt = f.time;
    }
  };
  let width = 1;
  let height = 1;
  let strip = 1;
  let ratio = 1;
  let cap = Math.min(devicePixelRatio, 1.5);
  const size = () => {
    // Cap the pixel count so large monitors and laptop graphics stay smooth.
    ratio = Math.min(cap, Math.sqrt(1_600_000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    strip = Math.min(width, Math.ceil(height * 1.06));
    targets.forEach((t) => t.setSize(Math.round(width * ratio), Math.round(height * ratio)));
    waters.forEach((t) => t.setSize(Math.ceil(width / 5), Math.ceil(height / 5)));
  };

  /**
   * side 0 is the section above the liquid edge, 1 the one below it.
   * cross runs 0 to 1 while the edge travels up the screen.
   */
  const drawFigure = (i: number, side: 0 | 1, cross: number, f: Frame, frame: THREE.Vector2) => {
    const s = SHOTS[i];
    const w = WORLDS[i];
    const portrait = width < 860;
    // Both figures share one place and nearly one angle while the edge passes, so
    // the legs of the first run into the body of the second.
    const other = side ? SHOTS[i - 1] : SHOTS[Math.min(i + 1, SHOTS.length - 1)];
    const meet = cross * cross * (3 - 2 * cross);
    const share = side ? 1 - meet : meet;
    const cx = portrait ? 0.5 : THREE.MathUtils.lerp(s.x, other.x, share);
    const travel = side ? 1 - cross : -cross;
    const pan = side ? 0 : s.pan * f.hold;
    const { him } = s;
    if (i === SHAPED && journey && width > 860) {
      const h = side ? 0 : f.hold;
      const stop = STOPS.reduce((a, b) => (Math.abs(b - h) < Math.abs(a - h) ? b : a));
      journey.update(f.still ? stop : h, f.time, f.pointer, width, height, travel * 0.3, f.still, f.quiet < 5 ? 1 : 0.35, f.spin, f.picks, ratio * detail);
      frame.set(0, 1);
      if (!side) stand.tall = 0;
      return { cx: 0.35, cy: 0.5, portrait, view: journey as { scene: THREE.Scene; camera: THREE.Camera }, wide: true };
    }
    const wait = i === PINNED ? (1 - f.arrive) * 0.7 : 0;
    const cy = 0.5 + (portrait ? s.phoneY ?? -0.16 : s.y ?? 0) + travel * (side ? 0.28 : 0.42) - pan + wait + f.curtain * 0.25;
    const asleep = i < SHAPED;
    const rig = asleep ? dozing : awake;
    const calm = 1;
    const dist = s.dist * (portrait ? s.phoneDist ?? 1.55 : 1) * (1 + 0.2 * f.curtain);
    const across = him ? strip : width;

    // Mostly lit from behind, with just enough in front to read the face.
    hemi.intensity = 0.5 * w.front;
    scene.environmentIntensity = 0.4 + 1.05 * w.front;
    keys.forEach((k) => (k.intensity = 2.3 * w.front));
    rimL.color.set(w.rim[0]);
    rimR.color.set(w.rim[1]);
    glow.uRimL.value.set(w.rim[0]);
    glow.uRimR.value.set(w.rim[1]);
    glow.uRim.value = 0.62 * w.rimPower;

    camera.aspect = across / height;
    camera.position.set(f.pointer.x * 0.16, s.camY - f.pointer.y * 0.08, dist);
    camera.lookAt(0, s.look, 0);
    camera.setViewOffset(across, height, him ? 0 : (0.5 - cx) * width, (0.5 - cy) * height, across, height);
    if (him) frame.set(cx - strip / width / 2, strip / width);
    else frame.set(0, 1);

    const breath = Math.sin(f.time * 1.6) * calm;
    const sway = Math.sin(f.time * 0.55 + i) * calm;
    rig.group.rotation.y = s.yaw - 0.45 * travel + (side ? 0 : 0.22 * (f.hold - 0.5)) + 0.05 * sway - 0.5 * f.curtain - (i === PINNED ? 0.8 * (1 - f.arrive) - 0.13 * Math.cos((f.topic ?? 0) * Math.PI) : 0);
    const happy = life.bounce * calm;
    const pull = life.drag * calm;
    const drift = f.still ? 0 : calm;
    const arm = 0.02 * breath + 0.05 * Math.abs(happy) + 0.16 * Math.abs(pull);
    // He hangs in the light like something under water: everything drifts, nothing in step.
    const float = drift * (0.028 * Math.sin(f.time * 0.9) + 0.012 * Math.sin(f.time * 1.7 + 1));
    const lift = float + 0.13 * Math.abs(happy);
    rig.group.position.y = lift;
    rig.group.rotation.x = 0.07 * pull;
    rig.group.rotation.z = drift * 0.022 * Math.sin(f.time * 0.7 + 1);
    const loose = (side: number, k: number) => drift * Math.sin(f.time * (0.95 + 0.1 * side) + k + side * 1.9);
    // Among the problems he holds one between his hands; the last section adds a wave.
    // Each blends out of the other.
    const holds = i === PINNED ? 1 : 0;
    const portraitAim = arms.x;
    const settle = asleep ? 0 : calm * (1 - f.curtain);
    const swing = Math.sin(f.time * 7.5) * f.wave;
    rig.group.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    aimAt.set((((portraitAim * 0.5 + 0.5 - frame.x) / frame.y) * 2 - 1), -arms.y, 0.5).unproject(camera).sub(camera.position).normalize();
    // The spot on a sheet just in front of him that lies under the cursor
    aimAt.multiplyScalar((0.55 - camera.position.z) / aimAt.z).add(camera.position);
    if (!asleep) rig.toChest(aimAt);
    const arm3 = (hand: 1 | -1): { to: V3; fold: number; curl: number; long: number } => {
      const k = hand > 0 ? 0 : 1;
      const open = hand > 0 ? arms.left : arms.right;
      const smooth = open * open * (3 - 2 * open);
      const mine = (s.waves === 'left' ? 1 : -1) === hand ? f.wave : 0;
      const folded = holds * settle * (1 - smooth) * (1 - mine);
      hang.set(
        hand * (REST[0] + 0.02 * loose(k, 0) + 0.05 * Math.abs(pull)),
        REST[1] + arm + 0.035 * loose(k, 1.2),
        REST[2] + 0.05 * loose(k, 2.4)
      );
      goal.copy(aimAt).sub(socket.set(hand * 0.33, 1.05, 0)).normalize();
      goal.z = Math.max(goal.z, 0.3);
      // Reaching up, the hand stays clear of the hood and the goggles.
      goal.x = hand * Math.max(goal.x * hand, 0.35 + 0.5 * THREE.MathUtils.clamp(goal.y * 1.6, 0, 1));
      goal.normalize().multiplyScalar(0.612 + 0.075 * smooth - 0.012 * Math.abs(Math.sin(f.time * 2.4))).add(socket);
      hang.lerp(goal, smooth * settle);
      hang.z += 0.14 * Math.sin(Math.PI * smooth) * settle;
      hang.x += hand * 0.1 * Math.sin(Math.PI * smooth) * settle;
      // The raised hand clears the hood; the forearm swings from the elbow.
      goal.set(hand * (REST[0] + 0.06 - 0.07 * swing), REST[1] + 0.95 - 0.02 * Math.abs(swing), REST[2] + 0.1);
      hang.lerp(goal, mine);
      hang.x += hand * 0.16 * Math.sin(Math.PI * mine);
      return { to: hang.toArray() as V3, fold: folded * (1 - 0.3 * passing), curl: settle * Math.max(smooth, 0.12 * folded), long: 0.3 * settle * smooth };
    };
    const left = arm3(1);
    const right = arm3(-1);
    const turned = settle * (arms.left - arms.right);
    // Asleep he nods along to his headphones, on the real second like the music.
    const beat = asleep ? Math.pow(0.5 + 0.5 * Math.cos((Date.now() % 1000) * 0.002 * Math.PI), 3) * drift * (0.25 + 0.3 * life.sleep) : 0;
    const drowsy = asleep ? Math.sin(f.time * 1.3) * drift * (0.4 + 0.6 * life.sleep) : 0;
    // Counting, he nods with every second.
    const tock = i === COUNTING && !f.still ? 0.075 * Math.exp(-(f.time - arms.beatAt) * 7) : 0;
    rig.pose({
      lean: 0.012 * breath,
      nod: 0.03 + (s.nod ?? 0) + 0.2 * life.headY * calm + 0.13 * happy + 0.09 * beat + tock + holds * settle * (0.09 - 0.2 * passing),
      turnHead: 0.42 * life.headX * calm - 0.12 * travel,
      tilt: (s.tilt ?? 0) + 0.02 * sway - 0.03 * turned + 0.045 * drowsy - 0.05 * life.headX * calm + 0.08 * happy,
      bounce: -0.012 * beat,
      stretch: 0.012 * breath + 0.045 * happy + 0.03 * Math.abs(pull),
      legs: [0.13 * loose(0, 0.6) + 0.35 * pull, 0.13 * loose(1, 0.6) + 0.35 * pull],
      tip: calm * (life.tip + 0.05 * Math.sin(f.time * 1.2)),
      left: left.to,
      right: right.to,
      fold: [left.fold, right.fold],
      curl: [left.curl, right.curl],
      longer: [left.long, right.long],
      twist: 0.2 * turned,
    });
    rigs.forEach((r) => (r.root.visible = r === rig && !!him));
    topics.root.visible = i === PINNED;
    if (i === PINNED) {
      // Between his palms; on its way to the next it rises, and his hands let go.
      const up = passing * passing * (3 - 2 * passing);
      palm.set(0, 0.98 + 0.02 * breath + 0.06 * up, 0.62);
      rig.toWorld('chest', palm.toArray() as V3, palm);
      topics.root.position.copy(palm);
      topics.root.scale.setScalar(0.27 * (0.3 + 0.7 * f.arrive) * (1 + 0.12 * up));
      passing = topics.update(f.time, frameTime, f.topic ?? 0, side ? 0 : f.arrive, f.spin ?? { x: 0, y: 0 }, f.still);
      const u = topics.dust.uniforms;
      u.pixels.value = ((height * ratio * detail) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 0.27;
      camera.updateMatrixWorld();
      palm.project(camera);
      held.x = (frame.x + (palm.x * 0.5 + 0.5) * frame.y) * 2 - 1;
      held.y = -palm.y;
    }
    const day = ramp(0.4, 0.6, f.index === DAYS ? f.hold : f.index > DAYS ? 1 : 0);
    streams.forEach((g, k) => {
      const on = i === DAYS ? (k === 0 ? 1 - day : k === 1 ? day : 0) : i === SHAPED && k === 2 ? 1 : 0;
      g.group.visible = on > 0.01;
      if (!g.group.visible) return;
      const { uniforms: u } = g;
      u.size.value = k === 2 ? 0.62 : 0.66;
      u.alpha.value = Math.min(1, on * 1.6) * (1 - f.curtain);
      // One day rises out of the frame while the next comes up behind it.
      head.set(
        0.07 * Math.sin(f.time * 0.6) + f.pointer.x * 0.3,
        s.look + 0.05 * Math.sin(f.time * 0.9) - f.pointer.y * 0.2 + (i === DAYS ? (k ? day - 1 : day) * 1.9 : 0),
        0
      );
      g.update(f.time, head, f.still);
    });
    if (!side) {
      camera.updateMatrixWorld();
      spot.set(0, asleep ? 1.25 : 1.42, 0.2).project(camera);
      stand.x = (frame.x + (spot.x * 0.5 + 0.5) * frame.y) * 2 - 1;
      stand.y = -spot.y;
      stand.tall = him ? Math.abs(1.1 / (dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) : 0;
    }
    return { cx, cy, portrait, view: { scene, camera } as { scene: THREE.Scene; camera: THREE.Camera }, wide: !him };
  };

  const shade = (to: THREE.Vector2, i: number, portrait: boolean, hold = 0) => {
    // Phones: a fade under the copy, except where copy sits above the mascot.
    // The schedule scrolls up over its digit, so the fade climbs with it.
    to.set(portrait && [0, 1, 2, 3].includes(i) ? 0.9 : 0, i === 3 ? 0.42 - 0.6 * hold : 0.42);
  };

  // Draw a figure only on its own side of the liquid edge (from and to are shares
  // of the screen height, measured from the top, with room for the waves).
  const renderFigure = (slot: number, who: number, from: number, to: number, { view, wide }: ReturnType<typeof drawFigure>) => {
    const t = targets[slot];
    keys.forEach((k, i) => (k.visible = i === slot));
    // Shadows change slowly: refresh them now and then, or when the scene changes.
    if (SHOTS[who].him && (count % (detail < 1 ? 4 : 2) === slot || seen[slot] !== who)) keys[slot].shadow.needsUpdate = true;
    seen[slot] = who;
    const [w, h] = [Math.round((wide ? t.width : strip * ratio) * detail), Math.round(t.height * detail)];
    (slot ? uniforms.detailB : uniforms.detailA).value.set(w / t.width, h / t.height);
    const top = Math.max(0, Math.floor(from * h));
    const bottom = Math.min(h, Math.ceil(to * h));
    t.viewport.set(0, 0, w, h);
    t.scissorTest = true;
    t.scissor.set(0, h - bottom, w, Math.max(1, bottom - top));
    renderer.setRenderTarget(t);
    renderer.render(view.scene, view.camera);
  };

  /** Seconds in which the footer's mascot goes through all he does */
  const ROUND = 8.4;
  // The footer's mascot: drawn off screen, then copied into a small canvas of its own.
  const seat = makeTarget();
  let copied = true;
  let pixels = new Uint8Array(0);
  /** The moment his eyes and head were last moved on */
  let lived = -1;
  const drawSeat = (canvas: HTMLCanvasElement, f: SeatFrame) => {
    const side = Math.round(Math.min(400, canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (!copied || !side) return;
    if (canvas.width !== side) {
      canvas.width = canvas.height = side;
      seat.setSize(side, side);
      pixels = new Uint8Array(side * side * 4);
    }
    if (lived !== f.time) life.update({ ...f, speed: 0, dozy: false });
    lived = f.time;
    rigs.forEach((r) => (r.root.visible = r === awake));
    topics.root.visible = false;
    streams.forEach((g) => (g.group.visible = false));
    hemi.intensity = 0.42;
    scene.environmentIntensity = 1.15;
    keys.forEach((k, i) => {
      k.intensity = 2;
      k.visible = i === 1;
    });
    keys[1].shadow.needsUpdate = true;
    seen[1] = -1;
    rimL.color.set(WORLDS[0].rim[0]);
    rimR.color.set(WORLDS[0].rim[1]);
    glow.uRimL.value.set(WORLDS[0].rim[0]);
    glow.uRimR.value.set(WORLDS[0].rim[1]);
    glow.uRim.value = 0.9;
    clock.value = f.time;
    camera.aspect = 1;
    camera.clearViewOffset();
    camera.position.set(0, 1.55, 4.72);
    camera.lookAt(0, 1.12, 0);
    camera.updateProjectionMatrix();

    // He never sits quite still: a wave with one hand, a drum on his knees, a wave with the
    // other. Every beat fits the round, so it goes on without a seam.
    const go = f.still ? 0 : 1;
    const beat = (times: number, late = 0) => go * Math.sin((f.time / ROUND) * times * 4 * Math.PI + late);
    const round = (f.time % ROUND) / ROUND;
    const during = (from: number, to: number) => go * ramp(from, from + 0.045, round) * (1 - ramp(to - 0.045, to, round));
    const breath = beat(1);
    const paddle = (k: number) => go * Math.sin(f.time * 9) * k;
    const mix = THREE.MathUtils.lerp;
    const happy = life.bounce;
    const g = awake.group;
    g.position.set(0, 0.03 * Math.abs(happy), 0);
    g.rotation.set(0, 0.16 * life.headX + 0.05 * beat(1, 1), 0.03 * beat(1, 0.5));
    // The hand nearer his words also greets whoever points at him.
    const waves = [Math.max(during(0.02, 0.28), f.wave * f.wave * (3 - 2 * f.wave)), during(0.52, 0.78)];
    const hand = (k: 1 | -1): V3 => {
      const up = waves[k > 0 ? 0 : 1];
      const pat = Math.max(0, beat(3, k > 0 ? 0 : Math.PI)) ** 2;
      const lap: V3 = [0.37, 0.74 + 0.13 * pat, 0.4];
      const high: V3 = [0.72 - 0.11 * beat(5), 1.47 - 0.03 * Math.abs(beat(5)), 0.14];
      const at = lap.map((v, i) => v + (high[i] - v) * up);
      // Carried, he throws both hands up.
      const air: V3 = [0.66 + 0.07 * paddle(k), 1.5 + 0.04 * paddle(-k), 0.16];
      air.forEach((v, i) => (at[i] += (v - at[i]) * f.held));
      // On the way up it swings out past the sleeve.
      return [k * (at[0] + 0.2 * Math.sin(Math.PI * up)), at[1], at[2]];
    };
    awake.pose({
      lean: 0.03 + 0.02 * breath,
      nod: 0.02 + 0.2 * life.headY + 0.1 * happy + 0.035 * beat(2),
      turnHead: 0.4 * life.headX,
      tilt: 0.05 * beat(1, 0.5) + 0.08 * (waves[0] - waves[1]),
      bounce: 0,
      stretch: 0.012 * beat(2) + 0.04 * happy,
      // Seated they swing from the knee; in the air they hang and paddle.
      legs: [mix(1.4 + 0.07 * beat(2), 0.3 + 0.42 * paddle(1), f.held), mix(1.4 - 0.07 * beat(2), 0.3 - 0.42 * paddle(1), f.held)],
      knees: [mix(1.15 - 0.55 * beat(2), 0.55 - 0.25 * paddle(1), f.held), mix(1.15 + 0.55 * beat(2), 0.55 + 0.25 * paddle(1), f.held)],
      tip: life.tip + 0.09 * beat(1, 1.2),
      left: hand(1),
      right: hand(-1),
      curl: [0.25 * (1 - waves[0]), 0.25 * (1 - waves[1])],
    });
    renderer.setRenderTarget(seat);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    copied = false;
    renderer
      .readRenderTargetPixelsAsync(seat, 0, 0, side, side, pixels)
      .then(() => {
        if (canvas.width !== side) return;
        const c = canvas.getContext('2d')!;
        const image = c.createImageData(side, side);
        const row = side * 4;
        // The graphics card counts rows from below, and has its soft edges darkened.
        for (let y = 0; y < side; y++) image.data.set(pixels.subarray((side - 1 - y) * row, (side - y) * row), y * row);
        const d = image.data;
        for (let i = 3; i < d.length; i += 4)
          if (d[i] && d[i] < 255) {
            const k = (255 / d[i]) ** 0.4545;
            d[i - 3] *= k;
            d[i - 2] *= k;
            d[i - 1] *= k;
          }
        c.putImageData(image, 0, 0);
        canvas.closest('.mn-seat')?.setAttribute('data-live', '');
      })
      .catch(() => {})
      .finally(() => (copied = true));
  };

  // Draw everything once while loading, so nothing stutters at its first appearance.
  keys[1].visible = false;
  renderer.setRenderTarget(targets[0]);
  renderer.render(scene, camera);

  onProgress(0.92);

  let count = 0;
  let detail = 1;
  const seen = [-1, -1];
  let lit = 1;
  const drawWater = (slot: number, i: number, at: { cx: number; cy: number; portrait: boolean }) => {
    // This light is soft and slow, so while two scenes show they take turns.
    if (detail < 1 && seen[slot] === i && count % 2 !== slot) return;
    waterMaterial.uniforms.bg.value = palettes[i];
    // The light sits low behind the mascot so the dark trousers keep an outline.
    waterMaterial.uniforms.pool.value.set(at.cx, 0.5, at.portrait ? 0.5 : 0.7);
    const b = WORLDS[i].beam;
    // On a phone the light fills the whole width, so it burns lower to stay dark.
    waterMaterial.uniforms.beam.value.set(b.lean, b.width, b.spread, b.power * (at.portrait ? 0.8 : 1));
    // The last scene is the first one again, and its light comes up as you arrive.
    const last = i === SHOTS.length - 1;
    waterMaterial.uniforms.gain.value = last ? 0.2 + 0.45 * lit : i === SHAPED ? 0.33 : i === PINNED || i === COUNTING ? 1 : i === DAYS ? 0.6 : i === 0 ? 0.72 : 1;
    // The statement and the schedule stand on black; light spreads as he rises out of it.
    waterMaterial.uniforms.hush.value = last ? 0.62 : i === DAYS ? 0.85 : 0;
    waterMaterial.uniforms.haze.value = i === DAYS ? 0.75 : i === SHAPED ? 0.22 : 0;
    waterMaterial.uniforms.fill.value = WORLDS[i].light ? 1 : 0;
    uniforms.light.value.setComponent(slot, WORLDS[i].light ? 1 : 0);
    uniforms.grain.value.setComponent(slot, i === DAYS ? 0.085 : 0.034);
    quad.material = waterMaterial;
    renderer.setRenderTarget(waters[slot]);
    renderer.render(screen, flat);
  };

  return {
    /** Put another sentence through the tokens scene */
    say: (text: string) => journey?.say(text),
    /** The word under a point on screen (-1 to 1) in the inference scene, or -1 */
    option: (x: number, y: number) => journey?.option(x, -y) ?? -1,
    /** Whether a point on screen (-1 to 1) is over the problem he holds */
    holding: (x: number, y: number) => Math.hypot((x - held.x) * (width / height), y - held.y) < 0.36,
    /** Whether a point on screen (-1 to 1) touches the mascot */
    touches: (x: number, y: number) =>
      Math.hypot((x - stand.x) * (width / height), y - stand.y) < 0.75 * stand.tall,
    resize(w: number, h: number) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      size();
      headline.resize(width, height, ratio);
      // Phones and tablets never load the flight.
      if (!journey && width > 860 && !matchMedia('(pointer: coarse)').matches) {
        journey = createJourney(air.texture);
        onProgress(0.96);
        journey.update(0, 0, { x: 0, y: 0 }, width, height, 0);
        // The laptop stands out of view at the start; skipped here, it would stutter when it appears.
        const hide = journey.showAll();
        renderer.setRenderTarget(targets[0]);
        renderer.render(journey.scene, journey.camera);
        hide();
      }
    },
    /** Go back to a resolution returned by lighten */
    restore(previous: number) {
      cap = previous;
      size();
    },
    /** Lower the resolution one step; returns the old one, or 0 when it cannot go lower. */
    lighten() {
      if (ratio <= 0.78) return 0;
      const previous = ratio;
      cap = Math.max(0.78, ratio * 0.92);
      size();
      return previous;
    },
    sit: drawSeat,
    draw(f: Frame) {
      const next = Math.min(f.index + 1, SHOTS.length - 1);
      count++;
      const crossing = f.seam < 1 && next !== f.index;
      // Two figures cost twice as much: while the edge passes, both are drawn a little
      // smaller. It eases in and out, and nothing holds still long enough to show it.
      detail = crossing ? 1 - 0.4 * ramp(0, 0.18, Math.min(f.seam, 1 - f.seam)) : 1;
      uniforms.time.value = clock.value = f.time;
      uniforms.aspect.value = width / height;
      const counts = f.index === COUNTING ? f.seam > 0.5 : f.index === DAYS && f.seam < 1;
      lived = f.time;
      life.update({ ...f, count: counts ? f.count : undefined, at: stand, dozy: f.index < SHAPED || (f.index === SHAPED && f.hold < 0.5) });
      const dt = Math.min(0.05, Math.max(0, f.time - lastTime));
      lastTime = f.time;
      frameTime = dt;
      gesture(f, dt);
      waterMaterial.uniforms.pointer.value.set(f.pointer.x * 0.5 + 0.5, 0.5 - f.pointer.y * 0.5);

      lit = crossing ? Math.pow(1 - f.seam, 2) : 1;
      const a = drawFigure(f.index, 0, crossing ? 1 - f.seam : 0, f, uniforms.frameA.value);
      drawWater(0, f.index, a);
      shade(uniforms.shadeA.value, f.index, a.portrait, f.hold);
      uniforms.bgA.value = palettes[f.index];
      renderFigure(0, f.index, 0, crossing ? f.seam + 0.2 : 1, a);

      if (crossing) {
        const b = drawFigure(next, 1, 1 - f.seam, f, uniforms.frameB.value);
        drawWater(1, next, b);
        shade(uniforms.shadeB.value, next, b.portrait);
        uniforms.crest.value = b.cx;
        uniforms.bgB.value = palettes[next];
        renderFigure(1, next, f.seam - 0.32, 1, b);
      }
      // The headline comes in once the curtain lifts, and scrolls more slowly than he does.
      // It plays again on every return to the first scene, once its place is in sight.
      if (f.index > 0) shown = 0;
      else if (f.still) shown = 1;
      else if (f.curtain < 0.9 && (shown > 0 || f.seam > 0.45)) shown = Math.min(1, shown + dt / 1.5);
      uniforms.titled.value.set(f.index === 0 ? Math.max(shown, 1e-3) : 0, 0.05 * f.hold + (crossing ? 0.2 * (1 - f.seam) : 0));
      uniforms.seam.value = crossing ? f.seam : 2;
      uniforms.curtain.value = f.curtain;
      uniforms.pointer.value.set(f.pointer.x * 0.5 + 0.5, f.pointer.y * 0.5 + 0.5);
      quad.material = screenMaterial;
      renderer.setRenderTarget(null);
      renderer.render(screen, flat);
    },
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          for (const t of Object.values(m)) if (t instanceof THREE.Texture) t.dispose();
          m.dispose();
        }
      });
      journey?.dispose();
      headline.map.dispose();
      air.dispose();
      rigs.forEach((r) => r.dispose());
      keys.forEach((k) => k.shadow.dispose());
      [...targets, ...waters, seat].forEach((t) => t.dispose());
      quad.geometry.dispose();
      screenMaterial.dispose();
      waterMaterial.dispose();
      renderer.dispose();
    },
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
export { HOLD } from './rig';
