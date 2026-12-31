import * as THREE from 'three';

/**
 * What makes the mascot feel alive: eyes that look, blink and smile, a body that
 * floats and trails behind its own movement. One state, shared by both models.
 */

type Stroke = [number, number, number, number];
/** Seven strokes per eye, so any look can turn into any other one stroke at a time. */
type Look = Stroke[];

const path = (points: [number, number][]): Look =>
  points.slice(1).map((p, i) => [points[i][0], points[i][1], p[0], p[1]]);
const curve = (rise: number, y: number, wide = 0.42): Look =>
  path([-1, -0.6, -0.2, 0.2, 0.6, 1].map((x) => [x * wide, y + rise * (1 - x * x)]));

/** </> */
const CODE: Look = [
  [-0.26, 0.24, -0.52, 0],
  [-0.52, 0, -0.26, -0.24],
  [0.09, 0.32, -0.09, -0.32],
  [0.26, 0.24, 0.52, 0],
  [0.52, 0, 0.26, -0.24],
];
const ASLEEP = curve(-0.2, 0);
const SHUT = curve(-0.05, -0.04, 0.46);
const HAPPY = curve(0.36, -0.14, 0.4);

// The seven bars of a clock digit: top, right pair, bottom, left pair, middle
const BARS: Look = [
  [-0.3, 0.5, 0.3, 0.5],
  [0.3, 0.5, 0.3, 0],
  [0.3, 0, 0.3, -0.5],
  [-0.3, -0.5, 0.3, -0.5],
  [-0.3, 0, -0.3, -0.5],
  [-0.3, 0.5, -0.3, 0],
  [-0.3, 0, 0.3, 0],
];
const DIGITS = ['012345', '12', '01643', '01623', '5612', '05623', '054326', '012', '0123456', '650123'].map((on): Look =>
  // An unlit bar hides behind a lit one.
  BARS.map((bar, i) => (on.includes(String(i)) ? bar : BARS[Number(on[i % on.length])]))
);

const BLINK = 0.2;
export const CHEER = 1.3;

class Spring {
  v = 0;
  constructor(
    private stiff: number,
    private damp: number,
    public x = 0
  ) {}
  to(goal: number, dt: number) {
    this.v += ((goal - this.x) * this.stiff - this.v * this.damp) * dt;
    this.x += this.v * dt;
    return this.x;
  }
}

export interface Senses {
  time: number;
  /** Where the cursor is, -1 to 1 from the middle of the screen */
  look: { x: number; y: number };
  /** Seconds since the cursor last moved */
  quiet: number;
  /** Seconds since the visitor last touched the mascot */
  cheer: number;
  /** Scroll speed in screens per second */
  speed: number;
  /** Where the mascot stands on screen, -1 to 1 */
  at: { x: number; y: number };
  dozy: boolean;
  still?: boolean;
  /** Seconds to show on the goggles, or nothing for his own eyes */
  count?: number;
}

export function createLife() {
  const strokes = Array.from({ length: 14 }, () => new THREE.Vector4());
  const gaze = new THREE.Vector2();
  const eyeX = new Spring(190, 24);
  const eyeY = new Spring(190, 24);
  const headX = new Spring(38, 9);
  const headY = new Spring(38, 9);
  const drag = new Spring(46, 7);
  const tip = new Spring(70, 5.5);
  let last = 0;
  let sleep = 1;
  let nextBlink = 2;
  let before = 0;
  let ticked = 0;
  let counting = 0;
  let shown = 0;
  const bars = Array.from({ length: 14 }, (_, i) => [...DIGITS[0][i % 7]]);

  const state = {
    strokes,
    gaze,
    headX: 0,
    headY: 0,
    /** -1 to 1, how hard the scroll pulls on the loose parts */
    drag: 0,
    /** Hood tip, trailing the head */
    tip: 0,
    /** 1 fast asleep, 0 awake */
    sleep: 1,
    /** Bounce after a touch */
    bounce: 0,
    happy: 0,

    update(s: Senses) {
      // Small fixed steps keep the springs steady when a frame is late.
      let dt = Math.min(0.1, Math.max(0, s.time - last));
      last = s.time;

      const idle = s.quiet > 3.5;
      const wander = { x: Math.sin(s.time * 0.55) * 0.55, y: Math.sin(s.time * 0.37) * 0.28 };
      const reach = (v: number) => Math.max(-1, Math.min(1, v));
      const aim = idle || s.still ? wander : { x: reach(s.look.x - s.at.x), y: reach(s.look.y - s.at.y) };
      const nodding = s.dozy && s.quiet > 5 && s.cheer > 5;
      sleep += ((nodding ? 1 : 0) - sleep) * (1 - Math.exp(-dt * (nodding ? 1.4 : 7)));
      if (s.still) sleep = s.dozy ? 1 : 0;
      const awake = 1 - sleep;
      while (dt > 0) {
        const step = Math.min(dt, 1 / 120);
        eyeX.to(aim.x * awake, step);
        eyeY.to(aim.y * awake, step);
        headX.to(aim.x * awake, step);
        headY.to(aim.y * awake + 0.35 * sleep, step);
        drag.to(reach(s.speed * 0.55), step);
        tip.to((headX.x - before) * -14, step);
        before += (headX.x - before) * (1 - Math.exp(-step * 9));
        dt -= step;
      }

      if (s.time > nextBlink + BLINK)
        nextBlink = s.time + (Math.random() < 0.22 ? 0.1 : 1.8 + Math.random() * 2.8);
      const phase = (s.time - nextBlink) / BLINK;
      const blink = !s.still && phase > 0 && phase < 1 ? Math.pow(Math.sin(phase * Math.PI), 0.6) : 0;
      const t = s.cheer / CHEER;
      const happy = s.still || t >= 1 ? 0 : Math.min(1, t * 9, (1 - t) * 6);
      state.bounce = s.still || t >= 1 ? 0 : Math.sin(t * Math.PI * 3) * (1 - t);
      state.happy = happy;
      state.sleep = sleep;
      state.headX = headX.x;
      state.headY = headY.x;
      state.drag = drag.x;
      state.tip = Math.max(-0.5, Math.min(0.5, tip.x));

      const turn = s.still ? 1 : 1 - Math.exp(-(s.time - ticked) * 6);
      ticked = s.time;
      counting += ((s.count === undefined ? 0 : 1) - counting) * turn;
      if (s.count !== undefined) shown = s.count;
      const swap = 1 - Math.pow(1 - turn, 2.6);
      strokes.forEach((out, bar) => {
        const i = Math.min(bar % 7, 4);
        // His right lens stands on the left of the screen and shows the tens.
        const digit = DIGITS[bar < 7 ? Math.floor(shown / 10) : shown % 10][bar % 7];
        const v = (k: number) => {
          bars[bar][k] += (digit[k] - bars[bar][k]) * swap;
          let n = CODE[i][k];
          n += (ASLEEP[i][k] - n) * sleep;
          n += (SHUT[i][k] - n) * blink * awake;
          n += (HAPPY[i][k] - n) * happy;
          return n + (bars[bar][k] - n) * counting;
        };
        out.set(v(0), v(1), v(2), v(3));
      });
      gaze.set(eyeX.x * 0.26, -eyeY.x * 0.2).multiplyScalar((1 - 0.7 * happy) * (1 - 0.75 * counting));
    },
  };
  return state;
}
export type Life = ReturnType<typeof createLife>;
