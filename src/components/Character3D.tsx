import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Character3DProps {
  /** Ref to the DOM slot defining the character's exact screen-space placement */
  anchorRef: React.RefObject<HTMLDivElement>;
  /** Optional ref to pedestal contact shadow group synced with the character turn */
  shadowRef?: React.RefObject<SVGGElement>;
}

export const Character3D: React.FC<Character3DProps> = ({ anchorRef, shadowRef }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const anchor = anchorRef.current;
    if (!host || !anchor) return;

    let disposed = false;
    let rafId = 0;
    let modelRoot: THREE.Object3D | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.className = 'absolute pointer-events-none';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D hacker mascot');
    renderer.domElement.setAttribute('role', 'img');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio environment map (kept alive until unmount)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
    camera.position.set(0, 1.0, 6);
    camera.lookAt(0, 1.0, 0);

    // Warm, balanced studio lighting matching the parchment theme
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    scene.add(new THREE.HemisphereLight(0xfff7e9, 0x8c6651, 2.2));

    const keyLight = new THREE.DirectionalLight(0xffe6cc, 3.0);
    keyLight.position.set(-3.5, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb76648, 1.8);
    rimLight.position.set(3.2, 2.8, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xfff4e3, 1.2);
    fillLight.position.set(2, 1.5, 4);
    scene.add(fillLight);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 64;
    const shadowContext = shadowCanvas.getContext('2d');
    if (shadowContext) {
      const gradient = shadowContext.createRadialGradient(64, 32, 2, 64, 32, 32);
      gradient.addColorStop(0, 'rgba(63, 43, 30, 0.32)');
      gradient.addColorStop(0.55, 'rgba(75, 52, 37, 0.14)');
      gradient.addColorStop(1, 'rgba(75, 52, 37, 0)');
      shadowContext.fillStyle = gradient;
      shadowContext.fillRect(0, 0, shadowCanvas.width, shadowCanvas.height);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.008;
    contactShadow.renderOrder = 1;
    scene.add(contactShadow);
    textures.add(shadowTexture);
    geometries.add(contactShadow.geometry);
    materials.add(contactShadow.material);

    const state = {
      dragging: false,
      lastX: 0,
      yaw: 0,
      velocity: 0,
      pointerX: 0,
      smoothPointerX: 0,
      inside: false,
    };
    const originalCursor = anchor.style.cursor;
    const originalTouchAction = anchor.style.touchAction;
    anchor.style.touchAction = 'none';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion = prefersReducedMotion.matches;
    let modelHeight = 1;
    let modelWidth = 0.5;
    let modelDepth = 0.5;

    const syncLayout = () => {
      const anchorRect = anchor.getBoundingClientRect();
      const hostRect = host.getBoundingClientRect();
      const width = Math.max(1, anchorRect.width);
      const height = Math.max(1, anchorRect.height);

      renderer.domElement.style.left = `${anchorRect.left - hostRect.left}px`;
      renderer.domElement.style.top = `${anchorRect.top - hostRect.top}px`;
      renderer.setSize(width, height);

      const aspect = width / height;
      camera.left = -aspect;
      camera.right = aspect;
      camera.top = 1;
      camera.bottom = -1;
      camera.updateProjectionMatrix();

      if (modelRoot) {
        const horizontalDiameter = Math.hypot(modelWidth, modelDepth);
        const scale = Math.min(1.9 / modelHeight, (1.85 * aspect) / horizontalDiameter);
        pivot.scale.setScalar(scale);
        pivot.position.y = (modelHeight * scale) / 2;
        camera.position.set(0, 1.0, 6);
        camera.lookAt(0, 1.0, 0);
        contactShadow.scale.set(
          Math.max(modelWidth * scale * 1.7, 0.34),
          Math.max(modelDepth * scale * 2.4, modelWidth * scale * 0.5, 0.2),
          1
        );
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = anchor.getBoundingClientRect();
      state.inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      state.pointerX = THREE.MathUtils.clamp(
        ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -1,
        1
      );

      if (!state.dragging) return;
      const deltaX = event.clientX - state.lastX;
      state.lastX = event.clientX;
      const deltaYaw = deltaX * 0.009;
      state.yaw += deltaYaw;
      state.velocity = THREE.MathUtils.lerp(state.velocity, deltaYaw * 60, 0.4);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !state.inside) return;
      state.dragging = true;
      state.lastX = event.clientX;
      state.velocity = 0;
      anchor.style.cursor = 'grabbing';
    };

    const onPointerUp = () => {
      if (!state.dragging) return;
      state.dragging = false;
      anchor.style.cursor = originalCursor;
    };

    const onPointerLeave = () => {
      state.inside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', syncLayout, { passive: true });

    const resizeObserver = new ResizeObserver(syncLayout);
    resizeObserver.observe(anchor);
    resizeObserver.observe(host);

    const loader = new GLTFLoader();
    loader
      .loadAsync('/models/character.glb')
      .then((gltf) => {
        if (disposed) {
          gltf.scene.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;
            object.geometry.dispose();
            const meshMaterials = Array.isArray(object.material)
              ? object.material
              : [object.material];
            meshMaterials.forEach((material) => material.dispose());
          });
          return;
        }

        modelRoot = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(modelRoot);
        if (bounds.isEmpty()) {
          throw new Error('The character GLB does not contain any renderable geometry.');
        }

        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        if (size.y <= 0 || !Number.isFinite(size.y)) {
          throw new Error('The character GLB has invalid vertical bounds.');
        }

        modelHeight = size.y;
        modelWidth = size.x;
        modelDepth = size.z;

        // Center the model on the vertical rotation axis and place its sole on y = 0.
        const modelContainer = new THREE.Group();
        modelContainer.add(modelRoot);
        modelRoot.position.set(-center.x, -center.y, -center.z);
        pivot.add(modelContainer);

        modelRoot.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          geometries.add(object.geometry);
          const sourceMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          const colorMaterials = sourceMaterials.map((sourceMaterial) => {
            const map =
              sourceMaterial instanceof THREE.MeshStandardMaterial ||
              sourceMaterial instanceof THREE.MeshPhysicalMaterial
                ? sourceMaterial.map
                : null;

            if (map) {
              map.colorSpace = THREE.SRGBColorSpace;
              map.needsUpdate = true;
            }

            materials.add(sourceMaterial);
            Object.values(sourceMaterial).forEach((value) => {
              if (value instanceof THREE.Texture) textures.add(value);
            });

            const colorMaterial = new THREE.MeshLambertMaterial({
              map,
              color: map ? 0xffffff : 0xd8cbb8,
              side: THREE.DoubleSide,
            });
            colorMaterial.emissive.set(0x211810);
            colorMaterial.emissiveMap = map;
            colorMaterial.emissiveIntensity = 0.2;
            materials.add(colorMaterial);
            return colorMaterial;
          });
          object.material = Array.isArray(object.material)
            ? colorMaterials
            : colorMaterials[0];
        });

        if (gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(modelRoot);
          gltf.animations.forEach((clip) => mixer?.clipAction(clip).play());
        }

        syncLayout();
        setReady(true);
      })
      .catch((error: unknown) => {
        if (!disposed) console.error('Unable to load /models/character.glb:', error);
      });

    syncLayout();

    const clock = new THREE.Clock();
    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (!state.dragging) {
        state.velocity *= Math.pow(0.9, delta * 60);
        state.yaw += state.velocity * delta;
      }
      state.smoothPointerX = THREE.MathUtils.lerp(
        state.smoothPointerX,
        state.inside && !reducedMotion ? state.pointerX : 0,
        0.06
      );

      const idleYaw = reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.08;
      const totalYaw = state.yaw + idleYaw;
      pivot.rotation.y = totalYaw;
      pivot.rotation.x = state.dragging ? 0 : -state.smoothPointerX * 0.035;

      if (mixer) mixer.update(delta);
      if (shadowRef?.current) {
        shadowRef.current.setAttribute(
          'transform',
          `translate(${(Math.sin(totalYaw) * 7).toFixed(2)}, 0)`
        );
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', syncLayout);
      anchor.style.cursor = originalCursor;
      anchor.style.touchAction = originalTouchAction;

      envRT.dispose();
      pmremGenerator.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [anchorRef, shadowRef]);

  return (
    <div
      ref={hostRef}
      className={`pointer-events-none absolute inset-0 z-[15] transition-opacity duration-500 ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    />
  );
};