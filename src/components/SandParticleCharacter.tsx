import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Real-time GPU-accelerated sand particle character powered by Three.js
 * ping-pong FBO simulations (65,536 grains at 256×256) and custom GLSL shaders.
 *
 * Physics modeled after the Igloo.inc reference recording:
 * - Organic idle 3D curl-noise drift & breathing motion
 * - Capsule-segment cursor velocity shearing (fast sweeps never skip grains)
 * - Swirling turbulent curl-noise plume displacement
 * - Warm sunlit sand color transition on displaced/moving grains
 * - Smooth spring-damper inertia returning particles seamlessly to rest
 * - Subtle 3D volumetric cursor tilt exposing genuine back/side particle depth
 */

const TEX_SIZE = 256;
const PARTICLE_COUNT = TEX_SIZE * TEX_SIZE; // 65,536

const SIM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Fast smooth 3D simplex noise + curl helper for organic fluid sand turbulence
const CURL_GLSL = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  vec3 fastCurl(vec3 p) {
    float n1 = snoise(p);
    float n2 = snoise(p + vec3(31.4, 47.2, 19.7));
    float n3 = snoise(p + vec3(-18.3, 12.9, 63.1));
    return vec3(n2 - n3, n3 - n1, n1 - n2);
  }
`;

const VEL_FRAG = /* glsl */ `
  uniform sampler2D tPos;
  uniform sampler2D tVel;
  uniform sampler2D tOrigin;
  uniform sampler2D tMeta;
  uniform float uTime;
  uniform float uDt;
  uniform vec2 uMousePrev;
  uniform vec2 uMouseCurr;
  uniform vec2 uMouseVel;
  uniform float uMouseSpeed;
  uniform float uCursorActive;
  uniform float uBurst;
  varying vec2 vUv;

  ${CURL_GLSL}

  // Distance from point p to segment ab in 2D
  float segDist(vec2 p, vec2 a, vec2 b, out vec2 closest) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = dot(ba, ba);
    float h = denom > 0.00001 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
    closest = a + ba * h;
    return length(p - closest);
  }

  void main() {
    vec4 posData = texture2D(tPos, vUv);
    vec4 velData = texture2D(tVel, vUv);
    vec4 orgData = texture2D(tOrigin, vUv);
    vec4 meta    = texture2D(tMeta, vUv); // (size, layer, seed, phase)

    vec3 pos = posData.xyz;
    vec3 vel = velData.xyz;
    vec3 origin = orgData.xyz;
    float mobility = orgData.w;
    float layer = meta.y;
    float seed = meta.z;
    float phase = meta.w;

    bool isGoggle = (layer > 0.5 && layer < 1.5);
    bool isHalo = (layer > 2.5);

    // Subtle organic idle target wobble (keeps silhouette sharp & sculptural like reference)
    float idleAmp = isGoggle ? 0.0014 : (isHalo ? 0.032 : 0.0055);
    vec3 noiseCoord = origin * (isHalo ? 1.5 : 2.3) + vec3(uTime * 0.24, uTime * 0.18, seed * 6.0);
    vec3 idleCurl = fastCurl(noiseCoord);

    vec3 target = origin;
    target += idleCurl * idleAmp * (0.55 + 0.45 * mobility);

    // Gentle upward sandy shimmer on outer halo dust
    if (isHalo) {
      float driftY = sin(uTime * 0.48 + phase) * 0.028;
      float driftX = cos(uTime * 0.34 + seed * 12.0) * 0.018;
      target += vec3(driftX, driftY, sin(uTime * 0.28 + phase) * 0.02);
    }

    // Damped spring returning particle toward animated home position
    // Goggles snap back crispest, core body holds shape tightly, displaced grains flow gracefully home
    float stiffness = isGoggle ? 28.0 : (isHalo ? 6.2 : mix(22.5, 11.2, mobility));
    // Slight particle-to-particle staggered return feel
    stiffness *= (0.85 + 0.30 * seed);
    vec3 springForce = (target - pos) * stiffness;

    // Gentle ambient micro-jitter for live granular texture
    vec3 microDrift = vec3(
      sin(uTime * (1.7 + seed) + phase * 3.0),
      cos(uTime * (1.5 + seed * 0.8) + phase * 2.1),
      sin(uTime * (1.1 + seed * 0.6) + phase)
    ) * (isGoggle ? 0.004 : (isHalo ? 0.024 : 0.010));

    vel += (springForce + microDrift) * uDt;

    // -------- Igloo-style Cursor Shear + Swirling Curl Plume --------
    if (uCursorActive > 0.001) {
      vec2 closest;
      float dist = segDist(pos.xy, uMousePrev, uMouseCurr, closest);
      // Focused radius so only the swept region peels off while the rest holds its silhouette
      float radius = 0.175 + min(uMouseSpeed * 0.068, 0.12) + (isHalo ? 0.055 : 0.0);
      float infl = smoothstep(radius, 0.0, dist) * uCursorActive;

      if (infl > 0.001) {
        vec2 away2 = pos.xy - closest;
        float awayLen = max(length(away2), 0.0001);
        vec2 radialDir = away2 / awayLen;

        // Swirl perpendicular to cursor direction & radial vector
        vec2 tangent = vec2(-radialDir.y, radialDir.x) * (seed > 0.5 ? 1.0 : -1.0);
        vec3 plumeCurl = fastCurl(pos * 3.5 + vec3(uTime * 1.8, -uTime * 1.25, seed * 8.0));

        float mScale = isGoggle ? 0.36 : (isHalo ? 1.45 : mix(0.82, 1.32, mobility));
        float speedFactor = clamp(uMouseSpeed * 0.92, 0.0, 2.2);

        // Directional shear carrying the sand ribbon along cursor sweep!
        vec3 shear = vec3(uMouseVel * 2.65, 0.0) * infl * mScale * (0.68 + 0.52 * seed);
        // Turbulent curling plume fanning out from the swept zone
        vec3 swirl = (plumeCurl * (1.72 + speedFactor * 1.35) + vec3(tangent * (0.58 + speedFactor * 0.48), 0.0)) * infl * mScale;
        // Soft radial separation & forward lift (+Z) so grains billow out in 3D
        vec3 lift = vec3(radialDir * (0.48 + speedFactor * 0.30), (0.34 + speedFactor * 0.30) * (seed > 0.3 ? 1.0 : -0.45)) * infl * mScale;
        // Gentle extra buoyancy so airborne sand arcs slightly upward
        vec3 buoyancy = vec3(0.0, 0.34 * infl * speedFactor * mScale, 0.0);

        // Subtle resting hover eddy even when cursor pauses on the character
        vec3 hoverSwirl = (plumeCurl * 0.85 + vec3(radialDir * 0.28, 0.14)) * infl * (1.0 - min(speedFactor, 1.0)) * mScale;

        vel += (shear + swirl + lift + buoyancy + hoverSwirl) * uDt * 3.1;

        // Extra subtle pop when user clicks on the character
        if (uBurst > 0.01) {
          vel += (vec3(radialDir, (seed - 0.35) * 1.2) + plumeCurl * 0.85) * infl * uBurst * mScale * 1.6;
        }
      }
    }

    // Subtle turbulence while airborne so returning sand curves gracefully home
    float energy = posData.w;
    if (energy > 0.05) {
      vec3 returnCurl = fastCurl(pos * 2.5 + vec3(uTime * 1.1, seed * 5.0, -uTime * 0.8));
      vel += returnCurl * energy * (isGoggle ? 0.18 : 0.72) * uDt;
    }

    // Frame-rate independent damping
    float damp = isGoggle ? 0.86 : (isHalo ? 0.93 : mix(0.895, 0.922, mobility));
    vel *= pow(damp, uDt * 60.0);

    // Prevent runaway speeds on rapid drags
    float maxSpd = isGoggle ? 2.4 : 4.2;
    float spd = length(vel);
    if (spd > maxSpd) vel *= (maxSpd / spd);

    gl_FragColor = vec4(vel, 1.0);
  }
