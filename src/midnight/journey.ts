import * as THREE from 'three';
import { createChip } from './flight/chip';
import { createInference } from './flight/inference';
import { createLaptop } from './flight/laptop';
import { createNetwork } from './flight/network';
import { pieces, ramp, rand, release, type Shared, type V3 } from './flight/parts';
import { createDust, onBoxes, onLines, shape } from './flight/dust';
import { createProjects } from './flight/projects';
import { createTokens } from './flight/tokens';
import { createGhost, SIGNS } from './ghost';
import { wheelTurn } from './story';

/**
 * The About section: one camera flight that follows a question. It is cut into tokens,
 * runs through a network, comes out as an answer, meets the chip that computes it, and
 * ends as software on a laptop. Scrolling moves the camera, dragging turns what is there.
 */

const TOKENS: V3 = [-0.35, 0.15, -16];
const NETWORK: V3 = [-0.25, 0, -34];
const ANSWER: V3 = [-0.3, 0.42, -52];
const CHIP: V3 = [-0.15, -0.25, -70];
const WHEEL: V3 = [-0.2, 0, -90];
const LAPTOP: V3 = [0, -0.1, -112];

// Where the camera is and what it looks at, by share of the section scrolled
const PATH: [at: number, eye: V3, target: V3][] = [
  [0, [0, 0, 7.4], [0, 0, -2]],
  [0.07, [0, 0.1, 6.2], [0, 0, -2]],
  [0.1, [0.15, 0.1, -1], [0, 0, -14]],
  [0.135, [0, 0.3, -7.4], [0, 0, -16]],
  [0.235, [0, 0.1, -7.9], [0, 0, -16]],
  [0.265, [0.2, 0, -17.5], [0, 0, -32]],
  [0.295, [0, 0.4, -24.1], [0, 0, -34]],
  [0.37, [0, 0.1, -24.6], [0, 0, -34]],
  [0.4, [0, 0, -36], [0, 0, -50]],
  [0.43, [0, 0.2, -43.1], [0, 0, -52]],
  [0.525, [0, 0.1, -43.5], [0, 0, -52]],
  [0.553, [0, 1, -54], [0, -0.3, -68]],
  [0.58, [0, 3.9, -62.3], [0, -0.1, -70]],
  [0.69, [0, 4.3, -62.6], [0, -0.1, -70]],
  [0.715, [0, 2.4, -72], [0, 0.2, -86]],
  [0.745, [0, 0.4, -81.2], [0, 0, -90]],
  [0.875, [0, 0.3, -81.5], [0, 0, -90]],
  [0.905, [0, 1.2, -91.5], [0, 0, -108]],
  [0.94, [0, 0.7, -101.6], [0, -0.15, -112]],
  [1, [0, 0.9, -101.9], [0, -0.1, -112]],
];

/** 1 while a chapter is on, easing at both ends */
const present = (h: number, a: number, b: number, soft = 0.018) => ramp(a, a + soft, h) * (1 - ramp(b - soft, b, h));

/** Where the cloud of particles lets go of one chapter, and where it has reached the next */
const LEAVES: [number, number][] = [
  [0.07, 0.135],
  [0.232, 0.297],
  [0.366, 0.432],
  [0.522, 0.582],
  [0.688, 0.748],
  [0.872, 0.942],
];

/** Thin streaks along the way. They show only at speed, so every stop stays clear. */
function streaks(shared: Shared) {
  const list = Array.from({ length: 220 }, () => {
    const turn = rand(0, Math.PI * 2);
    const reach = rand(2.2, 6);
    return {
      at: [Math.cos(turn) * reach * 1.2, Math.sin(turn) * reach, rand(-104, 4)] as V3,
      size: [0.012, 0.012, rand(0.2, 0.7)] as V3,
      heat: rand(0.4, 0.8),
      glow: rand(0.6, 1.6),
    };
  });
  return pieces(new THREE.BoxGeometry(1, 1, 1), list, shared, 0.4, 1);
}

