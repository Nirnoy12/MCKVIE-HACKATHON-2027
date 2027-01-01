/**
 * MCKVIE as hollow outlines. {</>} draws itself, melts once into the letters and stays.
 * Under the cursor the outline lights up and gives way like jelly.
 * Units are those of the SVG's view box, 300 x 76.
 */
type Shape = Float32Array; // x, y, x, y ...
type Points = number[][];
const MANY = 240;
/** Seconds the signs take to draw themselves, when they begin to melt, and how long each takes */
const DRAW = 0.75;
const HOLD = 0.85;
const LATER = 0.05;
const MELT = 0.8;
const READY = HOLD + 5 * LATER + MELT;
/** Longer than the longest outline of a sign */
const DASH = 200;
const FOOT = 64;
/** How much wider a letter gets as it is pressed down */
const WIDEN = 0.35;

const scaled = (list: Points): Points => list.map(([x, y]) => [x * 0.1689, y * 0.1689]);
const arc = (rx: number, ry: number, from: number, to: number): Points =>
  Array.from({ length: 41 }, (_, i) => {
    const t = from + ((to - from) * i) / 40;
    return [556 + rx * Math.cos(t), 221 + ry * Math.sin(t)];
  });
const LETTERS: Points[] = [
  [[52, 62], [149, 62], [206, 279], [263, 62], [359, 62], [359, 379], [299, 379], [299, 130], [237, 379], [175, 379], [112, 130], [112, 379], [52, 379]],
  [...arc(145, 163, -0.45, -5.887), ...arc(78, 109, -5.873, -0.539)],
  [[743, 62], [807, 62], [807, 204], [937, 62], [1023, 62], [903, 185], [1030, 379], [946, 379], [859, 231], [807, 283], [807, 379], [743, 379]],
  [[1030, 62], [1100, 62], [1179, 297], [1257, 62], [1325, 62], [1211, 379], [1143, 379]],
  [[1355, 62], [1420, 62], [1420, 379], [1355, 379]],
  [[1480, 62], [1716, 62], [1716, 116], [1545, 116], [1545, 186], [1704, 186], [1704, 240], [1545, 240], [1545, 326], [1722, 326], [1722, 379], [1480, 379]],
].map(scaled);

const brace = (side: 1 | -1): Points => {
  const out: Points = [[12, 10.5]];
  const bend = (cx: number, cy: number, x: number, y: number) => {
    const [a, b] = out[out.length - 1];
    for (let i = 1; i <= 8; i++) {
      const t = i / 8;
      out.push([(1 - t) ** 2 * a + 2 * t * (1 - t) * cx + t * t * x, (1 - t) ** 2 * b + 2 * t * (1 - t) * cy + t * t * y]);
    }
  };
  bend(-5, 10.5, -5, 24);
  out.push([-5, 27]);
  bend(-5, 33, -11, 33);
  out.push([-11, 41.5]);
  bend(-5, 41.5, -5, 47.5);
  out.push([-5, 50.5]);
  bend(-5, 64, 12, 64);
  out.push([12, 55.5]);
  bend(5, 55.5, 5, 50);
  out.push([5, 44]);
  bend(5, 38.5, 0.5, 37.25);
  bend(5, 36, 5, 30.5);
  out.push([5, 24.5]);
  bend(5, 19, 12, 19);
  return out.map(([x, y]) => [x * side, y]);
};
const angle = (side: 1 | -1): Points => [[14, 13], [14, 25], [-3, 37.25], [14, 49.5], [14, 61.5], [-15, 41.5], [-15, 33]].map(([x, y]) => [x * side, y]);
const slash: Points = [[3, 10.5], [12.5, 10.5], [-3, 64], [-12.5, 64]];
/** The sign each letter comes from, and where it stands. Two letters come out of the one slash. */
const SIGN: [Points, number][] = [[brace(1), 70], [angle(1), 109], [slash, 150], [slash, 150], [angle(-1), 191], [brace(-1), 230]];
/** Colours of the light, along the word */
const INKS = [[181, 140, 255], [181, 54, 122], [222, 73, 104], [255, 143, 191]];