`;

const POS_FRAG = /* glsl */ `
  uniform sampler2D tPos;
  uniform sampler2D tVel;
  uniform sampler2D tOrigin;
  uniform float uDt;
  varying vec2 vUv;

  void main() {
    vec4 posData = texture2D(tPos, vUv);
    vec3 vel = texture2D(tVel, vUv).xyz;
    vec3 origin = texture2D(tOrigin, vUv).xyz;

    vec3 nextPos = posData.xyz + vel * uDt;

    float disp = length(nextPos - origin);
    float spd = length(vel);
    // Heat rises rapidly when swept, lingers softly while settling back
    float targetE = clamp(max(disp * 4.4, spd * 0.72), 0.0, 1.0);
    float rate = targetE > posData.w ? 0.38 : 0.052;
    float nextEnergy = mix(posData.w, targetE, rate);

    gl_FragColor = vec4(nextPos, nextEnergy);
  }
`;

const RENDER_VERT = /* glsl */ `
  attribute vec2 aRefUv;
  attribute vec4 aColor;
  attribute vec4 aMeta; // (size, layer, seed, phase)

  uniform sampler2D tPos;
  uniform float uPixelRatio;
  uniform float uBaseSize;
  uniform float uTime;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vLayer;
  varying float vSeed;
  varying float vDepthShade;

  void main() {
    vec4 posData = texture2D(tPos, aRefUv);
    vec3 p = posData.xyz;
    float energy = posData.w;
    float sizeAttr = aMeta.x;
    float layer = aMeta.y;
    float seed = aMeta.z;

    bool isGoggle = (layer > 0.5 && layer < 1.5);
    bool isBack   = (layer > 1.5 && layer < 2.5);
    bool isHalo   = (layer > 2.5);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // Subtle organic breathing pulse on halo dust size
    float sizePulse = isHalo ? (0.86 + 0.18 * sin(uTime * 1.3 + aMeta.w)) : 1.0;
    // Slight enlargement when sand grains puff outward in a plume
    float energyScale = 1.0 + energy * (isGoggle ? 0.12 : 0.24);
    // Keep resting halo dust fine & delicate (like reference) while keeping core body plush & sculpted
    float layerSizeScale = isHalo ? mix(0.56, 0.92, energy) : (isGoggle ? 1.12 : 1.18);

    float rawPt = uBaseSize * sizeAttr * layerSizeScale * sizePulse * energyScale * uPixelRatio * (4.15 / max(-mvPos.z, 1.2));
    gl_PointSize = clamp(rawPt, 1.0 * uPixelRatio, 12.5 * uPixelRatio);

    // Subtle directional lighting from upper-left to preserve crisp 3D volume
    float zNorm = clamp((p.z + 0.26) / 0.52, 0.0, 1.0);
    vDepthShade = isGoggle ? 1.0 : mix(0.76, 1.06, zNorm);
    if (isBack) vDepthShade *= 0.86;

    vColor = aColor.rgb;
    // Delicate resting halo opacity so silhouette reads super clean & crisp at rest
    vAlpha = isHalo ? aColor.a * mix(0.46, 0.95, energy) : aColor.a;
    vEnergy = energy;
    vLayer = layer;
    vSeed = seed;
  }
