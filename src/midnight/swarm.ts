/**
 * The phone's one moving picture: a small swarm that turns from a code sign into tokens,
 * a network and an app. Plain 2D canvas, so it stays light on any phone.
 */
type Spot = [x: number, y: number];
type Line = [x1: number, y1: number, x2: number, y2: number];

const COUNT = 1000;
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Spread the swarm along lines, longer ones getting more of it */
function along(lines: Line[], thick: number): Spot[] {
  const long = lines.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  const sum = long.reduce((a, b) => a + b, 0);
  return Array.from({ length: COUNT }, (_, i) => {
    let at = ((i + Math.random()) / COUNT) * sum;
    let k = 0;
    while (k < lines.length - 1 && at > long[k]) at -= long[k++];
    const [a, b, c, d] = lines[k];
    const t = at / long[k];
    return [a + (c - a) * t + between(-thick, thick), b + (d - b) * t + between(-thick, thick)];
  });
}
const frame = (x: number, y: number, w: number, h: number): Line[] => [
  [x, y, x + w, y],
  [x + w, y, x + w, y + h],
  [x + w, y + h, x, y + h],
  [x, y + h, x, y],
];
/** A filled bar, as a few lines close together */
const bar = (x: number, y: number, w: number, h: number, rows = 3): Line[] =>
  Array.from({ length: rows }, (_, i) => [x, y + (h * (i + 0.5)) / rows, x + w, y + (h * (i + 0.5)) / rows]);

const layers = [3, 5, 5, 2].map((n, i) => Array.from({ length: n }, (_, k): Spot => [-0.84 + i * 0.56, (k - (n - 1) / 2) * 0.36]));

const links = layers.slice(1).flatMap((layer, i) => layer.flatMap((b) => layers[i].filter((a) => Math.abs(a[1] - b[1]) < 0.6).map((a): Line => [...a, ...b])));
/** The network, whose links are also drawn as fine lines once it has formed */
const NET = 2;

function network(): Spot[] {
  const nodes = layers.flat();
  const line = along(links, 0.003);
  // Most of it sits on the nodes, so they read as nodes.
  return line.map((p, i) => {
    if (i % 5 < 1) return p;
    const [x, y] = nodes[Math.floor(Math.random() * nodes.length)];
    const [turn, r] = [between(0, 6.3), 0.075 * Math.sqrt(Math.random())];
    return [x + Math.cos(turn) * r, y + Math.sin(turn) * r];
  });
}

const SHAPES: Spot[][] = [
  along([[-0.5, -0.42, -0.92, 0], [-0.92, 0, -0.5, 0.42], [0.17, -0.6, -0.17, 0.6], [0.5, -0.42, 0.92, 0], [0.92, 0, 0.5, 0.42]], 0.045),
  along([[-0.92, -0.62, 0.72], [-0.12, -0.62, 0.52], [0.48, -0.62, 0.44], [-0.92, -0.16, 0.42], [-0.42, -0.16, 0.8], [0.46, -0.16, 0.46], [-0.92, 0.3, 0.6], [-0.24, 0.3, 0.56]].flatMap(([x, y, w]) => [...frame(x, y, w, 0.32), ...bar(x + 0.1, y + 0.13, w - 0.2, 0.06, 2)]), 0.008),
  network(),
  along([...frame(-0.46, -0.9, 0.92, 1.8), ...bar(-0.34, -0.76, 0.42, 0.08, 2), ...[0.3, 0.5, 0.38, 0.72, 0.6].flatMap((h, i) => bar(-0.34 + i * 0.145, 0.14 - h, 0.09, h, 5)), ...bar(-0.34, 0.26, 0.68, 0.05, 1), ...bar(-0.34, 0.4, 0.5, 0.05, 1), ...frame(-0.34, 0.58, 0.68, 0.2)], 0.008),
];
export const STOPS = SHAPES.length;

/** Runs only while its canvas is on screen. `where` gives the shape wanted, with fractions between two. */
export function createSwarm(canvas: HTMLCanvasElement, where: () => number, still: boolean) {
  const c = canvas.getContext('2d')!;
  // Neighbours stay neighbours: each shape is dealt out from left to right.
  const shapes = SHAPES.map((s) => [...s].sort((a, b) => a[0] + a[1] * 0.35 - b[0] - b[1] * 0.35));
  const seeds = Array.from({ length: COUNT }, () => [Math.random(), Math.random() * 6.3, 0.7 + Math.random() * 0.9]);
  // Little squares drawn colour by colour: about ten times cheaper than round sprites.
  const inks = ['#8a5cff', '#c9b6ff', '#ff8fbf'].map((color, k) => ({
    color,
    list: seeds.flatMap((_, i) => ((i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0) === k ? [i] : [])),
  }));
  let [w, h, scale, dpr] = [0, 0, 0, 1];
  let [raf, last, at, time] = [0, 0, where(), 0];
  let on = false;

  const draw = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    const goal = still ? Math.round(where()) : where();
    at += (goal - at) * (still ? 1 : 1 - Math.exp(-dt * 7));
    const from = Math.max(0, Math.min(STOPS - 2, Math.floor(at)));
    const part = at - from;
    const [a, b] = [shapes[from], shapes[from + 1]];
    c.clearRect(0, 0, w, h);
    const formed = Math.max(0, 1 - Math.abs(at - NET) * 5);
    if (formed) {
      c.globalAlpha = formed * 0.55;
      c.strokeStyle = '#7a55e0';
      c.lineWidth = dpr;
      c.beginPath();
      for (const [x1, y1, x2, y2] of links) {
        c.moveTo(w / 2 + x1 * scale, h / 2 + y1 * scale);
        c.lineTo(w / 2 + x2 * scale, h / 2 + y2 * scale);
      }
      c.stroke();
      c.globalAlpha = 1;
    }
    for (const { color, list } of inks) {
      c.fillStyle = color;
      for (const i of list) {
        const [late, turn, size] = seeds[i];
        // Each leaves a little after its neighbour and bows out on the way.
        let t = Math.max(0, Math.min(1, (part - late * 0.35) / 0.65));
        t = t * t * (3 - 2 * t);
        const bow = Math.sin(t * Math.PI);
        const drift = still ? 0 : 0.006;
        const x = a[i][0] + (b[i][0] - a[i][0]) * t + Math.cos(turn + t * 3) * bow * 0.2 + Math.sin(time * 0.9 + turn) * drift;
        const y = a[i][1] + (b[i][1] - a[i][1]) * t + Math.sin(turn + t * 3) * bow * 0.2 + Math.cos(time * 0.8 + turn * 2) * drift;
        const s = size * dpr * (1.9 + bow);
        c.fillRect(w / 2 + x * scale - s / 2, h / 2 + y * scale - s / 2, s, s);
      }
    }
    if (on && !still) raf = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (raf || !on) return;
    last = performance.now();
    raf = requestAnimationFrame(draw);
  };
  const size = new ResizeObserver(() => {
    dpr = Math.min(2, devicePixelRatio);
    w = canvas.width = Math.round(canvas.clientWidth * dpr);
    h = canvas.height = Math.round(canvas.clientHeight * dpr);
    scale = Math.min(w / 2.1, h / 2);
    wake();
  });
  size.observe(canvas);
  const seen = new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on) wake();
    else {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  seen.observe(canvas);
  return {
    wake,
    dispose() {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
    },
  };
}
