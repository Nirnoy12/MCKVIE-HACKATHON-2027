import * as THREE from 'three';
import { STATES } from './characterActivities';

type V = [number, number, number];
type Leg = [number, number, number]; // thigh forward, thigh outward, knee bend (radians)
interface Frame { l: V; r: V; legs: [Leg, Leg]; x?: number; lift?: number; lean?: number; twist?: number; roll?: number; nod?: number; hipTurn?: number }
const BPS = 2; // beats per second
const { sin, abs, max, floor, exp, PI } = Math;
const up = (v: number) => max(0, v);
const L = (x: number, y: number, z: number): V => [x, y, z]; // hand on +x
const R = (x: number, y: number, z: number): V => [-x, y, z]; // mirrored
const bend = (a: number, out = 0): [Leg, Leg] => [[a, out, a * 2], [a, out, a * 2]];
const tap = (w: number, size = 0.5): [Leg, Leg] => [[up(w) * size, 0, up(w) * size * 2], [up(-w) * size, 0, up(-w) * size * 2]];

export const MOTIONS: Record<string, (b: number) => Frame> = {
  hiphop: (b) => { const w = sin(b * PI); return { l: L(0.3 + 0.15 * up(w), 0.95 + 0.4 * up(w), 0.4), r: R(0.3 + 0.15 * up(-w), 0.95 + 0.4 * up(-w), 0.4), legs: bend(0.2 + 0.2 * abs(w), 0.12), lean: 0.15, twist: 0.35 * sin(b * PI / 2), nod: 0.2 * abs(w) }; },
  disco: (b) => { const a = floor(b) % 2 === 0; return { l: a ? L(0.65, 1.65, 0.15) : L(0.1, 0.75, 0.4), r: a ? R(0.1, 0.75, 0.4) : R(0.65, 1.65, 0.15), legs: [[0, a ? 0.2 : 0, 0], [0, a ? 0 : 0.2, 0]], x: a ? 0.07 : -0.07, roll: a ? -0.12 : 0.12 }; },
  robot: (b) => { const n = floor(b * 2) % 4; return { l: L(0.5, n < 2 ? 1.45 : 0.9, 0.2), r: R(0.5, n === 1 || n === 2 ? 1.45 : 0.9, 0.2), legs: bend(0), twist: [-0.4, 0, 0.4, 0][n], nod: n === 3 ? 0.25 : 0 }; },
  shuffle: (b) => { const w = sin(b * PI * 2); return { l: L(0.45, 0.95 + 0.15 * w, 0.25), r: R(0.45, 0.95 - 0.15 * w, 0.25), legs: tap(w, 0.7), x: 0.12 * sin(b * PI / 2), lean: 0.1 }; },
  popping: (b) => { const pop = exp(-7 * (b % 1)); const d = floor(b) % 2 ? 1 : -1; return { l: L(0.5, 1.15 + d * 0.2, 0.3), r: R(0.5, 1.15 - d * 0.2, 0.3), legs: bend(0.25 * pop), roll: d * 0.2 * pop, lean: -0.2 * pop, nod: 0.25 * pop }; },
  bollywood: (b) => { const w = sin(b * PI); return { l: L(0.45 + 0.12 * w, 1.6, 0.2 + 0.1 * sin(b * PI * 4)), r: R(0.55, 1.2 + 0.2 * w, 0.3), legs: [[0.3 * up(w), 0, 0.6 * up(w)], [0, 0.05, 0]], x: 0.09 * w, roll: -0.15 * w, hipTurn: 0.25 * w }; },
  sideStep: (b) => { const w = sin(b * PI / 2); return { l: L(0.45, 1 + 0.25 * sin(b * PI), 0.35), r: R(0.45, 1 - 0.25 * sin(b * PI), 0.35), legs: [[0, 0.3 * up(w), 0], [0, 0.3 * up(-w), 0]], x: 0.2 * w }; },
  bodyWave: (b) => ({ l: L(0.55, 1.1 + 0.2 * sin(b * PI - 1.5), 0.2), r: R(0.55, 1.1 + 0.2 * sin(b * PI - 1.5), 0.2), legs: bend(0.3 * up(sin(b * PI - 2.4))), lean: 0.3 * sin(b * PI), nod: 0.3 * sin(b * PI + 1.2) }),
  headBob: (b) => ({ l: L(0.42, 0.65, 0.05), r: R(0.42, 0.65, 0.05), legs: bend(0.08 * abs(sin(b * PI))), nod: 0.3 * abs(sin(b * PI)) }),
  funnyDance: (b) => { const w = sin(b * PI * 1.5); return { l: L(0.45 + 0.2 * w, 1.2 + 0.45 * w, 0.3), r: R(0.45 - 0.2 * w, 1.2 - 0.45 * w, 0.3), legs: [[0, 0.3 * up(w), 0.4 * up(-w)], [0, 0.3 * up(-w), 0.4 * up(w)]], roll: 0.3 * w, x: 0.1 * w }; },
  victoryDance: (b) => { const w = abs(sin(b * PI)); return { l: L(0.55, 1.55 + 0.1 * w, 0.1), r: R(0.55, 1.55 + 0.1 * w, 0.1), legs: bend(0.3 * (1 - w)), lift: 0.15 * w, twist: 0.3 * sin(b * PI / 2) }; },
  squats: (b) => { const a = 0.5 * (1 - Math.cos(b * PI / 1.5)); return { l: L(0.2, 1.15, 0.5), r: R(0.2, 1.15, 0.5), legs: bend(a), lean: 0.35 * a }; },
  lunges: (b) => { const w = sin(b * PI / 2); const f = (v: number, o: number): Leg => [v - o * 0.4, 0, v * 1.2 + o * 0.6]; return { l: L(0.4, 0.75, 0.1), r: R(0.4, 0.75, 0.1), legs: [f(up(w) * 0.9, up(-w)), f(up(-w) * 0.9, up(w))] }; },
  jumpingJacks: (b) => { const o = up(sin(b * PI)); return { l: L(0.45 + 0.1 * o, 0.65 + o, 0.05), r: R(0.45 + 0.1 * o, 0.65 + o, 0.05), legs: [[0, 0.4 * o, 0], [0, 0.4 * o, 0]], lift: 0.1 * abs(sin(b * PI * 2)) }; },
  boxing: (b) => { const w = sin(b * PI * 1.5); return { l: L(0.18, 1.2, 0.3 + 0.28 * up(w)), r: R(0.18, 1.2, 0.3 + 0.28 * up(-w)), legs: bend(0.22, 0.15), twist: -0.35 * w, lean: 0.12 }; },
  shadowBoxing: (b) => ({ ...MOTIONS.boxing(b * 1.3), x: 0.18 * sin(b * PI / 3) }),
  shoulderPress: (b) => { const u = 0.5 * (1 - Math.cos(b * PI)); return { l: L(0.45, 1.15 + 0.5 * u, 0.15), r: R(0.45, 1.15 + 0.5 * u, 0.15), legs: bend(0.05, 0.1) }; },
  sideChest: () => ({ l: L(0.05, 1.05, 0.42), r: R(0.12, 1.0, 0.4), legs: [[0.3, 0, 0.6], [0, 0.05, 0]], hipTurn: 1.2, lean: -0.1 }),
  tricepsPose: () => ({ l: L(0.3, 0.8, -0.3), r: R(0.3, 0.8, -0.3), legs: bend(0, 0.15), hipTurn: -0.9, lean: -0.08 }),
  frontPose: (b) => ({ l: L(0.42, 1.42, 0.05), r: R(0.42, 1.42, 0.05), legs: bend(0.1, 0.2), lean: -0.12 + 0.03 * sin(b * PI * 4) }),
  failedWorkout: (b) => { const s = 0.03 * sin(b * PI * 8); const q = (b % 6) / 6; return { l: L(0.3 + s, q < 0.7 ? 0.7 + q * 0.4 : 0.6, 0.4), r: R(0.3 - s, q < 0.7 ? 0.7 + q * 0.4 : 0.6, 0.4), legs: bend(q < 0.7 ? 0.5 : 0.8, 0.15), lean: q < 0.7 ? -0.15 : 0.5, nod: q < 0.7 ? -0.2 : 0.4 }; },
};
const ROUTINE = ['hiphop', 'disco', 'popping', 'shuffle', 'bodyWave', 'bollywood', 'sideStep'];
MOTIONS.freestyle = (b) => MOTIONS[ROUTINE[floor(b / 4) % ROUTINE.length]](b);

