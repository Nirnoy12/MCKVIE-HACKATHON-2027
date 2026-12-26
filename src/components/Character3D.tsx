import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Solid, real-time 3D rotating character rendered in Three.js using a
 * high-resolution RGBA texture paired with an anatomical 3D depth relief map.
 *
 * - Completely solid silhouette (zero particles, zero floating dust)
 * - Sculpted 3D depth mesh + matching back thickness shell so rotating
 *   reveals genuine 3D volume (dome hood, recessed face, protruding goggles,
 *   open jacket lapels, rounded limbs, forward-jutting sneakers)
 * - Gentle continuous idle 3D sway + cursor-tracking 3D turn + drag-to-rotate
 */

const VERT = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDepthScale;
  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  float sampleD(vec2 uv) {
    return texture2D(uDepth, clamp(uv, 0.0, 1.0)).r;
  }

  void main() {
    vUv = uv;
    float d = sampleD(uv);
    vDepth = d;

    // Gentle finite-difference normal from smooth continuous depth relief
    vec2 e = vec2(1.0 / 120.0, 1.0 / 160.0);
    float dL = sampleD(uv - vec2(e.x, 0.0));
    float dR = sampleD(uv + vec2(e.x, 0.0));
    float dD = sampleD(uv - vec2(0.0, e.y));
    float dU = sampleD(uv + vec2(0.0, e.y));

    vec2 grad = clamp(vec2(dL - dR, dD - dU), vec2(-0.22), vec2(0.22));
    vec3 nLocal = normalize(vec3(grad * uDepthScale * 2.0, 1.0));
    vec3 displaced = position;
    displaced.z += (d - 0.42) * uDepthScale;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * nLocal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uColor;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vec4 tex = texture2D(uColor, vUv);
    if (tex.a < 0.08) discard;

    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    // Soft balanced studio lighting that preserves exact original colors without dark edges
    vec3 keyDir = normalize(vec3(-0.38, 0.52, 0.85));
    vec3 rimDir = normalize(vec3(0.65, 0.38, 0.25));

    float diff = max(dot(N, keyDir), 0.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * max(dot(N, rimDir), 0.0);

    bool isCyan = (tex.b > tex.r + 0.14) && (tex.g > tex.r + 0.10) && (tex.g > 0.30);

    vec3 col = tex.rgb;
    if (!isCyan) {
      // Subtle warm directional sheen responding cleanly to 3D rotation
      float light = mix(0.94, 1.07, diff);
      col *= light;
      col += vec3(0.98, 0.94, 0.87) * rim * 0.10;
    } else {
      col *= (1.03 + 0.05 * sin(uTime * 2.2));
    }

    // Clean anti-aliased edge matching RGBA texture
    if (tex.a < 0.03) discard;
    gl_FragColor = vec4(col, tex.a);
  }
`;

interface Character3DProps {
  /** Ref to the DOM slot defining the character's exact screen-space placement */
  anchorRef: React.RefObject<HTMLDivElement>;
  /** Optional ref to pedestal contact shadow group synced at 60 FPS */
  shadowRef?: React.RefObject<SVGGElement>;
}

export const Character3D: React.FC<Character3DProps> = ({ anchorRef, shadowRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0, 4.2);

    const group = new THREE.Group();
    scene.add(group);

    let meshGeo: THREE.PlaneGeometry | null = null;
    let frontMat: THREE.ShaderMaterial | null = null;
    let colorTex: THREE.Texture | null = null;
    let depthTex: THREE.Texture | null = null;
    let aspect = 0.67;

    const syncLayout = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const pRect = parent.getBoundingClientRect();
      const w = Math.max(1, pRect.width);
      const h = Math.max(1, pRect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const anchor = anchorRef.current;
      if (anchor) {
        const aRect = anchor.getBoundingClientRect();
        const frustumH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const frustumW = frustumH * camera.aspect;
        const cx = ((aRect.left + aRect.width * 0.5 - pRect.left) / w - 0.5) * frustumW;
        const cy = (0.5 - (aRect.top + aRect.height * 0.5 - pRect.top) / h) * frustumH;
        const targetWorldH = (aRect.height / h) * frustumH;
        const s = targetWorldH / 2.0;
        group.position.set(cx, cy, 0);
        group.scale.setScalar(s);
      }
    };

    const loader = new THREE.TextureLoader();
    Promise.all([
      loader.loadAsync('/assets/character-solid.png'),
      loader.loadAsync('/assets/character-depth.png'),
    ])
      .then(([cTex, dTex]) => {
        if (disposed) {
          cTex.dispose();
          dTex.dispose();
          return;
        }
    // Exact sRGB passthrough — matches reference colors accurately (no double-linearized dark crush!)
    colorTex = cTex;
    depthTex = dTex;
    cTex.colorSpace = THREE.NoColorSpace;
    cTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    cTex.minFilter = THREE.LinearMipmapLinearFilter;
    cTex.magFilter = THREE.LinearFilter;
    dTex.minFilter = THREE.LinearFilter;
    dTex.magFilter = THREE.LinearFilter;

    const img = cTex.image as HTMLImageElement;
    aspect = img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 0.52;

    const planeH = 2.0;
    const planeW = planeH * aspect;
    meshGeo = new THREE.PlaneGeometry(planeW, planeH, 128, 192);

    const depthScale = 0.34;
    frontMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: cTex },
        uDepth: { value: dTex },
        uDepthScale: { value: depthScale },
        uTime: { value: 0 },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    const frontMesh = new THREE.Mesh(meshGeo, frontMat);
    group.add(frontMesh);

        syncLayout();
        setReady(true);
      })
      .catch((err) => console.error(err));

    // Subtle cursor + grab-and-rotate physics with angular velocity & inertia
    const state = {
      normX: 0,
      normY: 0,
      smoothNx: 0,
      smoothNy: 0,
      inside: false,
      dragging: false,
      lastX: 0,
      lastY: 0,
      dragYaw: 0,
      dragPitch: 0,
      velYaw: 0,
      velPitch: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      state.inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      state.normX = THREE.MathUtils.clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1);
      state.normY = THREE.MathUtils.clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1, -1, 1);

      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        const deltaYaw = dx * 0.011;
        const deltaPitch = dy * 0.006;
        state.dragYaw = THREE.MathUtils.clamp(state.dragYaw + deltaYaw, -0.82, 0.82);
        state.dragPitch = THREE.MathUtils.clamp(state.dragPitch + deltaPitch, -0.32, 0.32);
        // Track angular velocity so releasing imparts smooth weighted momentum
        state.velYaw = THREE.MathUtils.lerp(state.velYaw, deltaYaw * 60, 0.45);
        state.velPitch = THREE.MathUtils.lerp(state.velPitch, deltaPitch * 60, 0.45);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const ar = anchor.getBoundingClientRect();
      if (
        e.clientX >= ar.left &&
        e.clientX <= ar.right &&
        e.clientY >= ar.top &&
        e.clientY <= ar.bottom
      ) {
        state.dragging = true;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.velYaw = 0;
        state.velPitch = 0;
        document.body.style.cursor = 'grabbing';
      }
    };

    const onPointerUp = () => {
      if (state.dragging) {
        state.dragging = false;
        document.body.style.cursor = '';
      }
    };

    const onPointerLeave = () => {
      state.inside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', syncLayout, { passive: true });

    const resizeObserver = new ResizeObserver(syncLayout);
    if (anchorRef.current) resizeObserver.observe(anchorRef.current);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    syncLayout();

    const startMs = performance.now();
    let prevTime = 0;
    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      const elapsed = (performance.now() - startMs) * 0.001;
      const dt = Math.min(Math.max(elapsed - prevTime, 0.001), 0.032);
      prevTime = elapsed;

      const tNx = state.inside ? state.normX : 0;
      const tNy = state.inside ? state.normY : 0;
      state.smoothNx = THREE.MathUtils.lerp(state.smoothNx, tNx, 0.065);
      state.smoothNy = THREE.MathUtils.lerp(state.smoothNy, tNy, 0.065);

      if (!state.dragging) {
        // Weighted spring-damper return + flick momentum
        state.velYaw += -state.dragYaw * 10.5 * dt;
        state.velPitch += -state.dragPitch * 12.0 * dt;
        const damp = Math.pow(0.89, dt * 60);
        state.velYaw *= damp;
        state.velPitch *= damp;
        state.dragYaw = THREE.MathUtils.clamp(state.dragYaw + state.velYaw * dt, -0.88, 0.88);
        state.dragPitch = THREE.MathUtils.clamp(state.dragPitch + state.velPitch * dt, -0.34, 0.34);
      }

      // Noticeable, graceful 3D rotation + responsive cursor steer + weighted drag/inertia spin
      const idleYaw = Math.sin(elapsed * 0.65) * 0.17; // ±9.7° calm idle 3D turn
      const idlePitch = Math.sin(elapsed * 0.45 + 0.6) * 0.03;
      const totalYaw = idleYaw + state.smoothNx * 0.28 + state.dragYaw;
      const totalPitch = idlePitch + state.smoothNy * 0.10 + state.dragPitch;

      group.rotation.y = totalYaw;
      group.rotation.x = totalPitch;
      group.rotation.z = -totalYaw * 0.03;

      if (shadowRef?.current) {
        shadowRef.current.setAttribute(
          'transform',
          `translate(${(Math.sin(totalYaw) * 14).toFixed(2)}, 0)`
        );
      }

      if (frontMat) {
        frontMat.uniforms.uTime.value = elapsed;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      document.body.style.cursor = '';
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', syncLayout);
      meshGeo?.dispose();
      frontMat?.dispose();
      colorTex?.dispose();
      depthTex?.dispose();
      renderer.dispose();
    };
  }, [anchorRef, shadowRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 z-[15] h-full w-full transition-opacity duration-500 ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
      aria-label="Solid 3D rotating hacker mascot character"
    />
  );
};
