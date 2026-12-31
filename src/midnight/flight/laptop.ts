import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ramp, type V3 } from './parts';

// The demo app, in pixels of its 1600 by 1000 screen: x, y, width, height, and how
// far each piece floats out before it settles.
const CARDS: { box: [number, number, number, number]; from: V3; turn: V3 }[] = [
  { box: [40, 40, 220, 920], from: [-0.55, 0.1, 0.7], turn: [0, 0.5, 0] },
  { box: [290, 40, 1270, 100], from: [0.2, 0.75, 1.5], turn: [-0.4, 0, 0] },
  { box: [290, 170, 790, 500], from: [-0.35, 0.25, 2.1], turn: [0.1, 0.25, 0.03] },
  { box: [1110, 170, 450, 240], from: [0.35, 0.62, 1.3], turn: [0.1, -0.5, 0] },
  { box: [1110, 440, 450, 230], from: [-0.2, 0.02, 1.9], turn: [0, -0.55, 0.05] },
  { box: [290, 700, 790, 260], from: [-0.5, -0.55, 2.7], turn: [0.35, 0.2, 0] },
  { box: [1110, 700, 450, 260], from: [0.45, -0.75, 2.3], turn: [0.3, -0.35, -0.04] },
];

function drawApp() {
  const pad = document.createElement('canvas');
  pad.width = 1600;
  pad.height = 1000;
  const c = pad.getContext('2d')!;
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  const text = (t: string, x: number, y: number, size: number, fill = '#F7F0F6') => {
    c.fillStyle = fill;
    c.font = `${size}px "Hedvig Letters Sans", sans-serif`;
    c.fillText(t, x, y);
  };
  CARDS.forEach(({ box: [x, y, w, h] }) => box(x + 2, y + 2, w - 4, h - 4, 26, '#150b28'));
  // Side menu
  box(72, 74, 48, 48, 14, '#FF8FBF');
  text('Pulse', 136, 110, 32);
  ['Today', 'Map', 'Sensors', 'Alerts', 'Team'].forEach((t, i) => {
    if (!i) box(62, 172, 176, 58, 18, '#2a1560');
    text(t, 86, 211 + i * 74, 27, i ? '#B9A9C4' : '#F7F0F6');
  });
  text('River levels', 326, 104, 36);
  box(1262, 66, 262, 48, 24, '#241542');
  text('Search a place', 1292, 99, 24, '#B9A9C4');
  // Map: streets, a river, sensors
  c.save();
  c.beginPath();
  c.roundRect(292, 172, 786, 496, 26);
  c.clip();
  c.strokeStyle = '#2c1b4d';
  c.lineWidth = 7;
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.moveTo(270 + i * 105, 160);
    c.lineTo(230 + i * 118, 690);
    c.moveTo(280, 200 + i * 62);
    c.lineTo(1090, 160 + i * 70);
    c.stroke();
  }
  c.strokeStyle = '#3d1f94';
  c.lineWidth = 58;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(440, 150);
  c.bezierCurveTo(560, 330, 420, 420, 640, 480);
  c.bezierCurveTo(820, 530, 800, 610, 900, 700);
  c.stroke();
  [[505, 300, 24], [590, 462, 38], [770, 525, 28], [860, 330, 18], [380, 560, 18]].forEach(([x, y, r]) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,120,180,.75)');
    g.addColorStop(1, 'rgba(255,120,180,0)');
    box(x - r * 3, y - r * 3, r * 6, r * 6, 0, g);
    box(x - r / 2, y - r / 2, r, r, r / 2, '#FFE3F0');
  });
  c.restore();
  text('Rising', 1146, 226, 27, '#B9A9C4');
  text('3 places', 1146, 312, 66);
  text('since this morning', 1146, 366, 26, '#B9A9C4');
  text('Sensors online', 1146, 496, 27, '#B9A9C4');
  text('48', 1146, 582, 72);
  for (let i = 0; i < 12; i++) box(1146 + i * 32, 622, 20, 18, 6, i < 11 ? '#6d45e0' : '#2c1b4d');
  text('Last 12 hours', 326, 752, 27, '#B9A9C4');
  [38, 46, 44, 60, 72, 66, 84, 98, 92, 118, 136, 152].forEach((h, i) => {
    const g = c.createLinearGradient(0, 930 - h, 0, 930);
    g.addColorStop(0, i > 8 ? '#FF8FBF' : '#6d45e0');
    g.addColorStop(1, '#2a1560');
    box(328 + i * 62, 930 - h, 42, h, 10, g);
  });
  text('Tell the neighbourhood', 1146, 760, 28);
  text('Sends one message to 2 streets', 1146, 802, 23, '#B9A9C4');
  box(1146, 844, 378, 80, 40, '#FF8FBF');
  text('Send alert', 1272, 895, 31, '#1a0612');
  const map = new THREE.CanvasTexture(pad);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export function createLaptop() {
  const root = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: '#8d7ba3', metalness: 0.85, roughness: 0.34 });
  const dark = new THREE.MeshStandardMaterial({ color: '#0b0712', metalness: 0.3, roughness: 0.5 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(4.7, 0.13, 3.1, 4, 0.06), shell);
  base.position.set(0, -1.52, 1.5);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.25, 0.05, 0.25, 2, 0.02), dark, 70);
  const o = new THREE.Object3D();
  for (let i = 0; i < 70; i++) {
    o.position.set(((i % 14) - 6.5) * 0.295, -1.44, 0.55 + Math.floor(i / 14) * 0.295);
    o.updateMatrix();
    keys.setMatrixAt(i, o.matrix);
  }
  const pad = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.02, 0.85, 2, 0.01), dark);
  pad.position.set(0, -1.45, 2.5);
  const lid = new THREE.Group();
  lid.position.set(0, -1.46, 0);
  lid.rotation.x = -0.14;
  const back = new THREE.Mesh(new RoundedBoxGeometry(4.7, 3.02, 0.1, 4, 0.05), shell);
  back.position.set(0, 1.51, -0.06);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(4.56, 2.88, 0.02, 3, 0.01), new THREE.MeshBasicMaterial({ color: '#07040d' }));
  glass.position.set(0, 1.51, 0);
  lid.add(back, glass);
  const map = drawApp();
  const [W, H] = [4.36, 2.725];
  const cards = CARDS.map(({ box: [x, y, w, h] }, i) => {
    const g = new THREE.PlaneGeometry((w / 1600) * W, (h / 1000) * H);
    const uv = g.attributes.uv;
    for (let k = 0; k < 4; k++) uv.setXY(k, (x + uv.getX(k) * w) / 1600, 1 - (y + (1 - uv.getY(k)) * h) / 1000);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide }));
    mesh.renderOrder = 3 + i;
    mesh.userData.home = new THREE.Vector3(((x + w / 2) / 1600 - 0.5) * W, 1.51 + (0.5 - (y + h / 2) / 1000) * H, 0.02 + i * 0.001);
    lid.add(mesh);
    return mesh;
  });
  root.add(base, keys, pad, lid);
  return {
    root,
    /** 1 every piece floats in front of the screen, 0 the app is whole */
    pose(open: number, time: number) {
      cards.forEach((card, i) => {
        // The pieces land one after another.
        const k = ramp(0, 1, THREE.MathUtils.clamp(open * 1.7 - (i / cards.length) * 0.7, 0, 1));
        const { from, turn } = CARDS[i];
        const drift = Math.sin(time * 0.8 + i * 1.7) * 0.07 * k;
        card.position.copy(card.userData.home).add(new THREE.Vector3(from[0], from[1] + drift, from[2]).multiplyScalar(k));
        card.rotation.set(turn[0] * k + drift, turn[1] * k, turn[2] * k);
      });
    },
    dispose: () => map.dispose(),
  };
}

