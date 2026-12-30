import * as THREE from 'three';
import type { ActorOverride } from './characterChoreography';

type V = [number, number, number];
type Hand = V | ((t: number) => V);
interface State { sit?: boolean; lean?: number; nod?: number; tilt?: number; bounce?: boolean; prop?: string; l?: Hand; r?: Hand }

const { smoothstep: ss, lerp, damp } = THREE.MathUtils;
const sin = Math.sin;
const v = (a: V) => new THREE.Vector3(...a);
const keys = (s: number, f = 14) => (t: number): V => [s * 0.14, 0.93 + 0.03 * sin(t * f + s), 0.45];
const sip = (t: number): V => {
  const k = ss(sin(t * 1.4), 0.2, 0.8);
  return [lerp(-0.3, -0.1, k), lerp(0.92, 1.28, k), 0.45];
};
const curl = (s: number) => (t: number): V => {
  const k = (sin(t * 3 + s * 1.57) + 1) / 2;
  return [s * lerp(0.4, 0.3, k), lerp(0.65, 1.18, k), lerp(0.12, 0.34, k)];
};
const desk: V = [0.2, 0.92, 0.42];
const chin: V = [-0.06, 1.18, 0.43];

export const STATES: Record<string, State> = {
  idle: {},
  coding: { sit: true, nod: 0.1, l: keys(1, 9), r: [-0.3, 0.92, 0.45] },
  typing: { sit: true, nod: 0.15, lean: 0.06, l: keys(1), r: keys(-1) },
  thinking: { sit: true, nod: -0.1, tilt: 0.14, l: desk, r: chin },
  debugging: { sit: true, lean: 0.1, tilt: -0.12, l: keys(1, 5), r: (t) => [-0.42, 1.55 + 0.03 * sin(t * 12), 0.12] },
  celebrating: { bounce: true, nod: -0.15, l: (t) => [0.52, 1.58 + 0.07 * sin(t * 9), 0.1], r: (t) => [-0.52, 1.58 + 0.07 * sin(t * 9), 0.1] },
  drinkingTea: { sit: true, prop: 'cup', l: desk, r: sip },
  drinkingCoffee: { sit: true, prop: 'mug', l: keys(1, 6), r: sip },
  eating: { sit: true, prop: 'pizza', l: desk, r: sip },
  flexing: { l: [0.42, 1.42, 0.05], r: [-0.42, 1.42, 0.05] },
  workingOut: { prop: 'bells', l: curl(1), r: curl(-1) },
  reading: { sit: true, prop: 'book', nod: 0.25, l: [0.17, 1.02, 0.43], r: [-0.17, 1.02, 0.43] },
  writing: { sit: true, prop: 'pen', nod: 0.28, lean: 0.1, l: desk, r: (t) => [-0.1 + 0.05 * sin(t * 8), 0.91, 0.45] },
  studying: { sit: true, prop: 'phones', nod: 0.12, l: keys(1, 5), r: chin },
  dancing: { prop: 'phones', bounce: true, l: (t) => [0.45, 1.1 + 0.3 * sin(t * 6), 0.2], r: (t) => [-0.45, 1.1 - 0.3 * sin(t * 6), 0.2] },
  gaming: { sit: true, prop: 'pad', l: (t) => [0.1, 1 + 0.02 * sin(t * 11), 0.43], r: [-0.1, 1, 0.43] },
  sleeping: { sit: true, lean: 0.45, nod: 0.35, tilt: 0.2, l: desk, r: [-0.2, 0.92, 0.42] },
  stretching: { lean: -0.18, nod: -0.2, l: [0.4, 1.68, -0.05], r: [-0.4, 1.68, -0.05] },
  laugh: { bounce: true, nod: -0.2, l: [0.1, 0.9, 0.34], r: [-0.1, 0.9, 0.34] },
  surprised: { nod: -0.15, l: [0.42, 1.25, 0.3], r: [-0.42, 1.25, 0.3] },
  adjust: { r: [-0.2, 1.48, 0.38] },
  ponder: { tilt: 0.14, r: [-0.06, 1.18, 0.43] },
  yawn: { nod: -0.25, lean: -0.1, r: [-0.05, 1.3, 0.46], l: [0.45, 1.5, 0] },
  sitIdle: { sit: true, l: desk, r: [-0.2, 0.92, 0.42] },
  look: {},
  calling: { prop: 'phone', tilt: -0.1, r: [-0.43, 1.48, 0.14] },
  phoneCheck: { prop: 'phone', nod: 0.3, r: [-0.1, 1.05, 0.45] },
  thumbs: { r: [-0.36, 1.08, 0.5] },
  waving: { r: (t) => [-0.54 + 0.09 * sin(t * 7), 1.45, 0.15] },
};