/** Evenly spread points along an outline, clockwise, with every corner kept */
const spread = (outline: Points): Shape => {
  let area = 0;
  outline.forEach(([x, y], i) => {
    const [a, b] = outline[(i + 1) % outline.length];
    area += x * b - a * y;
  });
  const p = area < 0 ? [...outline].reverse() : outline;
  const sides = p.map(([x, y], i) => Math.hypot(p[(i + 1) % p.length][0] - x, p[(i + 1) % p.length][1] - y));
  const round = sides.reduce((a, b) => a + b);
  const parts = sides.map((s) => Math.max(1, Math.floor((s / round) * (MANY - p.length)) + 1));
  for (let left = MANY - parts.reduce((a, b) => a + b); left > 0; left--) {
    let most = 0;
    sides.forEach((s, i) => s / parts[i] > sides[most] / parts[most] && (most = i));
    parts[most]++;
  }
  const out = new Float32Array(MANY * 2);
  let n = 0;
  p.forEach(([x, y], i) => {
    const [a, b] = p[(i + 1) % p.length];
    for (let k = 0; k < parts[i] && n < MANY; k++, n++) {
      out[n * 2] = x + ((a - x) * k) / parts[i];
      out[n * 2 + 1] = y + ((b - y) * k) / parts[i];
    }
  });
  return out;
};
/** Start the second outline where its points travel least to meet the first */
const match = (a: Shape, b: Shape): Shape => {
  let [best, least] = [0, Infinity];
  for (let s = 0; s < MANY; s += 2) {
    let sum = 0;
    for (let i = 0; i < MANY; i += 3) {
      const j = (i + s) % MANY;
      sum += (a[i * 2] - b[j * 2]) ** 2 + (a[i * 2 + 1] - b[j * 2 + 1]) ** 2;
    }
    if (sum < least) [best, least] = [s, sum];
  }
  return Float32Array.from({ length: MANY * 2 }, (_, i) => b[(i + best * 2) % (MANY * 2)]);
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** Arrives a touch too far and settles, like something soft */
const soft = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(7.2 * x) * (1 - x * x * x));
export function createMeltingWord(svg: SVGSVGElement, line: SVGPathElement, lit: SVGPathElement, glow: SVGRadialGradientElement, still: boolean) {
  const word = LETTERS.map((outline, i) => {
    const letter = spread(outline);
    const [sign, middle] = SIGN[i];
    const xs = outline.map((p) => p[0]);
    return {
      letter,
      sign: match(letter, spread(sign.map(([x, y]) => [x + middle, y]))),
      centre: (Math.min(...xs) + Math.max(...xs)) / 2,
      /** How far it is pressed down, as a share of its height, and how fast */
      squash: 0,
      speed: 0,
    };
  });
  const pointer = { x: 150, y: 37, toX: 150, toY: 37, vx: 0, vy: 0, on: 0, near: 0 };
  let raf = 0;
  let last = 0;
  let time = 0;
  let on = false;
  let settled = false;
  let step: ((dt: number, time: number) => void) | null = null;
  /** The letter that reaches up for him, and the one he sits on */
  let wanted = -1;
  let held = -1;
  let shine = 0;
  let lightX = 150;

  const draw = () => {
    let d = '';
    word.forEach(({ letter, sign, centre, squash }, i) => {
      const melt = still ? 1 : soft((time - HOLD - i * LATER) / MELT);
      for (let k = 0; k < MANY; k++) {
        let px = sign[k * 2] + (letter[k * 2] - sign[k * 2]) * melt;
        let py = sign[k * 2 + 1] + (letter[k * 2 + 1] - sign[k * 2 + 1]) * melt;
        if (squash) {
          px = centre + (px - centre) * (1 + squash * WIDEN);
          py = FOOT - (FOOT - py) * (1 - squash);
        }
        if (pointer.near > 0.005) {
          const [dx, dy] = [px - pointer.x, py - pointer.y];
          const far = Math.hypot(dx, dy) || 1;
          if (far < 26) {
            // A letter holds still for whoever sits on it.
            const give = (1 - far / 26) ** 2 * pointer.near * (i === held ? 0 : 8);
            px += (dx / far) * give + pointer.vx * give * 0.012;
            py += (dy / far) * give + pointer.vy * give * 0.012;
          }
        }
        d += (k ? 'L' : 'M') + px.toFixed(2) + ' ' + py.toFixed(2);
      }
      d += 'Z';
    });
    line.setAttribute('d', d);
    lit.setAttribute('d', d);
    // Every outline draws itself at the same time.
    const t = Math.min(1, time / DRAW);
    const drawn = still ? 1 : t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
    if (drawn < 1) {
      line.setAttribute('stroke-dasharray', String(DASH));
      line.setAttribute('stroke-dashoffset', (DASH * (1 - drawn)).toFixed(2));
    } else line.removeAttribute('stroke-dasharray');
  };
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    for (let i = 0; i < 2; i++) {
      pointer.vx += ((pointer.toX - pointer.x) * 210 - pointer.vx * 17) * (dt / 2);
      pointer.vy += ((pointer.toY - pointer.y) * 210 - pointer.vy * 17) * (dt / 2);
      pointer.x += pointer.vx * (dt / 2);
      pointer.y += pointer.vy * (dt / 2);
    }
    pointer.near += (pointer.on - pointer.near) * (1 - Math.exp(-dt * 7));
    let springy = false;
    word.forEach((l, i) => {
      const goal = i === wanted ? -0.07 : 0;
      for (let k = 0; k < 2; k++) {
        l.speed += ((goal - l.squash) * 380 - l.speed * 13) * (dt / 2);
        l.squash += l.speed * (dt / 2);
      }
      if (!goal && Math.abs(l.squash) < 0.0004 && Math.abs(l.speed) < 0.006) l.squash = l.speed = 0;
      else springy = true;
    });
    // Whoever sits on a letter moves with it, in this very frame.
    step?.(dt, time);
    shine += ((wanted < 0 ? 0 : 1) - shine) * (1 - Math.exp(-dt * 9));
    if (shine < 0.005) shine = 0;
    const alive = pointer.near > 0.005 || shine > 0 || springy;
    if (alive || !settled) {
      // The light follows the cursor, or stands on the letter that is waiting for him.
      if (wanted >= 0) lightX += (word[wanted].centre - lightX) * (1 - Math.exp(-dt * 16));
      else if (pointer.near > shine) lightX = pointer.x;
      glow.setAttribute('cx', lightX.toFixed(1));
      glow.setAttribute('cy', (wanted >= 0 || shine > pointer.near ? 30 : pointer.y).toFixed(1));
      const along = Math.max(0, Math.min(2.999, lightX / 100));
      const [from, to] = [INKS[Math.floor(along)], INKS[Math.floor(along) + 1]];
      const ink = `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * (along % 1))).join()})`;
      for (const stop of glow.children) stop.setAttribute('stop-color', ink);
      lit.style.opacity = Math.max(pointer.near, shine).toFixed(3);
    }
    const busy = alive || time < READY + 0.1;
    // At rest nothing is redrawn.
    if (busy || !settled) draw();
    settled = !busy;
    if (on) raf = requestAnimationFrame(tick);
  };
  const move = (e: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    pointer.toX = ((e.clientX - box.left) / box.width) * 300;
    pointer.toY = ((e.clientY - box.top) / box.height) * 76;
    if (!pointer.on && pointer.near < 0.05) Object.assign(pointer, { x: pointer.toX, y: pointer.toY, vx: 0, vy: 0 });
    pointer.on = 1;
  };
  const leave = () => {
    pointer.on = 0;
  };
  if (!still) {
    svg.addEventListener('pointermove', move, { passive: true });
    svg.addEventListener('pointerleave', leave);
    svg.addEventListener('pointercancel', leave);
  }

  return {
    /** Someone to move along in every frame, before the letters are drawn */
    ride(by: (dt: number, time: number) => void) {
      step = by;
    },
    /** The letter that reaches up, or -1 */
    want(i: number) {
      wanted = i;
    },
    /** The letter someone sits on, or -1 */
    hold(i: number) {
      held = i;
    },
    /** Something lands on a letter */
    push(i: number, hard: number) {
      word[i].speed += hard;
    },
    /** Where a spot on top of a letter is now: its x, and how far it has gone down */
    seat(i: number, x: number) {
      const { centre, squash } = word[i];
      return { x: centre + (x - centre) * (1 + squash * WIDEN), y: (FOOT - 10.5) * squash };
    },
    /** Play from the start when the word is seen; out of sight it is wiped and stops */
    run(go: boolean) {
      on = go && !still;
      cancelAnimationFrame(raf);
      time = 0;
      settled = false;
      if (go && still) draw();
      else if (go) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else {
        line.removeAttribute('d');
        lit.removeAttribute('d');
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      svg.removeEventListener('pointermove', move);
      svg.removeEventListener('pointerleave', leave);
      svg.removeEventListener('pointercancel', leave);
    },
  };
}
export type MeltingWord = ReturnType<typeof createMeltingWord>;
