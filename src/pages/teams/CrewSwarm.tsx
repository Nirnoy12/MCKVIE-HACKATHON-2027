import React, { useEffect, useRef } from 'react';
import { cancelFrame, frame, MotionValue, useMotionValueEvent } from 'motion/react';
import { impressions } from './portrait';
import { placement, leadProgress, pose } from './Chapters';

import { captions, sampleType } from './particleType';
import { buildForms, COUNT, STRIDE } from './computation';
const vertex = `#version 300 es
  in vec4 aSeed;  // place in the word, two random numbers
  in vec4 aFormA, aFormB;
  in vec3 aNextA, aNextB;
  in vec2 aInfoA, aInfoB, aTypeA, aTypeB, aHeadline;
  uniform vec2 uTitle;
  uniform float uAge;
  uniform vec2 uView;
  uniform vec4 uWord;
  uniform mat4 uLeaves[4];
  in vec3 aOld, aNew;
  uniform vec4 uFrom[4], uTo[4];
  uniform int uChapter;
  uniform float uTravel;
  uniform bool uConnecting;
  uniform float uTime, uGather, uDpr, uPhase;
  out vec3 vColor;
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

  float activation(vec2 meta, float age) {
    float front = (age - 0.68) * 1.75;
    return meta.y * (1. - smoothstep(.018, .135, abs(front - meta.x)));
  }

  int panelIndex() {
    return gl_VertexID < 4320 ? gl_VertexID / 1080 : (gl_VertexID < 4360 ? 0 : 3);
  }

  // The graph folds around a common hollow hub. Its four lobes pull out
  // into the four sensor buses. On the way out, fold each bus over the
  // bevels of its destination pane. Both bends are derived from path IDs.
  vec3 guide(float clock, float alongPath) {
    float path = float(gl_VertexID / 40);
    if (clock < 5.) {
      float a = path * (6.283185 / 110.) + (clock-4.5) * 1.7;
      float b = alongPath * 6.283185 + a * 2.;
      float r = 215. + 34.*cos(a * 4.) + 66.*cos(b);
      return vec3(cos(a)*r, sin(a)*r*.61 - 53.*sin(b), sin(a)*r*.59 + 55.*sin(b));
    }
    float column = float(panelIndex()) - 1.5;
    float z = mod(path,27.)/26. - .5;
    float angle = alongPath * 6.283185;
    vec2 p = vec2(cos(angle),sin(angle));
    p /= max(abs(p.x),abs(p.y));
    vec2 frame = p * vec2(72.,98.) * (1.+.32*z);
    return vec3(column*207.+frame.x - 48.*z, frame.y + 45.*cos(column*3.+clock*4.) + z*80., z*200.);
  }

  // The perspective of the whole field changes with scroll. No simulation
  // history is needed to revisit an intermediate state in reverse.
  vec2 projectSample(vec3 xyz, float clock, float handoff) {
    float yaw = 0.20 * sin(clock * 2.6);
    float pitch = 0.12 * cos(clock * 2.05) - .22 * smoothstep(4.25,4.93,clock)*(1.-smoothstep(4.93,5.72,clock));
    vec3 p = xyz;
    p.xz = mat2(cos(yaw), sin(yaw), -sin(yaw), cos(yaw)) * p.xz;
    p.yz = mat2(cos(pitch), sin(pitch), -sin(pitch), cos(pitch)) * p.yz;
    float scale = min(uView.x / 1260., uView.y / 760.);
    vec2 position = p.xy * scale * (1. + 0.04 * sin(clock * 3.)) / (1. - p.z / 1360.);
    position.y += uView.y * 0.045;
    float editorial = smoothstep(.27,.78,clock) * (1.-smoothstep(6.12,6.63,clock));
    position.x *= 1. - .235*editorial;
    position.y *= 1. - .235*editorial;
    position.x += .143*uView.x*editorial;
    if (handoff > 0.) {
      int panel = panelIndex();
      vec2 centre = vec2((float(panel) - 1.5) * 230., panel % 2 == 1 ? 44. : -44.);
      vec2 local = clamp((xyz.xy - centre) / vec2(182.,246.), vec2(-.5), vec2(.5));
      // Pull the data inside each panel onto its perimeter as the print opens.
      vec2 rail = local / max(.02, 2.*max(abs(local.x), abs(local.y)));
      vec2 print = gl_VertexID % 4 == 0 || aNew.z == 0. ? rail : aNew.xy*.94;
      local = mix(local, print, smoothstep(2.57,2.701,uPhase));
      vec4 card = uLeaves[panel] * vec4(local, 0., 1.);
      position = mix(position, card.xy / card.w, handoff);
    }
    return uView * .5 + position;
  }

  void computeField() {
    float clock = (uPhase - .414) * 3.;
    float peel = smoothstep(.012 + (aSeed.x+.5)*.16, .71, clock);
    float handoff = smoothstep(2.44, 2.67, uPhase);
    // A travelling fold leads with the leftmost paths. Keep its endpoints
    // inside the bound poses, so swapping buffers never changes the image.
    float lane = clamp(.5 + (aFormA.x+aFormB.x)/1800.,0.,1.);
    float lead = clock < 4. ? .16 : .065;
    float t = smoothstep(.12, .82-lead, uAge - 1. - lead*lane);
    float bend = 4.*t*(1.-t);
    float signal = mix(activation(aInfoA, uAge), activation(aInfoB, uAge-1.), t);
    vec4 samplePos = mix(aFormA, aFormB, t);
    vec3 nextPos = mix(aNextA, aNextB, t);
    vec3 lift = bend * vec3(0.,-38.*sin(lane*6.28),108.*cos(lane*6.28));
    float turn = clock > 4. ? smoothstep(.08,.97,bend) : 0.;
    if (turn > 0.) {
      float u = float(gl_VertexID % 40) / 39.;
      samplePos.xyz = mix(samplePos.xyz, guide(clock, u), turn);
      nextPos = mix(nextPos, guide(clock, u + 1./39.), turn);
      lift *= 1.-turn;
      float pulse = .5 + .5*cos(18.85*u - clock*22.);
      signal = mix(signal, .85*pow(pulse,6.), turn);
    }
    vec2 pos = projectSample(samplePos.xyz + lift, clock, handoff);
    vec2 tangent = projectSample(nextPos + lift, clock, handoff) - pos;
    float link = mix(float(aFormA.w < 0.),float(aFormB.w < 0.),t);
    // Join consecutive samples only within their own stroke. The pulse
    // and the underlying filament therefore always follow the same route.
    if (gl_VertexID % 40 == 39) link = 0.;
    if (gl_VertexID % 5 == 1 && clock > .44 && clock < 6.47) {
      float age = uAge > 1.47 ? uAge-1. : uAge;
      tangent *= 1.+smoothstep(.44,.78,age)*(1.-smoothstep(1.15,1.47,age));
    }
    tangent *= 1.-smoothstep(2.525,2.64,uPhase);
    float lengthPx = length(tangent);
    // Let a line unthread into its individual points when a cloud
    // becomes a trace. Arbitrary neighbours in a cloud must never join.
    float continuous = float(aFormA.w < 0. && aFormB.w < 0.);
    float tail = min(26.,lengthPx) * link * mix(1.-smoothstep(0.,.32,bend), 1.-bend*.78, continuous) * (1.-turn);
    vDir = lengthPx > .001 ? tangent / lengthPx : vec2(1.,0.);
    float scale = clamp(min(uView.x / 1366., uView.y / 768.), .9, 1.85);
    float weight = mix(aInfoA.y, aInfoB.y, t);
    float size = mix(mix(abs(aFormA.w), abs(aFormB.w), t), 1.95, turn);
    float depth = clamp(samplePos.z / 330., -.55, .55);
    float diameter = scale * (size * (1.+.22*depth) + 2.7*signal + bend*.75);
    vAlpha = clamp(.48 + .43*weight + .23*depth + .36*signal, .24, 1.);
    vColor = mix(vec3(.74,.39,.24),vec3(.38,.16,.11),clamp(weight*.73+depth*.44,0.,1.));
    vColor = mix(vColor,vec3(.98,.42,.09),signal);
    pos += vDir * tail * .5;
    if (peel < 1.) {
      vec2 start = along(uGather,uTime);
      vec2 delta = pos - start;
      pos = mix(start,pos,peel) + side(delta) * sin(peel * 3.14159) * .12;
      vAlpha = mix(1.,vAlpha,peel);
      vColor = mix(mix(vec3(.718,.396,.286),vec3(.663,.427,.345),aSeed.w),vColor,peel);
      diameter = mix(2.2+aSeed.z*2.2,diameter,peel);
      tail *= peel;
    }
    vAlpha *= 1.-smoothstep(2.68,2.92,uPhase);
    // Every fifth point leaves the structure to print the caption. A
    // neighbouring line sample temporarily spans its place in the stroke.
    float rank = fract(float(gl_VertexID / 5) * .618034);
    float letterAge = uAge > 1.47 ? uAge-1. : uAge;
    float flight = smoothstep(.47 + rank*.12, .7 + rank*.065, letterAge)
      * (1.-smoothstep(1.15 + rank*.09, 1.4 + rank*.07, letterAge));
    float title = smoothstep(2.59 + .095*rank, 2.86 + .035*rank, uPhase);
    float print = max(flight, title);
    if (gl_VertexID % 5 == 2 && print > 0.) {
      vec2 glyph = uAge > 1.47 ? aTypeB : aTypeA;
      float width = min(.29*uView.x, .53*uView.y);
      vec2 target = vec2(.062,.53)*uView + (glyph-vec2(0.,.5))*vec2(width,.5*width);
      if (title > 0.) target = vec2(.5*uView.x, uTitle.x) + (aHeadline-.5)*vec2(10.,5.)*uTitle.y;
      float bow = 4.*print*(1.-print);
      pos = mix(pos,target,print);
      pos.y += bow*(rank-.5)*uView.y*.29;
      tail *= 1.-print;
      diameter = mix(diameter, scale*(2.7+rank*1.9),print);
      vColor = mix(vColor,vec3(.62,.28,.17),print);
      float solid = title > 0. ? smoothstep(2.87,2.97,uPhase)
        : smoothstep(.72,.81,letterAge)*(1.-smoothstep(1.13,1.22,letterAge));
      vAlpha = mix(vAlpha,1.-solid,print);
    }
    vRadius = diameter*.5*uDpr;
    vHalf = tail*.5*uDpr;
    vSize = (diameter+tail+2.)*uDpr;
    gl_Position = vec4(pos.x/uView.x*2.-1.,1.-pos.y/uView.y*2.,0.,1.);
    gl_PointSize = vSize;
  }

  // One point follows a single route from the outgoing print, through a
  // computational structure, to a specific halftone dot in the next face.
  vec2 bridge(int column, float t, float u, float lane) {
    float width = min(.79*uView.x, 1.37*uView.y);
    vec2 pivot = uView*vec2(.5,.53);
    float side = float(column)-1.5;
    float a = u*6.283185;
    float sweep = (t-.32)*3.;
    if (uChapter == 1) {
      // Orbit four moving centroids. The middle pair trades depth.
      vec2 centre = vec2(side*.215, sin(side*2.7+sweep)*.082);
      a += sweep*.86;
      vec2 orbit = vec2(cos(a),sin(a)*.51)*(.062+.061*lane);
      float bank = side*.69 + sweep;
      return pivot + width*(centre+mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*orbit);
    }
    if (uChapter == 2) {
      // Four shared inputs propagate into the four portrait columns.
      float inputX = (floor(lane*4.)-1.5)*.225;
      float edge = fract(lane*4.)-.5;
      vec2 node = vec2(mix(inputX,side*.235,smoothstep(.14,.86,u)), .34*(u-.5));
      node.x += .018*edge;
      node.y += .03*sin(sweep+side+u*3.)*edge;
      return pivot + width*node;
    }
    if (uChapter == 3) {
      // Nested layers open along two orthogonal directions.
      vec2 axis = vec2(cos(a),sin(a));
      vec2 pane = axis / max(abs(axis.x),abs(axis.y));
      float level = floor(lane*11.)/10.-.5;
      vec2 offset = vec2(level*.04,sin(side*2.2)*.04+level*.12);
      return pivot + width*(vec2(side*.223,0.) + offset + pane*vec2(.082,.091)*(1.+.32*level));
    }
    // Each destination owns a quarter of a single iris.
    a = (u+float(column))*1.570796 + sweep;
    float r = .103 + .028*cos(4.*a) + .072*lane;
    return pivot + width*vec2(1.52*cos(a)*r, sin(a)*r);
  }

  void route() {
    int column = gl_VertexID / 1100;
    int index = gl_VertexID % 1100;
    vec4 origin = uFrom[column], target = uTo[column];
    float u = float(index % 100)/99.;
    float lane = float(index/100)/11.;
    float seed = fract(float(index)*.61803399);
    float progress = uTravel;
    float t = progress + (.5-seed)*.068;
    // Missing or slow images initially contribute their paper perimeter.
    vec2 fallback = vec2(cos(u*6.283185),sin(u*6.283185));
    fallback *= .49 / max(abs(fallback.x),abs(fallback.y));
    vec2 start = origin.xy + (aOld.z == 0. ? fallback : aOld.xy)*origin.zw;
    vec2 finish = target.xy + (aNew.z == 0. ? fallback : aNew.xy)*target.zw;
    float bias = uChapter == 2 ? .014*float(column) : .016*lane;
    float release = smoothstep(.055,.307,t);
    float resolve = smoothstep(.33+bias,.55+bias,t);
    vec2 knot = bridge(column,t,u,lane);
    vec2 p = mix(mix(start,knot,release),finish,resolve);
    vec2 velocity = (knot-start)*release*(1.-release)+(finish-knot)*resolve*(1.-resolve);
    float speed = length(velocity);
    float pulse = pow(max(0.,cos((u-progress*2.4)*6.283185)),8.);
    float beam = release*(1.-resolve);
    float unit = clamp(min(uView.x/1366.,uView.y/768.),.9,1.75);
    float size = mix(aOld.z,aNew.z,resolve);
    float thickness = mix(.75+2.1*size,1.+pulse+lane*.65,beam);
    float tail = min(9.*unit,speed*.07);
    vDir = speed > .001 ? velocity/speed : vec2(1.,0.);
    vColor = mix(vec3(.53,.22,.14), vec3(.98,.46,.18),beam*pulse*.9+lane*.16);
    vAlpha = smoothstep(.045,.21,progress)*(1.-smoothstep(.69,.852,progress))*(.53+.43*size);
    vRadius = thickness*unit*uDpr;
    vHalf = tail*.5*uDpr;
    vSize = 2.*(vRadius+vHalf+uDpr);
    gl_PointSize = vSize;
    gl_Position = vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0.,1.);
  }

  void main() {
    if (uConnecting) { route(); return; }
    if (uPhase > .414) { computeField(); return; }
    float s1 = aSeed.z, s2 = aSeed.w;
    vec2 pos = along(uGather, uTime);
    vec2 velocity = pos - along(uGather - 0.012, uTime - 0.03);
    float speed = length(velocity);
    float diameter = mix(2.2 + s1 * 2.2, 1.65 + s2 * 1.45, smoothstep(0.43, 0.59, uPhase));
    float tail = min(speed * 0.9, 20.0);
    vDir = speed > 0.001 ? velocity / speed : vec2(1.0, 0.0);
    vHalf = tail * 0.5 * uDpr;
    vRadius = diameter * 0.5 * uDpr;
    vSize = (diameter + tail + 2.0) * uDpr;

    gl_Position = vec4(pos.x / uView.x * 2.0 - 1.0, 1.0 - pos.y / uView.y * 2.0, 0.0, 1.0);
    gl_PointSize = vSize;

    vec3 swarm = mix(vec3(0.718, 0.396, 0.286), vec3(0.663, 0.427, 0.345), s2);
    vColor = mix(swarm, vec3(0.53, 0.25, 0.15), smoothstep(0.45, 0.62, uPhase) * s1);
    vAlpha = (1.0 - smoothstep(1.115, 1.275, uPhase)) * clamp((uGather - s1 * 0.4) / 0.6, 0.0, 1.0);
  }
`;

