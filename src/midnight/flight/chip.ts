import * as THREE from 'three';
import { pieces, rand, release, threads, type Piece, type Shared } from './parts';

/**
 * An AI chip that builds itself from the board up: contacts, base, bridge layer, the
 * compute cores, memory stacked round them, a frame. Then the current comes on.
 */
export function createChip(shared: Shared) {
  const parts: Piece[] = [];
  const box = (at: Piece['at'], size: Piece['size'], heat: number, glow: number, from: Piece['from']) => parts.push({ at, size, heat, glow, from });

  box([0, -0.06, 0], [4.3, 0.12, 4.3], 0.3, 0, [0, -2.6, 0, -0.18]);
  for (let i = 0; i < 196; i++) {
    const [x, z] = [(i % 14) - 6.5, Math.floor(i / 14) - 6.5];
    box([x * 0.19, 0.035, z * 0.19], [0.085, 0.07, 0.085], 0.75, 0.8, [x * 0.35, 2.2 + rand(0, 0.8), z * 0.35, 0.06 + 0.1 * Math.random()]);
  }
  box([0, 0.12, 0], [2.8, 0.1, 2.8], 0.4, 0, [-3.4, 1.4, 0, 0.18]);
  box([0, 0.2, 0], [2.36, 0.05, 2.1], 0.5, 0, [3.4, 1.8, 0, 0.27]);
  // Compute cores
  const N = 12;
  for (let i = 0; i < N * N; i++) {
    const [a, b] = [(i % N) - (N - 1) / 2, Math.floor(i / N) - (N - 1) / 2];
    const cache = Math.abs(a) < 1;
    const h = cache ? 0.05 : rand(0.08, 0.13);
    box([a * 0.1, 0.225 + h / 2, b * 0.125], [0.082, h, 0.105], cache ? 0.45 : rand(0.5, 1.05), cache ? 0.4 : rand(0.45, 1.6), [a * 0.35, 2.4 + rand(0, 1.6), b * 0.35, 0.36 + 0.2 * Math.random()]);
  }
  // Memory, six layers high, three stacks a side
  for (const side of [-1, 1])
    for (let s = 0; s < 3; s++)
      for (let k = 0; k < 6; k++) {
        const z = (s - 1) * 0.66;
        box([side * 0.9, 0.245 + k * 0.042, z], [0.36, 0.032, 0.54], k % 2 ? 0.55 : 0.7, k % 2 ? 0.12 : 0.55, [side * 2.6, 0.7 + k * 0.32, (s - 1) * 0.7, 0.5 + s * 0.03 + k * 0.022]);
      }
  // The frame round it all
  for (const [x, z, w, d, k] of [[0, 1.31, 2.8, 0.18, 0], [0, -1.31, 2.8, 0.18, 1], [1.31, 0, 0.18, 2.44, 2], [-1.31, 0, 0.18, 2.44, 3]])
    box([x, 0.27, z], [w, 0.2, d], 0.4, 0, [x * 1.8, 1.7, z * 1.8, 0.68 + k * 0.025]);

  const wires: Parameters<typeof threads>[0] = [];
  const spin = (side: number, x: number, z: number): [number, number] => ([[x, z], [-z, x], [-x, -z], [z, -x]] as [number, number][])[side];
  for (let side = 0; side < 4; side++)
    for (let k = 0; k < 15; k++) {
      const near = (k - 7) * 0.16;
      const far = (k - 7) * 0.25;
      const path = [[near, 1.42], [near, 1.52], [far, 1.62 + Math.abs(far - near) * 0.55], [far, 2.08]].map(([x, z]) => spin(side, x, z));
      const id = Math.random();
      path.slice(1).forEach((p, i) => wires.push({ a: [path[i][0], 0.012, path[i][1]], b: [p[0], 0.012, p[1]], from: i / 3, to: (i + 1) / 3, id }));
      const [ex, ez] = path[3];
      box([ex, 0.03, ez], [0.1, 0.06, 0.1], 0.6, 0.3, [ex, 0.9, ez, 0.62 + 0.14 * Math.random()]);
    }
  // Small parts in the corners of the board
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]])
    for (let k = 0; k < 5; k++)
      box([x * (1.72 + (k % 3) * 0.16), 0.07, z * (1.66 + Math.floor(k / 3) * 0.24)], [0.1, 0.14, 0.17], 0.4, k === 2 ? 0.8 : 0, [x * 1.4, 1.5 + 0.3 * k, z * 1.4, 0.55 + 0.2 * Math.random()]);

  const root = new THREE.Group().add(pieces(new THREE.BoxGeometry(1, 1, 1), parts, shared, 0.2, 0, 2), threads(wires, 0.009, shared, 2));
  return { root, parts, dispose: () => release(root) };
}
