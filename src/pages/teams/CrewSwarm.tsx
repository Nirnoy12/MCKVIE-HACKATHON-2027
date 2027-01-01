import React, { useEffect, useRef } from 'react';
import { cancelFrame, frame, MotionValue, useMotionValueEvent } from 'motion/react';

import { sampleTitle } from './particleType';

const COUNT = 4400;

const vertex = `#version 300 es
  in vec4 aSeed;  // place in the word, two random numbers
  in vec2 aHeadline;
  uniform vec2 uTitle;
  uniform vec2 uView;
  uniform vec4 uWord;
  uniform float uTime, uGather, uDpr, uPhase;
  out vec3 vColor;

  // The site's palette: cobalt, deep cobalt, sky and ink.
  const vec3 COBALT = vec3(.145,.388,.922);
  const vec3 DEEP = vec3(.114,.306,.847);
  const vec3 INK = vec3(.043,.059,.098);
  const vec3 SKY = vec3(.220,.741,.973);
  out vec2 vDir;
  out float vAlpha, vSize, vHalf, vRadius;

  vec2 side(vec2 v) { return vec2(-v.y, v.x); }
  float ease(float x) { return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0; }

  // Loose in the air, gathering into the word.
  vec2 along(float gather, float t) {
    float s1 = aSeed.z, s2 = aSeed.w;
    vec2 loose = vec2(fract(s1 * 113.1), fract(s2 * 271.7)) * uView
      + vec2(sin(s1 * 40.0 + t), cos(s2 * 31.0 + t)) * 40.0;
    vec2 word = uWord.xy + aSeed.xy * uWord.zw
      + vec2(sin(t * 2.2 + s1 * 60.0), cos(t * 1.8 + s2 * 60.0)) * (1.2 + s2 * s2 * 5.0);
    float g = ease(clamp((gather - s1 * 0.4) / 0.6, 0.0, 1.0));
    vec2 p = mix(loose, word, g) + side(word - loose) * sin(g * 3.14159) * 0.22;

    return p;
  }

  // The year flies apart and lands as the heading, left to left and right to right.
  vec2 flight(float phase, float t) {
    vec2 start = along(uGather, t);
    float g = ease(clamp((phase - .5 - .14*aSeed.z) / .36, 0., 1.));
    vec2 target = vec2(.5*uView.x, uTitle.x) + (aHeadline-.5)*vec2(10.,2.5)*uTitle.y;
    vec2 gap = target - start;
    float wide = sin(g*3.14159);
    return mix(start,target,g) + side(gap)*wide*.35*(aSeed.w-.5)
      + vec2(sin(aSeed.w*40.+t), cos(aSeed.z*50.+t))*wide*.07*uView.y*(.3+aSeed.z);
  }

  void openWord() {
    vec2 pos = flight(uPhase, uTime);
    vec2 velocity = pos - flight(uPhase - .012, uTime - .03);
    float speed = length(velocity);
    float moving = smoothstep(1.,14.,speed);
    float scale = clamp(min(uView.x / 1366., uView.y / 768.), .9, 1.85);
    float open = smoothstep(.53,.86,uPhase);
    float diameter = mix(2.2 + aSeed.z*2.2, scale*(2.6+aSeed.w*2.6), open);
    float tail = min(speed*.7, 18.);
    vDir = speed > .001 ? velocity/speed : vec2(1.,0.);
    vColor = mix(mix(COBALT,DEEP,aSeed.w), SKY, .75*moving*step(.62,aSeed.z));
    vColor = mix(vColor, INK, .92*smoothstep(.86,1.02,uPhase));
    vAlpha = 1. - smoothstep(1.07,1.17,uPhase);
    vRadius = diameter*.5*uDpr;
    vHalf = tail*.5*uDpr;
    vSize = (diameter+tail+2.)*uDpr;
    gl_Position = vec4(pos.x/uView.x*2.-1.,1.-pos.y/uView.y*2.,0.,1.);
    gl_PointSize = vSize;
  }

  void main() {
    if (uPhase > .5) { openWord(); return; }
    float s1 = aSeed.z, s2 = aSeed.w;
    vec2 pos = along(uGather, uTime);
    vec2 velocity = pos - along(uGather - 0.012, uTime - 0.03);
    float speed = length(velocity);
    float diameter = 2.2 + s1 * 2.2;
    float tail = min(speed * 0.9, 20.0);
    vDir = speed > 0.001 ? velocity / speed : vec2(1.0, 0.0);
    vHalf = tail * 0.5 * uDpr;
    vRadius = diameter * 0.5 * uDpr;
    vSize = (diameter + tail + 2.0) * uDpr;

    gl_Position = vec4(pos.x / uView.x * 2.0 - 1.0, 1.0 - pos.y / uView.y * 2.0, 0.0, 1.0);
    gl_PointSize = vSize;

    vColor = mix(COBALT, DEEP, s2);
    vAlpha = clamp((uGather - s1 * 0.4) / 0.6, 0.0, 1.0);
  }
`;

const fragment = `#version 300 es
  precision highp float;
  uniform float uDpr, uPhase;
  in vec3 vColor;
  in vec2 vDir;
  in float vAlpha, vSize, vHalf, vRadius;
  out vec4 color;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * vSize;
    float x = dot(p, vDir);
    float y = dot(p, vec2(-vDir.y, vDir.x));
    float d = length(vec2(max(abs(x) - vHalf, 0.0), y)) - vRadius;
    float cover = 1.0 - smoothstep(-0.6 * uDpr, 0.6 * uDpr, d);
    float head = clamp((x + vHalf + vRadius) / (2.0 * (vHalf + vRadius)), 0.0, 1.0);
    cover *= mix(1.0, 0.12 + 0.88 * head * head, vHalf / (vHalf + vRadius));
    float a = vAlpha * cover;
    color = vec4(vColor * a, a);
  }
`;

