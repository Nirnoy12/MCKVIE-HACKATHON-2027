import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CrewMember } from './crew';
import { ART_H, ART_W, BackLink, drawBack, drawFront, drawStrap, TONES } from './badgeArt';
import { lineFor } from './badgeLines';

/*
 * One scene for the whole crew. Seven badges hang from an endless line. Scrolling swings each
 * person out of the distance, into the middle and away again; a badge that leaves one end comes back at
 * the other as the next person. Straps and cards are points held together by distances, so they
 * lag, sway, stretch and can be thrown. Pulled too hard, a strap tears: the card drops and tumbles
 * as a solid body, then the strap comes down for it, hooks it and hoists it back up, taped.
 */
const POOL = 7;
const CARD_W = 3.5;
const CARD_H = CARD_W * ART_H / ART_W;
const DEEP = .05;
const VIEW = 10;              // world height of the screen where the middle badge hangs
const FOV = 26;
const FAR = VIEW / 2 / Math.tan(FOV * Math.PI / 360);
const STEP = 1 / 240;
const GRAVITY = 58;
const RIBBON = 26;
const STRAP_W = .34;
/** Quiet time, in ms, after which the line settles on the nearest person. */
const SETTLE = 170;
/** The furthest the line may trail the scroll, in people. */
const LAG = .35;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Stays with a person, then sweeps on to the next. */
const linger = (raw: number) => {
  const near = Math.round(raw), off = raw - near;
  return near + Math.sign(off) * .5 * Math.pow(Math.abs(off * 2), 2.9);
};

/** Where a torn-off card's lowest corner comes to rest, just above the buttons. */
const FLOOR = -3.7;
/** From the clip to the middle of the card, and how unwilling the card is to rotate. */
const MIDDLE = CARD_H / 2 - .3;
const INERTIA = (CARD_W * CARD_W + CARD_H * CARD_H) / 12;
const THREADS = 48;

/*
 * Tape is one soft strip: a loose end, across the front of the strap, round its edge, across the
 * back, and another loose end. It is laid on the strap's own curve every frame, so it bends and twists with it.
 */
const TAPES = 4;
const TAPE_ROWS = 5;
const TAPE_STEPS = 40;
const TAPE_WIDE = .27;
const TAPE_HALF = STRAP_W / 2 + .03;
const TAPE_END = .24;
/** Above the clip, where the strap tore. */
const TAPE_AT = .36;
/** Each strip's lean, side, place and distance from the strap. */
const LAY = [[-.34, 1, 0, .022], [.42, -1, .03, .034], [-.1, -1, -.05, .046], [.16, 1, .07, .058]];
/** How far a strip is still wound on once it has been ripped. */
const RIPPED = .4;

/** A card with no strap: in the hand, falling, or being fetched. */
interface Loose {
  state: 'hand' | 'body' | 'fetch';
  x: number; y: number; z: number; angle: number;
  vx: number; vy: number; spin: number;
  still: number; age: number; landed: boolean;
  /** Length of the strap left hanging. */
  rope: number;
}

export type Story = 'strain' | 'tear' | 'land' | 'mend';

interface Badge {
  k: number;
  group: THREE.Group;
  front: THREE.MeshPhysicalMaterial;
  band: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  points: THREE.Vector3[];
  before: THREE.Vector3[];
  slot: THREE.Vector3;
  spin: number;
  turn: number;
  face: number;
  sway: number;
  tail: THREE.Vector3;
  tailBefore: THREE.Vector3;
  loose: Loose | null;
  tension: number;
  overdue: number;
  /** Extra strap while a card is hoisted back up, from its first length down to none. */
  slack: number;
  slackFrom: number;
  slackAge: number;
  stub: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  fray: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
  tapes: THREE.Mesh<THREE.BufferGeometry, THREE.Material>[];
  /** How far each strip has been wound on, 0 to 1. */
  winds: number[];
  /** The loose ends, pushed about by turns and swings. */
  flap: number;
  flapSpeed: number;
}

export interface BadgeEvents {
  onPerson: (i: number) => void;
  /** Between two people, when neither joke should be up. */
  onPassing: (passing: boolean) => void;
  onGrab: () => void;
  onRelease: (thrown: boolean) => void;
  /** The strap is about to go, went, and so on. */
  onStory: (story: Story) => void;
  onFlip: (flipped: boolean) => void;
  /** Asks the page to scroll to somebody. */
  onGo: (i: number) => void;
  onLink: (url: string) => void;
  onLost: () => void;
}