export function createJourney(environment: THREE.Texture) {
  const shared: Shared = {
    time: { value: 0 },
    warp: { value: 0 },
    build: { value: 0 },
    power: { value: 0 },
    cool: { value: 0.5 },
    touch: { value: new THREE.Vector4(0, 0, 1, 0) },
  };
  const scene = new THREE.Scene();
  scene.environment = environment;
  scene.environmentIntensity = 0.8;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  const rim = new THREE.DirectionalLight('#c04aa8', 1.3);
  rim.position.set(-4, 3, -3);
  const cool = new THREE.DirectionalLight('#7a55ff', 3);
  cool.position.set(4, 2, -2);
  scene.add(rim, cool);

  // Its outlines run back from the sign and widen into the tunnel the camera takes.
  const sign = createGhost(SIGNS.code, {
    grow: 2.6,
    stream: (i, t, out) => out.set(1.5 * Math.sin(i * 0.075 + t * 0.35) * (i / 45), 1.1 * Math.sin(i * 0.07 - t * 0.28 + 1) * (i / 45), -0.21 * i),
  });
  const tokens = createTokens(shared);
  const network = createNetwork(shared);
  const answer = createInference(shared);
  const chip = createChip(shared);
  const wheel = createProjects();
  const app = createLaptop();
  tokens.root.position.set(...TOKENS);
  network.root.position.set(...NETWORK);
  answer.root.position.set(...ANSWER);
  chip.root.position.set(...CHIP);
  wheel.root.position.set(...WHEEL);
  app.root.position.set(...LAPTOP);
  // Clear of the copy beside them
  tokens.root.scale.setScalar(0.9);
  const chapters: { root: THREE.Object3D; from: number; to: number }[] = [
    { root: sign.group, from: -1, to: 0.115 },
    { root: tokens.root, from: 0.085, to: 0.265 },
    { root: network.root, from: 0.235, to: 0.405 },
    { root: answer.root, from: 0.37, to: 0.55 },
    { root: chip.root, from: 0.525, to: 0.725 },
    { root: wheel.root, from: 0.69, to: 0.905 },
    { root: app.root, from: 0.875, to: 2 },
  ];
  // One cloud of particles leads the way: it leaves each chapter, and becomes the next.
  const plates = (list: [number, number, number, number][], z = 0, deep = 0.12) => list.map(([x, y, w, h]) => ({ at: [x, y, z] as V3, size: [w, h, deep] as V3 }));
  const COUNT = 8000;
  const dust = createDust(
    [
      shape(COUNT, onLines([[[-0.95, 0.7, 0], [-1.75, 0, 0]], [[-1.75, 0, 0], [-0.95, -0.7, 0]], [[0.25, 0.95, 0], [-0.25, -0.95, 0]], [[0.95, 0.7, 0], [1.75, 0, 0]], [[1.75, 0, 0], [0.95, -0.7, 0]]])),
      shape(COUNT, onBoxes([0, 1, 2, 3, 4, 5].flatMap((k) => plates([[-1.75, 0.5, 0.95, 0.5], [-0.65, 0.5, 0.95, 0.5], [0.4, 0.5, 0.8, 0.5], [-1.8, -0.5, 0.9, 0.5], [-0.8, -0.5, 0.8, 0.5], [0.3, -0.5, 1.1, 0.5]], -k * 0.5, 0.08)))),
      (() => {
        const line = onLines(network.links.map((l) => [l.a, l.b]));
        return shape(COUNT, (out, i) => {
          if (i % 2) return line(out);
          const node = network.nodes[i % network.nodes.length];
          out.randomDirection().multiplyScalar(node.size[0] * 1.5).add(new THREE.Vector3(...node.at));
        });
      })(),
      shape(COUNT, onBoxes(plates([[-1.9, 1.42, 0.6, 0.42], [-1.2, 1.42, 0.65, 0.42], [-0.45, 1.42, 0.75, 0.42], [-1.85, 0.5, 0.8, 0.42], ...[0, 1, 2, 3].map((k): [number, number, number, number] => [0.2, -0.42 - k * 0.42, 2.8, 0.2])]))),
      shape(COUNT, onBoxes(chip.parts, 0.7)),
      shape(COUNT, onBoxes([...plates([[0, 0, 3.3, 2.1]]), ...plates([[-0.6, -0.1, 1.9, 1.4]], 0.4, 0.05), ...plates([[1, 0.5, 1, 0.6], [1, -0.6, 1, 0.6]], 0.7, 0.05)], 0.85)),
      shape(COUNT, onBoxes([{ at: [0, -1.52, 1.5], size: [4.7, 0.13, 3.1] }, { at: [0, 0, 0.1], size: [4.7, 3, 0.1] }], 0.6)),
    ],
    { size: 0.017, loose: 0.7, swirl: 0.36 }
  );
  scene.add(dust.points);
  const homes = [new THREE.Vector3(), ...[TOKENS, NETWORK, ANSWER, CHIP, WHEEL, LAPTOP].map((v) => new THREE.Vector3(...v))];
  const quiet = [0, 0.05, 0.14, 0.02, 0.5, 0.08, 0.05];
  const wind = streaks(shared);
  scene.add(wind, ...chapters.map((c) => c.root));

  const curves = [1, 2].map((k) => PATH.map((p) => new THREE.Vector3(...(p[k] as V3))));
  const target = new THREE.Vector3();
  const level = new THREE.Quaternion();
  const before = new THREE.Vector3(0, 0, 7.4);
  const head = new THREE.Vector3();
  let last = 0;
  // Smooth through every stop, without swinging past it
  const follow = (points: THREE.Vector3[], h: number, out: THREE.Vector3) => {
    let i = 0;
    while (i < PATH.length - 2 && h > PATH[i + 1][0]) i++;
    const [a, b] = [PATH[i][0], PATH[i + 1][0]];
    const t = THREE.MathUtils.clamp((h - a) / (b - a), 0, 1);
    for (const axis of ['x', 'y', 'z'] as const) {
      const slope = (k: number) => {
        if (k <= 0 || k >= PATH.length - 1) return 0;
        const l = (points[k][axis] - points[k - 1][axis]) / (PATH[k][0] - PATH[k - 1][0]);
        const r = (points[k + 1][axis] - points[k][axis]) / (PATH[k + 1][0] - PATH[k][0]);
        return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
      };
      const [p, q, s] = [points[i][axis], points[i + 1][axis], b - a];
      const [t2, t3] = [t * t, t * t * t];
      out[axis] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * s * slope(i) + (3 * t2 - 2 * t3) * q + (t3 - t2) * s * slope(i + 1);
    }
    return out;
  };

  return {
    scene,
    camera,
    /** shift moves the view up the screen, as a share of its height; spin is what the visitor dragged, in radians */
    update(h: number, time: number, pointer: { x: number; y: number }, width: number, height: number, shift: number, still?: boolean, awake = 0, spin = { x: 0, y: 0 }, picks: number[] = [], ratio = 1) {
      chapters.forEach((c) => (c.root.visible = h >= c.from && h <= c.to));
      follow(curves[0], h, camera.position);
      follow(curves[1], h, target);
      const pixels = (height * ratio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      const dt = Math.max(1 / 120, Math.min(0.1, time - last));
      last = time;
      const rush = still ? 0 : Math.min(1, Math.abs(camera.position.z - before.z) / dt / 26);
      before.copy(camera.position);
      shared.warp.value += (rush * 1.4 - shared.warp.value) * (1 - Math.exp(-dt * 7));
      wind.visible = shared.warp.value > 0.4;
      shared.time.value = time;

      camera.position.x += pointer.x * 0.28;
      camera.position.y -= pointer.y * 0.18;
      camera.aspect = width / height;
      // Narrow windows need a wider view. It never changes with speed: that reads as a sudden zoom.
      camera.fov = 35 * Math.max(1, 1.52 / camera.aspect);
      camera.lookAt(target);
      // The copy stands on the right, so the way ahead sits left of the middle.
      camera.setViewOffset(width, height, width * 0.15, -shift * height, width, height);
      camera.updateMatrixWorld();

      const touch = shared.touch.value;
      touch.set(pointer.x, -pointer.y, camera.aspect, touch.w + ((still ? 0 : awake) - touch.w) * (1 - Math.exp(-dt * 4)));
      // Violet all the way, warmest where the chip comes alive
      const on = ramp(0.665, 0.69, h);
      shared.cool.value = 0.75 - 0.2 * ramp(0.27, 0.3, h) - 0.15 * on;
      const sway = still ? 0 : Math.sin(time * 0.35);

      if (chapters[0].root.visible) {
        head.set(-0.5 + 0.3 * Math.sin(time * 0.55) + pointer.x * 0.7, 0.25 * Math.sin(time * 0.8) - pointer.y * 0.75, 0);
        sign.update(time, head, still);
        sign.uniforms.alpha.value = 1 - ramp(0.075, 0.108, h);
      }
      if (chapters[1].root.visible) {
        const grown = tokens.update(THREE.MathUtils.clamp((h - 0.115) / 0.12, 0, 1), time, present(h, 0.105, 0.262, 0.028), camera, touch, still);
        tokens.root.rotation.set(spin.y + 0.2 * grown, spin.x + 0.06 * sway - 0.5 * grown, 0);
      }
      if (chapters[2].root.visible) network.root.rotation.set(spin.y + 0.12, spin.x + 0.42 + 0.3 * sway, 0);
      if (chapters[3].root.visible) {
        // A short screen leaves less room beside the copy.
        const short = height < 800;
        answer.root.scale.setScalar(short ? 0.68 : 0.8);
        answer.root.position.y = ANSWER[1] + (short ? 0.2 : 0);
        answer.update(time, present(h, 0.4, 0.545, 0.026), picks, camera, touch, still);
        answer.root.rotation.set(spin.y, spin.x + 0.16 + 0.08 * sway, 0);
      }
      if (chapters[4].root.visible) {
        shared.build.value = THREE.MathUtils.clamp((h - 0.55) / 0.115, 0, 1) * 0.98;
        shared.power.value = on;
        // It turns as it is built, and comes to rest facing the reader.
        chip.root.rotation.set(spin.y, spin.x + 0.55 + 0.12 * sway - 1.5 * (1 - ramp(0.55, 0.68, h)), 0);
      }
      if (chapters[5].root.visible) wheel.update(wheelTurn(h, spin.x), spin.y * 0.5, time, present(h, 0.715, 0.9, 0.028), camera, touch, still);
      if (chapters[6].root.visible) {
        app.pose(1 - ramp(0.905, 0.955, h), time);
        app.root.rotation.y = 0.1 * Math.sin(time * 0.4) + pointer.x * 0.06;
        app.root.position.y = LAPTOP[1] + 0.05 * Math.sin(time * 0.8);
      }

      // The cloud: how much of it is where, straight from the scroll, so it flows back too
      let k = 0;
      while (k < LEAVES.length && h >= LEAVES[k][1]) k++;
      const part = k < LEAVES.length ? ramp(LEAVES[k][0], LEAVES[k][1], h) : 0;
      dust.mix.fill(0);
      dust.mix[k] = 1 - part;
      if (part) dust.mix[k + 1] = part;
      const [here, there] = [chapters[k].root, chapters[Math.min(k + 1, 6)].root];
      const p = dust.points;
      p.position.lerpVectors(homes[k], homes[Math.min(k + 1, 6)], part);
      p.quaternion.slerpQuaternions(k === 0 || k === 5 ? level : here.quaternion, k === 4 || k === 6 ? level : there.quaternion, part);
      p.scale.setScalar(THREE.MathUtils.lerp(k === 5 ? 1 : here.scale.x, k === 4 ? 1 : there.scale.x, part));
      const flying = ramp(0, 0.22, part) * (1 - ramp(0.8, 1, part));
      // At rest only a little stays about; the chip's share fades as the real parts land.
      const rest = THREE.MathUtils.lerp(quiet[k], quiet[Math.min(k + 1, 6)], part) * (k === 4 ? 1 - 0.8 * ramp(0.58, 0.67, h) : 1);
      dust.uniforms.alpha.value = still ? rest : Math.max(rest, flying * 0.95);
      dust.uniforms.time.value = time;
      dust.uniforms.pixels.value = pixels;
      dust.uniforms.touch.value.copy(touch);
    },
    say: (text: string) => tokens.say(text),
    option: (x: number, y: number) => answer.option(x, y, camera),
    /** Everything in view at once, to prepare the graphics card while the page loads */
    /** Everything takes part in the next picture, in view or not, until the returned function is called */
    showAll: () => {
      const culled: THREE.Object3D[] = [];
      scene.traverse((o) => {
        o.visible = true;
        if (o.frustumCulled) culled.push(o);
        o.frustumCulled = false;
      });
      return () => culled.forEach((o) => (o.frustumCulled = true));
    },
    dispose() {
      for (const c of [sign, tokens, network, answer, chip, wheel, app]) c.dispose();
      release(scene);
    },
  };
}
