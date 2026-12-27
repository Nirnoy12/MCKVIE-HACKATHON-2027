import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MotionValue, motion, useMotionValueEvent, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { CrewMember } from './crew';
import { initials } from './CrewCard';
import { halftone, placeholder } from './portrait';

/** Cards the swarm can address, and the most particles it will ever draw. */
const SLOTS = 64;
const BUDGET = 24000;
/** Sparse portraits get this many anyway, doubling up on dots, so the word is always dense. */
const FLOCK = 1100;
/** Each card in a row hangs a little lower than the one before it: the page's diagonal. */
const STEP = 26;

const vertex = `#version 300 es
  in vec4 aDot;   // u, v within the portrait, dot radius, card
  in vec4 aSeed;  // place in the word, two random numbers
  uniform vec2 uView;
  uniform vec4 uWord, uRect[${SLOTS}];
  uniform float uTime, uGather, uWordAlpha, uShow, uDpr, uK[${SLOTS}];
  out vec3 vColor;
  out vec2 vDir;
  out float vAlpha, vSize, vHalf, vRadius;

  vec2 side(vec2 v) { return vec2(-v.y, v.x); }
  float ease(float x) { return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0; }

  // Loose in the air, gathering into the word, then pouring into its portrait.
  vec2 along(float gather, float k, float t) {
    float s1 = aSeed.z, s2 = aSeed.w;
    vec2 loose = vec2(fract(s1 * 113.1), fract(s2 * 271.7)) * uView
      + vec2(sin(s1 * 40.0 + t), cos(s2 * 31.0 + t)) * 40.0;
    vec2 word = uWord.xy + aSeed.xy * uWord.zw
      + vec2(sin(t * 2.2 + s1 * 60.0), cos(t * 1.8 + s2 * 60.0)) * (1.2 + s2 * s2 * 5.0);
    float g = ease(clamp((gather - s1 * 0.4) / 0.6, 0.0, 1.0));
    vec2 p = mix(loose, word, g) + side(word - loose) * sin(g * 3.14159) * 0.22;

    int card = int(aDot.w);
    vec2 target = uRect[card].xy + aDot.xy * uRect[card].zw;
    // A moving diagonal of loose ink settles onto the print, even when scroll pauses.
    if (card >= 4) {
      vec4 rect = uRect[card];
      float phase = s1 * 6.283 + t * (0.65 + s2 * 0.45);
      p = target + rect.zw * vec2(0.38 * sin(phase) + 0.22, 0.20 + 0.42 * s2 + 0.08 * cos(phase));
    }
    float a = ease(clamp((k - dot(aDot.xy, vec2(0.14, 0.42)) - s2 * 0.08) / 0.32, 0.0, 1.0));
    return mix(p, target, a) + side(target - p) * sin(a * 3.14159) * (s1 - 0.5) * 0.55;
  }

  void main() {
    int card = int(aDot.w);
    float k = uK[card];
    float s1 = aSeed.z, s2 = aSeed.w;
    vec2 pos = along(uGather, k, uTime);
    vec2 velocity = pos - along(uGather - 0.012, k - 0.012, uTime - 0.03);
    float speed = length(velocity);
    float diagonal = dot(aDot.xy, vec2(0.14, 0.42));
    float landed = smoothstep(0.0, 0.32, k - diagonal - s2 * 0.08);
    float left = smoothstep(0.0, 0.12, k);

    float diameter = mix(2.2 + s1 * 2.2, aDot.z * 2.0, smoothstep(0.55, 1.0, landed));
    float tail = min(speed * 0.9, 20.0) * (1.0 - smoothstep(0.7, 1.0, landed));
    vDir = speed > 0.001 ? velocity / speed : vec2(1.0, 0.0);
    vHalf = tail * 0.5 * uDpr;
    vRadius = diameter * 0.5 * uDpr;
    vSize = (diameter + tail + 2.0) * uDpr;

    gl_Position = vec4(pos.x / uView.x * 2.0 - 1.0, 1.0 - pos.y / uView.y * 2.0, 0.0, 1.0);
    gl_PointSize = vSize;

    vec3 swarm = mix(vec3(0.718, 0.396, 0.286), vec3(0.663, 0.427, 0.345), s2);
    vColor = mix(swarm, vec3(0.635, 0.329, 0.239), landed);
    // Only some show in the word, so it stays grainy however many people there are; they fade up as they gather.
    float waiting = card < 4 && fract(s2 * 91.7) < uShow ? uWordAlpha * clamp((uGather - s1 * 0.4) / 0.6, 0.0, 1.0) : 0.0;
    // Once the real card is in, its own dots take over.
    vAlpha = mix(waiting, 1.0, left) * (1.0 - smoothstep(0.32, 0.44, k - diagonal));
  }
`;

