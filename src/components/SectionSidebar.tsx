import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './SectionSidebar.css';

const ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/events', label: 'Events' },
  { to: '/teams', label: 'Teams' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/sponsors', label: 'Sponsors' },
  { to: '/contact', label: 'Contact' },
];

/* Dock geometry in pixels. Rows are drawn at MAX and scaled down, so the text stays sharp. */
const BASE = 30;
const MAX = 58;
const GAP = 8;
const PAD = 14;
/** Space between the dock's left edge and the names. */
const INSET = 4;
/** How far from the pointer a name still grows. */
const REACH = 110;
const PITCH = BASE + GAP;
const START = (-ITEMS.length * PITCH) / 2;
const centre = (i: number) => START + (i + 0.5) * PITCH;

/** Row heights and tops (from the dock's middle) for a pointer at rest position p, magnified by m. */
const layout = (p: number, m: number) => {
  const sizes = ITEMS.map((_, i) => {
    const d = Math.abs(p - centre(i));
    return BASE + (d < REACH ? (MAX - BASE) * m * (0.5 + 0.5 * Math.cos((Math.PI * d) / REACH)) : 0);
  });
  // As on macOS, the spot under the pointer stays under the pointer while everything around it grows.
  const at = Math.min(-START - 0.001, Math.max(START, p));
  const slot = Math.floor((at - START) / PITCH);
  const within = (at - START) / PITCH - slot;
  let before = 0;
  for (let i = 0; i < slot; i++) before += sizes[i] + GAP;
  let top = at - before - within * (sizes[slot] + GAP);
  const tops = sizes.map((s) => {
    const y = top + GAP / 2;
    top += s + GAP;
    return y;
  });
  return { sizes, tops, start: tops[0] - GAP / 2, end: top };
};

/** Numbered line rail that magnifies like the macOS Dock: hidden past the left edge, slides in when the pointer reaches it. */
export const SectionSidebar: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [shown, setShown] = useState(false);

  const nav = useRef<HTMLElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const state = useRef({ p: 0, to: 0, m: 0, on: 0, hop: -1, hopAt: 0, raf: 0, last: 0 });
  const hideTimer = useRef(0);
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const paint = useCallback((now: number) => {
    const s = state.current;
    const dt = Math.min(Math.max(now - s.last, 0) / 1000, 1 / 30);
    s.last = now;
    // Exponential easing with no spring: the Dock follows the hand and never wobbles.
    s.p += (s.to - s.p) * (1 - Math.exp(-dt / 0.035));
    s.m += (s.on - s.m) * (1 - Math.exp(-dt / 0.075));
    if (Math.abs(s.to - s.p) < 0.05) s.p = s.to;
    if (Math.abs(s.on - s.m) < 0.001) s.m = s.on;

    // Two shrinking bounces away from the edge, like an app launching.
    const t = (now - s.hopAt) / 900;
    if (s.hop >= 0 && t >= 1) s.hop = -1;
    const lift = s.hop >= 0 ? Math.abs(Math.sin(Math.PI * 2 * t)) * 26 * (1 - t) : 0;

    const { sizes, tops, start, end } = layout(s.p, s.m);
    // The dock is as wide as its largest row. Read before writing, to avoid a second layout.
    const width = Math.max(...buttons.current.map((el, i) => ((el?.offsetWidth ?? 0) * sizes[i]) / MAX)) + INSET * 2;
    buttons.current.forEach((el, i) => {
      if (!el) return;
      const x = i === s.hop ? lift : 0;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${tops[i].toFixed(2)}px, 0) scale(${(sizes[i] / MAX).toFixed(4)})`;
      el.style.setProperty('--s', (sizes[i] / MAX).toFixed(4));
      el.style.setProperty('--effect', ((sizes[i] - BASE) / (MAX - BASE)).toFixed(4));
    });
    if (shelf.current) {
      shelf.current.style.transform = `translate3d(0, ${(start - PAD / 2).toFixed(2)}px, 0)`;
      shelf.current.style.height = `${(end - start + PAD).toFixed(2)}px`;
    }
    if (nav.current) nav.current.style.width = `${width.toFixed(2)}px`;
    const settled = s.p === s.to && s.m === s.on && s.hop < 0;
    s.raf = settled ? 0 : requestAnimationFrame(paint);
  }, []);

  const wake = useCallback(() => {
    const s = state.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(paint);
  }, [paint]);

  const point = (at: number) => {
    const s = state.current;
    // Coming from rest, start where the pointer is, so nothing sweeps across the names.
    if (s.m < 0.02) s.p = at;
    s.to = at;
    s.on = reduced.current ? 0 : 1;
    wake();
  };

  const reveal = () => {
    window.clearTimeout(hideTimer.current);
    setShown(true);
  };
  const conceal = (delay: number) => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      // Keyboard users keep it open while they are in it.
      if (!nav.current?.querySelector(':focus-visible')) setShown(false);
    }, delay);
  };
  const rest = () => {
    state.current.on = 0;
    wake();
  };

  useEffect(() => {
    paint(performance.now());
    // Names are wider or narrower once the web font arrives.
    document.fonts.ready.then(() => paint(performance.now()));
    // Show it once on arrival so people know it is there.
    setShown(true);
    hideTimer.current = window.setTimeout(() => setShown(false), 2200);
    return () => {
      window.clearTimeout(hideTimer.current);
      cancelAnimationFrame(state.current.raf);
      state.current.raf = 0;
    };
  }, [paint]);

  return (
    <div className="dock-root">
      <div className="dock-edge" aria-hidden="true" onPointerEnter={reveal} onPointerLeave={() => conceal(500)} />
      <nav
        ref={nav}
        className={shown ? 'dock dock--shown' : 'dock'}
        aria-label="Pages"
        onPointerEnter={reveal}
        onPointerMove={(e) => {
          reveal();
          point(e.clientY - e.currentTarget.getBoundingClientRect().top);
        }}
        onPointerLeave={() => {
          rest();
          conceal(350);
        }}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget)) return;
          rest();
          conceal(100);
        }}
      >
        <div ref={shelf} className="dock__shelf" />
        {ITEMS.map(({ to, label }, i) => (
          <button
            key={to}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            className="dock__item"
            aria-current={pathname === to ? 'page' : undefined}
            onFocus={(e) => {
              if (!e.currentTarget.matches(':focus-visible')) return;
              reveal();
              point(centre(i));
            }}
            onClick={() => {
              if (!reduced.current) Object.assign(state.current, { hop: i, hopAt: performance.now() });
              wake();
              navigate(to);
            }}
          >
            <span className="dock__marker" aria-hidden="true" />
            <span className="dock__index" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default SectionSidebar;