`;

const RENDER_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vEnergy;
  varying float vLayer;
  varying float vSeed;
  varying float vDepthShade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);

    // Organic irregular rounded sand grain contour (avoid flat mechanical circles)
    float angle = atan(uv.y, uv.x);
    float wobble = 1.0 + 0.12 * sin(angle * 3.0 + vSeed * 25.0) + 0.07 * cos(angle * 5.0 - vSeed * 19.0);
    float r = dist * 2.0 / wobble;
    if (r > 1.0) discard;

    bool isGoggle = (vLayer > 0.5 && vLayer < 1.5);
    bool isCyan = isGoggle && (vColor.b > vColor.r + 0.12) && (vColor.g > vColor.r + 0.08);
    bool isHalo = (vLayer > 2.5);

    // Soft natural matte sand disc shading (subtle hemisphere from upper-left)
    float ndl = clamp(1.0 - dot(uv * 1.45 + vec2(0.18, 0.22), uv * 1.45 + vec2(0.18, 0.22)), 0.0, 1.0);
    vec3 baseCol = vColor * vDepthShade;
    if (!isCyan && !isGoggle) {
      baseCol *= mix(0.85, 1.06, ndl);
    } else if (isGoggle && !isCyan) {
      // Richer deep slate-charcoal contrast inside goggle lenses & frame
      baseCol *= mix(0.78, 1.04, ndl);
    }

    // Dynamic lighter, warmer sand color reaction on displaced grains
    // (Crafted so plumes pop vibrantly against our warm cream parchment backdrop!)
    vec3 col = baseCol;
    if (isCyan) {
      vec3 brightCyan = vec3(0.78, 0.98, 1.0);
      col = mix(baseCol, brightCyan, smoothstep(0.08, 0.85, vEnergy) * 0.65);
    } else {
      // Mid-energy shifts toward rich warm sandstone/amber; high energy toward sunlit light sand
      vec3 warmAmberSand = vec3(0.87, 0.67, 0.43);
      vec3 sunlitSand    = vec3(0.96, 0.88, 0.74);
      float lum = dot(baseCol, vec3(0.299, 0.587, 0.114));
      vec3 targetWarm = mix(warmAmberSand, sunlitSand, clamp(lum * 1.05 + 0.22 + vSeed * 0.2, 0.0, 1.0));
      float eMix = smoothstep(0.06, 0.88, vEnergy);
      col = mix(baseCol, targetWarm, eMix * 0.80);
    }

    float edgeSoft = isHalo ? smoothstep(1.0, 0.30, r) : smoothstep(1.0, 0.46, r);
    float alpha = vAlpha * edgeSoft;
    if (isGoggle) alpha = min(1.0, alpha * 1.15);
    if (alpha < 0.04) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

// Helper: verify float / half-float render target support cleanly
function pickSimTextureType(renderer: THREE.WebGLRenderer): THREE.TextureDataType {
  const gl = renderer.getContext();
  const isWebGL2 = renderer.capabilities.isWebGL2;

  const tryType = (type: THREE.TextureDataType): boolean => {
    const rt = new THREE.WebGLRenderTarget(2, 2, {
      type,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    renderer.setRenderTarget(prev);
    rt.dispose();
    return status === gl.FRAMEBUFFER_COMPLETE;
  };

  if (isWebGL2) {
    if (gl.getExtension('EXT_color_buffer_float') && tryType(THREE.FloatType)) {
      return THREE.FloatType;
    }
    if (gl.getExtension('EXT_color_buffer_half_float') && tryType(THREE.HalfFloatType)) {
      return THREE.HalfFloatType;
    }
  } else {
    if (gl.getExtension('OES_texture_float') && gl.getExtension('WEBGL_color_buffer_float') && tryType(THREE.FloatType)) {
      return THREE.FloatType;
    }
    if (gl.getExtension('OES_texture_half_float') && gl.getExtension('EXT_color_buffer_half_float') && tryType(THREE.HalfFloatType)) {
      return THREE.HalfFloatType;
    }
  }
  return THREE.UnsignedByteType;
}

interface SandParticleCharacterProps {
  /** Ref to the DOM slot defining the character's exact screen-space placement */
  anchorRef: React.RefObject<HTMLDivElement>;
  /** Optional ref to an SVG/DOM shadow group shifted smoothly at 60 FPS with zero React re-renders */
  shadowRef?: React.RefObject<SVGGElement>;
}

export const SandParticleCharacter: React.FC<SandParticleCharacterProps> = ({
  anchorRef,
  shadowRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;

    // Renderer spans the full hero section so displaced swirling sand plumes never clip!
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 0, 4.35);

    const characterGroup = new THREE.Group();
    scene.add(characterGroup);

    // Simulation scene (offscreen fullscreen quad)
    const simScene = new THREE.Scene();
    const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const simQuadGeo = new THREE.PlaneGeometry(2, 2);
    const simQuad = new THREE.Mesh(simQuadGeo);
    simScene.add(simQuad);

    const simType = pickSimTextureType(renderer);
    const canUseGpuFbo = simType === THREE.FloatType || simType === THREE.HalfFloatType;

    // Pointer tracking state (in character-local world coordinates)
    const pointer = {
      screenX: -9999,
      screenY: -9999,
      inside: false,
      normX: 0,
      normY: 0,
      smoothNormX: 0,
      smoothNormY: 0,
      localCurr: new THREE.Vector2(99, 99),
      localPrev: new THREE.Vector2(99, 99),
      smoothVel: new THREE.Vector2(0, 0),
      active: 0,
      burst: 0,
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const charPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const planeHit = new THREE.Vector3();
    const invGroupMat = new THREE.Matrix4();

    // Update canvas sizing & position the 3D character group to precisely sit on anchorRef
    let viewW = 1;
    let viewH = 1;
    const syncLayout = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const pRect = parent.getBoundingClientRect();
      viewW = Math.max(1, pRect.width);
      viewH = Math.max(1, pRect.height);
      renderer.setSize(viewW, viewH, false);
      camera.aspect = viewW / viewH;
      camera.updateProjectionMatrix();

      const anchor = anchorRef.current;
      if (anchor) {
        const aRect = anchor.getBoundingClientRect();
        // World frustum dimensions at z = 0
        const frustumH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const frustumW = frustumH * camera.aspect;

        const cx = ((aRect.left + aRect.width * 0.5 - pRect.left) / viewW - 0.5) * frustumW;
        const cy = (0.5 - (aRect.top + aRect.height * 0.5 - pRect.top) / viewH) * frustumH;

        // Character data height spans roughly [-0.937, +0.950] (~1.89 units tall)
        const targetWorldH = (aRect.height / viewH) * frustumH;
        const s = targetWorldH / 1.88;
        characterGroup.position.set(cx, cy, 0);
        characterGroup.scale.setScalar(s);
        // Update render base size so sand grains scale naturally across screen sizes
        if (renderMat) {
          renderMat.uniforms.uBaseSize.value = THREE.MathUtils.clamp((aRect.height / 540) * 3.7, 2.2, 5.2);
        }
      }
    };

    // Resources to clean up on unmount
    let posRT: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] | null = null;
    let velRT: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] | null = null;
    let originTex: THREE.DataTexture | null = null;
    let metaTexRef: THREE.DataTexture | null = null;
    let fallbackInitPosTex: THREE.DataTexture | null = null;
    let velMat: THREE.ShaderMaterial | null = null;
    let posMat: THREE.ShaderMaterial | null = null;
    let renderMat: THREE.ShaderMaterial | null = null;
    let pointsGeo: THREE.BufferGeometry | null = null;
    let pingIdx = 0;

    // Fetch our pre-extracted 65,536 real 3D character sand grains
    fetch('/assets/character-particles.bin')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load character particles: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (disposed) return;

        const dv = new DataView(buf);
        const count = Math.min(PARTICLE_COUNT, Math.floor(buf.byteLength / 20));

        const originArr = new Float32Array(PARTICLE_COUNT * 4);
        const velInitArr = new Float32Array(PARTICLE_COUNT * 4);
        const colorArr = new Float32Array(PARTICLE_COUNT * 4);
        const metaArr = new Float32Array(PARTICLE_COUNT * 4);
        const refUvArr = new Float32Array(PARTICLE_COUNT * 2);
        const dummyPos = new Float32Array(PARTICLE_COUNT * 3);

        for (let i = 0; i < count; i++) {
          const o = i * 20;
          const x = dv.getFloat32(o + 0, true);
          const y = dv.getFloat32(o + 4, true);
          const z = dv.getFloat32(o + 8, true);
          const r = dv.getUint8(o + 12) / 255;
          const g = dv.getUint8(o + 13) / 255;
          const b = dv.getUint8(o + 14) / 255;
          const a = dv.getUint8(o + 15) / 255;
          const size = (dv.getUint8(o + 16) / 255) * 1.5;
          const mob = dv.getUint8(o + 17) / 255;
          const layer = dv.getUint8(o + 18);

          const i4 = i * 4;
          originArr[i4 + 0] = x;
          originArr[i4 + 1] = y;
          originArr[i4 + 2] = z;
          originArr[i4 + 3] = mob;

          colorArr[i4 + 0] = r;
          colorArr[i4 + 1] = g;
          colorArr[i4 + 2] = b;
          colorArr[i4 + 3] = a;

          // Deterministic hash seed + phase per grain
          const s = ((Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1 + 1) % 1;
          const ph = ((Math.sin(i * 93.9898 + 67.345) * 24634.6345) % 1 + 1) % 1 * Math.PI * 2;
          metaArr[i4 + 0] = size;
          metaArr[i4 + 1] = layer;
          metaArr[i4 + 2] = s;
          metaArr[i4 + 3] = ph;

          const u = (i % TEX_SIZE + 0.5) / TEX_SIZE;
          const v = (Math.floor(i / TEX_SIZE) + 0.5) / TEX_SIZE;
          refUvArr[i * 2 + 0] = u;
          refUvArr[i * 2 + 1] = v;

          dummyPos[i * 3 + 0] = x;
          dummyPos[i * 3 + 1] = y;
          dummyPos[i * 3 + 2] = z;
        }

        // Convert origin/pos initial textures for GPU simulation
        originTex = new THREE.DataTexture(originArr, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.FloatType);
        originTex.minFilter = THREE.NearestFilter;
        originTex.magFilter = THREE.NearestFilter;
        originTex.needsUpdate = true;

        const initPosTex = new THREE.DataTexture(
          originArr.map((val, idx) => (idx % 4 === 3 ? 0 : val)),
          TEX_SIZE,
          TEX_SIZE,
          THREE.RGBAFormat,
          THREE.FloatType
        );
        initPosTex.minFilter = THREE.NearestFilter;
        initPosTex.magFilter = THREE.NearestFilter;
        initPosTex.needsUpdate = true;

        const initVelTex = new THREE.DataTexture(velInitArr, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.FloatType);
        initVelTex.minFilter = THREE.NearestFilter;
        initVelTex.magFilter = THREE.NearestFilter;
        initVelTex.needsUpdate = true;

        const metaTex = new THREE.DataTexture(metaArr, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.FloatType);
        metaTex.minFilter = THREE.NearestFilter;
        metaTex.magFilter = THREE.NearestFilter;
        metaTex.needsUpdate = true;
        metaTexRef = metaTex;

        if (canUseGpuFbo) {
          const rtOpts: THREE.RenderTargetOptions = {
            type: simType,
            format: THREE.RGBAFormat,
            minFilter: THREE.NearestFilter,
            magFilter: THREE.NearestFilter,
            depthBuffer: false,
            stencilBuffer: false,
          };
          posRT = [new THREE.WebGLRenderTarget(TEX_SIZE, TEX_SIZE, rtOpts), new THREE.WebGLRenderTarget(TEX_SIZE, TEX_SIZE, rtOpts)];
          velRT = [new THREE.WebGLRenderTarget(TEX_SIZE, TEX_SIZE, rtOpts), new THREE.WebGLRenderTarget(TEX_SIZE, TEX_SIZE, rtOpts)];

          // Copy initial textures into both ping-pong buffers via simple blit shader
          const blitMat = new THREE.ShaderMaterial({
            uniforms: { tSrc: { value: initPosTex } },
            vertexShader: SIM_VERT,
            fragmentShader: /* glsl */ `
              uniform sampler2D tSrc;
              varying vec2 vUv;
              void main() { gl_FragColor = texture2D(tSrc, vUv); }
            `,
          });
          simQuad.material = blitMat;
          renderer.setRenderTarget(posRT[0]);
          renderer.render(simScene, simCamera);
          renderer.setRenderTarget(posRT[1]);
          renderer.render(simScene, simCamera);

          blitMat.uniforms.tSrc.value = initVelTex;
          renderer.setRenderTarget(velRT[0]);
          renderer.render(simScene, simCamera);
          renderer.setRenderTarget(velRT[1]);
          renderer.render(simScene, simCamera);
          renderer.setRenderTarget(null);
          blitMat.dispose();
          initPosTex.dispose();
          initVelTex.dispose();
        } else {
          fallbackInitPosTex = initPosTex;
          initVelTex.dispose();
        }

        if (canUseGpuFbo && posRT && velRT) {
          velMat = new THREE.ShaderMaterial({
            uniforms: {
              tPos: { value: posRT[0].texture },
              tVel: { value: velRT[0].texture },
              tOrigin: { value: originTex },
              tMeta: { value: metaTex },
              uTime: { value: 0 },
              uDt: { value: 0.016 },
              uMousePrev: { value: new THREE.Vector2(99, 99) },
              uMouseCurr: { value: new THREE.Vector2(99, 99) },
              uMouseVel: { value: new THREE.Vector2(0, 0) },
              uMouseSpeed: { value: 0 },
              uCursorActive: { value: 0 },
              uBurst: { value: 0 },
            },
            vertexShader: SIM_VERT,
            fragmentShader: VEL_FRAG,
            depthTest: false,
            depthWrite: false,
          });

          posMat = new THREE.ShaderMaterial({
            uniforms: {
              tPos: { value: posRT[0].texture },
              tVel: { value: velRT[1].texture },
              tOrigin: { value: originTex },
              uDt: { value: 0.016 },
            },
            vertexShader: SIM_VERT,
            fragmentShader: POS_FRAG,
            depthTest: false,
            depthWrite: false,
          });
        }

        // Particle render geometry
        pointsGeo = new THREE.BufferGeometry();
        pointsGeo.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
        pointsGeo.setAttribute('aRefUv', new THREE.BufferAttribute(refUvArr, 2));
        pointsGeo.setAttribute('aColor', new THREE.BufferAttribute(colorArr, 4));
        pointsGeo.setAttribute('aMeta', new THREE.BufferAttribute(metaArr, 4));
        // Generous bounding sphere so swirling plumes are never frustum-culled
        pointsGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 6);

        renderMat = new THREE.ShaderMaterial({
          uniforms: {
            tPos: { value: posRT ? posRT[0].texture : (fallbackInitPosTex ?? initPosTex) },
            uPixelRatio: { value: dpr },
            uBaseSize: { value: 3.7 },
            uTime: { value: 0 },
          },
          vertexShader: RENDER_VERT,
          fragmentShader: RENDER_FRAG,
          transparent: true,
          depthTest: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        });

        const points = new THREE.Points(pointsGeo, renderMat);
        points.frustumCulled = false;
        characterGroup.add(points);

        syncLayout();
        setReady(true);
      })
      .catch((err) => {
        console.error(err);
      });

    // Global pointer handlers (canvas stays pointer-events: none so UI remains clickable)
    const onPointerMove = (e: PointerEvent) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      pointer.screenX = e.clientX - r.left;
      pointer.screenY = e.clientY - r.top;
      pointer.inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      pointer.normX = THREE.MathUtils.clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1);
      pointer.normY = THREE.MathUtils.clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1, -1, 1);
    };

    const onPointerLeave = () => {
      pointer.inside = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      // Only trigger sand burst if click is near the character zone (don't steal card click vibe)
      const anchor = anchorRef.current;
      if (!anchor) return;
      const ar = anchor.getBoundingClientRect();
      const pad = 60;
      if (
        e.clientX >= ar.left - pad &&
        e.clientX <= ar.right + pad &&
        e.clientY >= ar.top - pad &&
        e.clientY <= ar.bottom + pad
      ) {
        pointer.burst = 1.0;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', syncLayout, { passive: true });

    const resizeObserver = new ResizeObserver(syncLayout);
    if (anchorRef.current) resizeObserver.observe(anchorRef.current);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    syncLayout();

    // Main 60 FPS animation loop (using performance.now() — no deprecated THREE.Clock)
    const startMs = performance.now();
    let prevTime = 0;

    const tick = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);

      const elapsed = (performance.now() - startMs) * 0.001;
      const dt = Math.min(Math.max(elapsed - prevTime, 0.001), 0.032);
      prevTime = elapsed;

      // Smooth cursor normalized tilt & subtle 3D parallax (like Igloo.inc)
      const targetNx = pointer.inside ? pointer.normX : 0;
      const targetNy = pointer.inside ? pointer.normY : 0;
      pointer.smoothNormX = THREE.MathUtils.lerp(pointer.smoothNormX, targetNx, 0.055);
      pointer.smoothNormY = THREE.MathUtils.lerp(pointer.smoothNormY, targetNy, 0.055);

      // Gentle alive idle sway + restrained cursor-following 3D rotation
      const idleYaw = Math.sin(elapsed * 0.48) * 0.032;
      const idlePitch = Math.sin(elapsed * 0.36 + 0.7) * 0.012;
      characterGroup.rotation.y = pointer.smoothNormX * 0.14 + idleYaw;
      characterGroup.rotation.x = pointer.smoothNormY * 0.065 + idlePitch;
      characterGroup.updateMatrixWorld();

      if (shadowRef?.current) {
        shadowRef.current.setAttribute('transform', `translate(${(pointer.smoothNormX * 6).toFixed(2)}, 0)`);
      }

      // Project cursor cleanly into character-local coordinates
      if (pointer.inside && viewW > 0 && viewH > 0) {
        ndc.set((pointer.screenX / viewW) * 2 - 1, -((pointer.screenY / viewH) * 2 - 1));
        raycaster.setFromCamera(ndc, camera);
        charPlane.setFromNormalAndCoplanarPoint(
          new THREE.Vector3(0, 0, 1),
          characterGroup.position
        );
        if (raycaster.ray.intersectPlane(charPlane, planeHit)) {
          invGroupMat.copy(characterGroup.matrixWorld).invert();
          planeHit.applyMatrix4(invGroupMat);

          if (pointer.active < 0.05) {
            pointer.localPrev.set(planeHit.x, planeHit.y);
            pointer.localCurr.set(planeHit.x, planeHit.y);
          } else {
            pointer.localPrev.copy(pointer.localCurr);
            pointer.localCurr.set(planeHit.x, planeHit.y);
          }

          const rawVx = (pointer.localCurr.x - pointer.localPrev.x) / dt;
          const rawVy = (pointer.localCurr.y - pointer.localPrev.y) / dt;
          const clampedVx = THREE.MathUtils.clamp(rawVx, -4.5, 4.5);
          const clampedVy = THREE.MathUtils.clamp(rawVy, -4.5, 4.5);
          pointer.smoothVel.x = THREE.MathUtils.lerp(pointer.smoothVel.x, clampedVx, 0.36);
          pointer.smoothVel.y = THREE.MathUtils.lerp(pointer.smoothVel.y, clampedVy, 0.36);
        }
        pointer.active = THREE.MathUtils.lerp(pointer.active, 1, 0.18);
      } else {
        pointer.active = THREE.MathUtils.lerp(pointer.active, 0, 0.08);
        pointer.smoothVel.multiplyScalar(0.86);
      }

      pointer.burst = Math.max(0, pointer.burst - dt * 4.5);

      // Step GPU ping-pong physics simulation
      if (posRT && velRT && velMat && posMat && renderMat) {
        const read = pingIdx;
        const write = 1 - pingIdx;

        // 1. Update Velocity
        velMat.uniforms.tPos.value = posRT[read].texture;
        velMat.uniforms.tVel.value = velRT[read].texture;
        velMat.uniforms.uTime.value = elapsed;
        velMat.uniforms.uDt.value = dt;
        velMat.uniforms.uMousePrev.value.copy(pointer.localPrev);
        velMat.uniforms.uMouseCurr.value.copy(pointer.localCurr);
        velMat.uniforms.uMouseVel.value.copy(pointer.smoothVel);
        velMat.uniforms.uMouseSpeed.value = pointer.smoothVel.length();
        velMat.uniforms.uCursorActive.value = pointer.active;
        velMat.uniforms.uBurst.value = pointer.burst;
        simQuad.material = velMat;
        renderer.setRenderTarget(velRT[write]);
        renderer.render(simScene, simCamera);

        // 2. Integrate Position & Disturbance Heat Energy
        posMat.uniforms.tPos.value = posRT[read].texture;
        posMat.uniforms.tVel.value = velRT[write].texture;
        posMat.uniforms.uDt.value = dt;
        simQuad.material = posMat;
        renderer.setRenderTarget(posRT[write]);
        renderer.render(simScene, simCamera);

        renderer.setRenderTarget(null);
        renderMat.uniforms.tPos.value = posRT[write].texture;
        renderMat.uniforms.uTime.value = elapsed;

        pingIdx = write;
      } else if (renderMat) {
        renderMat.uniforms.uTime.value = elapsed;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', syncLayout);
      posRT?.[0].dispose();
      posRT?.[1].dispose();
      velRT?.[0].dispose();
      velRT?.[1].dispose();
      originTex?.dispose();
      metaTexRef?.dispose();
      fallbackInitPosTex?.dispose();
      velMat?.dispose();
      posMat?.dispose();
      renderMat?.dispose();
      pointsGeo?.dispose();
      simQuadGeo.dispose();
      renderer.dispose();
    };
  }, [anchorRef, shadowRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 z-[15] h-full w-full transition-opacity duration-700 ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
      aria-label="Interactive sand particle hacker mascot character"
    />
  );
};