// Joint positions for this model at height 2: [parent, position]
const JOINTS: [number, V][] = [
  [-1, [0, 0.67, 0]], [0, [0, 0.8, 0]], [1, [0, 1.24, 0]],
  [1, [0.25, 1.15, 0]], [3, [0.36, 0.92, 0]], [1, [-0.25, 1.15, 0]], [5, [-0.36, 0.92, 0]],
  [0, [0.16, 0.67, 0]], [7, [0.17, 0.43, 0]], [0, [-0.16, 0.67, 0]], [9, [-0.17, 0.43, 0]],
];

// Which two joints move a vertex, and the share of the second one
function weigh(x: number, y: number, z: number): V {
  if (y > 1.22 && (z > -0.2 || y > 1.3)) return [1, 2, ss(y, 1.2, 1.3)];
  const side = x >= 0 ? 0 : 2;
  const ax = Math.abs(x);
  const edge = y < 0.85 ? 0.3 : 0.25;
  if (y > 0.5 && z > -0.17 && ax > (y > 0.97 ? edge - 0.02 : edge)) {
    const u = 3 + side;
    return y > 0.97 ? [1, u, ss(ax, edge - 0.02, edge + 0.04)] : [u + 1, u, ss(y, 0.87, 0.97)];
  }
  if (y < 0.7 && z > -0.2) {
    const thigh = 7 + side;
    return y > 0.6 ? [thigh, 0, ss(y, 0.6, 0.7)] : [thigh + 1, thigh, ss(y, 0.39, 0.47)];
  }
  return [0, 1, ss(y, 0.7, 0.85)];
}

function buildProps() {
  const mesh = (g: THREE.BufferGeometry, color: number) =>
    new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
  const cyl = (a: number, b: number, h: number) => new THREE.CylinderGeometry(a, b, h, 20);
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const bell = () => {
    const g = new THREE.Group();
    const bar = mesh(cyl(0.015, 0.015, 0.2), 0x999999);
    bar.rotation.z = Math.PI / 2;
    g.add(bar);
    [-0.1, 0.1].forEach((x) => {
      const w = mesh(new THREE.SphereGeometry(0.055), 0x33302e);
      w.position.x = x;
      g.add(w);
    });
    return g;
  };
  const pizza = mesh(new THREE.ConeGeometry(0.11, 0.2, 3), 0xe8b04a);
  pizza.scale.z = 0.25;
  const book = mesh(box(0.36, 0.03, 0.26), 0x5f7470);
  book.rotation.x = -0.7;
  const phones = new THREE.Group();
  const band = mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 32, Math.PI), 0x33302e);
  band.position.y = 1.58;
  phones.add(band);
  [-0.42, 0.42].forEach((x) => {
    const ear = mesh(new THREE.SphereGeometry(0.085), 0xb76549);
    ear.position.set(x, 1.58, 0);
    phones.add(ear);
  });
  return {
    mug: mesh(cyl(0.07, 0.06, 0.13), 0xf7f2e9), cup: mesh(cyl(0.055, 0.04, 0.08), 0x8fb0a8),
    pen: mesh(cyl(0.012, 0.012, 0.18), 0x2f4a6b), pad: mesh(box(0.24, 0.07, 0.1), 0x2b2b2e),
    pizza, book, phones, phone: mesh(box(0.1, 0.18, 0.025), 0x22242a), bellL: bell(), bellR: bell(),
  };
}

