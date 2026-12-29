import React, { useLayoutEffect, useRef } from 'react';

/** What the page tells the mascot: how docked it is (0..1) and when to react. */
export interface Mood {
  dock: number;
  poke: number;
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A critically damped spring: smooth starts and stops, no overshoot, whatever the wheel does. */
const follow = (s: { x: number; v: number }, target: number, dt: number) => {
  s.v += (60 * (target - s.x) - 2 * Math.sqrt(60) * s.v) * dt;
  s.x += s.v * dt;
  if (Math.abs(target - s.x) < 0.0005 && Math.abs(s.v) < 0.005) Object.assign(s, { x: target, v: 0 });
  return s.x;
};

/** A rectangle described by its centre and its height, which is all a uniform scale needs. */
interface Spot {
  x: number;
  y: number;
  h: number;
}

interface Props {
  home: React.RefObject<HTMLDivElement>;
  end: React.RefObject<HTMLDivElement>;
  /** Chapter anchors, in page order. */
  chapters: string[];
  mood: React.MutableRefObject<Mood>;
  children: React.ReactNode;
}

/**
 * One mascot for the whole page. It starts in the hero, rides beside each chapter title,
 * and lands in the closing panel, so there is only ever one 3D canvas.
 */
export const MascotJourney: React.FC<Props> = ({ home, end, chapters, mood, children }) => {
  const layer = useRef<HTMLDivElement>(null);
  const last = useRef('');
  const current = useRef(-1);
  const leaving = useRef({ x: 0, v: 0 });
  const returning = useRef({ x: 0, v: 0 });

  useLayoutEffect(() => {
    let frame = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      frame = 0;
      const delta = now - lastTime;
      lastTime = now;
      const el = layer.current;
      const from = home.current;
      const to = end.current;
      const first = document.getElementById(chapters[0]);
      if (!el || !from || !to || !first) return;

      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const width = a.width;
      const height = a.height;

      // Where the hero slot is at the very top of the page, where the dock is, and where the end slot is now.
      const start: Spot = { x: a.left + width / 2, y: a.top + y + height / 2, h: height };
      // Stay entirely inside the outer gutter, including the clickable canvas.
      const dockH = Math.min(230, vh * 0.26, (vw * 0.115 - 12) * height / width);
      const dock: Spot = { x: vw - 36 - (dockH * width) / height / 2, y: 78 + dockH / 2, h: dockH };
      const finish: Spot = { x: b.left + b.width / 2, y: b.top + b.height / 2, h: Math.min(height, b.height) };

      const dt = Math.min(delta, 32) / 1000;
      const departure = clamp(y / Math.max(1, first.getBoundingClientRect().top + y));
      const leave = clamp(follow(leaving.current, departure, dt));
      // The closing panel: 0 as its top enters the lower screen, 1 once it has nearly filled it.
      const reached = clamp((vh * 0.9 - to.closest('section')!.getBoundingClientRect().top) / (vh * 0.75));
      const back = clamp(follow(returning.current, reached, dt));

      const k = ease(leave);
      // Sideways a little later than upwards, so it swings out in an arc.
      const kx = ease(clamp(leave * 1.15 - 0.15));
      let spot: Spot = { x: mix(start.x, dock.x, kx), y: mix(start.y, dock.y, k), h: mix(start.h, dock.h, k) };
      if (back > 0) {
        const r = ease(back);
        spot = { x: mix(dock.x, finish.x, r), y: mix(dock.y, finish.y, r), h: mix(dock.h, finish.h, r) };
      }

      // Once it has landed it belongs to the page, so native scrolling carries it with no lag.
      const landed = back >= 1;
      const page = landed ? el.parentElement!.getBoundingClientRect() : null;
      const scale = spot.h / height;
      const left = spot.x - width / 2 - (page ? page.left : 0);
      const top = spot.y - height / 2 - (page ? page.top : 0);
      const next = `${landed} ${width} ${height} ${left.toFixed(1)} ${top.toFixed(1)} ${scale.toFixed(4)}`;
      if (next !== last.current) {
        last.current = next;
        el.style.position = landed ? 'absolute' : 'fixed';
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
        el.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${scale})`;
        el.style.visibility = 'visible';
      }

      mood.current.dock = back > 0 ? 1 - back : leave;
      // A small hop each time a new chapter takes over, and once more on arrival.
      let index = -1;
      chapters.forEach((id, i) => {
        if (document.getElementById(id)!.getBoundingClientRect().top < vh * 0.5) index = i;
      });
      if (landed) index = chapters.length;
      if (index !== current.current) {
        if (index > current.current && index >= 0) mood.current.poke++;
        current.current = index;
      }
      if (leaving.current.x !== departure || returning.current.x !== reached) {
        frame = requestAnimationFrame(tick);
      }
    };
    const wake = () => {
      if (frame) return;
      lastTime = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(wake);
    resize.observe(layer.current!.parentElement!);
    window.addEventListener('resize', wake);
    window.addEventListener('scroll', wake, { passive: true });
    wake();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('resize', wake);
      window.removeEventListener('scroll', wake);
    };
  }, [home, end, chapters, mood]);

  return (
    <div ref={layer} className="mascot-journey">
      {children}
    </div>
  );
};