export function createBadgeScene(canvas: HTMLCanvasElement, members: CrewMember[], events: BadgeEvents) {
  const count = members.length;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#EEF2F9', FAR + 6, FAR + 46);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = .32;
  const key = new THREE.DirectionalLight('#FFFFFF', .95);
  key.position.set(-3, 6, 9);
  scene.add(key, new THREE.AmbientLight('#FFFFFF', 1.55));
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 90);
  camera.position.z = FAR;
  camera.updateMatrixWorld();

  // ---- shared shapes ----
  const trace = (path: THREE.Path, x: number, y: number, w: number, h: number, r: number) => {
    path.moveTo(x + r, y);
    path.lineTo(x + w - r, y); path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    path.lineTo(x + w, y + h - r); path.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    path.lineTo(x + r, y + h); path.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    path.lineTo(x, y + r); path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  };
  // The card hangs from its own top edge, so that is its origin.
  const outline = new THREE.Shape();
  trace(outline, -CARD_W / 2, -CARD_H + .3, CARD_W, CARD_H, .24);
  const hole = new THREE.Path();
  trace(hole, -.34, -.02, .68, .15, .075);
  outline.holes.push(hole);
  const body = new THREE.ExtrudeGeometry(outline, { depth: DEEP, bevelEnabled: true, bevelThickness: .018, bevelSize: .018, bevelSegments: 3, curveSegments: 14 });
  body.translate(0, 0, -DEEP / 2);
  const faceShape = new THREE.ShapeGeometry(outline, 14);
  const place = faceShape.getAttribute('position'), uv = faceShape.getAttribute('uv');
  for (let i = 0; i < place.count; i++) uv.setXY(i, place.getX(i) / CARD_W + .5, (place.getY(i) + CARD_H - .3) / CARD_H);
  const ringShape = new THREE.TorusGeometry(.17, .028, 12, 36);
  const clasp = new THREE.BoxGeometry(.46, .3, .1);
  const shared: { dispose(): void }[] = [body, faceShape, ringShape, clasp];

  // ---- shared surfaces ----
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const picture = (source: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(source);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    return texture;
  };
  const edge = new THREE.MeshStandardMaterial({ color: '#F4F7FD', roughness: .35 });
  const metal = new THREE.MeshStandardMaterial({ color: '#8C98AE', roughness: .24, metalness: 1 });
  const backArt = document.createElement('canvas');
  drawBack(backArt, members[0], 0, lineFor(members[0], 0));
  let links: BackLink[] = [];
  const backPicture = picture(backArt);
  const back = new THREE.MeshPhysicalMaterial({ map: backPicture, roughness: .62, clearcoat: .16, clearcoatRoughness: .2, envMapIntensity: .4, specularIntensity: .5 });
  const straps = TONES.map(tone => {
    const map = picture(drawStrap(tone));
    map.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({ map, roughness: .75, side: THREE.DoubleSide });
  });
  // The torn edge of a strap, its teeth pointing down.
  const teeth = new THREE.Shape();
  teeth.moveTo(-STRAP_W / 2, .04);
  [-.12, -.03, -.17, -.06, -.2, -.04, -.13, -.02, -.16].forEach((y, i, all) => teeth.lineTo(-STRAP_W / 2 + STRAP_W * i / (all.length - 1), y));
  teeth.lineTo(STRAP_W / 2, .04);
  const torn = new THREE.ShapeGeometry(teeth);
  const plain = TONES.map(tone => new THREE.MeshStandardMaterial({ color: tone, roughness: .75, side: THREE.DoubleSide }));
  const tapeSkin = new THREE.MeshStandardMaterial({ color: '#9FACC4', roughness: .4, metalness: .35, side: THREE.DoubleSide });
  const threadShape = new THREE.BoxGeometry(.035, .2, .012);
  const threadSkin = new THREE.MeshStandardMaterial({ roughness: .7 });
  shared.push(torn, tapeSkin, threadShape, threadSkin, ...plain);
  const haze = document.createElement('canvas');
  haze.width = 128; haze.height = 176;
  const pen = haze.getContext('2d')!;
  pen.filter = 'blur(13px)';
  pen.fillStyle = '#142A6B';
  pen.beginPath(); pen.roundRect(30, 30, 68, 116, 12); pen.fill();
  const hazePicture = new THREE.CanvasTexture(haze);
  const hazeShape = new THREE.PlaneGeometry(CARD_W * 1.88, CARD_H * 1.52);
  shared.push(edge, metal, back, backPicture, hazePicture, hazeShape, environment, ...straps, ...straps.map(s => s.map!));

  const blank = new THREE.Color('#DDE6F7');
  const faces: (THREE.CanvasTexture | null)[] = members.map(() => null);
  const ribbonIndex: number[] = [];
  for (let i = 0; i < RIBBON - 1; i++) ribbonIndex.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);

  const tapeIndex: number[] = [];
  for (let i = 0; i < TAPE_STEPS - 1; i++) {
    for (let r = 0; r < TAPE_ROWS - 1; r++) {
      const a = i * TAPE_ROWS + r, b = a + TAPE_ROWS;
      tapeIndex.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const vectors = (n: number) => Array.from({ length: n }, () => new THREE.Vector3());
  const badges: Badge[] = Array.from({ length: POOL }, (_, n) => {
    const group = new THREE.Group();
    const front = new THREE.MeshPhysicalMaterial({ roughness: .62, clearcoat: .16, clearcoatRoughness: .2, envMapIntensity: .4, specularIntensity: .5 });
    const near = new THREE.Mesh(faceShape, front);
    near.position.z = DEEP / 2 + .0195;
    const rear = new THREE.Mesh(faceShape, back);
    rear.rotation.y = Math.PI;
    rear.position.z = -DEEP / 2 - .0195;
    const ring = new THREE.Mesh(ringShape, metal);
    ring.position.y = .15;
    ring.rotation.y = 1.1;
    const grip = new THREE.Mesh(clasp, metal);
    grip.position.y = .42;
    const stub = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(torn, plain[0]);
    stub.rotation.z = Math.PI;
    stub.position.y = .62;
    const fray = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(torn, plain[0]);
    const tapes = LAY.map(() => {
      const strip = new THREE.BufferGeometry();
      strip.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TAPE_ROWS * TAPE_STEPS * 3), 3));
      strip.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(TAPE_ROWS * TAPE_STEPS * 3), 3));
      strip.setIndex(tapeIndex);
      const tape = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(strip, tapeSkin);
      tape.frustumCulled = false;
      tape.visible = false;
      return tape;
    });
    group.add(new THREE.Mesh(body, edge), near, rear, ring, grip, stub);
    const ribbon = new THREE.BufferGeometry();
    ribbon.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RIBBON * 6), 3));
    ribbon.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(RIBBON * 6), 3));
    ribbon.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(RIBBON * 4), 2));
    ribbon.setIndex(ribbonIndex);
    const band = new THREE.Mesh(ribbon, straps[0]);
    band.frustumCulled = false;
    const shadow = new THREE.Mesh(hazeShape, new THREE.MeshBasicMaterial({ map: hazePicture, transparent: true, depthWrite: false, opacity: .2, fog: false }));
    shadow.renderOrder = -1;
    scene.add(shadow, band, group, fray, ...tapes);
    return {
      k: NaN, group, front, band, shadow, points: vectors(5), before: vectors(5), slot: new THREE.Vector3(),
      spin: 0, turn: 0, face: 0, sway: n * 1.7,
      tail: new THREE.Vector3(), tailBefore: new THREE.Vector3(), loose: null, tension: 0, overdue: 0,
      slack: 0, slackFrom: 0, slackAge: 0, stub, fray, tapes, winds: LAY.map(() => 0), flap: 0, flapSpeed: 0,
    };
  });

  // ---- threads and scraps, all drawn at once ----
  const scraps = new THREE.InstancedMesh(threadShape, threadSkin, THREADS);
  scraps.frustumCulled = false;
  scraps.visible = false;
  scene.add(scraps);
  const bits = Array.from({ length: THREADS }, () => ({ at: new THREE.Vector3(), v: new THREE.Vector3(), turn: 0, spin: 0, size: 1, life: 0 }));
  const bitColour = new THREE.Color(), bitPose = new THREE.Object3D();
  let nextBit = 0;
  bits.forEach((_, i) => scraps.setColorAt(i, bitColour));
  const scatter = (at: THREE.Vector3, amount: number, power: number, colour: string) => {
    bitColour.set(colour);
    for (let n = 0; n < amount; n++) {
      const i = nextBit++ % THREADS, bit = bits[i], angle = Math.random() * Math.PI * 2;
      bit.at.copy(at);
      bit.v.set(Math.cos(angle) * power * (.3 + Math.random()), Math.sin(angle) * power * (.3 + Math.random()) + power * .5, Math.random() * power * .5);
      bit.turn = angle; bit.spin = (Math.random() - .5) * 18;
      bit.size = .6 + Math.random() * .9; bit.life = .8 + Math.random() * .7;
      scraps.setColorAt(i, bitColour);
    }
    scraps.instanceColor!.needsUpdate = true;
  };
  const moveScraps = (dt: number) => {
    scraps.visible = bits.some(bit => bit.life > 0);
    if (!scraps.visible) return;
    bits.forEach((bit, i) => {
      bit.life -= dt;
      bit.v.y -= 15 * dt;
      bit.v.multiplyScalar(Math.exp(-1.6 * dt));
      bit.at.addScaledVector(bit.v, dt);
      bit.turn += bit.spin * dt;
      bitPose.position.copy(bit.at);
      bitPose.rotation.set(bit.turn * .7, bit.turn * .4, bit.turn);
      bitPose.scale.setScalar(Math.max(0, bit.size * Math.min(1, bit.life * 3)));
      bitPose.updateMatrix();
      scraps.setMatrixAt(i, bitPose.matrix);
    });
    scraps.instanceMatrix.needsUpdate = true;
  };

  // ---- where somebody hangs, `u` places from the middle ----
  let aspect = 1.6;
  const hang = (u: number, out: THREE.Vector3) => {
    const a = Math.abs(u), e = smooth(a * .92), beyond = Math.max(0, a - 1);
    const size = 1 - .53 * e - .05 * beyond;
    const x = Math.sign(u) * (4.55 * e + 2.7 * beyond) * aspect / 1.78;
    const y = 1.95 + 1.95 * e;       // the top of the card on screen
    return out.set(x / size, y / size, FAR * (1 - 1 / size));
  };

  let width = 1, height = 1;
  let pos = 0, speed = 0, scrolled = 0, movedAt = 0, open = 0, wanted = 0, ended = 0;
  let alive = true, near = false, request = 0, last = 0, spare = 0, person = -1;
  let jolt = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** How often each person's strap has been mended. */
  const mends = new Map<number, number>();
  let passing = false, flipped = false, flippedK = 0;
  let held: { badge: Badge; along: number; offset: THREE.Vector3; target: THREE.Vector3; from: [number, number]; at: number; moved: number; warned: boolean } | null = null;
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), t3 = new THREE.Vector3(), across = new THREE.Vector3();
  const up = new THREE.Vector3(), right = new THREE.Vector3(), forward = new THREE.Vector3(), basis = new THREE.Matrix4();
  const plane = new THREE.Plane();
  const REACH = CARD_H * .62;

  const ropeOf = (badge: Badge) => {
    // The line itself runs above the screen; at every depth the strap starts just out of sight.
    const top = Math.max(VIEW / 2 * (FAR - badge.slot.z) / FAR + .5, badge.slot.y + .6);
    return { top, length: Math.max(.6, top - badge.slot.y) };
  };

  const dress = (badge: Badge, k: number) => {
    const i = mod(k, count);
    badge.k = k;
    badge.turn = badge.spin = badge.face = 0;
    badge.front.map = faces[i];
    badge.front.color.copy(faces[i] ? new THREE.Color('#FFFFFF') : blank);
    badge.front.needsUpdate = true;
    badge.band.material = straps[i % straps.length];
    hang(k - pos, badge.slot);
    const { top, length } = ropeOf(badge);
    badge.points.forEach((p, n) => p.set(badge.slot.x, n < 4 ? top - length * n / 3 : top - length - REACH, badge.slot.z));
    badge.points.forEach((p, n) => badge.before[n].copy(p));
    badge.loose = null;
    badge.tension = badge.overdue = badge.slack = badge.slackFrom = 0;
    badge.stub.material = badge.fray.material = plain[i % plain.length];
    showTape(badge);
    badge.flap = badge.flapSpeed = 0;
    badge.winds.fill(1);
  };
  const showTape = (badge: Badge) => {
    const times = mends.get(mod(badge.k, count)) ?? 0;
    badge.tapes.forEach((tape, i) => { tape.visible = times > i; });
    badge.stub.visible = badge.fray.visible = !!badge.loose;
  };
  /** Which way the card's top points. */
  const upOf = (badge: Badge, out: THREE.Vector3) => out.subVectors(badge.points[3], badge.points[4]).normalize();

  // ---- tearing, falling and mending ----
  const tear = (badge: Badge) => {
    badge.tail.copy(badge.points[3]).addScaledVector(upOf(badge, up), .62);
    badge.tailBefore.copy(badge.tail);
    // The freed end whips aside.
    badge.tailBefore.x += (Math.random() < .5 ? -1 : 1) * .05;
    badge.loose = { state: 'hand', x: 0, y: 0, z: 0, angle: 0, vx: 0, vy: 0, spin: 0, still: 0, age: 0, landed: false, rope: badge.points[0].distanceTo(badge.tail) };
    badge.tension = badge.overdue = badge.slack = 0;
    showTape(badge);
    scatter(badge.tail, 26, 5, TONES[mod(badge.k, count) % TONES.length]);
    if (badge.tapes[0].visible) { scatter(badge.tail, 8, 4, '#C3CCDB'); badge.flapSpeed += 22; }
    events.onStory('tear');
  };
  const letGo = (badge: Badge) => {
    const { points: p, before: b } = badge, loose = badge.loose!;
    upOf(badge, up);
    const v3 = t1.subVectors(p[3], b[3]).divideScalar(STEP), v4 = t2.subVectors(p[4], b[4]).divideScalar(STEP);
    const share = MIDDLE / REACH;
    loose.vx = clamp(v3.x + (v4.x - v3.x) * share, -24, 24);
    loose.vy = clamp(v3.y + (v4.y - v3.y) * share, -24, 20);
    // A card dropped dead straight would just stand there.
    loose.spin = clamp((up.x * (v3.y - v4.y) - up.y * (v3.x - v4.x)) / REACH, -9, 9) + (up.x > 0 ? -1 : 1) * .9;
    loose.x = p[3].x - up.x * MIDDLE;
    loose.y = p[3].y - up.y * MIDDLE;
    loose.z = p[3].z;
    loose.angle = Math.atan2(-up.x, up.y);
    loose.state = 'body';
    loose.still = loose.age = 0;
  };
  const mend = (badge: Badge, quietly = false) => {
    const i = mod(badge.k, count), { length } = ropeOf(badge);
    badge.loose = null;
    badge.slackFrom = badge.slack = Math.max(0, badge.points[0].distanceTo(badge.points[3]) - length);
    badge.slackAge = 0;
    badge.before[3].copy(badge.points[3]);
    badge.before[4].copy(badge.points[4]);
    const times = (mends.get(i) ?? 0) + 1;
    mends.set(i, times);
    // The newest strip still has to be wound on.
    badge.winds[Math.min(times, TAPES) - 1] = quietly ? 1 : 0;
    showTape(badge);
    if (quietly) return;
    scatter(badge.tail, 9, 2.4, '#AEB9CC');
    events.onStory('mend');
  };
  /** The card as a solid block that bounces and slides on its corners. */
  const tumble = (badge: Badge) => {
    const loose = badge.loose!, { points: p, before: b } = badge;
    loose.age += STEP;
    loose.vy -= 40 * STEP;
    loose.spin *= Math.exp(-.7 * STEP);
    loose.x += loose.vx * STEP;
    loose.y += loose.vy * STEP;
    loose.z += (badge.slot.z - loose.z) * STEP * 5;
    loose.angle += loose.spin * STEP;
    const side = Math.max(1, VIEW / 2 * aspect - 2.3);
    if (Math.abs(loose.x) > side && loose.x * loose.vx > 0) loose.vx *= -.45;
    const cos = Math.cos(loose.angle), sin = Math.sin(loose.angle);
    let deep = 0, trip = false;
    for (let n = 0; n < 4; n++) {
      const lx = n & 1 ? CARD_W / 2 : -CARD_W / 2, ly = n & 2 ? CARD_H / 2 : -CARD_H / 2;
      const rx = lx * cos - ly * sin, ry = lx * sin + ly * cos;
      const under = FLOOR - (loose.y + ry);
      if (under <= 0) continue;
      deep = Math.max(deep, under);
      const into = loose.vy + loose.spin * rx;
      if (into >= 0) continue;
      const hit = -(into < -2.5 ? 1.34 : 1) * into / (1 + rx * rx / INERTIA);
      const slide = loose.vx - loose.spin * ry;
      const grip = clamp(-slide / (1 + ry * ry / INERTIA), -.45 * hit, .45 * hit);
      loose.vy += hit;
      loose.vx += grip;
      loose.spin += (rx * hit - ry * grip) / INERTIA;
      if (into < -6 && !loose.landed) {
        loose.landed = trip = true;
        if (!still) jolt = Math.min(.16, -into * .009);
        scatter(t3.set(loose.x + rx, FLOOR, loose.z), 10, 2.6, '#B4C3E6');
        events.onStory('land');
      }
    }
    loose.y += deep;
    // Landing on its short edge it trips over, instead of standing there as if nothing happened.
    if (trip && cos > .75) { loose.vy = 6; loose.spin = (loose.spin < 0 ? -1 : 1) * 4.2; }
    loose.still = Math.abs(loose.vx) + Math.abs(loose.vy) + Math.abs(loose.spin) < .7 ? loose.still + STEP : 0;
    up.set(-Math.sin(loose.angle), Math.cos(loose.angle), 0);
    p[3].set(loose.x, loose.y, loose.z).addScaledVector(up, MIDDLE);
    p[4].copy(p[3]).addScaledVector(up, -REACH);
    b[3].copy(p[3]);
    b[4].copy(p[4]);
    if (loose.still > .75 || loose.age > 4) { loose.state = 'fetch'; loose.age = 0; }
  };

  const pull = (a: THREE.Vector3, b: THREE.Vector3, wa: number, wb: number, length: number, rope: boolean, give: number) => {
    t1.subVectors(b, a);
    const now = t1.length();
    if (now < 1e-6 || (rope && now <= length)) return;
    t1.multiplyScalar((now - length) / now * give / (wa + wb));
    a.addScaledVector(t1, wa);
    b.addScaledVector(t1, -wb);
  };

  const simulate = (badge: Badge, time: number) => {
    const { points: p, before: b, loose } = badge;
    if (badge.slack > 0) {
      badge.slackAge += STEP / 1.5;
      badge.slack = badge.slackFrom * (1 - smooth(badge.slackAge));
    }
    const length = ropeOf(badge).length + badge.slack;
    const mine = held?.badge === badge;
    // At either end the swing dies down sooner, so the page never leaves mid-swing.
    const drag = Math.exp(-(mine ? 7 : 1.05 + 5 * ended) * STEP);
    const windX = (Math.sin(time * .9 + badge.sway) * .7 + Math.sin(time * 2.1 + badge.sway * 2.3) * .3) * 2.6;
    const windZ = Math.sin(time * .7 + badge.sway * 1.6) * 2.4;
    const free = loose && loose.state !== 'hand' ? 3 : 5;
    for (let i = 1; i < free; i++) {
      t1.subVectors(p[i], b[i]).multiplyScalar(drag);
      b[i].copy(p[i]);
      p[i].add(t1);
      p[i].y -= GRAVITY * STEP * STEP;
      p[i].x += windX * STEP * STEP;
      p[i].z += windZ * STEP * STEP;
    }
    if (mine) {
      const s = held!.along;
      t2.lerpVectors(p[3], p[4], s);
      t3.subVectors(held!.target, t2).multiplyScalar(.16);
      p[3].addScaledVector(t3, 1.4 - s);
      p[4].addScaledVector(t3, .4 + s);
    }
    if (loose) {
      // The strap that is left, hanging on its own.
      t1.subVectors(badge.tail, badge.tailBefore).multiplyScalar(Math.exp(-1.6 * STEP));
      badge.tailBefore.copy(badge.tail);
      badge.tail.add(t1);
      badge.tail.y -= GRAVITY * STEP * STEP;
      badge.tail.x += windX * STEP * STEP;
      let rope = length;
      if (loose.state === 'fetch') {
        loose.age += STEP;
        t2.copy(p[3]).addScaledVector(upOf(badge, up), .62);
        rope = Math.max(length, p[0].distanceTo(t2) * 1.02);
        badge.tail.lerp(t2, .0006 + .03 * smooth((loose.age - .15) / 1.1));
        if (loose.age > .5 && (badge.tail.distanceTo(t2) < .1 || loose.age > 1.6)) { mend(badge); return; }
      }
      loose.rope += (rope - loose.rope) * (1 - Math.exp(-(loose.state === 'fetch' ? 5 : 13) * STEP));
      for (let n = 0; n < 7; n++) {
        pull(p[0], p[1], 0, 1, loose.rope / 3, true, .85);
        pull(p[1], p[2], 1, 1, loose.rope / 3, true, .85);
        pull(p[2], badge.tail, 1, 1, loose.rope / 3, true, .85);
        if (loose.state === 'hand') pull(p[3], p[4], .5, 1, REACH, false, 1);
      }
      if (loose.state === 'body') tumble(badge);
      badge.spin += (34 * (badge.face - badge.turn) - 3.4 * badge.spin) * STEP;
      badge.turn += badge.spin * STEP;
      return;
    }
    const give = mine ? .10 : .85;
    for (let n = 0; n < 7; n++) {
      pull(p[0], p[1], 0, 1, length / 3, true, give);
      pull(p[1], p[2], 1, 1, length / 3, true, give);
      pull(p[2], p[3], 1, .22, length / 3, true, give);
      pull(p[3], p[4], .5, 1, REACH, false, 1);
    }
    if (badge.slack > 0) {
      // On its way up again the card still drags over the floor instead of sinking into it.
      const low = p[3].y + (p[4].y - p[3].y) * (CARD_H - .3) / REACH;
      if (low < FLOOR) p[4].y += (FLOOR - low) * .5;
    }
    badge.tension = mine && badge === middle() ? clamp((p[0].distanceTo(p[3]) / length - 1.1) / .5) : badge.tension * Math.exp(-14 * STEP);
    if (mine && badge.tension > .55 && !held!.warned) { held!.warned = true; events.onStory('strain'); }
    badge.overdue = mine && badge.tension >= 1 ? badge.overdue + STEP : 0;
    if (badge.overdue > .07) { tear(badge); return; }
    const push = (p[4].x - b[4].x) / STEP;
    badge.spin += (34 * (badge.face - badge.turn) - 3.4 * badge.spin + push * .22 + Math.sin(time * .8 + badge.sway) * 1.6) * STEP;
    badge.turn += badge.spin * STEP;
  };

  // ---- tape ----
  const TAPE_FRAMES = 9, TAPE_SPAN = .42;
  const frames = Array.from({ length: TAPE_FRAMES }, () => ({ at: new THREE.Vector3(), side: new THREE.Vector3(), out: new THREE.Vector3() }));
  const EDGE = Math.PI * .03;
  const TAPE_LONG = TAPE_END * 2 + TAPE_HALF * 4 + EDGE;
  /** Across, out of the strap, and the direction the strip is heading, `x` along the strip. */
  const spot = { a: 0, n: 0, da: 0, dn: 0 };
  const along = (x: number, off: number, lift: number) => {
    const cos = Math.cos(lift), sin = Math.sin(lift);
    if (x < TAPE_END) {
      const r = TAPE_END - x;
      spot.a = TAPE_HALF + r * cos; spot.n = off + r * sin; spot.da = -cos; spot.dn = -sin;
    } else if ((x -= TAPE_END) < TAPE_HALF * 2) {
      spot.a = TAPE_HALF - x; spot.n = off; spot.da = -1; spot.dn = 0;
    } else if ((x -= TAPE_HALF * 2) < EDGE) {
      const turn = x / EDGE * Math.PI;
      spot.a = -TAPE_HALF - Math.sin(turn) * .03; spot.n = off * Math.cos(turn); spot.da = -Math.cos(turn); spot.dn = -Math.sin(turn);
    } else if ((x -= EDGE) < TAPE_HALF * 2) {
      spot.a = x - TAPE_HALF; spot.n = -off; spot.da = 1; spot.dn = 0;
    } else {
      const r = x - TAPE_HALF * 2;
      spot.a = TAPE_HALF + r * cos; spot.n = -off - r * sin; spot.da = cos; spot.dn = -sin;
    }
  };
  /** Lays every strip on the strap. `end` is where the strap meets the clip; `right` and `up` are the card's. */
  const layTape = (badge: Badge, end: THREE.Vector3, turn: number, long: number, time: number, dt: number) => {
    if (!badge.tapes[0].visible) return;
    const { points: p, loose } = badge;
    // Loose ends lag behind a turn, stream after a swing, then settle.
    const push = loose?.state === 'body' ? loose.vx * .5 + loose.spin * 1.4 : (p[3].x - badge.before[3].x) / STEP * .5;
    for (let t = dt; t > 0; t -= .008) {
      const h = Math.min(t, .008);
      badge.flapSpeed += (-150 * badge.flap - 9 * badge.flapSpeed + badge.spin * 26 + push * 9) * h;
      badge.flap = clamp(badge.flap + badge.flapSpeed * h, -1.5, 1.5);
    }
    const pulled = badge.tension;
    for (let i = 0; i < TAPE_FRAMES; i++) {
      const l = (i / (TAPE_FRAMES - 1) * 2 - 1) * TAPE_SPAN, high = TAPE_AT + l, { at, side, out } = frames[i];
      if (loose || high <= 0) {
        // Ripped, it stays on the card's half of the strap.
        at.copy(p[3]).addScaledVector(up, .5 + high);
        side.copy(right);
        out.copy(up);
      } else {
        const s = Math.max(0, 1 - high / long), q = 1 - s;
        const c0 = q * q * q, c1 = 3 * q * q * s, c2 = 3 * q * s * s, c3 = s * s * s;
        at.set(0, 0, 0).addScaledVector(p[0], c0).addScaledVector(p[1], c1).addScaledVector(p[2], c2).addScaledVector(end, c3);
        side.set(Math.cos(turn * s * s), 0, -Math.sin(turn * s * s)).lerp(right, s * s * s).normalize();
        out.set(0, 0, 0).addScaledVector(p[0], -q * q).addScaledVector(p[1], q * q - 2 * q * s).addScaledVector(p[2], 2 * q * s - s * s).addScaledVector(end, s * s).negate().normalize();
      }
      out.crossVectors(side, out).normalize();
    }
    badge.tapes.forEach((tape, n) => {
      if (!tape.visible) return;
      const goal = loose ? RIPPED : 1;
      badge.winds[n] = still ? goal : badge.winds[n] > goal ? Math.max(goal, badge.winds[n] - dt * 5) : Math.min(goal, badge.winds[n] + dt / 1.15);
      const w = badge.winds[n], wound = (w < .5 ? 4 * w * w * w : 1 - (2 - 2 * w) ** 3 / 2) * TAPE_LONG;
      const arriving = loose ? 0 : (1 - smooth(w / .22)) * 1.1;
      const [lean, hand, shift, off] = LAY[n];
      const place = tape.geometry.getAttribute('position') as THREE.BufferAttribute;
      const breeze = still ? 0 : Math.sin(time * 3.1 + n * 2 + badge.sway) * .1;
      for (let i = 0; i < TAPE_STEPS; i++) {
        const x = i / (TAPE_STEPS - 1) * TAPE_LONG, back = x > TAPE_LONG / 2 ? -1 : 1;
        along(Math.min(x, wound), off, clamp(.34 + breeze + (badge.flap + pulled * .4) * back * hand, -.12, 1.5));
        const rest = Math.max(0, x - wound);
        // What is not stuck down yet flies straight on from the last point, waving.
        const wave = still ? 0 : Math.sin(time * 11 - rest * 7 + n) * .09 * rest + badge.flap * .5 * rest * rest;
        const a = (spot.a + spot.da * rest) * hand, out = spot.n + spot.dn * rest + (rest ? wave : 0) + arriving;
        const crease = Math.sin(x * 41 + n * 5) * .003;
        for (let r = 0; r < TAPE_ROWS; r++) {
          const v = r / (TAPE_ROWS - 1) - .5;
          const l = shift + v * TAPE_WIDE * (1 + pulled * .7) + a * lean - rest * rest * .35 + pulled * .05;
          const f = clamp((l / TAPE_SPAN + 1) / 2) * (TAPE_FRAMES - 1), j = Math.min(TAPE_FRAMES - 2, Math.floor(f)), m = f - j;
          const A = frames[j], B = frames[j + 1];
          const wide = a * (1 - pulled * .12), deep = out + crease * (1 - 4 * v * v) * Math.sign(out || 1);
          place.setXYZ(i * TAPE_ROWS + r,
            A.at.x + (B.at.x - A.at.x) * m + (A.side.x + (B.side.x - A.side.x) * m) * wide + (A.out.x + (B.out.x - A.out.x) * m) * deep,
            A.at.y + (B.at.y - A.at.y) * m + (A.side.y + (B.side.y - A.side.y) * m) * wide + (A.out.y + (B.out.y - A.out.y) * m) * deep,
            A.at.z + (B.at.z - A.at.z) * m + (A.side.z + (B.side.z - A.side.z) * m) * wide + (A.out.z + (B.out.z - A.out.z) * m) * deep);
        }
      }
      place.needsUpdate = true;
      tape.geometry.computeVertexNormals();
    });
  };

  const pose = (badge: Badge, time: number, dt: number) => {
    const { points: p, group, band, shadow } = badge;
    const u = badge.k - pos;
    up.subVectors(p[3], p[4]).normalize();
    // Holds at any angle, upside down included.
    right.set(up.y, -up.x, 0).normalize();
    forward.crossVectors(right, up);
    const turn = badge.turn - clamp(u, -1.4, 1.4) * .42;
    t1.copy(right).multiplyScalar(Math.cos(turn)).addScaledVector(forward, -Math.sin(turn));
    forward.crossVectors(t1, up);
    right.copy(t1);
    basis.makeBasis(right, up, forward);
    group.quaternion.setFromRotationMatrix(basis);
    group.position.copy(p[3]);
    // A strap near its limit makes the card tremble.
    const shiver = badge.tension * badge.tension * .035;
    if (shiver > .001 && !still) { group.position.x += (Math.random() - .5) * shiver; group.position.y += (Math.random() - .5) * shiver; }
    shadow.position.copy(p[3]).addScaledVector(up, -CARD_H * .44);
    shadow.position.x += .38; shadow.position.y -= .5; shadow.position.z -= 1.3;
    shadow.rotation.z = Math.atan2(-up.x, up.y);
    shadow.scale.x = .35 + .65 * Math.abs(Math.cos(turn));
    shadow.material.opacity = .24 * (1 - .6 * smooth(Math.abs(u)));

    // The strap: a smooth curve through its points, turning from flat to the angle of the card.
    const { loose } = badge;
    if (loose) t3.copy(badge.tail); else t3.copy(p[3]).addScaledVector(up, .5);
    const position = band.geometry.getAttribute('position') as THREE.BufferAttribute;
    const normal = band.geometry.getAttribute('normal') as THREE.BufferAttribute;
    const print = band.geometry.getAttribute('uv') as THREE.BufferAttribute;
    const long = p[0].distanceTo(p[1]) + p[1].distanceTo(p[2]) + p[2].distanceTo(t3);
    for (let i = 0; i < RIBBON; i++) {
      const s = i / (RIBBON - 1), q = 1 - s;
      // A cubic through the ends, led by the two loose points between them.
      const c0 = q * q * q, c1 = 3 * q * q * s, c2 = 3 * q * s * s, c3 = s * s * s;
      const x = p[0].x * c0 + p[1].x * c1 + p[2].x * c2 + t3.x * c3;
      const y = p[0].y * c0 + p[1].y * c1 + p[2].y * c2 + t3.y * c3;
      const z = p[0].z * c0 + p[1].z * c1 + p[2].z * c2 + t3.z * c3;
      const angle = loose ? 0 : turn * s * s;
      across.set(Math.cos(angle), 0, -Math.sin(angle)).lerp(right, loose ? 0 : s * s * s).normalize().multiplyScalar(STRAP_W / 2 * (1 - .55 * badge.tension * Math.sin(Math.PI * s)));
      position.setXYZ(i * 2, x - across.x, y - across.y, z - across.z);
      position.setXYZ(i * 2 + 1, x + across.x, y + across.y, z + across.z);
      normal.setXYZ(i * 2, Math.sin(angle), 0, Math.cos(angle));
      normal.setXYZ(i * 2 + 1, Math.sin(angle), 0, Math.cos(angle));
      print.setXY(i * 2, 0, q * long / 2.72);
      print.setXY(i * 2 + 1, 1, q * long / 2.72);
    }
    if (loose) {
      badge.fray.position.copy(t3);
      badge.fray.rotation.z = Math.atan2(t3.x - p[2].x, p[2].y - t3.y);
    }
    layTape(badge, t3, turn, long, time, dt);
    position.needsUpdate = normal.needsUpdate = print.needsUpdate = true;
  };

  const middle = () => badges.reduce((best, b) => Math.abs(b.k - pos) < Math.abs(best.k - pos) ? b : best);

  const draw = (now: number) => {
    request = 0;
    if (!alive || !near || document.hidden) { last = 0; return; }
    const dt = last ? Math.min(.04, (now - last) / 1000) : 1 / 60;
    last = now;
    const time = now / 1000;
    open += (wanted - open) * (1 - Math.exp(-dt * 7));
    if (Math.abs(wanted - open) > .3) open = wanted - Math.sign(wanted - open) * .3;
    // The scroll itself places the line, the same way down as up. A little softness hides the steps of a wheel.
    const exact = linger(scrolled);
    const goalFull = now - movedAt > SETTLE ? Math.round(scrolled) : exact;
    const omega = 9, gap = pos - goalFull, k = (speed + omega * gap) * dt, fall = Math.exp(-omega * dt);
    pos = goalFull + (gap + k) * fall;
    speed = (speed - omega * k) * fall;
    // That softness has a limit, and none is left once the first or last person has the stage:
    // whatever the speed, they are in place before the page can move on.
    const loose = LAG * (1 - ended), late = exact - pos;
    if (ended > 0 || now - movedAt <= SETTLE) {
      const most = loose + Math.max(0, Math.abs(late) - loose) * Math.exp(-dt * 25) * (1 - ended);
      if (Math.abs(late) > most) pos = exact - Math.sign(late) * most;
    }

    const centre = Math.round(pos);
    for (let j = -3; j <= 3; j++) {
      const badge = badges[mod(centre + j, POOL)];
      if (badge.k !== centre + j) dress(badge, centre + j);
    }
    const now_ = mod(centre, count);
    if (now_ !== person) {
      person = now_;
      events.onPerson(person);
    }
    // A card turned while still arriving stays turned; one left behind turns back.
    if (flipped && centre !== flippedK && Math.round(scrolled) !== flippedK) {
      flipped = false;
      badges.forEach(b => { b.face = 0; });
      events.onFlip(false);
    }

    const between = Math.abs(pos - centre) > (passing ? .16 : .22) || Math.abs(goalFull - pos) > .75;
    if (between !== passing) { passing = between; events.onPassing(passing); }

    for (const badge of badges) {
      t2.copy(badge.slot);
      const oldTop = ropeOf(badge).top;
      hang(badge.k - pos, badge.slot);
      // Before the entrance everybody waits above the screen.
      const wait = 1 - clamp(open * 1.5 - Math.abs(badge.k - pos) * .16);
      badge.slot.y += wait * wait * 9 * (FAR - badge.slot.z) / FAR;
      const { top } = ropeOf(badge);
      // Straps and cards ride with the line; only the rest of the push reaches them as a swing.
      const carry = held?.badge === badge || badge.loose ? 0 : .9 + .08 * smooth(Math.abs(speed) / 7) * (1 - ended) + .1 * ended;
      const dx = badge.slot.x - t2.x, dy = badge.slot.y - t2.y, dz = badge.slot.z - t2.z;
      for (let i = 1; i < 5; i++) {
        const side = i < 3 ? (top - oldTop) * (1 - i / 3) + dy * i / 3 : dy;
        badge.points[i].x += dx * carry; badge.before[i].x += dx * carry;
        badge.points[i].y += side; badge.before[i].y += side;
        badge.points[i].z += dz * .97; badge.before[i].z += dz * .97;
      }
      if (badge.loose) {
        badge.tail.x += dx * carry; badge.tailBefore.x += dx * carry;
        // Somebody scrolled on: no time for the whole rescue.
        if (held?.badge !== badge && Math.round(scrolled) !== badge.k) mend(badge, true);
      }
      badge.points[0].set(badge.slot.x, top, badge.slot.z);
    }
    spare += dt;
    while (spare >= STEP) {
      spare -= STEP;
      for (const badge of badges) simulate(badge, time);
    }
    badges.forEach(badge => pose(badge, time, dt));
    moveScraps(dt);
    jolt *= Math.exp(-9 * dt);
    camera.position.y = jolt > .001 ? Math.sin(time * 75) * jolt : 0;
    renderer.render(scene, camera);
    request = requestAnimationFrame(draw);
  };
  const wake = () => { if (!request && near && alive) request = requestAnimationFrame(draw); };

  // ---- hands ----
  const aim = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    mouse.set((x - box.left) / box.width * 2 - 1, 1 - (y - box.top) / box.height * 2);
    ray.setFromCamera(mouse, camera);
  };
  const find = (x: number, y: number) => {
    aim(x, y);
    let best: { badge: Badge; point: THREE.Vector3; distance: number } | null = null;
    for (const badge of badges) {
      if (!badge.group.visible) continue;
      badge.group.updateMatrixWorld();
      const hit = ray.intersectObject(badge.group.children[0], false)[0];
      if (hit && (!best || hit.distance < best.distance)) best = { badge, point: hit.point, distance: hit.distance };
    }
    return best;
  };
  /** The link under a point on the back of the middle badge. */
  const linkAt = (hit: { badge: Badge; point: THREE.Vector3 }) => {
    if (!flipped || hit.badge.k !== flippedK) return undefined;
    const p = hit.badge.group.worldToLocal(t3.copy(hit.point));
    if (p.z > 0) return undefined;
    const x = (.5 - p.x / CARD_W) * ART_W, y = (.3 - p.y) / CARD_H * ART_H;
    return links.find(l => x > l.x && x < l.x + l.w && y > l.y && y < l.y + l.h);
  };
  const flip = (badge = badges.find(b => b.k === Math.round(scrolled)) ?? middle()) => {
    flipped = !(flipped && flippedK === badge.k);
    if (flipped) {
      badges.forEach(b => { b.face = 0; });
      flippedK = badge.k;
      const i = mod(badge.k, count);
      links = drawBack(backArt, members[i], i, lineFor(members[i], i));
      backPicture.needsUpdate = true;
    }
    badge.face = flipped ? Math.PI : 0;
    badge.spin += flipped ? 5 : -5;
    events.onFlip(flipped);
    wake();
  };

  const lost = (e: Event) => { e.preventDefault(); events.onLost(); };
  canvas.addEventListener('webglcontextlost', lost);
  document.addEventListener('visibilitychange', wake);

  return {
    resize(w: number, h: number) {
      width = Math.max(1, w); height = Math.max(1, h);
      aspect = width / height;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3_400_000 / (width * height))));
      renderer.setSize(width, height, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      badges.forEach(b => { if (!Number.isNaN(b.k)) dress(b, b.k); });
      wake();
    },
    /** `at` counts people scrolled past, beyond the last (or before the first) too; `shown` runs 0 to 1 as the badges drop in. */
    scroll(at: number, shown: number) {
      const place = clamp(at, 0, count - 1);
      ended = clamp(Math.abs(at - place));
      if (place !== scrolled) movedAt = performance.now();
      scrolled = place; wanted = shown; wake();
    },
    sight(yes: boolean) { near = yes; if (yes) wake(); },
    async load() {
      await Promise.all([document.fonts.load("800 40px 'Bricolage Grotesque'"), document.fonts.load("600 40px 'DM Sans'"), document.fonts.load("600 24px 'JetBrains Mono'")]).catch(() => {});
      straps.forEach((strap, i) => { strap.map!.image = drawStrap(TONES[i]); strap.map!.needsUpdate = true; });
      for (const [i, member] of members.entries()) {
        const image = new Image();
        image.decoding = 'async';
        let photo: HTMLImageElement | null = image;
        try { if (!member.image) throw 0; image.src = member.image; await image.decode(); } catch { photo = null; }
        if (!alive) return;
        const face = picture(drawFront(member, i, photo));
        renderer.initTexture(face);
        faces[i] = face;
        badges.forEach(b => {
          if (mod(b.k, count) !== i) return;
          b.front.map = face; b.front.color.set('#FFFFFF'); b.front.needsUpdate = true;
        });
        await new Promise(done => setTimeout(done, 30));
      }
    },
    warm() { renderer.compile(scene, camera); },
    flip() { flip(); },
    down(x: number, y: number) {
      const hit = find(x, y);
      if (!hit) return false;
      const p = hit.badge.points;
      const along = clamp(t1.subVectors(hit.point, p[3]).dot(t2.subVectors(p[4], p[3])) / t2.lengthSq(), 0, 1.4);
      held = { badge: hit.badge, along, offset: new THREE.Vector3(), target: hit.point.clone(), from: [x, y], at: performance.now(), moved: 0, warned: false };
      if (hit.badge.loose) hit.badge.loose.state = 'hand';
      camera.getWorldDirection(t1);
      plane.setFromNormalAndCoplanarPoint(t1, hit.point);
      t2.lerpVectors(p[3], p[4], along);
      held.target.copy(t2);
      held.offset.subVectors(hit.point, t2);
      return true;
    },
    move(x: number, y: number) {
      if (!held) { const hit = find(x, y); return !hit ? '' : linkAt(hit) || hit.badge !== middle() ? 'pointer' : 'grab'; }
      const before = held.moved;
      held.moved = Math.max(before, Math.hypot(x - held.from[0], y - held.from[1]));
      if (before <= 8 && held.moved > 8) events.onGrab();
      aim(x, y);
      if (ray.ray.intersectPlane(plane, t1)) held.target.copy(t1).sub(held.offset);
      return 'grabbing';
    },
    release(cancelled = false) {
      if (!held) return;
      const { badge, moved, from } = held;
      held = null;
      if (badge.loose) letGo(badge);
      if (moved <= 8) {
        if (cancelled) return;
        const hit = find(from[0], from[1]);
        const link = hit && linkAt(hit);
        if (link) events.onLink(link.url);
        else if (badge.loose) { badge.loose.state = 'fetch'; badge.loose.age = 0; }
        else if (badge.k === Math.round(scrolled)) flip(badge);
        else events.onGo(mod(badge.k, count));
        return;
      }
      if (badge.loose) return;
      const v = t1.subVectors(badge.points[4], badge.before[4]).length() / STEP;
      // A very hard throw still lands on the screen.
      if (v > 46) badge.points.forEach((p, i) => { if (i) badge.before[i].lerpVectors(p, badge.before[i], 46 / v); });
      events.onRelease(v > 9);
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(request);
      canvas.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', wake);
      badges.forEach(b => { b.front.dispose(); b.band.geometry.dispose(); b.tapes.forEach(t => t.geometry.dispose()); b.shadow.material.dispose(); });
      faces.forEach(f => f?.dispose());
      shared.forEach(s => s.dispose());
      scraps.dispose();
      renderer.dispose();
    },
  };
}
export type BadgeScene = ReturnType<typeof createBadgeScene>;
