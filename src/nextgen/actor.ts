import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  OctahedronGeometry,
  MeshStandardMaterial,
  PointLight,
  Vector3,
  InstancedMesh,
  Sprite,
  SpriteMaterial,
  CanvasTexture,
  AdditiveBlending,
  Scene,
  SkinnedMesh,
  Texture,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { createActor } from '../components/characterActivities';
import { ease } from './projection';

import { aperture } from './aperture';

// Hero, close examination, side reach, dial, passing shoulder, final portrait.
// Progress, azimuth, elevation, distance, focus height, lateral truck, FOV, roll.
const shots = [
  [0, -0.11, 0.025, 3.65, 1.2, 0, 32, 0],
  [0.18, -0.31, 0.08, 3.21, 1.33, -0.04, 31, -0.026],
  [0.39, 0.34, 0.06, 2.11, 1.52, 0.08, 29, 0.035],
  [0.61, 1.31, 0.22, 2.54, 1.34, -0.23, 36, 0.096],
  [0.86, 0.43, 0.16, 5.5, 0.63, 0, 40, 0.026],
  [1.06, 0, 0.08, 7.68, 0.14, 0, 37, 0],
  [1.31, -0.75, 0.38, 4.55, 0.83, 0.13, 43, -0.12],
  [1.53, -2.16, 0.21, 2.45, 1.44, 0.28, 40, -0.08],
  [1.79, -0.83, 0.03, 3.65, 1.29, -0.44, 34, 0.035],
  [2, -0.38, -0.035, 3.78, 1.16, -0.52, 32, 0],
];
// Hermite with zero tangents at the reading positions.
function shot(p: number, channel: number) {
  let i = 0;
  while (i < shots.length - 2 && shots[i + 1][0] < p) i++;
  const a = shots[i],
    b = shots[i + 1],
    duration = b[0] - a[0],
    u = (p - a[0]) / duration;
  function slope(j: number) {
    if (!j || j === shots.length - 1 || j === 5) return 0;
    const prev = shots[j - 1],
      next = shots[j + 1],
      v = shots[j][channel];
    if ((next[channel] - v) * (v - prev[channel]) <= 0) return 0;
    return (next[channel] - prev[channel]) / (next[0] - prev[0]);
  }
  return (
    a[channel] +
    (b[channel] - a[channel]) * u * u * (3 - 2 * u) +
    duration * u * (1 - u) * ((1 - u) * slope(i) - u * slope(i + 1))
  );
}

