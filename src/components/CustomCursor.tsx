import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

type CursorState = 'default' | 'link' | 'view' | 'drag' | 'magnetic' | 'hidden';

const resolveState = (target: Element | null): CursorState => {
  if (!(target instanceof Element)) return 'default';
  const explicit = target.closest('[data-cursor]')?.getAttribute('data-cursor');
  if (explicit && ['view', 'drag', 'magnetic', 'hidden'].includes(explicit)) {
    return explicit as CursorState;
  }
  if (target.closest('[data-magnetic]')) return 'magnetic';
  return target.closest('a, button, [role="button"], summary') ? 'link' : 'default';
};

/**
 * Custom cursor reproduced from the UTOPIA 2K27 interaction system:
 * - GSAP quickTo on x/y with duration .055 and ease power3.out
 * - states default / link / view / drag / magnetic / hidden
 * - native cursor hidden only for fine pointers, never on touch
 * The fast follow is approximated with a frame-rate independent lerp.
 */
export const CustomCursor: React.FC = () => {
  const root = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });
  const active = useRef(false);
  const lastMagnetic = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<CursorState>('default');
  const [isActive, setIsActive] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(fine.matches && !reduced.matches);
    sync();
    fine.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    return () => {
      fine.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      active.current = false;
      setIsActive(false);
      return;
    }
    const el = root.current;
    if (!el) return;

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      // Equivalent to quickTo duration .055 with an ease-out feel.
      const alpha = 1 - Math.exp(-dt / 55);
      current.current.x += (target.current.x - current.current.x) * alpha;
      current.current.y += (target.current.y - current.current.y) * alpha;
      el.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const hide = () => {
      document.documentElement.classList.remove('has-custom-cursor');
      if (lastMagnetic.current) {
        lastMagnetic.current.style.transform = '';
        lastMagnetic.current = null;
      }
      active.current = false;
      setIsActive(false);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        hide();
        return;
      }
      if (!active.current) {
        current.current = { x: e.clientX, y: e.clientY };
        target.current = { x: e.clientX, y: e.clientY };
        active.current = true;
        setIsActive(true);
      } else {
        target.current = { x: e.clientX, y: e.clientY };
      }
      document.documentElement.classList.add('has-custom-cursor');

      const el = e.target instanceof Element ? e.target : null;
      // Spotlight: UTOPIA sets --spot-x / --spot-y from pointer position.
      const spot = el?.closest('.spotlight') as HTMLElement | null;
      if (spot) {
        const box = spot.getBoundingClientRect();
        spot.style.setProperty('--spot-x', `${Math.round(((e.clientX - box.left) / Math.max(box.width, 1)) * 100)}%`);
        spot.style.setProperty('--spot-y', `${Math.round(((e.clientY - box.top) / Math.max(box.height, 1)) * 100)}%`);
      }
      // Magnetic: buttons shift slightly toward the pointer.
      const mag = el?.closest('[data-magnetic]') as HTMLElement | null;
      if (lastMagnetic.current && lastMagnetic.current !== mag) {
        lastMagnetic.current.style.transform = '';
        lastMagnetic.current = null;
      }
      if (mag) {
        const box = mag.getBoundingClientRect();
        const dx = (e.clientX - (box.left + box.width / 2)) * 0.24;
        const dy = (e.clientY - (box.top + box.height / 2)) * 0.24;
        mag.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        lastMagnetic.current = mag;
      }

      // Hero parallax — UTOPIA quickTo .7/.85 with -10/-8 and 12/8 offsets.
      const a = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const s = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      document.querySelectorAll<HTMLElement>('.parallax-near').forEach((node) => {
        node.style.transform = `translate3d(${(-10 * a).toFixed(1)}px, ${(-8 * s).toFixed(1)}px, 0)`;
      });
      document.querySelectorAll<HTMLElement>('.parallax-far').forEach((node) => {
        node.style.transform = `translate3d(${(12 * a).toFixed(1)}px, ${(8 * s).toFixed(1)}px, 0)`;
      });

      const next = resolveState(e.target as Element);
      setState((prev) => (prev === next ? prev : next));
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') hide();
    };
    const onScroll = () => {
      if (!active.current) return;
      const under = document.elementFromPoint(current.current.x, current.current.y);
      const next = resolveState(under);
      setState((prev) => (prev === next ? prev : next));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', hide);
    document.documentElement.addEventListener('mouseleave', hide);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('mouseleave', hide);
      document.documentElement.classList.remove('has-custom-cursor');
      if (lastMagnetic.current) lastMagnetic.current.style.transform = '';
      lastMagnetic.current = null;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !active.current) return;
    const under = document.elementFromPoint(current.current.x, current.current.y);
    setState(resolveState(under));
  }, [pathname, enabled]);

  if (!enabled) return null;

  const isPill = state === 'view' || state === 'drag';
  const isLarge = state === 'link' || state === 'magnetic';

  return (
    <div ref={root} className="custom-cursor" aria-hidden="true">
      <div
        className={`custom-cursor__inner ${isActive ? 'opacity-100' : 'opacity-0'}`}
        style={{
          transform: isPill ? 'translate3d(12px, 12px, 0)' : 'translate3d(-50%, -50%, 0)',
        }}
      >
        {isPill ? (
          <span
            className="rounded-full border border-white/40 bg-[#0F172A] px-3 py-1 font-['JetBrains_Mono'] text-[10px] font-bold tracking-[0.16em] text-white shadow-[0_8px_20px_rgba(15,23,42,0.35)]"
          >
            {state === 'view' ? 'VIEW' : 'DRAG'}
          </span>
        ) : (
          <span
            className="flex items-center justify-center rounded-full border-2"
            style={{
              width: isLarge ? 32 : 20,
              height: isLarge ? 32 : 20,
              borderColor: isLarge ? '#2563EB' : '#0F172A',
              background: isLarge ? 'rgba(37,99,235,0.12)' : 'rgba(255,255,255,0.55)',
              boxShadow: isLarge
                ? '0 0 0 1.5px rgba(37,99,235,0.35), 0 6px 16px rgba(15,23,42,0.2)'
                : '0 0 0 1.5px rgba(255,255,255,0.9), 0 3px 10px rgba(15,23,42,0.16)',
            }}
          >
            <span
              className="custom-cursor__dot"
              style={{
                width: 6,
                height: 6,
                background: isLarge ? '#2563EB' : '#0F172A',
              }}
            />
          </span>
        )}
      </div>
    </div>
  );
};

export default CustomCursor;