// Arm keyframes for jumps and flips: wind up, throw, tuck, open, land
export const phase = { k: 0 };
const KEYS: [number, V][] = [[0, [0.42, 0.62, 0]], [0.16, [0.42, 0.8, -0.3]], [0.3, [0.45, 1.6, 0.1]], [0.55, [0.2, 0.95, 0.42]], [0.75, [0.55, 1.3, 0.2]], [0.86, [0.4, 1.0, 0.45]], [1, [0.42, 0.62, 0]]];
const stuntHand = (side: number) => (): V => {
  const i = max(1, KEYS.findIndex(([at]) => at >= phase.k));
  const [a, p] = KEYS[i - 1];
  const [z, q] = KEYS[i];
  const u = THREE.MathUtils.smoothstep(phase.k, a, z);
  return [side * (p[0] + (q[0] - p[0]) * u), p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];
};
STATES.stuntArms = { l: stuntHand(1), r: stuntHand(-1) };
for (const [name, motion] of Object.entries(MOTIONS)) {
  STATES[name] = { l: (t: number) => motion(t * BPS).l, r: (t: number) => motion(t * BPS).r };
}

// The only place that moves hips, torso twist and legs (arms are solved by the actor)
export function applyBody(bones: THREE.Bone[], name: string, t: number, stunt: { crouch: number; tuck: number; stride: number; lift: number }) {
  const [hips, chest, head] = bones;
  hips.position.x = 0;
  hips.rotation.set(0, 0, 0);
  chest.rotation.y = chest.rotation.z = 0;
  for (const i of [7, 9]) bones[i].rotation.y = bones[i].rotation.z = 0;
  if (STATES[name]?.sit) return;
  const f = MOTIONS[name]?.(t * BPS);
  const { crouch, tuck, stride, lift } = stunt;
  const fwd = crouch * 0.6 + tuck * 1.4;
  const knee = crouch * 1.2 + tuck * 1.8;
  const legs: [Leg, Leg] = f?.legs ?? [[fwd + stride, 0, knee], [fwd - stride + lift * 1.2, 0, knee + lift * 1.4]];
  legs.forEach(([a, out, k], side) => {
    const i = side ? 9 : 7;
    bones[i].rotation.x = -a;
    bones[i].rotation.z = side ? -out : out;
    bones[i + 1].rotation.x = k;
  });
  if (!f) {
    if (crouch) hips.position.y -= 0.12 * crouch;
    return;
  }
  // keep the lower foot on the floor
  const reach = legs.map(([a, out, k]) => Math.cos(out) * (0.24 * Math.cos(a) + 0.43 * Math.cos(k - a) + max(0.34 * sin(k - a), -0.16 * sin(k - a))));
  hips.position.y = max(...reach) + (f.lift ?? 0);
  hips.position.x = f.x ?? 0;
  hips.rotation.y = f.hipTurn ?? 0;
  chest.rotation.set(f.lean ?? 0, f.twist ?? 0, f.roll ?? 0);
  head.rotation.x = f.nod ?? 0;
}
