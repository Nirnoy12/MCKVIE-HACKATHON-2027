import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

import { createPet } from './characterPet';
import { createActor } from './characterActivities';

const MODEL_URL = `${import.meta.env.BASE_URL}character1.glb`;
const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;
const { damp, smoothstep } = THREE.MathUtils;

interface Props {
  anchorRef: React.RefObject<HTMLDivElement | null>;
  scrollProgressRef: React.MutableRefObject<number>;
}

export const Character3D: React.FC<Props> = ({ anchorRef, scrollProgressRef }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const host = hostRef.current;
    const anchor = anchorRef.current;
    if (!host || !anchor) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 1.75));
    host.appendChild(renderer.domElement);

    // 1 world unit = 1 CSS pixel, so the scene lines up with the anchor box
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -4000, 4000);
    camera.position.z = 2000;
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8a6a55, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2);
    key.position.set(-1, 2, 3);
    const rim = new THREE.DirectionalLight(0xffb08a, 1.4);
    rim.position.set(2, 1, -2);
    scene.add(key, rim);

    const rig = new THREE.Group(); // screen position and size
    const body = new THREE.Group(); // character
    const desk = new THREE.Group();
    rig.add(body, desk);
    rig.rotation.x = 0.16;
    scene.add(rig);

    // Desk set (character height is 2 units, feet at y = 0)
    const add = (
      geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number,
      extra: THREE.MeshStandardMaterialParameters = {},
    ) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra }));
      m.position.set(x, y, z);
      desk.add(m);
      return m;
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const cyl = (a: number, b: number, h: number) => new THREE.CylinderGeometry(a, b, h, 24);

    add(box(1.7, 0.07, 0.62), 0x8a5a44, 0, 0.6, 0.62);
    [-0.78, 0.78].forEach((x) =>
      [0.37, 0.87].forEach((z) => add(box(0.06, 0.57, 0.06), 0x514239, x, 0.285, z)));
    add(box(0.56, 0.025, 0.34), 0x3d3a38, 0, 0.648, 0.56); // laptop
    add(box(0.56, 0.34, 0.025), 0x4a4644, 0, 0.82, 0.74);
    add(new THREE.SphereGeometry(0.03), 0xf7f2e9, 0, 0.83, 0.755, { emissive: 0xffd9b0 });
    [0xb76549, 0xd9c5ad, 0x5f7470].forEach((c, i) => {
      add(box(0.3 - i * 0.02, 0.05, 0.22), c, -0.55, 0.66 + i * 0.05, 0.62).rotation.y = i * 0.15 - 0.1;
    });
    add(cyl(0.07, 0.06, 0.14), 0xf7f2e9, 0.44, 0.705, 0.7); // mug
    add(new THREE.TorusGeometry(0.04, 0.012, 8, 20), 0xf7f2e9, 0.51, 0.71, 0.7);
    add(cyl(0.1, 0.12, 0.03), 0x514239, 0.68, 0.65, 0.5); // lamp
    add(cyl(0.012, 0.012, 0.42), 0x514239, 0.68, 0.86, 0.5);
    add(cyl(0.05, 0.12, 0.12), 0xb76549, 0.65, 1.09, 0.5).rotation.z = -0.35;
    add(new THREE.SphereGeometry(0.045), 0xfff1d6, 0.63, 1.04, 0.5, { emissive: 0xffc070 });

    // Soft contact shadow
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(60,40,30,0.42)');
    grad.addColorStop(1, 'rgba(60,40,30,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 1.3),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.z = 0.25;
    rig.add(shadow);

    let disposed = false;
    let actor: ReturnType<typeof createActor> | null = null;
    const draco = new DRACOLoader().setDecoderPath(DRACO_PATH);
    new GLTFLoader().setDRACOLoader(draco).load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        actor = createActor(gltf.scene);
        body.add(actor.group);
        setStatus('ready');
      },
      undefined,
      () => !disposed && setStatus('error'),
    );

    add(box(0.5, 0.07, 0.36), 0x514239, 0, 0.3, -0.05); // stool
    add(cyl(0.05, 0.08, 0.27), 0x3d3a38, 0, 0.135, -0.05);

    const pet = createPet(host, anchor, camera, desk, () => actor);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(host);

    const clock = new THREE.Clock();
    let raf = 0;
    let p = 0;
    let w = 0;
    let h = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      const t = still ? 0 : clock.elapsedTime;
      const hr = host.getBoundingClientRect();
      const ar = anchor.getBoundingClientRect();
      if (hr.width !== w || hr.height !== h) {
        w = hr.width;
        h = hr.height;
        renderer.setSize(w, h);
        camera.right = w;
        camera.top = h;
        camera.updateProjectionMatrix();
      }

      p = damp(p, scrollProgressRef.current, 8, dt);
      const m = smoothstep(p, 0.05, 0.55); // 0 = hero, 1 = timeline

      rig.position.set(
        ar.left - hr.left + ar.width * (0.5 + 0.08 * m),
        hr.bottom - ar.bottom + ar.height * 0.04,
        0,
      );
      rig.scale.setScalar((ar.height / 2.25) * (1 - 0.08 * m));

      desk.visible = m < 0.98;
      desk.scale.setScalar(Math.max(1 - m, 0.001));
      desk.position.set(0.5 * m, -0.3 * m, 0);
      shadow.scale.setScalar(1 - 0.35 * m);

      const now = pet.update(clock.elapsedTime, dt, p);
      const sit = actor ? actor.update(now.name, t, dt, now.look) : 0;
      desk.visible = sit > 0.02;
      desk.scale.setScalar(Math.max(sit, 0.001));
      shadow.scale.setScalar(0.65 + 0.35 * sit);
      body.rotation.set(0, -0.15 - 0.4 * m * (1 - sit) + now.spin, 0);
      body.position.y = now.jump;

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      pet.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        ([] as THREE.Material[]).concat(mesh.material).forEach((mat) => {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        });
      });
      draco.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [anchorRef, scrollProgressRef]);

  return (
    <div ref={hostRef} className="pointer-events-none absolute inset-0 z-[10]" aria-hidden="true">
      {status !== 'ready' && (
        <p className="absolute bottom-4 right-6 text-sm text-[#827367]">
          {status === 'loading' ? 'Loading character…' : `Couldn’t load ${MODEL_URL}`}
        </p>
      )}
    </div>
  );
};
