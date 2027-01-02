import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

import { createPet } from './characterPet';
import { createActor, STATES } from './characterActivities';
import {
  createRopeRig,
  createSaberRig,
  createWristDeviceRig,
  evaluateChoreography,
} from './characterChoreography';
import { evaluateLowerStages } from './characterLowerStages';

const MODEL_URL = `${import.meta.env.BASE_URL}character1.glb`;
const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;
const { damp, lerp, smoothstep } = THREE.MathUtils;
const CALM = { yaw: 0, pitch: 0, eyes: '', mouth: 0 };

export interface ScrollStageState {
  heroP: number;
  seamP: number;
  whyJoinP: number;
  ctaApproachP: number;
  ctaP: number;
  ctaExitP: number;
}

interface Props {
  anchorRef: React.RefObject<HTMLDivElement | null>;
  pushTargetRef?: React.RefObject<HTMLDivElement | null>;
  textBoundsRef?: React.RefObject<HTMLDivElement | null>;
  timelineRef?: React.RefObject<HTMLDivElement | null>;
  whyJoinStageRef?: React.RefObject<HTMLElement | null>;
  card0Ref?: React.RefObject<HTMLElement | null>;
  card1Ref?: React.RefObject<HTMLElement | null>;
  finalCardRef?: React.RefObject<HTMLDivElement | null>;
  registerBtnRef?: React.RefObject<HTMLAnchorElement | null>;
  scrollStateRef: React.MutableRefObject<ScrollStageState>;
}

