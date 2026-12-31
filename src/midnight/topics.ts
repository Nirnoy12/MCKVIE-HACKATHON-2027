import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import { createDust, onModel, shape } from './flight/dust';
import type { V3 } from './flight/parts';

/** The light each problem is shown in */
const TINTS = ['#6a2be0', '#7a2fd0', '#a02c9c', '#6a3fd8', '#8a34d8', '#5f26c8'].map((c) => new THREE.Color(c));

/** The towers and the shield are tall, so they are held a little smaller, clear of his chin */
const SIZES = [1, 1.05, 0.92, 0.78, 0.95, 0.88];

/**
 * One sculpture per problem, in the order of the list on the page. A cloud of particles
 * flows from one into the next, and the solid piece appears inside it as it settles.
 */
export function createTopics(count: number) {
  const body = new THREE.MeshStandardMaterial({ color: '#7c4fd0', metalness: 0.25, roughness: 0.3, envMapIntensity: 0.9 });
  const lit = new THREE.MeshStandardMaterial({ color: '#efe6ff', emissive: '#cdb4ff', emissiveIntensity: 0.3, roughness: 0.4 });
  const add = (to: THREE.Group, g: THREE.BufferGeometry, m: THREE.Material, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...at);
    mesh.rotation.set(...turn);
    to.add(mesh);
    return mesh;
  };
  const box = (x: number, y: number, z: number, r = 0.05) => new RoundedBoxGeometry(x, y, z, 3, r);
  const list = Array.from({ length: 6 }, () => new THREE.Group());

  // AI and agents: one mind, five helpers
  const ball = new THREE.IcosahedronGeometry(1, 4);
  add(list[0], ball, lit).scale.setScalar(0.36);
  ([[0.8, 0.45, 0.2], [-0.72, 0.55, -0.25], [0.1, -0.85, 0.35], [-0.65, -0.4, 0.5], [0.45, -0.1, -0.85]] as V3[]).forEach((p) => {
    add(list[0], ball, body, p).scale.setScalar(0.21);
    const rod = add(list[0], new THREE.CylinderGeometry(0.045, 0.045, Math.hypot(...p), 10), body, p.map((v) => v / 2) as V3);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...p).normalize());
  });

  // Web3: two links of a chain
  const link = new THREE.TorusGeometry(0.5, 0.17, 20, 48);
  add(list[1], link, body, [-0.32, 0, 0]);
  add(list[1], link, lit, [0.32, 0, 0], [Math.PI / 2, 0, 0]);

  // Health: a cross with a lit one inside
  add(list[2], box(1.7, 0.6, 0.5, 0.12), body);
  add(list[2], box(0.6, 1.7, 0.5, 0.12), body);
  add(list[2], box(1.15, 0.16, 0.56), lit);
  add(list[2], box(0.16, 1.15, 0.56), lit);

  // Smart cities: a block of towers
  add(list[3], box(1.8, 0.14, 1.8), body, [0, -0.8, 0]);
  ([[0, 0, 0.55, 1.7], [-0.55, 0.45, 0.42, 1], [0.55, -0.45, 0.42, 1.25], [0.55, 0.5, 0.36, 0.65], [-0.55, -0.5, 0.36, 0.8]] as [number, number, number, number][]).forEach(([x, z, w, h]) => {
    add(list[3], box(w, h, w, 0.04), body, [x, -0.73 + h / 2, z]);
    for (let y = 0.2; y < h - 0.1; y += 0.24) add(list[3], box(w + 0.02, 0.06, w + 0.02, 0.01), lit, [x, -0.73 + y, z]);
  });

  // Learning: a graduation cap
  add(list[4], box(1.75, 0.12, 1.75), body, [0, 0.28, 0], [0, Math.PI / 4, 0]);
  add(list[4], new THREE.CylinderGeometry(0.56, 0.64, 0.62, 36), body, [0, -0.08, 0]);
  add(list[4], new THREE.CylinderGeometry(0.645, 0.66, 0.1, 36), lit, [0, -0.36, 0]);
  add(list[4], box(0.05, 0.85, 0.05, 0.02), lit, [0, -0.12, 1.12]);
  add(list[4], box(0.16, 0.26, 0.16), lit, [0, -0.6, 1.12]);

  // Open innovation and defence: a shield
  const shield = (s: number, depth: number) => {
    const p = new THREE.Shape();
    p.moveTo(0, 1 * s);
    p.bezierCurveTo(0.35 * s, 0.8 * s, 0.6 * s, 0.74 * s, 0.82 * s, 0.72 * s);
    p.bezierCurveTo(0.86 * s, -0.1 * s, 0.55 * s, -0.7 * s, 0, -1 * s);
    p.bezierCurveTo(-0.55 * s, -0.7 * s, -0.86 * s, -0.1 * s, -0.82 * s, 0.72 * s);
    p.bezierCurveTo(-0.6 * s, 0.74 * s, -0.35 * s, 0.8 * s, 0, 1 * s);
    const g = new THREE.ExtrudeGeometry(p, { depth, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 16 });
    return g.translate(0, 0, -depth / 2);
  };
  add(list[5], shield(1, 0.24), body);
  add(list[5], shield(0.62, 0.34), lit);
  add(list[5], shield(0.4, 0.44), body);

  const dust = createDust(list.map((g) => {
    g.scale.setScalar(SIZES[list.indexOf(g)]);
    return shape(count, onModel(g));
  }), { size: 0.05, loose: 0, swirl: 0.12, solid: true });
  const root = new THREE.Group().add(...list, dust.points);
  const near = list.map(() => 0);
  const hue = new THREE.Color();
  return {
    root,
    dust,
    /**
     * at counts problems from the first one, with fractions on the way to the next;
     * show runs 0 to 1 as the section opens; spin is what the visitor dragged.
     * Returns 0 while one is held and 1 halfway to the next.
     */
    update(time: number, dt: number, at: number, show: number, spin: { x: number; y: number }, still?: boolean) {
      const from = Math.floor(at);
      const t = THREE.MathUtils.smootherstep(at - from, 0.2, 0.8);
      let moving = 0;
      let turned = 0;
      hue.setRGB(0, 0, 0);
      let sum = 0;
      list.forEach((o, i) => {
        const goal = i === from ? 1 - t : i === from + 1 ? t : 0;
        near[i] += (goal - near[i]) * (still ? 1 : 1 - Math.exp(-dt * 5));
        dust.mix[i] = near[i];
        sum += near[i];
        turned += near[i] * i;
        moving = Math.max(moving, 4 * near[i] * (1 - near[i]));
        hue.r += TINTS[i].r * near[i];
        hue.g += TINTS[i].g * near[i];
        hue.b += TINTS[i].b * near[i];
        // It melts into the cloud as it leaves, and out of it as it arrives.
        const k = THREE.MathUtils.smoothstep(near[i], 0.5, 0.95) * THREE.MathUtils.smoothstep(show, 0.6, 1);
        o.visible = k > 0.01;
        o.scale.setScalar(Math.max(0.01, k * SIZES[i]));
      });
      hue.multiplyScalar(1 / Math.max(sum, 0.01));
      dust.uniforms.tint.value.copy(hue);
      lit.emissiveIntensity = 0.32 + 0.08 * Math.sin(time * 1.8);
      dust.uniforms.time.value = time;
      dust.uniforms.alpha.value = show * THREE.MathUtils.smoothstep(moving, 0.08, 0.7);
      // One full turn on the way from each problem to the next, so it moves with the scroll
      const turn = 0.3 + (still ? 0 : 0.35 * Math.sin(time * 0.4)) + (turned / Math.max(sum, 0.01)) * Math.PI * 2;
      root.rotation.set(0.18 + spin.y + (still ? 0 : 0.05 * Math.sin(time * 0.5)), turn + spin.x, 0);
      return moving;
    },
  };
}
