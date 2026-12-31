/**
 * The loading number: three wheels of digits behind a narrow window. The next digit comes
 * up from below and pushes the last one out. At 100 the wheels roll away, one by one.
 */
export interface Look {
  /** The digits 0 to 9 side by side, each `cell` wide and high, in device pixels */
  digits: ImageBitmap;
  cell: [number, number];
}
export type Ask =
  | { type: 'start'; canvas: OffscreenCanvas; look: Look; still: boolean }
  | { type: 'look'; look: Look }
  | { type: 'share'; share: number }
  /** The cursor passes over the wheels: where, and how far it moved down, in digits */
  | { type: 'push'; at: number; by: number };
/** Standing at 100 and about to go; gone */
export type Told = 'full' | 'left';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
/** Seconds: how long 100 stands, one wheel's way out, and the wait between two wheels */
const [HOLD, AWAY, NEXT] = [0.4, 0.6, 0.09];

export function createCount(canvas: OffscreenCanvas | HTMLCanvasElement, first: Look, still: boolean, tell: (what: Told) => void) {
  const c = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (!c) return null;
  let look = first;
  let goal = 0;
  let value = 0;
  /** Seconds since it arrived at 100 */
  let since = -1;
  let last = 0;
  let raf = 0;
  // What the cursor adds to each wheel, in digits, and how fast it turns
  const off = [0, 0, 0];
  const speed = [0, 0, 0];

  const fit = () => {
    canvas.width = look.cell[0] * 3;
    canvas.height = look.cell[1];
  };

  const frame = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    // It follows what has really loaded, quickly but never past it.
    const rest = goal - value;
    if (still) value = goal;
    else if (rest > 0) value = Math.min(goal, value + Math.min(100, Math.max(9, rest * 4)) * dt);
    if (value >= 100) {
      if (since < 0) {
        since = 0;
        tell('full');
      } else since += dt;
    }
    const [w, h] = look.cell;
    c.clearRect(0, 0, w * 3, h);
    let moving = false;
    for (let d = 0; d < 3; d++) {
      if (!still) {
        speed[d] = (speed[d] - off[d] * 120 * dt) * Math.exp(-dt * 11);
        off[d] += speed[d] * dt;
        moving ||= Math.abs(speed[d]) + Math.abs(off[d]) > 0.004;
      }
      const unit = 10 ** (2 - d);
      // Each wheel turns over with the last one as that passes nine.
      const turn = inOut(clamp((value % unit) - (unit - 1)));
      const at = Math.floor(value / unit) + turn + off[d];
      const gone = since < 0 ? 0 : still ? +(since > HOLD) : inOut(clamp((since - HOLD - d * NEXT) / AWAY));
      const whole = Math.floor(at);
      for (const k of [whole, whole + 1]) {
        // Nothing follows the last digit on its way out.
        if (gone && k > whole && at - whole < 0.01) continue;
        const y = Math.round((k - at - gone) * h);
        if (y > -h && y < h) c.drawImage(look.digits, (((k % 10) + 10) % 10) * w, 0, w, h, d * w, y, w, h);
      }
    }
    if (since > HOLD + (still ? 0 : AWAY + 2 * NEXT)) {
      raf = 0;
      return tell('left');
    }
    raf = value < goal || since >= 0 || moving ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
  };
  const wake = () => (raf ||= requestAnimationFrame(frame));
  fit();
  wake();

  return {
    look(next: Look) {
      look = next;
      fit();
      wake();
    },
    /** How much has loaded, 0 to 1 */
    share(share: number) {
      goal = Math.max(goal, Math.floor(clamp(share) * 100 + 1e-6));
      wake();
    },
    push(at: number, by: number) {
      if (still || since >= 0) return;
      for (let d = 0; d < 3; d++) speed[d] = Math.max(-14, Math.min(14, speed[d] - by * 9 * Math.exp(-(((at - d - 0.5) / 0.6) ** 2))));
      wake();
    },
    stop: () => cancelAnimationFrame(raf),
  };
}