const fragment = `#version 300 es
  precision highp float;
  uniform float uDpr, uPhase;
  uniform bool uConnecting;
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
    if (!uConnecting && uPhase <= .414) cover *= mix(1.0, 0.12 + 0.88 * head * head, vHalf / (vHalf + vRadius));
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

export default function CrewSwarm({ progress, albumProgress, onFail }: { progress: MotionValue<number>; albumProgress: MotionValue<number>; onFail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<SVGSVGElement>(null);
  const update = useRef(() => {});
  useMotionValueEvent(albumProgress, 'change', () => update.current());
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
    const leaves = at('uLeaves[0]');
    const matrices = new Float32Array(64);
    const album = el.closest('.crew-stage')!;
    const grids = Array.from(album.querySelectorAll<HTMLElement>('.swarm__grid'));
    // One interleaved buffer, just the two neighbouring poses bound at once.
    const forms = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, forms);
    const { data, order } = buildForms();
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const groups = Array.from(labels.current!.querySelectorAll('g'));
    const glyphs = gl.createBuffer();
    const title = at('uTitle');
    const headline = gl.getAttribLocation(program, 'aHeadline');
    const age = at('uAge');
    const bindings = ['A', 'B'].map(suffix => ({
      type: gl.getAttribLocation(program, 'aType' + suffix),
      point: gl.getAttribLocation(program, 'aForm' + suffix),
      info: gl.getAttribLocation(program, 'aInfo' + suffix),
      next: gl.getAttribLocation(program, 'aNext' + suffix),
    }));
    let active = -1;
    const bindForms = (clock: number) => {
      const a = Math.max(0, Math.min(4, Math.floor(clock - 1.12)));
      gl.uniform1f(age, clock - a);
      if (a === active) return;
      active = a;
      gl.bindBuffer(gl.ARRAY_BUFFER, forms);
      const bind = (loc: number, size: number, offset: number) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
      };
      bindings.forEach(({ point, info, next }, index) => {
        const base = (a + index) * COUNT * STRIDE;
        bind(point, 4, base);
        bind(info, 2, base + 4);
        bind(next, 3, base + STRIDE);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, glyphs);
      bindings.forEach(({ type }, index) => {
        gl.enableVertexAttribArray(type);
        gl.vertexAttribPointer(type, 2, gl.UNSIGNED_SHORT, true, 0, (a + index) * COUNT * 4);
      });
    };
    const grid = grids[0];
    const stage = album.querySelector<HTMLElement>('.year-stage')!;
    const connecting = at('uConnecting');
    let height = 0;
    let rows: { x: number; width: number; heights: number[] }[] = [];
    let cardWidth = 0, cardHeight = 0, step = 0, center = 0;
    // Share the DOM cards' projection and origin. Only the handoff needs these matrices.
    const project = (k: number) => {
      for (let i = 0; i < 4; i++) {
        const side = i - 1.5;
        const { x, y, yaw, roll, pitch, depth } = pose(leadProgress(k), side);
        const perspective = new DOMMatrix();
        perspective.m34 = -1 / 1050;
        const matrix = new DOMMatrix().translateSelf(side * step, center)
          .multiplySelf(perspective).translateSelf(x * step, y * cardHeight, depth)
          .rotateSelf(pitch, yaw, roll).scaleSelf(cardWidth, cardHeight);
        matrices.set(matrix.toFloat32Array(), i * 16);
      }
      gl.uniformMatrix4fv(leaves, false, matrices);
    };
    // One atlas of normalized dots. Loading a portrait only changes its
    // own slot, even if a slow connection delivers it midway through a turn.
    const portraits = gl.createBuffer();
    const bytes = COUNT*3*4;
    const slots = grids.flatMap(row => Array.from(row.children));
    const previous = at('uFrom[0]'), next = at('uTo[0]');
    const chapter = at('uChapter'), travel = at('uTravel');
    const from = new Float32Array(16), to = new Float32Array(16);
    const oldInk = gl.getAttribLocation(program, 'aOld');
    const newInk = gl.getAttribLocation(program, 'aNew');
    gl.bindBuffer(gl.ARRAY_BUFFER, portraits);
    gl.bufferData(gl.ARRAY_BUFFER, bytes*grids.length, gl.STATIC_DRAW);
    const uploaded = new WeakSet<Float32Array>();
    const upload = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, portraits);
      slots.forEach((slot, i) => {
        const surface = slot.querySelector('canvas');
        const print = surface && impressions.get(surface);
        if (!print || uploaded.has(print)) return;
        gl.bufferSubData(gl.ARRAY_BUFFER, i*bytes/4, print);
        uploaded.add(print);
      });
      update.current();
    };
    upload();
    album.addEventListener('printready', upload);
    let pair = -1;
    const bindPrints = (row: number) => {
      if (pair === row) return;
      pair = row;
      gl.bindBuffer(gl.ARRAY_BUFFER, portraits);
      gl.enableVertexAttribArray(oldInk);
      gl.enableVertexAttribArray(newInk);
      gl.vertexAttribPointer(oldInk, 3, gl.FLOAT, false, 0, Math.max(0,row-1)*bytes);
      gl.vertexAttribPointer(newInk, 3, gl.FLOAT, false, 0, row*bytes);
    };
    bindPrints(0);
    const bounds = (row: number, t: number, rects: Float32Array) => {
      const box = rows[row];
      for (let i = 0; i < 4; i++) {
        const base = 4*i;
        const side = i-1.5;
        if (row === 0) {
          rects[base] = box.x + side*step;
          rects[base+1] = height*(.5-t) + center + (Math.abs(side)-.5)*.11*cardHeight;
          rects[base+2] = cardWidth-20;
          rects[base+3] = cardHeight-20;
        } else {
          const p = placement(row,i,t);
          rects[base] = box.x + (p.x-.5)*box.width;
          rects[base+1] = height*(1.54-t+p.lift) + p.y*box.width;
          rects[base+2] = (p.width*box.width-20)*p.scale;
          rects[base+3] = (box.heights[i]-20)*p.scale;
        }
      }
    };
    const connect = () => {
      const travelInRows = albumProgress.get();
      for (let i = 1; i < rows.length; i++) {
        const t = travelInRows - i + 1;
        if (t <= .045 || t >= .852) continue;
        bounds(i-1, i === 1 ? t : t+1, from);
        bounds(i,t,to);
        bindPrints(i);
        gl.uniform1i(connecting, 1);
        gl.uniform4fv(previous, from);
        gl.uniform4fv(next, to);
        gl.uniform1f(travel,t);
        gl.uniform1i(chapter,i);
        gl.drawArrays(gl.POINTS,0,COUNT);
        return;
      }
    };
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
      const clock = (k - .414) * 3;
      groups.forEach((group, i) => {
        const age = clock - i;
        const opacity = String(Math.max(0, Math.min(1, (age-.72)/.09, (1.22-age)/.09)));
        if (group.style.opacity !== opacity) group.style.opacity = opacity;
      });
      if (k >= 2.97) return connect();
      if (k <= 0) return;
      gl.uniform1i(connecting, 0);
      bindForms(clock);
      if (k > 2.44) { bindPrints(0); project(k); }
      gl.uniform1f(phase, k);
      gl.uniform1f(time, now / 1000);
      gl.uniform1f(gather, Math.min(1, k / 0.37));
      gl.drawArrays(gl.POINTS, 0, COUNT);

      if (k < 0.63 && now - lastMove < 450) frame.render(draw);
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
      height = h;
      const heading = stage.querySelector<HTMLElement>('.chapter__title')!;
      const bounds = heading.getBoundingClientRect();
      const frameTop = heading.closest('.year-stage__frame')!.getBoundingClientRect().top;
      gl.uniform2f(title, bounds.top + bounds.height/2 - frameTop, parseFloat(getComputedStyle(heading).fontSize));
      const first = grid.firstElementChild as HTMLElement;
      cardWidth = first.offsetWidth;
      cardHeight = first.offsetHeight;
      step = cardWidth + parseFloat(getComputedStyle(grid).columnGap);
      center = grid.getBoundingClientRect().top - grid.closest('.year-stage__frame')!.getBoundingClientRect().top + cardHeight / 2 - h / 2;
      rows = grids.map(row => {
        const rect = row.getBoundingClientRect();
        return {
          x: rect.left + rect.width/2, width: rect.width,
          heights: Array.from(row.children, card => (card as HTMLElement).offsetHeight),
        };
      });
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
    grids.forEach(row => resize.observe(row));
    slots.forEach(slot => resize.observe(slot));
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
      gl.bufferData(gl.ARRAY_BUFFER, sampleType(groups, getComputedStyle(el).fontFamily, COUNT), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(headline);
      gl.vertexAttribPointer(headline, 2, gl.UNSIGNED_SHORT, true, 0, 6 * COUNT * 4);
      const seeds = new Float32Array(COUNT * 4);
      const samples = Array.from({ length: COUNT }, () => points[Math.floor(Math.random() * points.length)]);
      samples.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < COUNT; i++) {
        const point = samples[order[Math.floor(i / 40)] * 40 + i % 40];
        seeds.set([point[0], point[1], Math.random(), Math.random()], i * 4);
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
      album.removeEventListener('printready', upload);
      gl.deleteBuffer(portraits);
      gl.deleteBuffer(glyphs);
      gl.deleteBuffer(forms);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [progress, albumProgress, onFail]);

  return <>
    <svg ref={labels} viewBox="0 0 640 320" className="crew-type" aria-hidden="true">
      {captions.map(lines => <g key={lines[0]}>{lines.map(line => <text x="2" key={line}>{line}</text>)}</g>)}
    </svg>
    <canvas ref={canvas} className="year-ink" aria-hidden="true" />
  </>;
}
