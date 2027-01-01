import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const STOPS = [
  ['intro', 'Start'],
  ['about', 'About'],
  ['problems', 'Problems'],
  ['schedule', 'Schedule'],
  ['countdown', 'Countdown'],
  ['join', 'Register'],
] as const;
const LAST = STOPS.length - 1;
const LIGHT = ['problems', 'countdown'];
/** How far the bead pulls the string, in pixels */
const BOW = 13;
/** Points the string is drawn with */
const DETAIL = 48;
/** How far below the string a pull still goes, in pixels: it brings in the footer */
const BEYOND = 50;

/**
 * The page as a string down the right edge, with a knot for every section. A bead shows
 * the place on the page and pulls the string along; scrolling plucks it. Press a knot to
 * go there. The bead's arrow points the way the page was last scrolled: press it for the
 * section that way, or pull it to move through the whole page. It stays away from the
 * intro. Big screens only.
 */
export function PageLine({ go }: { go: (id: string) => void }) {
  const nav = useRef<HTMLElement>(null);
  const place = useRef(0);
  const [here, setHere] = useState(0);
  const [up, setUp] = useState(false);
  /** The press that is ending was a pull, so it is no click */
  const pulled = useRef(false);

  useEffect(() => {
    const el = nav.current!;
    const sections = STOPS.map(([id]) => document.getElementById(id)!);
    const [string, done] = [...el.querySelectorAll('path')];
    const knots = [...el.querySelectorAll('circle')];
    const names = [...el.querySelectorAll<HTMLElement>('.mn-knot')];
    const bead = el.querySelector<HTMLElement>('.mn-bead')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let tops: number[] = [];
    let end = 1;
    let tall = 1;
    let gap = 1;
    let raf = 0;
    let last = 0;
    let time = 0;
    let at = -1;
    let speed = 0;
    let swing = 0;
    let finger = -1;
    let pull = 0;
    let shown = -1;
    // The furthest point since the last turn, and which way the page goes from there
    let edge = scrollY;
    let back = false;
    /** A pull on the bead: where it was taken, and the place on the string it asks for */
    let held: { id: number; from: number; off: number } | null = null;
    let wish: number | null = null;

    const measure = () => {
      tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
      end = tops[LAST];
      tall = el.clientHeight || 1;
      gap = tall / LAST;
    };
    /** Sections passed, with the share of the current one */
    const where = () => {
      const y = Math.min(scrollY, end);
      let i = 0;
      while (i < LAST - 1 && y >= tops[i + 1]) i++;
      return Math.max(0, Math.min(LAST, i + (y - tops[i]) / (tops[i + 1] - tops[i] || 1)));
    };

    /** The same the other way round: how far down the page a place on the string is */
    const depth = (p: number) => {
      const i = Math.min(LAST - 1, Math.floor(p));
      if (p <= LAST) return tops[i] + (tops[i + 1] - tops[i]) * (p - i);
      const room = document.documentElement.scrollHeight - innerHeight - end;
      return end + room * Math.min(1, ((p - LAST) * gap) / BEYOND);
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
      last = now;
      time += dt;
      const still = calm.matches;
      if (wish !== null) {
        // The page comes after the bead, softly, for as long as it is pulled.
        const to = depth(wish);
        const off = to - scrollY;
        scrollTo(0, still || Math.abs(off) < 2 ? to : scrollY + off * (1 - Math.exp(-dt * 7)));
        if (!held && Math.abs(off) < 2) wish = null;
      }
      const turned = back ? scrollY - edge : edge - scrollY;
      if (turned < 0) edge = scrollY;
      else if (turned > 12) {
        back = !back;
        edge = scrollY;
        setUp(back);
      }
      const goal = wish === null ? where() : Math.min(LAST, wish);
      if (at < 0 || still) {
        at = goal;
        speed = 0;
      } else {
        // A spring with a small bounce at the end, and a firm one under the hand
        speed += held ? ((goal - at) * 700 - speed * 42) * dt : ((goal - at) * 130 - speed * 17) * dt;
        at += speed * dt;
      }
      swing = still ? 0 : Math.max(swing * Math.exp(-dt * 3.2), Math.min(1, Math.abs(speed) * 0.35));
      pull += ((finger < 0 ? 0 : 1) - pull) * (still ? 1 : 1 - Math.exp(-dt * 10));
      const y0 = at * gap;
      const x = (y: number) => {
        const near = Math.exp(-(((y - y0) / (gap * 0.62)) ** 2));
        const touch = finger < 0 && pull < 0.01 ? 0 : Math.exp(-(((y - finger) / (gap * 0.5)) ** 2)) * pull * 0.55;
        return -BOW * Math.max(near, touch) - Math.sin((y / tall) * Math.PI * 3) * Math.sin(time * 21) * swing * BOW * 0.2;
      };
      let line = '';
      let past = '';
      for (let i = 0; i <= DETAIL; i++) {
        const y = (i / DETAIL) * tall;
        const step = `${i ? 'L' : 'M'}${x(y).toFixed(2)} ${y.toFixed(2)}`;
        line += step;
        if (y <= y0) past += step;
      }
      string.setAttribute('d', line);
      done.setAttribute('d', past ? past + `L${x(y0).toFixed(2)} ${y0.toFixed(2)}` : 'M0 0');
      knots.forEach((k, i) => {
        const left = x(i * gap);
        k.setAttribute('cx', left.toFixed(2));
        k.setAttribute('cy', String(i * gap));
        names[i].style.setProperty('--x', left.toFixed(1) + 'px');
      });
      const stretch = Math.min(0.45, Math.abs(speed) * 0.12);
      bead.style.transform = `translate(${x(y0).toFixed(2)}px, ${y0.toFixed(2)}px) scale(${(1 - stretch * 0.5).toFixed(3)}, ${(1 + stretch).toFixed(3)})`;

      const now3 = Math.round(Math.min(LAST, at + 0.0001));
      if (now3 !== shown) setHere((shown = now3));
      // Takes the colours of whatever lies behind its middle
      const middle = scrollY + innerHeight / 2;
      let under = 0;
      tops.forEach((t, i) => t <= middle && (under = i));
      el.toggleAttribute('data-away', under === 0 && !held);
      el.toggleAttribute('data-light', LIGHT.includes(STOPS[under][0]));
      place.current = goal;
      const moving = wish !== null || Math.abs(speed) > 0.002 || Math.abs(goal - at) > 0.001 || swing > 0.01 || (finger < 0 ? pull > 0.01 : pull < 0.99);
      if (moving && !still) raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      finger = e.clientY - el.getBoundingClientRect().top;
      run();
    };
    const leave = () => {
      finger = -1;
      run();
    };
    const grab = (e: PointerEvent) => {
      pulled.current = false;
      if (e.button) return;
      held = { id: e.pointerId, from: e.clientY, off: e.clientY - el.getBoundingClientRect().top - at * gap };
      bead.setPointerCapture(e.pointerId);
      bead.setAttribute('data-held', '');
    };
    const drag = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      if (!pulled.current && Math.abs(e.clientY - held.from) < 4) return;
      pulled.current = true;
      el.setAttribute('data-pulled', '');
      const y = e.clientY - el.getBoundingClientRect().top - held.off;
      wish = Math.max(0, Math.min(LAST + BEYOND / gap, y / gap));
      run();
    };
    const drop = () => {
      held = null;
      bead.removeAttribute('data-held');
      el.removeAttribute('data-pulled');
      run();
    };
    // Any other way of scrolling takes over from a pull at once.
    const giveWay = () => {
      if (!held) wish = null;
    };
    const size = new ResizeObserver(() => {
      measure();
      run();
    });
    size.observe(el.closest('.mn')!);
    size.observe(el);
    measure();
    run();
    addEventListener('scroll', run, { passive: true });
    el.addEventListener('pointermove', over);
    el.addEventListener('pointerleave', leave);
    bead.addEventListener('pointerdown', grab);
    bead.addEventListener('pointermove', drag);
    bead.addEventListener('lostpointercapture', drop);
    for (const way of ['wheel', 'keydown', 'pointerdown']) addEventListener(way, giveWay, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      removeEventListener('scroll', run);
      el.removeEventListener('pointermove', over);
      el.removeEventListener('pointerleave', leave);
      bead.removeEventListener('pointerdown', grab);
      bead.removeEventListener('pointermove', drag);
      bead.removeEventListener('lostpointercapture', drop);
      for (const way of ['wheel', 'keydown', 'pointerdown']) removeEventListener(way, giveWay);
    };
  }, []);

  const jump = (i: number) => go(STOPS[i][0]);
  const next = () => Math.min(LAST, Math.floor(place.current + 0.05) + 1);
  // Problems is entered past its statement, so a little way into it still counts as its start.
  const before = () => {
    const p = place.current;
    return Math.max(0, Math.ceil(p - (Math.floor(p) === 2 ? 0.28 : 0.05)) - 1);
  };
  const end = here === LAST && !up;
  const press = () => {
    if (pulled.current) pulled.current = false;
    else jump(end ? 0 : up ? before() : next());
  };
  return (
    <nav className="mn-line" ref={nav} aria-label="Sections of this page">
      <svg aria-hidden="true">
        <path />
        <path />
        {STOPS.map(([id], i) => (
          <circle key={id} r="3" data-past={i <= here || undefined} />
        ))}
      </svg>
      {STOPS.map(([id, name], i) => (
        <button
          type="button"
          className="mn-knot"
          key={id}
          style={{ top: `${(i / LAST) * 100}%` }}
          aria-current={here === i ? 'true' : undefined}
          onClick={() => jump(i)}
        >
          <span>{name}</span>
        </button>
      ))}
      <button type="button" className="mn-bead" data-up={up || end || undefined} aria-label={end ? 'Back to the start' : up ? 'Previous section' : 'Next section'} onClick={press}>
        <i>
          <ChevronDown size={18} strokeWidth={2.4} aria-hidden="true" />
          <ChevronDown size={18} strokeWidth={2.4} aria-hidden="true" />
        </i>
      </button>
    </nav>
  );
}
