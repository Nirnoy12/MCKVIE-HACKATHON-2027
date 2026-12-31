import * as THREE from 'three';
import { oddsFor, OPTIONS, PROMPT } from '../story';
import { pieces, ramp, release, threads, type Shared, type V3 } from './parts';
import { createTile, FONT, label } from './tiles';

/**
 * Inference. Everything written so far is weighed, the options fill up, and the word
 * that is chosen flies into the sentence. The page decides which one; this shows it.
 */
const CELLS = 24;
const LEFT = -2.3;
const LAST = OPTIONS.length;
const rowAt = (r: number) => -0.42 - r * 0.42;

export function createInference(shared: Shared) {
  const root = new THREE.Group();
  let x = LEFT;
  const asked = PROMPT.map((word) => {
    const tile = createTile(word, 0.27);
    const home = new THREE.Vector3(x + tile.w / 2, 1.42, 0);
    x += tile.w + 0.07;
    tile.root.position.copy(home);
    root.add(tile.root);
    return { tile, home };
  });
  const slots = OPTIONS.map((words) => ({
    tiles: words.map((word) => {
      const tile = createTile(word, 0.27);
      root.add(tile.root);
      return tile;
    }),
    word: -1,
    in: 0,
    home: new THREE.Vector3(),
  }));

  // One list per step and per word before it, because the chances depend on that word
  const lists = OPTIONS.flatMap((words, step) =>
    (step ? OPTIONS[step - 1] : ['']).map((_, before) => {
      const chances = oddsFor(Array(step).fill(before), step);
      const mesh = label(
        4.6,
        1.75,
        (c, W, H) => {
          const dots = W / 4.6;
          c.font = `${0.2 * dots}px ${FONT}`;
          words.forEach((word, r) => {
            const y = H / 2 - (rowAt(r) + 1.05) * dots;
            c.fillStyle = '#F7F0F6';
            c.textAlign = 'left';
            c.fillText(word, 0, y);
            c.fillStyle = '#B9A2FF';
            c.textAlign = 'right';
            c.fillText(chances[r] + '%', W - 4, y);
          });
        },
        150
      );
      mesh.position.set(LEFT + 2.3, -1.05, 0.05);
      root.add(mesh);
      return { mesh, step, before, on: 0 };
    })
  );
  const bars = pieces(
    new THREE.BoxGeometry(1, 1, 1),
    Array.from({ length: 4 * CELLS }, (_, i) => ({ at: [0, 0, 0] as V3, size: [1, 1, 1] as V3, heat: 0.5, glow: 0.8, phase: (i % CELLS) / CELLS })),
    shared,
    0.25
  );
  root.add(bars);
  const look = bars.geometry.getAttribute('look') as THREE.InstancedBufferAttribute;
  const full = [0, 0, 0, 0];
  const warm = [0, 0, 0, 0];
  const o = new THREE.Object3D();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  let arcs: ReturnType<typeof threads> | null = null;
  let glow = 0;
  let last = 0;
  let step = -1;
  let shown = 0;

  // Attention: lines from every word so far to the place of the next one
  const weigh = (to: THREE.Vector3) => {
    if (arcs) {
      root.remove(arcs);
      release(arcs);
    }
    const from = [...asked.map((q) => q.home), ...slots.slice(0, step).map((s) => s.home)];
    const list = from.flatMap((p, i) => {
      const mid = p.clone().lerp(to, 0.5);
      mid.y = Math.max(p.y, to.y) + (p.y > 1 ? -0.2 : 0.35);
      mid.z += 0.7 + 0.12 * i;
      const way = new THREE.QuadraticBezierCurve3(p, mid, to).getPoints(18);
      return way.slice(1).map((q, k) => ({ a: way[k].toArray() as V3, b: q.toArray() as V3, from: k / 18, to: (k + 1) / 18, id: (i * 0.137) % 1 }));
    });
    arcs = threads(list, 0.008, shared);
    root.add(arcs);
    glow = 0;
  };
  /** The option under a point on screen (-1 to 1), or -1 */
  const option = (px: number, py: number, camera: THREE.Camera) => {
    if (!root.visible || shown < 0.6 || step >= LAST) return -1;
    for (let r = 0; r < 4; r++) {
      root.localToWorld(a.set(LEFT - 0.1, rowAt(r), 0)).project(camera);
      root.localToWorld(b.set(LEFT + 4.7, rowAt(r), 0)).project(camera);
      const t = (px - a.x) / (b.x - a.x);
      if (t < 0 || t > 1) continue;
      root.localToWorld(o.position.set(LEFT, rowAt(r) + 0.21, 0)).project(camera);
      if (Math.abs(py - (a.y + (b.y - a.y) * t)) < Math.abs(o.position.y - a.y)) return r;
    }
    return -1;
  };

  return {
    root,
    option,
    update(time: number, alpha: number, picks: number[], camera: THREE.Camera, touch: THREE.Vector4, still?: boolean) {
      const dt = still ? 1 : Math.min(0.1, Math.max(0, time - last));
      last = time;
      shown = alpha;
      const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate));
      const over = touch.w > 0.5 ? option(touch.x, touch.y, camera) : -1;
      asked.forEach(({ tile }, i) => {
        tile.glass.emissiveIntensity = 0.04 + 0.25 * Math.max(0, Math.sin(time * 1.5 - i * 0.7));
        tile.fade(alpha);
      });
      // The sentence so far, laid out from the widths of the chosen words
      let at = LEFT;
      slots.forEach((slot, j) => {
        const chosen = picks[j] ?? -1;
        if (chosen >= 0 && chosen !== slot.word) {
          slot.word = chosen;
          slot.in = 0;
        }
        const goal = chosen >= 0 ? 1 : 0;
        slot.in += THREE.MathUtils.clamp(goal - slot.in, -dt * 1.2, dt * 0.75);
        const k = ramp(0, 1, slot.in);
        slot.tiles.forEach((tile, w) => {
          if (w !== slot.word || k <= 0) return tile.fade(0);
          slot.home.set(at + tile.w / 2, 0.5, 0);
          tile.root.position.set(THREE.MathUtils.lerp(LEFT + 0.35, slot.home.x, k), THREE.MathUtils.lerp(rowAt(w), slot.home.y, k), 0.8 * Math.sin(k * Math.PI) + 0.02 * Math.sin(time * 0.8 + j));
          tile.root.rotation.y = (1 - k) * 0.8;
          tile.glass.emissiveIntensity = 0.06 + 1.1 * Math.sin(k * Math.PI);
          tile.fade(alpha * ramp(0, 0.2, k));
        });
        if (chosen >= 0) at += slot.tiles[chosen].w + 0.07;
      });
      if (step !== picks.length) {
        step = picks.length;
        if (step < LAST) weigh(new THREE.Vector3(at + 0.25, 0.5, 0));
      }
      // The next options wait until the last word has landed.
      const landed = step === 0 || slots[step - 1].in > 0.8;
      glow += ((step < LAST && landed ? 1 : 0) - glow) * ease(2.5);
      if (arcs) {
        arcs.visible = glow * alpha > 0.01;
        arcs.material.uniforms.alpha.value = glow * alpha;
      }
      const odds = oddsFor(picks);
      const row = step ? picks[step - 1] : 0;
      lists.forEach((l) => {
        const mine = l.step === step && l.before === row && landed;
        l.on += ((mine ? 1 : 0) - l.on) * ease(mine ? 3 : 7);
        l.mesh.visible = l.on * alpha > 0.01;
        l.mesh.material.opacity = l.on * alpha;
      });
      const best = Math.max(...odds);
      for (let r = 0; r < 4; r++) {
        const aim = step < LAST && landed ? (odds[r] / 100) * CELLS : 0;
        full[r] += (aim - full[r]) * ease(2.2);
        warm[r] += ((r === over ? 1 : 0) - warm[r]) * ease(8);
        const hot = Math.max(warm[r], odds[r] === best ? 0.55 : 0);
        for (let k = 0; k < CELLS; k++) {
          const i = r * CELLS + k;
          const lit = THREE.MathUtils.clamp(full[r] - k, 0, 1);
          const size = (0.35 + 0.65 * lit) * (step < LAST ? 1 : 0.7);
          const lift = warm[r] * (0.5 + 0.5 * Math.sin(time * 4 - k * 0.5));
          o.position.set(LEFT + 1.12 + k * 0.114, rowAt(r), -0.02 + 0.12 * lift);
          o.scale.set(0.084 * size, (0.2 + 0.05 * lift) * size, (0.06 + 0.3 * lit * (0.7 + hot)) * size);
          o.updateMatrix();
          bars.setMatrixAt(i, o.matrix);
          look.setXY(i, 0.5 + 0.45 * hot, lit * (0.9 + 1.5 * hot) + 0.25 * warm[r]);
        }
      }
      bars.visible = alpha > 0.3;
      bars.instanceMatrix.needsUpdate = true;
      look.needsUpdate = true;
    },
    dispose: () => release(root),
  };
}
