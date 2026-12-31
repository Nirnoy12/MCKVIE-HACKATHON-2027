import React, { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CrewMember } from './crew';
import { GRABBED, JOKES, lineFor, STORY, THROWN } from './badgeLines';
import type { BadgeScene } from './badgeScene';
import { profileUrl } from './profileUrl';

/** Scroll while the year turns into the heading and the badges drop in, with a short stay on the first, in svh. */
const LEAD = 235;
/** Scroll spent on each person, in svh. */
const STEP = 30;
/** Scroll for which the last badge stays before the page moves on, in svh. */
const REST = 110;

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

interface Props {
  members: CrewMember[];
  heading: React.ReactNode;
  /** Shown instead if the badges cannot be drawn. */
  children: React.ReactNode;
}

/** Words that swing down one after another, like badges on a strap. */
const Line: React.FC<{ text: string; className: string; wait?: number }> = ({ text, className, wait = 0 }) => (
  <p className={className}>
    {text.split(' ').map((word, i) => <React.Fragment key={i}><span style={{ animationDelay: `${wait + i * 55}ms` }}>{word}</span>{' '}</React.Fragment>)}
  </p>
);

export const CrewBadges: React.FC<Props> = ({ members, heading, children }) => {
  const section = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BadgeScene>();
  const goTo = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [passing, setPassing] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [quip, setQuip] = useState<[string, string] | null>(null);
  const count = members.length;
  const current = members[Math.min(active, count - 1)];
  useEffect(() => {
    const root = section.current!, box = frame.current!, el = canvas.current!;
    let alive = true, started = false, top = 0, view = 1, step = 1, shown = '', grabs = 0, tears = -1, timer = 0;
    const cleanups: (() => void)[] = [];
    const on = <T extends EventTarget>(target: T, name: string, run: (e: never) => void, options?: AddEventListenerOptions) => {
      target.addEventListener(name, run as EventListener, options);
      cleanups.push(() => target.removeEventListener(name, run as EventListener, options));
    };

    const read = () => {
      const y = window.scrollY - top;
      const open = smooth((y - view * 1.6) / (view * .38));
      const text = open.toFixed(2);
      if (text !== shown) {
        shown = text;
        box.style.setProperty('--open', text);
        box.classList.toggle('is-open', open > .6);
      }
      scene.current?.scroll((y - view * LEAD / 100) / step, open);
    };
    goTo.current = i => window.scrollTo({ top: top + view * LEAD / 100 + Math.min(count - 1, Math.max(0, i)) * step, behavior: 'smooth' });
    const measure = () => {
      const rect = root.getBoundingClientRect();
      view = window.innerHeight;
      top = rect.top + window.scrollY;
      step = Math.max(1, view * STEP / 100);
      scene.current?.resize(box.clientWidth, box.clientHeight);
      read();
    };

    const start = async () => {
      started = true;
      try {
        const { createBadgeScene } = await import('./badgeScene');
        if (!alive) return;
        const made = createBadgeScene(el, members, {
          onPerson: i => { setActive(i); setQuip(null); },
          onPassing: setPassing,
          onFlip: setFlipped,
          onGrab: () => { clearTimeout(timer); setQuip(GRABBED[grabs++ % GRABBED.length]); },
          onRelease: thrown => {
            clearTimeout(timer);
            if (thrown) setQuip(THROWN[grabs % THROWN.length]);
            timer = window.setTimeout(() => setQuip(null), thrown ? 2400 : 500);
          },
          onStory: story => {
            if (story === 'tear') tears++;
            const lines = STORY[story];
            clearTimeout(timer);
            setQuip(lines[Math.max(0, story === 'strain' ? tears + 1 : tears) % lines.length]);
            timer = window.setTimeout(() => setQuip(null), story === 'mend' ? 3200 : 7000);
          },
          onGo: i => goTo.current(i),
          onLink: url => window.open(url, '_blank', 'noopener,noreferrer'),
          onLost: () => setFailed(true),
        });
        scene.current = made;
        cleanups.push(() => made.dispose());
        measure();
        made.warm();
        made.sight(inSight);
        await made.load();
      } catch (error) {
        console.warn('Crew badges:', error);
        if (alive) setFailed(true);
      }
    };

    let inSight = false;
    const early = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) { early.disconnect(); start(); }
    }, { rootMargin: '120% 0px' });
    early.observe(root);
    const sight = new IntersectionObserver(([entry]) => { inSight = entry.isIntersecting; scene.current?.sight(inSight); });
    sight.observe(root);
    const resize = new ResizeObserver(measure);
    resize.observe(box);
    resize.observe(document.body);
    cleanups.push(() => { early.disconnect(); sight.disconnect(); resize.disconnect(); clearTimeout(timer); });

    on(window, 'scroll', read, { passive: true });
    on(el, 'pointerdown', (e: PointerEvent) => {
      if (e.button || !scene.current?.down(e.clientX, e.clientY)) return;
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    on(el, 'pointermove', (e: PointerEvent) => { el.style.cursor = scene.current?.move(e.clientX, e.clientY) ?? ''; });
    on(el, 'pointerup', () => scene.current?.release());
    on(el, 'pointercancel', () => scene.current?.release(true));
    return () => {
      alive = false;
      cleanups.forEach(run => run());
      scene.current = undefined;
    };
  }, [members, count]);

  if (failed) return <div className="container-x wall-fallback">{heading}<ul className="crew-mosaic">{children}</ul></div>;
  if (!current) return null;

  const keys = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo.current(to);
  };
  const reveal = (e: React.FocusEvent) => {
    if (!e.target.matches(':focus-visible')) return;
    const to = section.current!.getBoundingClientRect().top + window.scrollY + window.innerHeight * LEAD / 100;
    if (window.scrollY < to) window.scrollTo({ top: to, behavior: 'instant' });
  };
  const line = lineFor(current, active);
  const [left, right] = quip ?? (JOKES && !passing ? [line.setup, line.punch] : ['', '']);
  const links = [{ label: 'LinkedIn', url: profileUrl(current.linkedin) }, { label: 'GitHub', url: profileUrl(current.github) }];
  const about = [current.name, current.role].filter(Boolean).join(', ');

  return (
    <div ref={section} className="wall" style={{ height: `${100 + LEAD + STEP * (count - 1) + REST}svh` }} role="group" aria-label="Core team members" onKeyDown={keys} onFocus={reveal}>
      <div ref={frame} className="wall__frame badges">
        {heading}
        <div className="badges__talk" aria-hidden="true" key={`${active}${left}`}>
          {left && <>
            <Line text={left} className="badges__setup" />
            <Line text={right} className="badges__punch" wait={quip ? 160 : 620} />
          </>}
        </div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="badges__bar">
          <div className="wall__index">
            {members.map((member, i) => (
              <button key={member.id} type="button" aria-label={`Go to ${member.name}`} aria-current={i === active} onClick={() => goTo.current(i)} />
            ))}
          </div>
          <button type="button" className="badges__flip" aria-pressed={flipped} aria-label={`Flip the badge of ${about}`} onClick={() => scene.current?.flip()}>
            <RotateCw size={18} />{flipped ? 'Flip back' : 'Flip card'}
          </button>
        </div>
        <p className="badges__hint">Scroll to meet everyone. Click a badge to flip it, or pull it really hard.</p>
        {/* The badge is a picture, so its words and links are here for screen readers and the keyboard. */}
        <div className="badges__plain">
          <div aria-live="polite">{about}. {flipped && <>{current.affiliation}. {current.about || 'Contribution details coming soon.'}</>}</div>
          {flipped && links.map(({ label, url }) => url
            ? <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} of {current.name}</a>
            : <span key={label}>{label} not added yet. </span>)}
        </div>
      </div>
    </div>
  );
};