const fragment = `#version 300 es
  precision highp float;
  uniform float uDpr;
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

const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

const load = (src: string, fallback: string) =>
  new Promise<HTMLImageElement>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => src !== fallback && load(fallback, fallback).then(resolve);
    image.src = src;
  });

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

/** Deals people into rows that differ by at most one, so nobody is stranded alone under a full row. */
const deal = (count: number, columns: number) => {
  const rows = Math.ceil(count / columns);
  return Array.from({ length: rows }, (_, i) => Math.floor(count / rows) + (i < count % rows ? 1 : 0));
};

/** How far each column drifts as the page scrolls past, in pixels. Neighbours go opposite ways. */
const DRIFT = [44, -30, 30, -44];

/**
 * A landed card keeps answering the scrollbar: it zooms up as it arrives and eases back as it leaves,
 * its column drifts against its neighbours, and fast scrolling leans it before it springs upright.
 */
const Drift: React.FC<{ column: number; lean: MotionValue<number>; offset: number; children: React.ReactNode }> = ({ column, lean, offset, children }) => {
  const item = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: item, offset: ['start end', 'end start'] });
  const passing = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.6 });
  const y = useTransform(passing, [0, 0.4, 1], [DRIFT[column], 0, -DRIFT[column]]);
  const scale = useTransform(passing, [0, 0.32, 0.72, 1], [0.86, 1, 1, 0.9]);

  return (
    <li ref={item} className="swarm__card" style={{ marginTop: offset }}>
      <motion.div style={{ y, scale, rotateX: lean, transformPerspective: 900 }}>{children}</motion.div>
    </li>
  );
};

/**
 * The swarm forms "2K27", then pours into every member's portrait as their card scrolls up. Scrolling back
 * returns it. The particles only move on the graphics card: each frame updates a few numbers per card.
 */
const CrewSwarm: React.FC<{ members: CrewMember[]; card: (member: CrewMember) => React.ReactNode }> = ({ members, card }) => {
  const stage = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [columns, setColumns] = useState(() => (window.innerWidth >= 1216 ? 4 : 3));
  const { scrollY } = useScroll();
  // Scroll speed, smoothed, as a backward or forward lean in degrees.
  const speed = useSpring(useVelocity(scrollY), { stiffness: 260, damping: 32, mass: 0.6 });
  const lean = useTransform(speed, [-1800, 0, 1800], [-4, 0, 4]);
  const scrolled = useRef(0);
  const wake = useRef(() => {});
  useMotionValueEvent(scrollY, 'change', () => {
    scrolled.current = performance.now();
    wake.current();
  });

  useEffect(() => {
    const el = canvas.current!;
    const list = grid.current!;
    const gl = el.getContext('webgl2', { antialias: false, premultipliedAlpha: true });
    if (!gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    // Without the shaders the cards simply show, unanimated.
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      view: at('uView'), word: at('uWord'), rect: at('uRect'), k: at('uK'),
      time: at('uTime'), gather: at('uGather'), wordAlpha: at('uWordAlpha'), show: at('uShow'), dpr: at('uDpr'),
    };
    const buffers = ['aDot', 'aSeed'].map((name) => {
      const buffer = gl.createBuffer()!;
      const location = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
      return buffer;
    });

    const items = Array.from(list.querySelectorAll<HTMLLIElement>('.swarm__card'));
    const prints = items.map(item => item.querySelector('canvas'));
    const offsets = new Uint32Array(SLOTS + 1);
    const rects = new Float32Array(SLOTS * 4);
    const ks = new Float32Array(SLOTS);
    const painted = new Float32Array(SLOTS).fill(-1);
    let count = 0;
    let gather = 0;
    let raf = 0;
    let last = performance.now();
    let near = false;
    let alive = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const size = () => {
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      gl.viewport(0, 0, el.width, el.height);
    };

    /** Particles for every card: its portrait's own halftone dots. */
    const build = async () => {
      size();
      const family = getComputedStyle(document.querySelector('.chapter__title') ?? document.body).fontFamily;
      await document.fonts.ready;
      const word = lettering('2K27', family);
      const portraits = await Promise.all(
        members.slice(0, SLOTS).map(async (member, i) => {
          const fallback = placeholder(initials(member.name));
          const image = await load(member.image || fallback, fallback);
          const box = items[i]?.querySelector('canvas');
          return box ? { dots: halftone(image, box.clientWidth, box.clientHeight), w: box.clientWidth, h: box.clientHeight } : null;
        }),
      );
      if (!alive) return;
      const share = Math.floor(BUDGET / portraits.length);
      const dotData: number[] = [];
      const seedData: number[] = [];
      portraits.forEach((portrait, i) => {
        offsets[i + 1] = offsets[i];
        if (!portrait) return;
        const flock = Math.min(share, Math.max(FLOCK, portrait.dots.length));
        for (let j = 0; j < flock && portrait.dots.length; j++) {
          const n = portrait.dots.length;
          const [x, y, r] = portrait.dots[flock < n ? Math.floor((j * n) / flock) : j % n];
          const [wx, wy] = word[Math.floor(Math.random() * word.length)];
          dotData.push(x / portrait.w, y / portrait.h, r, i);
          seedData.push(wx, wy, Math.random(), Math.random());
        }
        offsets[i + 1] = dotData.length / 4;
      });
      count = dotData.length / 4;
      el.dataset.particles = String(count);
      [dotData, seedData].forEach((data, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.vertexAttribPointer(gl.getAttribLocation(program, i ? 'aSeed' : 'aDot'), 4, gl.FLOAT, false, 0, 0);
      });
      wake.current();
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
      last = now;
      const follow = 1 - Math.exp(-dt / 0.09);
      const vw = el.clientWidth;
      const vh = el.clientHeight;

      const top = stage.current!.getBoundingClientRect().top;
      const gatherTo = Math.min(1, Math.max(0, (vh * 0.95 - top) / (vh * 0.75)));
      gather += (gatherTo - gather) * follow;
      // The word gives way as the grid takes over the screen.
      const wordAlpha = smooth((list.getBoundingClientRect().top - vh * 0.34) / (vh * 0.3));

      let flying = false;
      let assembling = false;
      const word = top < vh && wordAlpha > 0.001;
      let first = count;
      let end = 0;
      items.forEach((item, i) => {
        if (i >= SLOTS || !count || offsets[i] === offsets[i + 1]) return;
        const card = item.getBoundingClientRect();
        // The last row can pin early. Finish before its bottom clears the viewport.
        const start = vh - Math.min(0.06 * vh, 0.1 * card.height);
        const travel = Math.min(card.height * 0.78, vh * 0.48);
        const to = Math.min(1, Math.max(0, (start - card.top) / travel));
        let k = ks[i];
        k += (to - k) * follow;
        if (Math.abs(to - k) < 0.002) k = to;
        else flying = true;
        ks[i] = k;
        if (k >= 1 || (k <= 0 && !(word && i < 4)) || card.bottom < 0) return;
        assembling = true;
        first = Math.min(first, offsets[i]);
        end = Math.max(end, offsets[i + 1]);
        const box = prints[i]?.getBoundingClientRect();
        if (box) rects.set([box.left, box.top, box.width, box.height], i * 4);
      });

      // Batch writes after measuring. Match the shader's diagonal and release the
      // clip as soon as the card lands so shadows, hover and focus can extend out.
      items.forEach((item, i) => {
        if (i >= SLOTS || offsets[i] === offsets[i + 1]) return;
        const k = ks[i];
        if (painted[i] === k) return;
        painted[i] = k;
        const edge = (k - 0.38) * 100 / 0.42;
        const clip = k >= 0.94 ? '' : k <= 0.38 ? 'inset(100% 0 0)' :
          `polygon(0 0, 100% 0, 100% ${Math.max(0, edge - 100 / 3)}%, 0 ${edge}%)`;
        if (item.style.clipPath !== clip) item.style.clipPath = clip;
      });

      gl.clear(gl.COLOR_BUFFER_BIT);
      if (near && end > first) {
        gl.uniform2f(uniforms.view, vw, vh);
        gl.uniform4f(uniforms.word, vw / 2, Math.max(vh * 0.52, top + vh * 0.45), Math.min(900, vw * 0.62), Math.min(900, vw * 0.62) * (260 / 900));
        gl.uniform4fv(uniforms.rect, rects);
        gl.uniform1fv(uniforms.k, ks);
        gl.uniform1f(uniforms.time, now / 1000);
        gl.uniform1f(uniforms.gather, gather);
        gl.uniform1f(uniforms.wordAlpha, wordAlpha);
        gl.uniform1f(uniforms.show, Math.min(1, 6500 / count));
        gl.uniform1f(uniforms.dpr, dpr);
        gl.drawArrays(gl.POINTS, first, end - first);
      }
      // Keep partially assembled portraits alive while the visitor pauses between rows.
      if (near && (word || flying || assembling || Math.abs(gatherTo - gather) > 0.002 || now - scrolled.current < 1500)) raf = requestAnimationFrame(frame);
    };
    wake.current = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const view = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) return wake.current();
      gl.clear(gl.COLOR_BUFFER_BIT);
    });
    view.observe(list.parentElement!);
    build();
    let timer = 0;
    const resized = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 200);
    };
    window.addEventListener('resize', resized);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', resized);
      view.disconnect();
      wake.current = () => {};
      items.forEach((item) => (item.style.clipPath = ''));
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      gl.deleteProgram(program);
    };
  }, [members, columns]);

  useEffect(() => {
    const update = () => setColumns(window.innerWidth >= 1216 ? 4 : 3);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <div>
      <div ref={stage} className="swarm__stage" aria-hidden="true" />
      <ul ref={grid} className="swarm__grid" style={{ '--columns': columns } as React.CSSProperties}>
        {deal(members.length, columns).map((size, row, sizes) => {
          const start = sizes.slice(0, row).reduce((sum, n) => sum + n, 0);
          return (
            <React.Fragment key={row}>
              {row > 0 && <li className="swarm__break" aria-hidden="true" />}
              {members.slice(start, start + size).map((member, column) => (
                <Drift key={member.id} column={column} lean={lean} offset={column * STEP}>
                  {card(member)}
                </Drift>
              ))}
            </React.Fragment>
          );
        })}
      </ul>
      {createPortal(<canvas ref={canvas} className="swarm__canvas" aria-hidden="true" />, document.body)}
    </div>
  );
};

export default CrewSwarm;
