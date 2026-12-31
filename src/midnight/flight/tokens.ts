import * as THREE from 'three';
import { QUESTIONS, tokenize } from '../story';
import { pieces, ramp, release, type Shared } from './parts';
import { createTile } from './tiles';

/**
 * Tokenization. A sentence, the visitor's own if they like, stands as plain words, is
 * cut into tokens, each token turns over to show its number, and a list of values
 * grows out behind it. The one under the cursor steps forward.
 */
const SIZE = 0.36;
const DEEP = 14;
const LINE = 4.1; // longest line, in units

function build(text: string, shared: Shared) {
  const root = new THREE.Group();
  const words = tokenize(text);
  const tiles = words.map(({ text: t, id }) => createTile(t, SIZE, id));
  // Where each token stands in the sentence, and once it is cut loose
  const spots: { row: number; whole: number; apart: number }[] = [];
  let [row, whole, apart] = [0, 0, 0];
  tiles.forEach((t, i) => {
    // A word and its ending stay on one line.
    let need = t.w;
    for (let k = i + 1; words[k]?.joined; k++) need += tiles[k].w + 0.09;
    if (i && !words[i].joined && apart + need > LINE) {
      row++;
      whole = apart = 0;
    }
    if (words[i].joined && apart) whole -= SIZE * 0.28;
    spots.push({ row, whole: whole + t.w / 2, apart: apart + t.w / 2 });
    whole += t.w - SIZE * 0.34;
    apart += t.w + 0.09;
    root.add(t.root);
  });
  const rows = row + 1;
  // Long sentences take three or four lines; they shrink to fit the same place.
  const fit = Math.min(1, 2.4 / rows);
  root.scale.setScalar(fit);
  root.position.x = -2.25;

  const cells = tiles.flatMap((t, i) =>
    Array.from({ length: DEEP }, (_, k) => ({ i, k, long: t.w * (0.25 + 0.65 * Math.abs(Math.sin(i * 3.7 + k * 1.9))), up: 0.05 + 0.2 * Math.abs(Math.sin(i * 5.1 + k * 2.7)) }))
  );
  const mesh = pieces(
    new THREE.BoxGeometry(1, 1, 1),
    cells.map(({ i, k }) => ({ at: [0, 0, 0], size: [1, 1, 1], heat: 0.35 + 0.6 * Math.abs(Math.sin(i * 2.3 + k * 4.1)), glow: 0.15 + 0.75 * Math.abs(Math.sin(i * 7.7 + k * 2.3)) ** 3, phase: k / DEEP + i * 0.13 })),
    shared,
    0.22
  );
  root.add(mesh);
  return { root, tiles, spots, rows, cells, mesh, near: tiles.map(() => 0), born: -1 };
}

export function createTokens(shared: Shared) {
  const root = new THREE.Group();
  let said = QUESTIONS[0];
  let now = build(said, shared);
  root.add(now.root);
  const o = new THREE.Object3D();
  const at = new THREE.Vector3();
  let last = 0;

  return {
    root,
    /** Replace the sentence; the new one plays its cut again */
    say(text: string) {
      if (text === said || !tokenize(text).length) return;
      said = text;
      root.remove(now.root);
      release(now.root);
      now = build(text, shared);
      now.born = -2;
      root.add(now.root);
    },
    /** t runs 0 to 1 while the step is read */
    update(t: number, time: number, alpha: number, camera: THREE.Camera, touch: THREE.Vector4, still?: boolean) {
      const { tiles, spots, rows, cells, mesh, near } = now;
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      if (now.born === -2) now.born = time;
      // A new sentence catches up with the scroll in its own time.
      if (now.born >= 0 && !still) t = Math.min(t, (time - now.born) / 3.2);
      const grown = ramp(0.6, 0.95, t);
      const late = 0.16 / tiles.length;
      let best = -1;
      let gap = 0.13;
      tiles.forEach((tile, i) => {
        tile.root.getWorldPosition(at).project(camera);
        const d = Math.hypot((at.x - touch.x) * touch.z * 0.6, at.y - touch.y);
        if (d < gap && touch.w > 0.5) [best, gap] = [i, d];
      });
      tiles.forEach((tile, i) => {
        const { row, whole, apart } = spots[i];
        const cut = ramp(0.14 + i * late, 0.34 + i * late, t);
        const flip = ramp(0.38 + i * late, 0.58 + i * late, t);
        near[i] += ((i === best ? 1 : 0) - near[i]) * (still ? 1 : 1 - Math.exp(-dt * 7));
        const y = ((rows - 1) / 2 - row) * 1.0 + 0.05 * Math.sin(time * 0.6 + i * 1.3) * cut;
        tile.root.position.set(THREE.MathUtils.lerp(whole, apart, cut), y, (0.18 * Math.sin(i * 2.1) + 0.55 * Math.sin(flip * Math.PI)) * cut + 0.42 * near[i]);
        tile.root.rotation.set(-Math.PI * flip, 0.1 * Math.sin(time * 0.5 + i) * cut, 0);
        tile.glass.emissiveIntensity = 0.04 + 0.16 * cut * (0.5 + 0.5 * Math.sin(time * 1.3 - i * 0.8)) + 0.6 * Math.sin(flip * Math.PI) + 0.7 * near[i];
        tile.fade(alpha);
      });
      cells.forEach(({ i, k, long, up }, c) => {
        const start = k / DEEP / 1.4;
        const out = ramp(start, start + 0.28, grown);
        const p = tiles[i].root.position;
        const beat = 1 + (0.3 + 0.5 * near[i]) * Math.sin(time * (1.1 + near[i]) + i * 1.7 + k * 0.9);
        o.position.set(p.x, p.y, p.z - 0.24 - k * (0.2 + 0.05 * near[i]) * out);
        o.scale.set(long * out + 1e-4, up * beat * (1 + near[i]) * out + 1e-4, 0.075 * out + 1e-4);
        o.updateMatrix();
        mesh.setMatrixAt(c, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = grown > 0.001 && alpha > 0.3;
      return grown;
    },
    dispose: () => release(root),
  };
}
