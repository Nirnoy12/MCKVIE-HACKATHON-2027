import type { MeltingWord } from '../components/ui/melting-word';

/**
 * The mascot on the footer's letters. Hold him and he comes along; let go and he hops onto
 * the nearest letter, which gives under him. He is moved in the same frame as the letters,
 * so the two never part. Units are those of the word: 300 x 76.
 */

/** Where he sits on each letter, left to right */
const SEATS = [52.5, 94, 131, 180, 234.3, 270];
const TOP = 10.5;
/** Seconds into the word's opening at which he sets off */
const ENTER = 1.3;

/** What the 3D stage needs to know to pose him */
export const riding = { held: false, landed: false };

export function createRider(seat: HTMLButtonElement, word: MeltingWord, still: boolean) {
  const body = seat.querySelector<HTMLElement>('i')!;
  const at = { x: SEATS[0], y: TOP };
  const to = { x: 0, y: 0, offX: 0, offY: 0 };
  let on = 0;
  let mode: 'away' | 'sits' | 'held' | 'hops' = 'away';
  let hop = { x: 0, y: 0, t: 0, last: 0, high: 0 };
  let lean = 0;
  let sway = 0;
  let speed = 0;
  let press: { id: number; x: number; y: number; timer: number } | null = null;
  /** This press moved him, so it is no click */
  let moved = false;

  const unit = () => seat.parentElement!.clientWidth / 300;
  const place = () => {
    const u = unit();
    seat.style.translate = `${((at.x - SEATS[0]) * u).toFixed(2)}px ${((at.y - TOP) * u).toFixed(2)}px`;
    // His words stay on the side with more room.
    seat.toggleAttribute('data-left', at.x > 156);
    body.style.rotate = lean ? lean.toFixed(4) + 'rad' : '';
  };
  const nearest = () => SEATS.reduce((a, x, i) => (Math.abs(x - at.x) < Math.abs(SEATS[a] - at.x) ? i : a), 0);
  const sit = () => {
    mode = 'sits';
    seat.setAttribute('data-says', '');
    word.hold(on);
  };
  const leap = (i: number) => {
    on = i;
    word.want(-1);
    word.hold(i);
    riding.held = false;
    seat.removeAttribute('data-held');
    seat.removeAttribute('data-says');
    if (still) {
      Object.assign(at, { x: SEATS[i], y: TOP });
      lean = 0;
      sit();
      place();
      return;
    }
    const far = Math.hypot(at.x - SEATS[i], at.y - TOP);
    // He always comes down onto the letter, also when let go below its top.
    hop = { x: at.x, y: at.y, t: 0, last: 0.3 + Math.min(0.28, far * 0.0035), high: 7 + Math.max(0, at.y - TOP) * 0.4 + Math.min(14, Math.abs(at.x - SEATS[i]) * 0.16) };
    mode = 'hops';
  };

  /** Called by the word in every frame, before it draws */
  const step = (dt: number, time: number) => {
    if (mode === 'away') {
      if (time < ENTER) return;
      at.y = TOP - 46;
      seat.setAttribute('data-here', '');
      leap(0);
      hop.high = 0;
      hop.last = 0.46;
    }
    if (mode === 'held') {
      const before = at.x;
      const ease = 1 - Math.exp(-dt * 22);
      at.x += (to.x - at.x) * ease;
      at.y += (to.y - at.y) * ease;
      speed += ((at.x - before) / dt - speed) * (1 - Math.exp(-dt * 14));
      word.want(nearest());
    } else speed *= Math.exp(-dt * 9);
    if (mode === 'hops') {
      hop.t = Math.min(1, hop.t + dt / hop.last);
      const t = hop.t;
      const across = t * (2 - t);
      at.x = hop.x + (SEATS[on] - hop.x) * across;
      // Falls faster and faster, like anything with weight
      const fall = hop.high ? t : t * t;
      at.y = hop.y + (TOP - hop.y) * fall - hop.high * 4 * t * (1 - t);
      if (t === 1) {
        const hit = (TOP - hop.y + 4 * hop.high) / hop.last;
        word.push(on, Math.min(3.4, 1.2 + Math.abs(hit) * 0.014));
        riding.landed = true;
        sit();
      }
    }
    // Held by the hood, he swings like a bell; back on a letter he straightens up.
    const goal = mode === 'held' ? Math.max(-0.6, Math.min(0.6, speed * 0.0042)) : 0;
    for (let i = 0; i < 2; i++) {
      sway += ((goal - lean) * 150 - sway * (mode === 'held' ? 8 : 16)) * (dt / 2);
      lean += sway * (dt / 2);
    }
    if (mode !== 'held' && Math.abs(lean) < 0.0005 && Math.abs(sway) < 0.005) lean = sway = 0;
    if (mode === 'sits') {
      const top = word.seat(on, SEATS[on]);
      at.x = top.x;
      at.y = TOP + top.y;
    }
    place();
  };

  const where = (e: PointerEvent) => {
    const box = seat.parentElement!.getBoundingClientRect();
    const u = box.width / 300;
    return { x: (e.clientX - box.left) / u, y: (e.clientY - box.top) / u };
  };
  const lift = () => {
    if (!press || mode === 'held') return;
    clearTimeout(press.timer);
    moved = true;
    mode = 'held';
    riding.held = true;
    word.hold(-1);
    seat.setAttribute('data-held', '');
    seat.removeAttribute('data-says');
  };
  const down = (e: PointerEvent) => {
    moved = false;
    if (e.button || mode !== 'sits') return;
    const p = where(e);
    Object.assign(to, { x: at.x, y: at.y - 3, offX: at.x - p.x, offY: at.y - p.y });
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, timer: window.setTimeout(lift, 260) };
    seat.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    if (mode !== 'held' && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) return;
    lift();
    const p = where(e);
    to.x = Math.max(4, Math.min(296, p.x + to.offX));
    to.y = Math.max(-34, Math.min(66, p.y + to.offY));
    if (still) {
      Object.assign(at, { x: to.x, y: to.y });
      place();
    }
  };
  const up = () => {
    if (!press) return;
    clearTimeout(press.timer);
    press = null;
    if (mode === 'held') leap(nearest());
  };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || mode !== 'sits') return;
    e.preventDefault();
    leap(Math.max(0, Math.min(SEATS.length - 1, on + by)));
  };
  const size = new ResizeObserver(place);
  size.observe(seat.parentElement!);
  seat.addEventListener('pointerdown', down);
  seat.addEventListener('pointermove', move);
  seat.addEventListener('lostpointercapture', up);
  seat.addEventListener('keydown', key);
  if (still) {
    seat.setAttribute('data-here', '');
    sit();
  }
  place();

  return {
    step,
    /** Whether the press that just ended carried him, so it is no wish to leave */
    carried: () => moved,
    dispose() {
      if (press) clearTimeout(press.timer);
      riding.held = false;
      size.disconnect();
      seat.removeEventListener('pointerdown', down);
      seat.removeEventListener('pointermove', move);
      seat.removeEventListener('lostpointercapture', up);
      seat.removeEventListener('keydown', key);
      for (const name of ['data-here', 'data-says', 'data-held', 'data-left']) seat.removeAttribute(name);
      seat.style.translate = body.style.rotate = '';
    },
  };
}
export type Rider = ReturnType<typeof createRider>;