export const Character3D: React.FC<Props> = ({
  anchorRef,
  pushTargetRef,
  textBoundsRef,
  timelineRef,
  whyJoinStageRef,
  card0Ref,
  card1Ref,
  finalCardRef,
  registerBtnRef,
  scrollStateRef,
}) => {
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

    // 1 world unit = 1 CSS pixel, aligned with viewport coordinates
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -4000, 4000);
    camera.position.z = 2000;
    const hemi = new THREE.HemisphereLight(0xfff6e8, 0x8a6a55, 2.2);
    const key = new THREE.DirectionalLight(0xffffff, 2);
    key.position.set(-1, 2, 3);
    const rim = new THREE.DirectionalLight(0xffb08a, 1.4);
    rim.position.set(2, 1, -2);
    scene.add(hemi, key, rim);

    const rig = new THREE.Group();
    const body = new THREE.Group();
    const desk = new THREE.Group();
    rig.add(body, desk);
    rig.rotation.x = 0.16;
    scene.add(rig);

    const ropeRig = createRopeRig();
    const saberRig = createSaberRig();
    const wristRig = createWristDeviceRig();
    scene.add(ropeRig.group, saberRig.group, wristRig.group);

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
    add(box(0.56, 0.025, 0.34), 0x3d3a38, 0, 0.648, 0.56);
    add(box(0.56, 0.34, 0.025), 0x4a4644, 0, 0.82, 0.74);
    add(new THREE.SphereGeometry(0.03), 0xf7f2e9, 0, 0.83, 0.755, { emissive: 0xffd9b0 });
    [0xb76549, 0xd9c5ad, 0x5f7470].forEach((c, i) => {
      add(box(0.3 - i * 0.02, 0.05, 0.22), c, -0.55, 0.66 + i * 0.05, 0.62).rotation.y = i * 0.15 - 0.1;
    });
    add(cyl(0.07, 0.06, 0.14), 0xf7f2e9, 0.44, 0.705, 0.7);
    add(new THREE.TorusGeometry(0.04, 0.012, 8, 20), 0xf7f2e9, 0.51, 0.71, 0.7);
    add(cyl(0.1, 0.12, 0.03), 0x514239, 0.68, 0.65, 0.5);
    add(cyl(0.012, 0.012, 0.42), 0x514239, 0.68, 0.86, 0.5);
    add(cyl(0.05, 0.12, 0.12), 0xb76549, 0.65, 1.09, 0.5).rotation.z = -0.35;
    add(new THREE.SphereGeometry(0.045), 0xfff1d6, 0.63, 1.04, 0.5, { emissive: 0xffc070 });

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

    add(box(0.5, 0.07, 0.36), 0x514239, 0, 0.3, -0.05);
    add(cyl(0.05, 0.08, 0.27), 0x3d3a38, 0, 0.135, -0.05);

    // Bubbles and code window live in `overlay`; `follower` is a box that travels with the character
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;inset:0';
    const follower = document.createElement('div');
    follower.style.position = 'absolute';
    host.append(overlay, follower);
    const pet = createPet(overlay, follower, camera, desk, () => actor, `${import.meta.env.BASE_URL}music.mp3`);
    const soundButton = follower.querySelector('button');
    if (soundButton) soundButton.style.pointerEvents = 'auto';

    let petVisible = true;
    const showPet = (show: boolean) => {
      petVisible = show;
      overlay.style.visibility = follower.style.visibility = show ? 'visible' : 'hidden';
    };
    // Pass taps on the character to the pet without ever covering page buttons or links
    const forwardTap = (e: PointerEvent) => {
      if (!petVisible || (e.target as Element).closest?.('a,button,input,select,textarea')) return;
      const r = follower.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      follower.dispatchEvent(new PointerEvent('pointerdown', { clientX: e.clientX, clientY: e.clientY }));
    };
    window.addEventListener('pointerdown', forwardTap);

    const clock = new THREE.Clock();
    const palmL = new THREE.Vector3();
    const palmR = new THREE.Vector3();
    const handMid = new THREE.Vector3();

    let raf = 0;
    let p = 0;
    let seamP = 0;
    let whyJoinP = 0;
    let ctaApproachP = 0;
    let ctaP = 0;
    let ctaExitP = 0;
    let w = 0;
    let h = 0;
    let freeW = 1;
    let deskShow = 0;
    let deskWanted = true;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = still ? 0 : clock.elapsedTime;
      const hr = host.getBoundingClientRect();
      const ar = anchor.getBoundingClientRect();

      // Hide canvas when mobile hero anchor scrolls off screen
      if (window.innerWidth < 768 && (ar.bottom < -120 || ar.top > hr.height + 120)) {
        if (renderer.domElement.style.visibility !== 'hidden') {
          renderer.domElement.style.visibility = 'hidden';
        }
        showPet(false);
        return;
      }
      if (renderer.domElement.style.visibility !== 'visible') {
        renderer.domElement.style.visibility = 'visible';
      }

      if (hr.width !== w || hr.height !== h) {
        w = hr.width;
        h = hr.height;
        renderer.setSize(w, h);
        camera.right = w;
        camera.top = h;
        camera.updateProjectionMatrix();
      }

      const target = scrollStateRef.current;
      if (still) {
        p = target.heroP;
        seamP = target.seamP;
        whyJoinP = target.whyJoinP;
        ctaApproachP = target.ctaApproachP;
        ctaP = target.ctaP;
        ctaExitP = target.ctaExitP;
      } else {
        p = damp(p, target.heroP, 28, dt);
        seamP = damp(seamP, target.seamP, 28, dt);
        whyJoinP = damp(whyJoinP, target.whyJoinP, 28, dt);
        ctaApproachP = damp(ctaApproachP, target.ctaApproachP, 28, dt);
        ctaP = damp(ctaP, target.ctaP, 28, dt);
        ctaExitP = damp(ctaExitP, target.ctaExitP, 28, dt);
      }

      const pushEl = pushTargetRef?.current;
      const pushRect = pushEl?.getBoundingClientRect();
      const textRightX = pushRect ? pushRect.right - hr.left : hr.width * 0.54;
      const gridLeft = pushEl?.parentElement?.closest('.grid')?.getBoundingClientRect().left ?? hr.left + 48;
      const baseTextRightX = pushEl ? gridLeft + pushEl.offsetWidth - hr.left : hr.width * 0.54;
      const baseScale = ar.height / 2.25;

      const lowerChoreo = !still
        ? evaluateLowerStages({
            heroP: p,
            seamP,
            whyJoinP,
            ctaApproachP,
            ctaP,
            ctaExitP,
            hr,
            ar,
            whyJoinRect: whyJoinStageRef?.current?.getBoundingClientRect() ?? null,
            card0Rect: card0Ref?.current?.getBoundingClientRect() ?? null,
            card1Rect: card1Ref?.current?.getBoundingClientRect() ?? null,
            finalCardRect: finalCardRef?.current?.getBoundingClientRect() ?? null,
            registerBtnRect: registerBtnRef?.current?.getBoundingClientRect() ?? null,
            baseScale,
          })
        : null;

      const choreo =
        lowerChoreo ??
        evaluateChoreography({
          p,
          hr,
          ar,
          textRightX,
          baseTextRightX,
          rigScale: baseScale,
        });

      rig.position.set(choreo.rigX, choreo.rigY, 0);
      rig.scale.setScalar(choreo.rigScale);

      const boxH = choreo.rigScale * 2.25;
      follower.style.width = `${boxH * 0.75}px`;
      follower.style.height = `${boxH}px`;
      follower.style.left = `${choreo.rigX - boxH * 0.375}px`;
      follower.style.bottom = `${choreo.rigY - boxH * 0.04}px`;

      const inLowerStage = lowerChoreo !== null;
      const now = pet.update(clock.elapsedTime, dt, inLowerStage ? 0.5 : p);

      // Taps and timed activities run only while scrolling isn't posing him
      const atTop = !inLowerStage && p < 0.02;
      const free = atTop || choreo.actorOverride.blend < 0.05;
      const seatedPose = !!STATES[now.name]?.sit;
      const pose = free && (atTop || !seatedPose) ? now.name : 'idle';
      freeW = damp(freeW, free ? 1 : 0, 12, dt);
      showPet(free);

      const sit = actor
        ? actor.update(pose, t, dt, free ? now.look : CALM, still ? undefined : choreo.actorOverride)
        : 0;

      if (atTop) deskWanted = seatedPose;
      deskShow = damp(deskShow, deskWanted ? 1 : 0, 5, dt);
      const deskSize = deskShow * (1 - choreo.deskProgress);
      desk.visible = deskSize > 0.02;
      desk.scale.setScalar(Math.max(deskSize, 0.001));
      desk.position.set(0.65 * choreo.deskProgress, -0.35 * choreo.deskProgress, -0.3 * choreo.deskProgress);
      shadow.scale.setScalar(0.68 + 0.32 * sit);

      const bodyYaw = lerp(-0.15, choreo.bodyYaw, choreo.actorOverride.blend);
      const yaw = lerp(bodyYaw + now.spin * freeW, -1.4, now.turn * freeW);
      body.rotation.set(now.flip * freeW, yaw, now.roll * freeW, 'YXZ');
      // flip around the body's middle rather than the feet
      body.position.set(0, now.pivot, 0).applyEuler(body.rotation).negate();
      body.position.y += now.pivot + now.jump * freeW;
      body.position.x += now.dx * freeW;

      rig.updateMatrixWorld(true);
      pet.pose(pose);
      if (actor && !still) {
        actor.palms[0].getWorldPosition(palmL);
        actor.palms[1].getWorldPosition(palmR);
        handMid.copy(palmL).lerp(palmR, 0.5);
      } else {
        palmL.set(choreo.rigX, choreo.rigY + choreo.rigScale * 1.1, 0);
        handMid.set(choreo.ropeX, choreo.rigY + choreo.rigScale * 1.4, 0);
      }

      const tlRect = timelineRef?.current?.getBoundingClientRect();
      const timelineAttachX = tlRect ? tlRect.left - hr.left + tlRect.width * 0.5 : hr.width * 0.3;
      const timelineTopY = tlRect ? hr.bottom - tlRect.top : h * 0.85;

      const copyRect = textBoundsRef?.current?.getBoundingClientRect();
      const textTopY = copyRect ? hr.bottom - copyRect.top : h * 0.82;
      const textBotY = copyRect ? hr.bottom - copyRect.bottom : h * 0.14;

      const heroActiveP = inLowerStage ? 1 : p;
      saberRig.update(heroActiveP, handMid, textTopY, textBotY, choreo.rigY);
      ropeRig.update(heroActiveP, h, choreo.rigY, choreo.rigScale, choreo.ropeX, handMid, timelineAttachX, timelineTopY);
      wristRig.update(p, seamP, whyJoinP, ctaApproachP, choreo.rigX, choreo.rigY, choreo.rigScale, palmL);

      // Vague dark silhouette emergence during Giant Monster approach (ctaApproachP: 0.16 -> 1.0, ctaP: 0 -> 0.18)
      const inGiantSilhouette = ctaApproachP > 0.16 || ctaP > 0.001;
      const revealGiant = inGiantSilhouette
        ? smoothstep(ctaApproachP, 0.22, 1.0) * 0.8 + smoothstep(ctaP, 0.0, 0.18) * 0.2
        : 1;
      const sil = inGiantSilhouette ? 1 - revealGiant : 0;

      hemi.intensity = lerp(2.2, 0.18, sil);
      key.intensity = lerp(2.0, 0.04, sil);
      rim.intensity = lerp(1.4, 0.65, sil);

      const canvasStyle = renderer.domElement.style;
      if (ctaExitP > 0.01) {
        canvasStyle.opacity = Math.max(0, 1 - smoothstep(ctaExitP, 0.0, 0.65)).toFixed(3);
        canvasStyle.filter = '';
        showPet(false);
      } else if (sil > 0.01) {
        canvasStyle.opacity = lerp(1, 0.22, sil).toFixed(3);
        canvasStyle.filter = `blur(${(sil * 11).toFixed(1)}px) brightness(${lerp(1, 0.48, sil).toFixed(2)})`;
        showPet(false);
      } else if (canvasStyle.opacity !== '' || canvasStyle.filter !== '') {
        canvasStyle.opacity = '';
        canvasStyle.filter = '';
      }

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', forwardTap);
      pet.dispose();
      overlay.remove();
      follower.remove();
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
  }, [
    anchorRef,
    pushTargetRef,
    textBoundsRef,
    timelineRef,
    whyJoinStageRef,
    card0Ref,
    card1Ref,
    finalCardRef,
    registerBtnRef,
    scrollStateRef,
  ]);

  return (
    <div ref={hostRef} className="pointer-events-none fixed inset-0 z-[26]" aria-hidden="true">
      {status !== 'ready' && (
        <p className="absolute bottom-4 right-6 text-sm text-[#827367]">
          {status === 'loading' ? 'Loading character...' : `Could not load ${MODEL_URL}`}
        </p>
      )}
    </div>
  );
};
