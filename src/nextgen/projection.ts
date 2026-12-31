import { useEffect, type RefObject } from 'react';
import type { createWorld } from './actor';

type Network = EventTarget & { saveData?: boolean; effectiveType?: string };
export const ease = (a: number, b: number, x: number) => {
  const f = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return f * f * (3 - 2 * f);
};

export function useProjection(root: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = root.current!;
    const get = (selector: string) => el.querySelector<HTMLElement>(selector)!;
    const frame = get('.nx-frame'),
      world = get('.nx-world'),
      title = get('h1'),
      intro = get('.nx-intro');
    const next = get('.nx-next'),
      clock = get('.nx-clock'),
      article = get('article'),
      touch = get('.nx-touch');
    const links = el.querySelectorAll('nav a');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const small = matchMedia('(max-width: 860px), (pointer: coarse)');
    const net = (navigator as Navigator & { connection?: Network }).connection;
    let scene: Awaited<ReturnType<typeof createWorld>>,
      generation = 0;
    let request = 0,
      time = 0,
      last = 0,
      hit = -10,
      active = -1,
      previous = -1,
      px = 0,
      py = 0,
      x = 0,
      y = 0;
    let width = 0,
      height = 0,
      span = 1,
      compact = false,
      dirty = true;
    const cue = (node: HTMLElement, visible: boolean) => {
      if (node.inert === visible) node.inert = !visible;
      node.style.visibility = visible ? 'visible' : 'hidden';
    };
    const compose = (p: number) => {
      const index = p < 0.54 ? 0 : p < 1.5 ? 1 : 2;
      if (index !== active) {
        links[active]?.removeAttribute('aria-current');
        links[index].setAttribute('aria-current', 'location');
        next.setAttribute('href', ['#countdown', '#about', '#opening'][index]);
        next.querySelector('span')!.textContent = ['Scroll to explore', 'About the event', 'Back to top'][
          index
        ];
        frame.dataset.scene = String(index);
        active = index;
      }
      const a = ease(0, 0.38, p),
        b = ease(1.22, 1.97, p);
      const arrive = ease(0.42, 0.94, p),
        leave = ease(1.06, 1.58, p);
      const rise = ease(1.51, 1.92, p);
      const still = reduced.matches;
      cue(title, a < 1);
      cue(intro, a < 1);
      cue(clock, arrive > 0 && leave < 1);
      cue(article, rise > 0);
      touch.inert = still || p > 0.32 || el.dataset.paused === 'true';
      frame.style.setProperty('--p', String(p / 2));
      frame.style.setProperty('--about', String(b));
      frame.style.setProperty('--dawn', String(Math.sin(p * Math.PI * 0.5)));
      if (still) return;
      title.style.transform =
        'perspective(880px) translateY(' +
        a * 64 +
        'vh) rotateX(' +
        a * 52 +
        'deg) scale(' +
        (1 + a * 1.1) +
        ')';
      intro.style.transform = 'translateY(' + a * 62 + 'vh) scale(' + (1 + a * 0.5) + ')';
      clock.style.transform =
        'perspective(1100px) translateY(' + (1 - arrive) * 61 + 'vh) rotateX(' + (arrive - 1) * 58 + 'deg)';
      clock.style.setProperty('--split', String(leave));
      article.style.transform =
        'perspective(1200px) translateX(' + (rise - 1) * 30 + 'vw) rotateY(' + (1 - rise) * 42 + 'deg)';
      article.style.clipPath = 'inset(0 ' + (1 - rise) * 100 + '% 0 0)';
      frame.style.setProperty('--orbit', String(a));
      frame.style.setProperty('--lift', String(arrive));
    };
    const draw = (now: number) => {
      request = 0;
      if (document.hidden) return;
      const stopped = reduced.matches || el.dataset.paused === 'true';
      if (!stopped) request = requestAnimationFrame(draw);
      const delta = now - last;
      if (!dirty && !stopped && delta < (compact ? 31 : 15)) return;
      last = now;
      const dt = Math.min(0.05, delta * 0.001);
      if (!stopped) time += dt;
      if (dirty) {
        width = frame.clientWidth;
        height = frame.clientHeight;
        span = Math.max(1, el.offsetHeight - height);
        scene?.resize(width, height);
        dirty = false;
        previous = -1;
      }
      const pos = Math.max(0, Math.min(2, (2 * scrollY) / span));
      // Smooth coarse wheel steps with the same response time at any frame rate.
      const p = reduced.matches
        ? Math.round(pos)
        : stopped || previous < 0 || Math.abs(previous - pos) < 0.0001
        ? pos
        : pos + (previous - pos) * Math.exp(-dt / 0.065);
      if (p !== previous) {
        compose(p);
        previous = p;
      }
      const pulse = Math.sin((time - hit) * 6) * Math.exp(-2.6 * (time - hit));
      x += (px - x) * (1 - Math.exp(-6 * dt));
      y += (py - y) * (1 - Math.exp(-6 * dt));
      if (!stopped) {
        frame.style.setProperty('--swell', String(Math.sin(time * 0.6) * 0.04 + pulse * 0.11));
        frame.style.setProperty('--drift', String(Math.sin(time * 0.32)));
      }
      scene?.draw(p, time, x, y, time - hit, dt);
    };
    const wake = () => {
      if (!request && !document.hidden) request = requestAnimationFrame(draw);
    };
    const resize = () => {
      dirty = true;
      wake();
    };
    const configure = () => {
      const id = ++generation;
      scene?.dispose();
      scene = undefined;
      world.classList.remove('nx-ready');
      [title, intro, clock, article, frame].forEach((node) => node.removeAttribute('style'));
      compact = small.matches || reduced.matches || !!net?.saveData || /2g|3g/.test(net?.effectiveType ?? '');
      resize();
      if (!compact && 'WebGL2RenderingContext' in window) {
        import('./actor')
          .then((m) => (id === generation ? m.createWorld(world, () => id !== generation) : undefined))
          .then((result) => {
            if (id !== generation) result?.dispose();
            else {
              scene = result;
              resize();
            }
          })
          .catch(() => world.classList.remove('nx-ready'));
      }
    };
    const move = (event: PointerEvent) => {
      if (!width || !height) return;
      px = (event.clientX / width) * 2 - 1;
      py = (event.clientY / height) * 2 - 1;
    };
    const wave = () => {
      hit = time;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    observer.observe(el);
    const control = new MutationObserver(resize);
    control.observe(el, { attributes: true, attributeFilter: ['data-paused'] });
    const sources = [small, reduced, net];
    sources.forEach((s) => s?.addEventListener('change', configure));
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', wake);
    touch.addEventListener('click', wave);
    configure();
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    return () => {
      generation++;
      cancelAnimationFrame(request);
      scene?.dispose();
      observer.disconnect();
      control.disconnect();
      sources.forEach((s) => s?.removeEventListener('change', configure));
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', wake);
      touch.removeEventListener('click', wave);
    };
  }, [root]);
}
