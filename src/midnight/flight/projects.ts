import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ramp, release } from './parts';
import { FONT } from './tiles';

/**
 * Six example apps on a wheel, one for each kind of problem. The one in front comes
 * apart into its layers and runs; the wheel turns with the scroll and with a drag.
 * All names and numbers in them are made up.
 */

type Box = [x: number, y: number, w: number, h: number];
interface Pen {
  box: (x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => void;
  text: (t: string, x: number, y: number, size: number, fill?: string, align?: CanvasTextAlign) => void;
  line: (points: [number, number][], width: number, stroke: string) => void;
  arc: (x: number, y: number, r: number, from: number, to: number, width: number, stroke: string) => void;
  c: CanvasRenderingContext2D;
}
interface Card {
  box: Box;
  /** How far it lifts off the screen */
  z: number;
  /** t is the time in seconds since the app came to the front */
  draw: (p: Pen, w: number, h: number, t: number) => void;
  /** Repaint while it is in front */
  live?: boolean;
}
const rise = (t: number, from: number, long = 1) => ramp(from, from + long, t);
const [W, H] = [1200, 760];
const [TEXT, SOFT, PANEL, LINE, VIOLET, LILAC, PINK] = ['#F7F0F6', '#A99BBD', '#150b28', '#2c1b4d', '#6d45e0', '#B9A2FF', '#FF8FBF'];

const head = (name: string, kind: string): Card => ({
  box: [24, 24, 1152, 92],
  z: 0.16,
  draw(p, w) {
    p.box(26, 24, 44, 44, 13, VIOLET);
    p.text(name, 90, 47, 36);
    p.text(kind, w - 30, 47, 25, SOFT, 'right');
  },
});
const rows = (p: Pen, list: [string, string, string?][], x: number, y: number, w: number, gap: number) =>
  list.forEach(([a, b, color], i) => {
    if (i) p.box(x, y + i * gap - gap / 2 - 1, w, 2, 1, LINE);
    p.text(a, x, y + i * gap, 25);
    p.text(b, x + w, y + i * gap, 25, color ?? SOFT, 'right');
  });
const wave = (n: number, f: (i: number) => [number, number]) => Array.from({ length: n }, (_, i) => f(i));

const PROJECTS: Card[][] = [
  [
    head('Flood watch', 'Smart cities'),
    {
      box: [24, 136, 730, 600],
      z: 0.34,
      live: true,
      draw(p, w, h, t) {
        for (let i = 0; i < 9; i++) {
          p.line([[i * 100 - 40, 0], [i * 112 - 90, h]], 5, LINE);
          p.line([[0, i * 82 + 20], [w, i * 90 - 40]], 5, LINE);
        }
        p.line(wave(30, (i) => [150 + i * 17 + 40 * Math.sin(i * 0.45), i * 21]), 48, '#3d1f94');
        // The water runs, and the danger spots send out rings.
        for (let k = 0; k < 7; k++) {
          const i = (k * 4.3 + t * 2.4) % 30;
          p.line(wave(5, (j) => [150 + (i + j * 0.35) * 17 + 40 * Math.sin((i + j * 0.35) * 0.45), (i + j * 0.35) * 21]), 7, '#7d5cf0');
        }
        [[250, 130, 30], [330, 300, 46], [520, 450, 34], [600, 170, 22]].forEach(([x, y, r], i) => {
          const ring = (t * 0.45 + i * 0.27) % 1;
          p.c.globalAlpha = 1 - ring;
          p.arc(x, y, 8 + r * 1.5 * ring, 0, 7, 4, i === 1 ? PINK : LILAC);
          p.c.globalAlpha = 1;
          p.box(x - 9, y - 9, 18, 18, 9, i === 1 ? PINK : LILAC);
        });
      },
    },
    { box: [776, 136, 400, 200], z: 0.62, live: true, draw: (p, _w, _h, t) => { p.text('Water at the bridge', 28, 42, 25, SOFT); p.text((2.1 + 0.3 * rise(t, 0.4, 2.2)).toFixed(1) + ' m', 28, 116, 76); p.text('Up 30 cm in an hour', 28, 172, 23, PINK); } },
    { box: [776, 356, 400, 210], z: 0.48, live: true, draw: (p, _w, _h, t) => wave(11, (i) => [28 + i * 32, 8 + (52 + i * 9 + 14 * Math.sin(i) + 6 * Math.sin(t * 2 + i)) * rise(t, 0.1 + i * 0.09, 0.8)]).forEach(([x, k], i) => p.box(x, 190 - k, 22, k, 6, i > 8 ? PINK : VIOLET)) },
    { box: [776, 586, 400, 150], z: 0.85, draw: (p, w, h) => { p.box(24, 24, w - 48, h - 48, 26, VIOLET); p.text('Warn two streets', w / 2, h / 2 + 2, 30, TEXT, 'center'); } },
  ],
  [
    head('Helpdesk agent', 'AI and agents'),
    {
      box: [24, 136, 690, 460],
      z: 0.36,
      live: true,
      draw(p, w, _h, t) {
        // The answer is typed, line by line.
        const type = (s: string, from: number) => s.slice(0, Math.max(0, Math.floor((t - from) * 26)));
        p.box(w - 480, 28, 452, 84, 24, '#321a6e');
        p.text('When is the lab open on Sunday?', w - 454, 71, 25);
        p.box(28, 142, 560, 200, 24, '#1f1238');
        p.text(type('The lab is open from 10 to 4.', 0.5), 56, 184, 27);
        p.text(type('You need your ID card. Shall I', 1.6), 56, 230, 27);
        p.text(type('book a seat for you?', 2.75), 56, 276, 27);
        p.c.globalAlpha = rise(t, 3.5, 0.5);
        p.text('From the lab rules, page 3', 56, 318, 21, LILAC);
        p.c.globalAlpha = rise(t, 4, 0.5);
        p.box(w - 210, 372, 182, 62, 24, '#321a6e');
        p.text('Yes, at 11', w - 119, 404, 25, TEXT, 'center');
        p.c.globalAlpha = 1;
      },
    },
    { box: [24, 616, 690, 120], z: 0.66, draw: (p, w) => { p.box(24, 26, w - 48, 68, 34, '#241542'); p.text('Ask anything', 56, 61, 25, SOFT); p.box(w - 92, 34, 52, 52, 26, PINK); } },
    {
      box: [736, 136, 440, 370],
      z: 0.58,
      live: true,
      draw(p, _w, _h, t) {
        p.text('What it did', 28, 42, 25, SOFT);
        ['Read the question', 'Searched the rules', 'Checked free seats', 'Booking the seat'].forEach((name, i) => {
          const y = 104 + i * 70;
          if (i) p.line([[42, y - 52], [42, y - 18]], 3, LINE);
          const done = rise(t, 0.4 + i * 0.9, 0.7);
          p.arc(42, y, 13, 0, 7, 4, LINE);
          if (i < 3) p.arc(42, y, 13, -1.57, -1.57 + 6.29 * done, 4, LILAC);
          else p.arc(42, y, 13, t * 4, t * 4 + 4, 4, PINK);
          p.text(name, 78, y + 1, 26, i < 3 ? TEXT : PINK);
        });
      },
    },
    { box: [736, 526, 440, 210], z: 0.82, draw: (p) => { p.text('Solved without a person', 28, 42, 25, SOFT); p.text('8 of 10', 28, 112, 66); wave(10, (i) => [28 + i * 39, 0]).forEach(([x], i) => p.box(x, 162, 30, 18, 6, i < 8 ? VIOLET : LINE)); } },
  ],
  [
    head('Ward monitor', 'Health'),
    {
      box: [24, 136, 760, 330],
      z: 0.42,
      live: true,
      draw(p, w, h, t) {
        for (let i = 1; i < 8; i++) p.line([[0, i * 42], [w, i * 42]], 1.5, LINE);
        const beat = (x: number) => { const k = (((x % 180) + 180) % 180) / 180; return k < 0.3 ? 0 : k < 0.36 ? -26 : k < 0.42 ? 128 : k < 0.48 ? -58 : k > 0.62 && k < 0.8 ? 26 * Math.sin((k - 0.62) * 17.4) : 0; };
        // One bright point draws the line; the old trace fades ahead of it.
        const pen = (t * 234) % (w + 60);
        const trace = (from: number, to: number) => p.line(wave(Math.max(2, Math.ceil((to - from) / 4)), (i) => [from + i * 4, h / 2 + 24 - beat(from + i * 4)]), 6, PINK);
        p.c.globalAlpha = 0.25;
        if (pen + 50 < w) trace(pen + 50, w);
        p.c.globalAlpha = 1;
        trace(0, Math.min(w, pen));
        p.box(pen - 9, h / 2 + 15 - beat(pen), 18, 18, 9, TEXT);
        p.text('Bed 4, heart', 28, 38, 25, SOFT);
      },
    },
    { box: [806, 136, 370, 200], z: 0.68, live: true, draw: (p, _w, _h, t) => { p.text('Beats a minute', 28, 42, 25, SOFT); p.text(String(78 + Math.round(2 * Math.sin(t * 0.7))), 28, 122, 92); const k = Math.pow(1 - ((t * 1.3) % 1), 2); p.box(270 - 18 * k, 112 - 18 * k, 28 + 36 * k, 28 + 36 * k, 14 + 18 * k, PINK); } },
    { box: [806, 356, 370, 180], z: 0.52, draw: (p) => { p.text('Oxygen', 28, 40, 25, SOFT); p.text('97%', 28, 108, 68); p.box(200, 92, 142, 20, 10, LINE); p.box(200, 92, 136, 20, 10, LILAC); } },
    { box: [24, 486, 760, 250], z: 0.6, draw: (p, w) => rows(p, [['Bed 2', 'Steady'], ['Bed 4', 'Look in soon', PINK], ['Bed 7', 'Steady'], ['Bed 9', 'Asleep', LILAC]], 30, 42, w - 60, 56) },
    { box: [806, 556, 370, 180], z: 0.9, draw: (p, w, h) => { p.box(24, 40, w - 48, h - 80, 28, VIOLET); p.text('Call the nurse', w / 2, h / 2 + 2, 30, TEXT, 'center'); } },
  ],
  [
    head('Open ledger', 'Web3 and fintech'),
    {
      box: [24, 136, 470, 420],
      z: 0.5,
      live: true,
      draw(p, w, _h, t) {
        const k = rise(t, 0.2, 1.8);
        const part = (a: number, b: number, color: string) => k > 0.02 && p.arc(w / 2, 228, 118, -1.57 + (a + 1.57) * k, -1.57 + (b + 1.57) * k, 38, color);
        p.text('Relief fund', 28, 42, 25, SOFT);
        part(-1.57, 2.3, VIOLET);
        part(2.42, 3.7, LILAC);
        part(3.82, 4.6, PINK);
        p.text(Math.round(62 * k) + '%', w / 2, 226, 60, TEXT, 'center');
        p.text('has reached families', w / 2, 384, 24, SOFT, 'center');
      },
    },
    { box: [516, 136, 660, 420], z: 0.36, draw: (p, w) => { p.text('Latest payments', 28, 42, 25, SOFT); rows(p, [['School repairs', '₹40,000'], ['Medicine', '₹18,500'], ['Drinking water', '₹12,000'], ['Dry food', '₹9,200'], ['Blankets', '₹7,800']], 28, 112, w - 56, 62); } },
    {
      box: [24, 576, 760, 160],
      z: 0.74,
      live: true,
      draw(p, _w, _h, t) {
        ['a41f', '9c02', 'e7b8', '35d6'].forEach((name, i) => {
          if (i) p.line([[28 + i * 182 - 32, 80], [28 + i * 182, 80]], 5, LILAC);
          p.box(28 + i * 182, 34, 150, 92, 20, Math.floor(t * 1.4) % 4 === i ? VIOLET : '#26164a');
          p.text(name, 103 + i * 182, 82, 30, TEXT, 'center');
        });
      },
    },
    { box: [806, 576, 370, 160], z: 0.9, draw: (p, w) => { p.text('Anyone can check it', w / 2, 58, 26, TEXT, 'center'); p.text('4 of 4 records match', w / 2, 106, 24, PINK, 'center'); } },
  ],
  [
    head('Read with me', 'Education and access'),
    {
      box: [24, 136, 740, 390],
      z: 0.4,
      live: true,
      draw(p, _w, _h, t) {
        // The marker follows the voice from word to word.
        const spots: Box[] = [[34, 46, 92, 72], [130, 46, 116, 72], [252, 46, 142, 72], [400, 46, 112, 72], [518, 46, 90, 72], [34, 128, 210, 72], [262, 128, 92, 72], [360, 128, 120, 72], [486, 128, 50, 72]];
        const at = (t * 1.7) % spots.length;
        const [a, b] = [spots[Math.floor(at)], spots[Math.min(spots.length - 1, Math.floor(at) + 1)]];
        const go = a[1] === b[1] ? ramp(0.7, 1, at % 1) : 0;
        const [x, y, wide, tall] = a.map((v, i) => v + (b[i] - v) * go);
        p.box(x, y, wide, tall, 16, VIOLET);
        p.text('The river bends past the', 40, 84, 50);
        p.text('old mill', 48, 166, 50);
        p.text('and then it', 268, 166, 50);
        p.text('slows down before the', 40, 248, 50, '#75658f');
        p.text('town wakes up.', 40, 330, 50, '#75658f');
      },
    },
    { box: [24, 546, 740, 190], z: 0.7, live: true, draw: (p, _w, h, t) => { p.box(30, 54, 82, 82, 41, PINK); p.line([[60, 75], [88, 95], [60, 115], [60, 75]], 6, '#1a0612'); wave(34, (i) => [140 + i * 17, 14 + 70 * Math.abs(Math.sin(i * 0.9 + t * 2.4) * Math.cos(i * 0.31 - t))]).forEach(([x, k], i) => p.box(x, h / 2 - k / 2, 9, k, 4, i < (t * 4) % 34 ? LILAC : LINE)); } },
    { box: [786, 136, 390, 290], z: 0.56, live: true, draw: (p, w, _h, t) => { p.arc(w / 2, 128, 82, 0, 7, 24, LINE); p.arc(w / 2, 128, 82, -1.57, -1.5 + 4.6 * rise(t, 0.2, 1.8), 24, VIOLET); p.text('12 min', w / 2, 130, 38, TEXT, 'center'); p.text('Read aloud today', w / 2, 252, 25, SOFT, 'center'); } },
    { box: [786, 446, 390, 290], z: 0.84, draw: (p, w) => { p.text('Words to practise', 28, 42, 25, SOFT); rows(p, [['bends', 'again', PINK], ['mill', 'nearly', LILAC], ['slows', 'learned']], 28, 108, w - 56, 66); } },
  ],
  [
    head('Link guard', 'Open innovation and security'),
    {
      box: [24, 136, 560, 600],
      z: 0.4,
      live: true,
      draw(p, w, _h, t) {
        [80, 150, 220].forEach((r) => p.arc(w / 2, 300, r, 0, 7, 3, LINE));
        p.c.fillStyle = 'rgba(109,69,224,.45)';
        p.c.beginPath();
        p.c.moveTo(w / 2, 300);
        p.c.arc(w / 2, 300, 220, t * 1.1 - 0.9, t * 1.1);
        p.c.fill();
        [[360, 170, PINK], [180, 380, LILAC], [330, 410, LILAC], [150, 230, LILAC]].forEach(([x, y, c]) => {
          // Each spot lights up as the beam passes and dims again.
          const past = (((t * 1.1 - Math.atan2((y as number) - 300, (x as number) - w / 2)) % 6.283) + 6.283) % 6.283;
          const r = 11 + 12 * Math.exp(-past * 1.6);
          p.box((x as number) - r, (y as number) - r, r * 2, r * 2, r, c as string);
        });
        p.text('Watching 4 inboxes', w / 2, 562, 25, SOFT, 'center');
      },
    },
    { box: [606, 136, 570, 240], z: 0.82, live: true, draw: (p, w, _h, t) => { p.text('Stopped just now', 28, 42, 25, PINK); p.text('free-exam-results.example', 28, 100, 33); p.text('Asks for a password on a copied page', 28, 150, 23, SOFT); p.box(28, 184, w - 56, 14, 7, LINE); p.box(28, 184, 14 + (w - 70) * 0.94 * rise(t, 0.5, 1.5), 14, 7, PINK); } },
    { box: [606, 396, 570, 340], z: 0.56, draw: (p, w) => { p.text('Checked today', 28, 42, 25, SOFT); rows(p, [['Library notice', 'Safe'], ['Bus pass offer', 'Blocked', PINK], ['Fee receipt', 'Safe'], ['Unknown sender', 'Ask first', LILAC]], 28, 110, w - 56, 62); } },
  ],
];

const WIDE = 3.3;
const UNIT = WIDE / W;
/** Pixels per unit of a card's drawing: about what it covers on a large screen */
const SHARP = 0.72;
const RADIUS = 3.1;
const STEP = (Math.PI * 2) / PROJECTS.length;

/** One card of an app: a small picture that can be drawn again */
function print({ box: [, , w, h], draw }: Card) {
  const pad = document.createElement('canvas');
  pad.width = Math.round(w * SHARP);
  pad.height = Math.round(h * SHARP);
  // Kept in main memory, because it is copied to the graphics card again and again
  const c = pad.getContext('2d', { willReadFrequently: true })!;
  c.lineJoin = c.lineCap = 'round';
  c.textBaseline = 'middle';
  const pen: Pen = {
    c,
    box(x, y, w, h, r, fill) {
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    },
    text(t, x, y, size, fill = TEXT, align = 'left') {
      c.fillStyle = fill;
      c.textAlign = align;
      c.font = `${size}px ${FONT}`;
      c.fillText(t, x, y);
    },
    line(points, width, stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.stroke();
    },
    arc(x, y, r, from, to, width, stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.beginPath();
      c.arc(x, y, r, from, Math.min(to, from + Math.PI * 2));
      c.stroke();
    },
  };
  const map = new THREE.CanvasTexture(pad);
  map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  const paint = (t: number) => {
    c.setTransform(SHARP, 0, 0, SHARP, 0, 0);
    c.clearRect(0, 0, w, h);
    c.save();
    c.beginPath();
    c.roundRect(1, 1, w - 2, h - 2, 24);
    c.clip();
    pen.box(0, 0, w, h, 0, PANEL);
    draw(pen, w, h, t);
    c.restore();
    c.strokeStyle = '#3a2566';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(2, 2, w - 4, h - 4, 23);
    c.stroke();
    map.needsUpdate = true;
  };
  // Everything in place, as it looks from behind
  paint(30);
  return { map, paint };
}

export function createProjects() {
  const root = new THREE.Group();
  const back = new RoundedBoxGeometry(WIDE + 0.06, H * UNIT + 0.06, 0.07, 4, 0.035);
  const apps = PROJECTS.map((cards) => {
    const group = new THREE.Group();
    const shell = new THREE.MeshStandardMaterial({ color: '#1b1034', metalness: 0.8, roughness: 0.3, transparent: true });
    const plate = new THREE.Mesh(back, shell);
    plate.position.z = -0.045;
    group.add(plate);
    const layers = cards.map((card) => {
      const [x, y, w, h] = card.box;
      const { map, paint } = print(card);
      const ink = new THREE.MeshBasicMaterial({ map, transparent: true });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w * UNIT, h * UNIT), ink);
      mesh.position.set((x + w / 2 - W / 2) * UNIT, (H / 2 - y - h / 2) * UNIT, 0);
      group.add(mesh);
      return { mesh, ink, paint, z: card.z, live: !!card.live, open: 0, near: 0 };
    });
    root.add(group);
    return { group, shell, layers, since: -1 };
  });
  const spot = new THREE.Vector3();
  let last = 0;
  let turnIn = 0;

  return {
    root,
    /** turn counts apps from the first one; lean tilts the whole wheel */
    update(turn: number, lean: number, time: number, alpha: number, camera: THREE.Camera, touch: THREE.Vector4, still?: boolean) {
      const dt = still ? 1 : Math.min(0.1, Math.max(0, time - last));
      last = time;
      turnIn++;
      // It lingers on each app and glides between them.
      const whole = Math.floor(turn);
      const at = whole + ramp(0.18, 0.82, turn - whole);
      root.rotation.x = lean;
      apps.forEach((app, i) => {
        const { group, shell, layers } = app;
        const angle = (i - at) * STEP;
        const front = ramp(0.55, 1, Math.cos(angle));
        const [x, z] = [Math.sin(angle), Math.cos(angle)];
        group.position.set(x * RADIUS, 0.05 * Math.sin(time * 0.8 + i) - 0.25 * (1 - front), z * RADIUS - RADIUS * 0.75);
        // The front one stands at an angle, so its layers show their depth.
        group.rotation.set(0.05 * front, angle + front * (0.34 + 0.1 * Math.sin(time * 0.5)), 0);
        const ahead = front > 0.8 && alpha > 0.4;
        if (!ahead && front < 0.3) app.since = -1;
        else if (ahead && app.since < 0) app.since = time;
        // Those behind stay faint, and faintest beside the copy.
        const seen = alpha * (0.07 + 0.93 * front) * (x > 0.35 ? 0.35 + 0.65 * front : 1) * ramp(-1.05, -0.2, z);
        shell.opacity = seen;
        group.visible = seen > 0.012;
        if (!group.visible) return;
        layers.forEach((l, k) => {
          // Layers lift off one after another, and the one under the cursor comes closer.
          l.open += ((ahead ? 1 : 0) - l.open) * (still ? 1 : 1 - Math.exp(-dt * (3.4 - k * 0.42)));
          l.mesh.getWorldPosition(spot).project(camera);
          const near = ahead ? Math.exp(-(((spot.x - touch.x) * touch.z) ** 2 + (spot.y - touch.y) ** 2) * 14) * touch.w : 0;
          l.near += (near - l.near) * (still ? 1 : 1 - Math.exp(-dt * 6));
          l.mesh.position.z = 0.004 + 0.002 * k + l.z * 1.15 * l.open * (0.95 + 0.05 * Math.sin(time * 1.1 + k * 1.4)) + 0.22 * l.near;
          l.mesh.renderOrder = 10 + Math.round((z + 1) * 20) + k;
          l.ink.opacity = seen;
        });
        // The moving cards take turns, one to a frame.
        const moving = layers.filter((l) => l.live);
        if (ahead && !still) moving[turnIn % moving.length].paint(time - app.since);
      });
    },
    dispose: () => release(root),
  };
}