export async function createWorld(slot: HTMLElement, cancelled: () => boolean) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.05, 60);
  const draco = new DRACOLoader().setDecoderPath('/draco/');
  const hide = () => slot.classList.remove('nx-ready');
  const dispose = () => {
    hide();
    canvas.removeEventListener('webglcontextlost', hide);
    canvas.remove();
    scene.traverse((obj) => {
      if (!(obj instanceof Mesh || obj instanceof Sprite)) return;
      if (obj instanceof InstancedMesh) obj.dispose();
      if (obj instanceof Mesh) obj.geometry.dispose();
      if (obj instanceof SkinnedMesh) obj.skeleton.dispose();
      for (const m of [obj.material].flat()) {
        for (const tex of Object.values(m))
          if (tex instanceof Texture) {
            tex.dispose();
            tex.image?.close?.();
          }
        m.dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
  };
  try {
    const file = await new GLTFLoader().setDRACOLoader(draco).loadAsync('/character1.glb');
    if (cancelled()) {
      scene.add(file.scene);
      dispose();
      return;
    }
    const actor = createActor(file.scene);
    const blades = aperture();
    const head = actor.group.children[0].children[0].children[0];
    const key = new DirectionalLight(0xffefe0, 1.75);
    const rim = new DirectionalLight(0x7ae9ff, 4.7);
    const fill = new DirectionalLight(0xb7cdff, 0.72);
    const signal = new Mesh(
      new OctahedronGeometry(0.074),
      new MeshStandardMaterial({
        color: 0xc8fcff,
        metalness: 0.42,
        roughness: 0.19,
        emissive: 0x53d5ff,
        emissiveIntensity: 0.58,
        flatShading: true,
      })
    );
    const glow = new PointLight(0x73e7ff, 0.19, 1.45);
    const disk = document.createElement('canvas');
    disk.width = disk.height = 96;
    const ink = disk.getContext('2d')!;
    const bloom = ink.createRadialGradient(48, 48, 0, 48, 48, 48);
    bloom.addColorStop(0, '#bfffff');
    bloom.addColorStop(0.22, '#49d6ff80');
    bloom.addColorStop(1, '#489aff00');
    ink.fillStyle = bloom;
    ink.fillRect(0, 0, 96, 96);
    const halo = new Sprite(
      new SpriteMaterial({ map: new CanvasTexture(disk), blending: AdditiveBlending, depthWrite: false })
    );
    glow.add(halo);
    const palm = new Vector3(),
      target = new Vector3();
    scene.add(
      blades,
      actor.group,
      key,
      rim,
      fill,
      signal,
      glow,
      new HemisphereLight(0xc3eaff, 0x35273f, 0.72)
    );
    canvas.addEventListener('webglcontextlost', hide);
    slot.append(canvas);
    let start = -1;
    return {
      dispose,
      resize(w: number, h: number) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, Math.sqrt(2050000 / (w * h))));
        renderer.setSize(w, h, false);
      },
      draw(p: number, t: number, x: number, y: number, gesture: number, dt: number) {
        const pulse = Math.sin(gesture * 6) * Math.exp(-2.6 * gesture);
        if (start < 0) start = t;
        const entrance = (1 - ease(0, 1.3, t - start)) * (1 - ease(0, 0.23, p));
        const lift = ease(0.42, 0.99, p),
          turn = ease(1.12, 1.95, p);
        const study = ease(0.07, 0.42, p) * (1 - ease(0.6, 0.96, p));
        const release = Math.sin(Math.PI * ease(1.05, 1.71, p));
        const breathing = Math.sin(t * 1.65);
        const glance = ease(0.12, 0.96, Math.sin(t * 0.74 + 0.3)) * (1 - study);
        const yaw = shot(p, 1) + 0.025 * x - 0.26 * entrance;
        const distance = shot(p, 3) + entrance * 1.72;
        const focus = shot(p, 4);
        camera.fov = shot(p, 6);
        camera.updateProjectionMatrix();
        camera.position.set(
          Math.sin(yaw) * distance,
          focus + shot(p, 2) * distance,
          Math.cos(yaw) * distance
        );
        camera.lookAt(0, focus, 0);
        camera.translateX(shot(p, 5) * Math.min(camera.aspect, 2));
        camera.rotateZ(shot(p, 7));

        const uniforms = blades.material.uniforms;
        uniforms.time.value = t;
        uniforms.dial.value = lift;
        uniforms.open.value = study + entrance * 0.65;
        uniforms.split.value = ease(1.14, 1.85, p);
        uniforms.flash.value = Math.max(0, pulse) + 0.55 * release;
        const angle = yaw * 0.73;
        blades.rotation.set(0, angle, -0.12 * study + 0.18 * release, 'YXZ');
        blades.position.set(
          -Math.sin(angle) * 1.28,
          1.24 - 0.14 * lift - turn * 0.1,
          -Math.cos(angle) * 1.28
        );
        key.position.set(-2.4 + study * 3, 3, 3.8);
        rim.position.set(2.4 * Math.cos(yaw), 1.6, -2.8 * Math.cos(yaw) - 1);
        rim.intensity = 4.2 + study * 2 + release;
        fill.position.copy(camera.position);
        fill.position.y -= focus;
        fill.intensity = 1.12 + study * 0.46;

        actor.group.rotation.set(0, 0.18 + study * 0.21 - 0.89 * turn - 0.26 * release, 0.03 * x);
        actor.group.position.y = lift * 0.04 - turn * 0.04;
        const reach = 0.34 + 0.48 * study + 0.36 * lift - 0.32 * turn + 0.44 * pulse;
        actor.update(
          'idle',
          t,
          dt,
          { yaw: 0, pitch: 0, eyes: '', mouth: 0 },
          {
            blend: 1,
            sit: 0,
            lean: 0.065 * study + 0.025 * glance + 0.035 * pulse,
            nod: 0.25 * entrance + 0.22 * study + 0.11 * glance + 0.045 * y - 0.14 * release + 0.15 * pulse,
            tilt: 0.05 * x - 0.07 * glance - 0.11 * study + 0.085 * turn + 0.04 * pulse,
            bounce: 0,
            l: [
              0.39 + 0.14 * reach + 0.18 * release,
              0.79 + 0.41 * reach + 0.012 * breathing,
              0.31 + 0.1 * study,
            ],
            r: [
              -0.39 - 0.16 * release - 0.14 * lift,
              0.66 + 0.38 * lift + 0.19 * release + 0.012 * breathing,
              0.11 + 0.19 * lift,
            ],
            legL: -0.06 - 0.13 * release,
            legR: 0.06,
            kneeL: 0.12 + 0.26 * release,
            kneeR: 0.06,
            eyes: '',
            mouth: 0,
          }
        );
        // The procedural head bone is a child of the chest, below the pelvis.
        head.rotation.y = 0.18 * x + 0.23 * glance + 0.22 * study - 0.26 * turn - 0.24 * release;
        actor.palms[0].getWorldPosition(palm);
        signal.position.copy(palm);
        signal.position.y += 0.155 + 0.018 * breathing + 0.24 * pulse;
        // Keep the charge on the camera-right side as we pass the shoulder.
        const angleOnDial = 0.15 + 0.29 * Math.sin(t * 0.65);
        const offset = 1.14 * Math.cos(angleOnDial) - 0.48 * release;
        target.set(offset * Math.cos(yaw), 1.16 + 1.14 * Math.sin(angleOnDial), -offset * Math.sin(yaw));
        signal.position.lerp(target, lift * (1 - ease(1.64, 1.95, p)));
        halo.scale.setScalar(0.48 + 0.08 * glance + 0.24 * Math.max(0, pulse));
        signal.rotation.set(t * 0.41, p * 5 + t * 0.7, 0.35);
        glow.position.copy(signal.position);
        glow.intensity = 0.12 + 0.05 * glance + 0.32 * Math.max(0, pulse);
        renderer.render(scene, camera);
        if (!context.isContextLost()) slot.classList.add('nx-ready');
      },
    };
  } catch (err) {
    dispose();
    throw err;
  } finally {
    draco.dispose();
  }
}