/** Points inside the lettering, as offsets from its centre in shares of its box. */
const lettering = (text: string, family: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 260;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = `800 220px ${family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const scale = Math.min(1, 860 / ctx.measureText(text).width);
  ctx.setTransform(scale, 0, 0, 1, 450, 135);
  ctx.fillText(text, 0, 0);
  const data = ctx.getImageData(0, 0, 900, 260).data;
  const points: [number, number][] = [];
  for (let y = 0; y < 260; y += 2) {
    for (let x = 0; x < 900; x += 2) if (data[(y * 900 + x) * 4 + 3] > 128) points.push([x / 900 - 0.5, y / 260 - 0.5]);
  }
  return points;
};

export default function CrewSwarm({ progress, onFail }: { progress: MotionValue<number>; onFail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const update = useRef(() => {});
  useMotionValueEvent(progress, 'change', () => update.current());

  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: true });
    if (!gl) return onFail();
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return onFail();
    }
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const time = at('uTime');
    const gather = at('uGather');
    const phase = at('uPhase');
    const album = el.closest('.crew-stage')!;
    const wall = album.querySelector<HTMLElement>('.wall__frame');
    if (!wall) { gl.deleteProgram(program); return onFail(); }
    const glyphs = gl.createBuffer();
    const title = at('uTitle');
    const headline = gl.getAttribLocation(program, 'aHeadline');
    const buffer = gl.createBuffer();
    const loc = gl.getAttribLocation(program, 'aSeed');
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);

    let ready = false;
    let alive = true;
    let near = false;
    let lastMove = 0;
    // Motion coalesces scroll, resize and layout updates in the same frame as the cards.
    const draw = ({ timestamp: now }: { timestamp: number }) => {
      if (!near || !ready || document.hidden) return;
      const k = progress.get();
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (k <= 0 || k >= 1.17) return;
      gl.uniform1f(phase, k);
      gl.uniform1f(time, now / 1000);
      gl.uniform1f(gather, Math.min(1, k / 0.37));
      gl.drawArrays(gl.POINTS, 0, COUNT);

      if (k < 0.96 && now - lastMove < 450) frame.render(draw);
    };
    const wake = () => {
      lastMove = performance.now();
      if (ready && near) frame.render(draw);
    };
    update.current = wake;
    document.addEventListener('visibilitychange', wake);
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const heading = album.querySelector<HTMLElement>('.chapter__title')!;
      const bounds = heading.getBoundingClientRect();
      const frameTop = heading.closest('.wall__frame')!.getBoundingClientRect().top;
      gl.uniform2f(title, bounds.top + bounds.height/2 - frameTop, parseFloat(getComputedStyle(heading).fontSize));
      const dpr = Math.min(devicePixelRatio, 1.5, Math.sqrt(3_000_000 / (w * h)));
      const widthPx = Math.round(w * dpr);
      const heightPx = Math.round(h * dpr);
      if (el.width !== widthPx) el.width = widthPx;
      if (el.height !== heightPx) el.height = heightPx;
      gl.viewport(0, 0, el.width, el.height);
      const width = Math.min(900, w * 0.62, h * 1.9);
      gl.uniform2f(at('uView'), w, h);
      gl.uniform4f(at('uWord'), w / 2, h / 2, width, width * 260 / 900);
      gl.uniform1f(at('uDpr'), dpr);
      wake();
    });
    resize.observe(el);
    resize.observe(wall);
    const view = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) wake();
    });
    view.observe(el);
    const fallback = () => { ready = false; delete el.dataset.ready; onFail(); };
    el.addEventListener('webglcontextlost', fallback);
    document.fonts.ready.then(() => {
      if (!alive) return;
      const points = lettering('2K27', getComputedStyle(el).fontFamily);
      if (!points.length) return onFail();
      gl.bindBuffer(gl.ARRAY_BUFFER, glyphs);
      gl.bufferData(gl.ARRAY_BUFFER, sampleTitle(getComputedStyle(el).fontFamily, COUNT), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(headline);
      gl.vertexAttribPointer(headline, 2, gl.UNSIGNED_SHORT, true, 0, 0);
      const seeds = new Float32Array(COUNT * 4);
      const samples = Array.from({ length: COUNT }, () => points[Math.floor(Math.random() * points.length)]);
      samples.sort((a, b) => a[0] - b[0]);
      // Left to right in slices, each from top to bottom. The heading is sampled in the same order.
      for (let i = 0; i < COUNT; i += 275) {
        const share = samples.slice(i, i + 275).sort((a, b) => a[1] - b[1]);
        share.forEach(([x, y], j) => seeds.set([x, y, Math.random(), Math.random()], (i + j) * 4));
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
      ready = true;
      el.dataset.ready = 'true';
      wake();
    });
    return () => {
      alive = false;
      el.removeEventListener('webglcontextlost', fallback);
      update.current = () => {};
      cancelFrame(draw);
      view.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', wake);
      gl.deleteBuffer(glyphs);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [progress, onFail]);

  return <canvas ref={canvas} className="year-ink" aria-hidden="true" />;
}