export function createActor(source: THREE.Object3D) {
  source.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(source);
  const s = 2 / (bounds.max.y - bounds.min.y);
  const mid = bounds.getCenter(new THREE.Vector3());
  const normalise = new THREE.Matrix4().makeScale(s, s, s)
    .multiply(new THREE.Matrix4().makeTranslation(-mid.x, -bounds.min.y, -mid.z));

  const group = new THREE.Group();
  const bones = JOINTS.map(() => new THREE.Bone());
  JOINTS.forEach(([parent, p], i) => {
    bones[i].position.copy(v(p));
    if (parent < 0) group.add(bones[i]);
    else {
      bones[i].position.sub(v(JOINTS[parent][1]));
      bones[parent].add(bones[i]);
    }
  });

  const skins: THREE.SkinnedMesh[] = [];
  source.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geo = mesh.geometry.clone();
    const from = geo.attributes.position;
    const count = from.count;
    const pos = new Float32Array(count * 3);
    const idx = new Uint16Array(count * 4);
    const wgt = new Float32Array(count * 4);
    const m = normalise.clone().multiply(mesh.matrixWorld);
    const p = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      p.fromBufferAttribute(from, i).applyMatrix4(m).toArray(pos, i * 3);
      const [a, b, w] = weigh(p.x, p.y, p.z);
      idx.set([a, b], i * 4);
      wgt.set([1 - w, w], i * 4);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(wgt, 4));
    const skin = new THREE.SkinnedMesh(geo, mesh.material);
    skin.frustumCulled = false;
    skins.push(skin);
  });
  skins.forEach((skin) => group.add(skin));
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  skins.forEach((skin) => skin.bind(skeleton, skin.matrixWorld));

  // Holders let props use the same coordinates as the hand targets
  const onChest = new THREE.Group();
  onChest.position.y = -0.8;
  bones[1].add(onChest);
  const onHead = new THREE.Group();
  onHead.position.y = -1.24;
  bones[2].add(onHead);
  const props = buildProps();
  Object.entries(props).forEach(([name, o]) => (name === 'phones' ? onHead : onChest).add(o));

  // Eye screens and mouth, placed on the model's measured face surface
  const ray = new THREE.Raycaster();
  const probes = skins.map((skin) => new THREE.Mesh(skin.geometry, skin.material));
  const front = (x: number, y: number) => {
    ray.set(v([x, y, 3]), v([0, 0, -1]));
    return ray.intersectObjects(probes)[0]?.point.z ?? 0.36;
  };
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  const screen = new THREE.MeshBasicMaterial({ map: texture });
  const eyes = [-0.135, 0.135].map((x) => {
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.07, 32), screen);
    eye.position.set(x, 1.54, front(x, 1.54) + 0.015);
    onHead.add(eye);
    return eye;
  });
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: 0x3a1f18 }));
  mouth.position.set(0, 1.38, front(0, 1.38) + 0.006);
  onHead.add(mouth);
  let drawn = '';
  const setFace = (glyph: string, open: number) => {
    if (glyph && glyph !== drawn) {
      drawn = glyph;
      ctx.fillStyle = '#10181c';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#7ee8ff';
      ctx.font = 'bold 42px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(glyph, 32, 34);
      texture.needsUpdate = true;
    }
    eyes.forEach((eye) => { eye.visible = !!glyph; }); // hidden = original goggles
    mouth.visible = open > 0;
    mouth.scale.y = open;
  };

  // Invisible hit areas that move with the body
  const targets: THREE.Mesh[] = [];
  const hit = (name: string, radius: number, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6));
    m.visible = false;
    m.name = name;
    m.position.set(x, y, z);
    parent.add(m);
    targets.push(m);
    return m;
  };
  hit('head', 0.4, onHead, 0, 1.64, 0);
  hit('face', 0.2, onHead, 0, 1.46, 0.3);
  hit('belly', 0.24, onChest, 0, 0.86, 0.14);
  const palms = [hit('hand', 0.14, onChest, 0, 0, 0), hit('hand', 0.14, onChest, 0, 0, 0)];
  hit('legs', 0.26, bones[0], 0, -0.36, 0);

  const arms = [3, 5].map((u) => {
    const shoulder = v(JOINTS[u][1]);
    const elbow = v(JOINTS[u + 1][1]);
    const side = Math.sign(shoulder.x);
    const rest = v([side * 0.42, 0.62, 0.02]);
    return {
      u, side, shoulder, rest, now: rest.clone(), hand: rest.clone(),
      a: elbow.distanceTo(shoulder), b: rest.distanceTo(elbow),
      restU: elbow.clone().sub(shoulder).normalize(), restF: rest.clone().sub(elbow).normalize(),
    };
  });

  // Two-bone IK: point the arm so the hand reaches its target
  const solve = (arm: (typeof arms)[number]) => {
    const dir = arm.now.clone().sub(arm.shoulder);
    const len = THREE.MathUtils.clamp(dir.length(), 0.08, arm.a + arm.b - 0.001);
    dir.normalize();
    const cos = THREE.MathUtils.clamp((arm.a ** 2 + len ** 2 - arm.b ** 2) / (2 * arm.a * len), -1, 1);
    const pole = v([arm.side * 0.8, -0.6, -0.4]);
    pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const elbow = arm.shoulder.clone().addScaledVector(dir, arm.a * cos)
      .addScaledVector(pole, arm.a * Math.sqrt(1 - cos * cos));
    arm.hand.copy(arm.shoulder).addScaledVector(dir, len);
    const upper = bones[arm.u].quaternion.setFromUnitVectors(arm.restU, elbow.clone().sub(arm.shoulder).normalize());
    const fore = new THREE.Quaternion().setFromUnitVectors(arm.restF, arm.hand.clone().sub(elbow).normalize());
    bones[arm.u + 1].quaternion.copy(upper).invert().multiply(fore);
  };

  let sit = 0;
  let lean = 0;
  let nod = 0;
  let tilt = 0;

  const update = (
    name: string,
    t: number,
    dt: number,
    look: { yaw: number; pitch: number; eyes: string; mouth: number },
    override?: ActorOverride,
  ) => {
    const state = STATES[name] ?? STATES.idle;
    const b = override?.blend ?? 0;
    sit = damp(sit, state.sit ? 1 : 0, 5, dt);
    lean = damp(lean, state.lean ?? 0, 5, dt);
    nod = damp(nod, state.nod ?? 0, 5, dt);
    tilt = damp(tilt, state.tilt ?? 0, 5, dt);

    const finalSit = override ? lerp(sit, override.sit, b) : sit;
    const finalLean = override ? lerp(lean, override.lean, b) : lean;
    const finalNod = override ? lerp(nod, override.nod, b) : nod;
    const finalTilt = override ? lerp(tilt, override.tilt, b) : tilt;

    const armSpeed = lerp(9, 55, b);
    arms.forEach((arm) => {
      const target = arm.side > 0 ? state.l : state.r;
      const petGoal = !target ? arm.rest : v(typeof target === 'function' ? target(t) : target);
      const goal = override
        ? petGoal.clone().lerp(v(arm.side > 0 ? override.l : override.r), b)
        : petGoal;
      if (b > 0.92) {
        arm.now.copy(goal);
      } else {
        arm.now.lerp(goal, 1 - Math.exp(-armSpeed * dt));
      }
      solve(arm);
    });
    const petBounce = state.bounce ? Math.abs(sin(t * 6)) * 0.05 : 0;
    const bounce = override ? lerp(petBounce, override.bounce, b) : petBounce;
    bones[0].position.y = 0.67 - 0.24 * finalSit + bounce;
    bones[1].rotation.x = finalLean + sin(t * 2) * 0.012 * (1 - b * 0.5);
    bones[2].rotation.set(finalNod + look.pitch * (1 - b), look.yaw * (1 - b), finalTilt);

    const eyesGlyph = b > 0.5 && override?.eyes ? override.eyes : look.eyes;
    const mouthOpen = b > 0.5 && override ? override.mouth : look.mouth;
    setFace(eyesGlyph, mouthOpen);

    arms.forEach((arm, i) => palms[i].position.copy(arm.hand));
    const baseThigh = -1.5 * finalSit;
    const baseKnee = 1.5 * finalSit;
    bones[7].rotation.x = baseThigh + (override ? override.legL * b : 0);
    bones[8].rotation.x = Math.max(0, baseKnee + (override ? override.kneeL * b : 0));
    bones[9].rotation.x = baseThigh + (override ? override.legR * b : 0);
    bones[10].rotation.x = Math.max(0, baseKnee + (override ? override.kneeR * b : 0));

    const [left, right] = arms.map((arm) => arm.hand);
    const hideProps = b > 0.12;
    Object.entries(props).forEach(([key, o]) => {
      o.visible = !hideProps && (state.prop === key || (state.prop === 'bells' && key.startsWith('bell')));
    });
    [props.mug, props.cup, props.pizza, props.pen, props.phone].forEach((o) => o.position.copy(right).add(v([0, 0.03, 0.05])));
    props.book.position.copy(left).lerp(right, 0.5);
    props.pad.position.copy(props.book.position);
    props.bellL.position.copy(left);
    props.bellR.position.copy(right);
    return finalSit;
  };

  return { group, update, targets, palms };
}
