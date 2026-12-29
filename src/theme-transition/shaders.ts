export const VERTEX_SHADER = `#version 300 es
precision highp float;
// Full-screen triangle: no vertex buffer needed.
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uFromTex;
uniform sampler2D uToTex;
uniform sampler2D uNoiseTex;

uniform vec2 uClick;
uniform vec2 uViewport;
uniform vec2 uScroll;
uniform vec2 uCaptureScroll;
uniform vec2 uSnapSize;
uniform vec2 uSeed;
uniform float uSeedRot;
uniform float uRadius;
uniform float uCleanup;
uniform float uElapsed;
uniform float uHeaderHeight;
uniform float uSnapScale;
uniform float uRenderScale;
uniform float uFromIsViewport;
uniform float uQuality;

uniform float uTendril;
uniform float uNoiseScale;
uniform float uSoftness;
uniform float uDrift;
uniform float uMarbleIntensity;
uniform float uDiffusionIntensity;
uniform float uFibreIntensity;

const float NOISE_SIZE = 256.0;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float smoothUnion(float ft, float f, float k) {
  float h = clamp(0.5 + 0.5 * (ft - f) / k, 0.0, 1.0);
  return mix(ft, f, h) - k * h * (1.0 - h);
}

vec2 gradAt(vec2 cell) {
  vec4 t = texture(uNoiseTex, fract(cell / NOISE_SIZE));
  return normalize(t.rg * 2.0 - 1.0 + vec2(0.0001));
}

/** Smooth gradient noise from a seamlessly tiling 256x256 gradient texture. */
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n00 = dot(gradAt(i), f);
  float n10 = dot(gradAt(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float n01 = dot(gradAt(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float n11 = dot(gradAt(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(n00, n10, u.x), mix(n01, n11, u.x), u.y) * 1.4142;
}

float fbm3(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = rot2(0.53);
  for (int i = 0; i < 3; i++) {
    v += a * gnoise(p);
    p = r * p * 2.03 + vec2(17.1, 9.7);
    a *= 0.5;
  }
  return v / 0.875;
}

float fbm4(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = rot2(0.53);
  for (int i = 0; i < 4; i++) {
    v += a * gnoise(p);
    p = r * p * 2.03 + vec2(17.1, 9.7);
    a *= 0.5;
  }
  return v / 0.9375;
}

float fbm5(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = rot2(0.53);
  for (int i = 0; i < 5; i++) {
    v += a * gnoise(p);
    p = r * p * 2.03 + vec2(17.1, 9.7);
    a *= 0.5;
  }
  return v / 0.96875;
}

vec3 sampleSnapshot(sampler2D tex, vec2 css, bool isViewport) {
  vec2 doc = css + uScroll - uCaptureScroll;
  // Fixed header remains visually pinned at the top of the viewport while scrolled.
  if (css.y < uHeaderHeight) {
    doc.y = css.y;
  }
  vec2 px = isViewport ? css * uRenderScale : doc * uSnapScale;
  vec2 size = isViewport ? uViewport * uRenderScale : uSnapSize;
  vec2 uv = vec2(px.x / max(size.x, 1.0), 1.0 - px.y / max(size.y, 1.0));
  return texture(tex, clamp(uv, 0.001, 0.999)).rgb;
}

void main() {
  // CSS pixels, origin at top-left; drawing buffer uses physical pixels.
  vec2 css = vec2(gl_FragCoord.x / uRenderScale, uViewport.y - gl_FragCoord.y / uRenderScale);
  float uRef = max(uViewport.x, uViewport.y);

  vec2 rel = css - uClick;
  float d = length(rel);
  vec2 p = rel / uRef;
  vec2 dir = rot2(uSeedRot) * (rel / max(d, 0.001));
  float t = uElapsed * uDrift;
  float ns = uNoiseScale;

  // ---- Organic body: domain-warped lobes with directional growth ----
  vec2 q = p * 2.4 * ns + uSeed;
  vec2 w = vec2(
    fbm3(q + vec2(0.0, 0.31 * t)),
    fbm3(q + vec2(5.2, 1.3) - vec2(0.27 * t, 0.0))
  );
  float blob = uQuality > 0.5
    ? fbm5(q + 2.3 * w + vec2(0.12 * t, -0.08 * t))
    : fbm3(q + 2.3 * w + vec2(0.12 * t, -0.08 * t));

  vec2 lq = dir * 0.9 + uSeed.yx * 0.37 + vec2(0.06 * t);
  float lobes = gnoise(lq) * 0.75 + gnoise(lq * 2.1 + 9.1) * 0.25;
  float reach = clamp(1.0 + 0.352 * lobes + 0.30 * blob, 0.58, 1.42);
  float f = d - uRadius * reach;

  // ---- Tendrils and branching filaments ----
  float gate = smoothstep(-0.35, 0.4, fbm3(dir * 1.6 + uSeed * 0.61 + 3.7));
  vec2 tq = dir * 2.2 * ns
    + (d / uRef) * vec2(2.6, -1.9) * ns
    + 1.2 * w + uSeed * 1.7 + vec2(0.0, 0.18 * t);
  float directionalNoise = 0.5 + 0.5 * gnoise(dir * 3.1 + uSeed);
  float L = uTendril * 0.24 * uRadius * gate * (0.35 + 0.65 * directionalNoise);
  if (abs(f) < L + 30.0) {
    float ridgePx = abs(uQuality > 0.5 ? fbm4(tq) : fbm3(tq)) * max(d, 24.0) / (4.0 * ns);
    float along = clamp(f / max(L, 1.0), 0.0, 1.0);
    float width = clamp(uRadius * 0.022, 1.5, 9.0) * (1.0 - along * along) * gate;
    float ft = max(f - L, ridgePx - width);
    f = smoothUnion(ft, f, 6.0);
  }

  // ---- Subtle paper fibres ----
  vec2 fq = css * 0.34 + uSeed * 13.0;
  float fibre = gnoise(fq) * 0.6 + gnoise(rot2(0.7) * fq * 1.7) * 0.4;
  f += 1.8 * fibre * uFibreIntensity;

  float ftotal = f - uCleanup;
  float soft = max(uSoftness, 0.6);
  float cov = 1.0 - smoothstep(-soft, soft, ftotal);

  // Thinning pigment just behind the advancing edge, diffusion haze just ahead.
  float thin = smoothstep(-42.0, -4.0, ftotal) * (1.0 - smoothstep(-4.0, 14.0, ftotal));
  cov *= 1.0 - 0.14 * thin * uDiffusionIntensity;

  float hazeZone = smoothstep(-soft, 32.0, ftotal) * (1.0 - smoothstep(32.0, 88.0, ftotal));
  cov = clamp(cov + hazeZone * 0.14 * uDiffusionIntensity, 0.0, 1.0);

  // Occasional small droplets near the boundary.
  float dropField = texture(uNoiseTex, fract(css * 0.043 + uSeed * 0.011)).b;
  float droplets = step(0.988, dropField)
    * (1.0 - smoothstep(6.0, 18.0, abs(ftotal - 5.0))) * 0.55;
  cov = clamp(cov + droplets, 0.0, 1.0);

  // ---- Wide marbled black-and-white pigment band ----
  float bandW = min(0.30 * uRadius + 26.0, 260.0);
  float u = ftotal / max(bandW, 1.0);
  float bw = 0.0;
  float pigmentVeil = 0.0;

  if (u > -1.0 && u < 0.55) {
    vec2 mq = p * 6.5 * ns + uSeed * 0.83 + 2.1 * w;
    vec2 warp2 = vec2(
      fbm3(mq * 0.8 + vec2(4.1, 0.3 * t)),
      fbm3(mq * 0.8 + vec2(-2.7, -0.25 * t))
    );
    vec2 mq2 = mq + 2.6 * warp2;
    vec2 warp3 = vec2(
      fbm3(mq2 * 0.6 + 7.7),
      fbm3(mq2 * 0.6 - 5.3)
    );
    float marble = uQuality > 0.5
      ? fbm5(mq2 + 1.4 * warp3 + vec2(0.12 * t, -0.09 * t))
      : fbm3(mq2 + 1.4 * warp3 + vec2(0.12 * t, -0.09 * t));

    float th = mix(-0.8, 0.8, smoothstep(-1.0, 0.55, u));
    float streak = smoothstep(th - 0.035, th + 0.035, marble);
    float veil = smoothstep(th - 0.30, th - 0.02, marble) * (1.0 - streak) * 0.3;
    float m = clamp(streak + veil, 0.0, 1.0);
    bw = smoothstep(-1.0, -0.82, u) * (1.0 - smoothstep(0.37, 0.55, u));
    cov = mix(cov, m, bw * uMarbleIntensity);
    pigmentVeil = bw * (1.0 - abs(m - 0.5) * 2.0);
  }

  vec3 fromCol = sampleSnapshot(uFromTex, css, uFromIsViewport > 0.5);
  vec3 toCol = sampleSnapshot(uToTex, css, false);

  vec3 col = mix(fromCol, toCol, cov);

  // Soft pigment accumulation rim and translucent grey diffusion (no neon glow).
  float rim = exp(-abs(ftotal) / max(soft * 2.2, 2.0)) * 0.16;
  vec3 inkDark = vec3(0.11, 0.09, 0.08);
  vec3 inkLight = vec3(0.94, 0.91, 0.87);
  vec3 pigment = mix(inkDark, inkLight, smoothstep(-0.25, 0.25, u));
  col = mix(col, pigment, (rim + pigmentVeil * 0.12) * uMarbleIntensity);
  col = mix(col, vec3(0.52, 0.49, 0.47), hazeZone * 0.10 * uDiffusionIntensity * (1.0 - cov));

  fragColor = vec4(col, 1.0);
}
`;
