import * as THREE from 'three';
import { pieces, rand, release, threads, type Shared, type V3 } from './parts';

/** A network you can turn: six layers, with every signal running from left to right */
const LAYERS: [rows: number, deep: number][] = [[4, 3], [5, 4], [6, 5], [5, 4], [4, 3], [3, 1]];

export function createNetwork(shared: Shared) {
  const layers = LAYERS.map(([rows, deep], k) =>
    Array.from({ length: rows * deep }, (_, i): V3 => {
      const [r, d] = [i % rows, Math.floor(i / rows)];
      return [(k - 2.5) * 0.92 + rand(-0.07, 0.07), (r - (rows - 1) / 2) * 0.62 + rand(-0.07, 0.07), (d - (deep - 1) / 2) * 0.66 + rand(-0.07, 0.07)];
    })
  );
  const nodes = layers.flatMap((layer, k) =>
    layer.map((at) => {
      const s = k === LAYERS.length - 1 ? 0.15 : rand(0.065, 0.12);
      return { at, size: [s, s, s] as V3, heat: rand(0.5, 0.95), glow: Math.random() < 0.6 ? rand(0.1, 0.3) : rand(0.8, 1.7), phase: k * 0.2 + rand(0, 0.12) };
    })
  );
  const links = layers.slice(1).flatMap((next, k) =>
    layers[k].flatMap((a, i) =>
      [...next]
        .sort((p, q) => Math.hypot(p[1] - a[1], p[2] - a[2]) - Math.hypot(q[1] - a[1], q[2] - a[2]))
        .slice(0, 5)
        // One signal crosses the whole network, so each line carries its own share of the way.
        .map((b, j) => ({ a, b, from: k / 5, to: (k + 1) / 5, id: ((i * 7 + j * 3) % 11) / 11 }))
    )
  );
  const root = new THREE.Group().add(
    pieces(new THREE.IcosahedronGeometry(1, 3), nodes, shared, 0.42, 0, 1),
    threads(links, 0.0055, shared, 1)
  );
  return { root, nodes, links, dispose: () => release(root) };
}
