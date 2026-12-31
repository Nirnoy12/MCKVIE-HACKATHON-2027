import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** A word on a small block of dark glass. The back can carry its number. */

export const FONT = '"Hedvig Letters Sans", sans-serif';
const DOTS = 200; // pixels per unit

export function label(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, dots = DOTS) {
  const pad = document.createElement('canvas');
  pad.width = Math.ceil(w * dots);
  pad.height = Math.ceil(h * dots);
  const c = pad.getContext('2d')!;
  c.textBaseline = 'middle';
  draw(c, pad.width, pad.height);
  const map = new THREE.CanvasTexture(pad);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
}

let ruler: CanvasRenderingContext2D | null = null;
/** Width of a word in units, at a letter height of `size` units */
export function measure(word: string, size: number) {
  ruler ??= document.createElement('canvas').getContext('2d')!;
  ruler.font = `100px ${FONT}`;
  return (ruler.measureText(word).width / 100) * size;
}

export function createTile(word: string, size: number, back?: string) {
  const w = measure(word, size) + size * 0.62;
  const h = size * 1.6;
  const depth = size * 0.42;
  const root = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: '#0f0820', metalness: 0.55, roughness: 0.28, transparent: true, emissive: '#5a2ee0', emissiveIntensity: 0 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, depth, 3, size * 0.16), glass);
  const face = (text: string, color: string, scale: number) =>
    label(w, h, (c, W, H) => {
      c.font = `${size * scale * DOTS}px ${FONT}`;
      c.textAlign = 'center';
      c.fillStyle = color;
      c.fillText(text, W / 2, H / 2 + size * 0.04 * DOTS);
    });
  const front = face(word, '#F7F0F6', 1);
  front.position.z = depth / 2 + 0.004;
  root.add(body, front);
  const parts = [glass, front.material];
  if (back) {
    const number = face(back, '#B9A2FF', Math.min(0.8, (w - size * 0.3) / Math.max(0.01, measure(back, 1))/ size));
    number.position.z = -depth / 2 - 0.004;
    // Turned over the top edge, so it reads the right way up after the flip
    number.rotation.x = Math.PI;
    root.add(number);
    parts.push(number.material);
  }
  return {
    root,
    w,
    glass,
    fade(alpha: number) {
      root.visible = alpha > 0.01;
      for (const m of parts) m.opacity = alpha;
    },
  };
}
export type Tile = ReturnType<typeof createTile>;
