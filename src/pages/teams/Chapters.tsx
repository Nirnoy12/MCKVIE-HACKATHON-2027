import React, { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cancelFrame, frame, MotionValue, motion, useInView, useMotionValue, useTransform } from 'motion/react';

const CrewSwarm = lazy(() => import('./CrewSwarm'));
const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/**
 * Nothing at rest; eases up to the full angle, holds it steady while the section crosses the screen,
 * then eases level as it lands.
 */
export const swell = (v: number) => smooth(v / 0.3) * smooth((1 - v) / 0.35);

/**
 * The diagonal that cuts in ahead of every section. Only a transform changes,
 * so nothing is repainted while scrolling.
 */
export const Wedge: React.FC<{ enter?: MotionValue<number>; className?: string }> = ({ enter, className = '' }) => {
  const still = useMotionValue(0.7);
  const scaleY = useTransform(enter ?? still, (v) => (enter ? swell(v) : v));
  return <motion.div className={`wedge ${className}`} style={{ scaleY }} aria-hidden="true" />;
};

// Decorative layers can fail independently. The headings and directory stay in normal flow.
class Artwork extends React.Component<React.PropsWithChildren<{ onFail: () => void }>, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>; }
}

// A single scroll clock runs from first sight of the year to the release of the lead cards.
const smoothstep = (a: number, b: number, t: number) => smooth((t - a) / (b - a));

const STAGE_HEIGHT = 798;

// Keep the 2K27 and card intervals intact. Give the six formations 60svh
// more in total and spend more of each interval close to the legible pose.
function timeline(progress: number) {
  const raw = progress * STAGE_HEIGHT / 242;
  if (raw <= .414) return raw;
  const extra = 60 / 242;
  const end = .414 + 2 + extra;
  if (raw >= end) return raw - extra;
  const clock = (raw - .414) * 6 / (end - .414);
  const nearest = Math.round(clock);
  const offset = clock - nearest;
  return .414 + (nearest + offset*(.65 + 1.4*offset*offset))/3;
}
export const leadProgress = (phase: number) => Math.max(0, Math.min(1, (phase - 2.59) / 0.435));

// Keep native scroll and input momentum. Only interpolate large steps in
// the artwork, using the same position for the shader and the paper masks.
function useCrewClock(stage: React.RefObject<HTMLDivElement>, rowCount: number) {
  const phase = useMotionValue(0);
  const album = useMotionValue(0);
  const shift = useMotionValue(0);
  const release = useMotionValue(0);

  useLayoutEffect(() => {
    const el = stage.current!;
    const viewport = el.querySelector<HTMLElement>('.year-stage__frame')!;
    let height = 0, start = 0, length = 0;
    let target = 0, shown = 0, lastInput = 0;

    const publish = () => {
      phase.set(timeline(Math.min(1, Math.max(0, shown / length))));
      album.set(Math.max(0, (shown - length) / height));
      // Native scrolling already moves the paper. Compensate only for
      // the few pixels the drawing still has to travel after a wheel tick.
      shift.set(target - shown);
      release.set(Math.max(0,target-length) - Math.max(0,shown-length));
    };
    const step = ({ timestamp, delta }: { timestamp: number; delta: number }) => {
      if (!height || document.hidden) return;
      const next = window.scrollY - start;
      const change = next - target;
      const remaining = target - shown;
      if (change) lastInput = timestamp;
      target = next;
      const distance = target - shown;
      const coarse = Math.abs(change) >= 32 || Math.abs(remaining) > .5;
      const reverse = change * remaining < 0;
      // Fine deltas already have device easing. Never queue up large jumps,
      // fight a reversal or interpolate past the end of the showcase.
      if (!coarse || reverse || Math.abs(change) > height*.55 ||
          target <= height || target >= length + height*rowCount || timestamp-lastInput > 125) {
        shown = target;
      } else {
        const lag = Math.min(Math.abs(distance)*Math.exp(-delta/28), height*.13);
        shown = lag < .5 ? target : target - Math.sign(distance)*lag;
      }
      publish();
      if (shown !== target) frame.update(step);
    };
    const wake = () => { frame.update(step); };
    const measure = () => {
      const rect = el.getBoundingClientRect();
      height = viewport.offsetHeight;
      length = rect.height;
      start = rect.top + window.scrollY - height;
      target = shown = window.scrollY - start;
      if (height && length) publish();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(viewport);
    measure();
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', measure);
    return () => {
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', measure);
      resize.disconnect();
      cancelFrame(step);
    };
  }, [stage, rowCount, phase, album, shift, release]);
  return { phase, album, shift, release };
}

export function CrewStage({ children, groups }: React.PropsWithChildren<{ groups: React.ReactNode[][] }>) {
  const stage = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const { phase, album, shift, release } = useCrewClock(stage, groups.length);
  const near = useInView(stage, { once: true, margin: '100px' });
  const spread = useTransform(phase, leadProgress);
  const titleOpacity = useTransform(phase, [2.87, 2.97], [0, 1]);
  const rule = useTransform(phase, [2.87, 3.025], [0, 1]);
  const fallback = useTransform(phase, [2.51, 2.65], [1, 0]);
  const paper = useTransform(phase, [1.9, 2.85], [1, 0]);

  return (
    <section id="intelligence" className="crew-stage" aria-labelledby="organisers-title">
      <div className="year-stage__ink" aria-hidden="true">
        <motion.div style={{ position: 'absolute', inset: 0, background: '#F8F9FB', opacity: paper }} />
        {near && !failed && <Artwork onFail={onFail}><CrewSwarm progress={phase} albumProgress={album} onFail={onFail} /></Artwork>}
        <motion.span style={{ position: 'relative', opacity: fallback }}>2K27</motion.span>
      </div>
      <div ref={stage} className="year-stage" style={{ height: (failed ? 205 : STAGE_HEIGHT) + 'svh' }}>
        <div id="organisers" aria-hidden="true" />
        <motion.div className="year-stage__frame" style={{ y: release }}>
          <div className="crew-stage__content">
            <div className="crew-heading">
              <h2 className="chapter__title" id="organisers-title"><motion.span style={{ opacity: titleOpacity }}>Core team</motion.span></h2>
              <motion.div className="chapter__rule" style={{ scaleX: rule }} aria-hidden="true" />
            </div>
            <Spread phase={spread} index={0} anchor={stage}>{children}</Spread>
          </div>
        </motion.div>
      </div>
      <motion.div className="crew-album" style={{ y: shift }}>
        {groups.map((cards, i) => (
          <AlbumRow key={i} index={i+1} album={album}>{cards}</AlbumRow>
        ))}
      </motion.div>
      <div className="chapter__word" aria-hidden="true">Core team</div>
    </section>
  );
}

export function pose(t: number, side: number) {
  const edge = Math.abs(side);
  const open = smoothstep(0, 1, t);
  const folded = 1 - open;
  return {
    x: -side * folded * .18,
    y: (edge-.5)*.11*open + Math.sin(side*Math.PI)*.14*folded,
    yaw: -side*folded*14,
    roll: side*(1+folded*3),
    depth: -folded*(95 + side*35) + Math.sin(open*Math.PI)*(.9-edge)*95,
    pitch: -7*folded,
  };
}

// Editorial crops, in shares of the width of the stage: x, y, width.
// Y is signed from the horizontal centre of the spread.
const layouts = [
  [[.174,-.052,.299],[.497,-.142,.184],[.497,.142,.184],[.823,.054,.299]],
  [[.108,-.049,.195],[.356,.056,.246],[.638,-.055,.252],[.891,.062,.191]],
  [[.127,-.142,.184],[.127,.142,.184],[.446,.027,.333],[.807,-.041,.278]],
  [[.107,.062,.189],[.354,-.028,.254],[.646,-.028,.254],[.893,.062,.189]],
];
const kindOf = (row: number) => (row - 1) % layouts.length;

// The GPU portrait samples and their paper prints share this translation
// and scale. The final quarter of each travel belongs to reading.
export function placement(row: number, i: number, progress: number) {
  const kind = kindOf(row);
  const [x, y, width] = layouts[kind][i];
  const side = i - 1.5;
  const outer = Math.abs(side) > 1;
  const t = smoothstep(.29, .84, progress);
  const left = 1-t;
  const arc = Math.sin(Math.PI*t);
  let dx = 0, dy = 0, scale = 1, rotation = 0;
  if (kind === 0) {
    // Two satellites pass around the nearer prints.
    dx = (.5-x)*.42*left + .043*arc*Math.sign(side);
    dy = -y*left + .075*arc*Math.sin(2.5*side);
    scale = 1 - left*(outer ? .32 : .08);
    rotation = outer ? side*1.3 : 0;
  } else if (kind === 1) {
    // A diagonal sweep of four focal planes.
    dy = .105*left*side;
    dx = -.094*left;
    scale = 1 - .16*left + .065*arc*Math.cos(side*2+t*4);
  } else if (kind === 2) {
    // The split column and two larger modules move on orthogonal axes.
    dx = i < 2 ? 0 : (i === 2 ? -.128 : .124)*left;
    dy = i < 2 ? -y*left : .07*left;
    scale = 1 - .13*left;
  } else {
    // Two wings unfold from a common spine.
    dx = -side*.176*left;
    dy = left*(outer ? -.12 : .075);
    rotation = side*(2+9*left);
    scale = 1 - left*(outer ? .34 : .16);
  }
  const exit = kind === 3 ? 0 : smoothstep(1.09, 1.43, progress);
  // Counter the page travel during exposure, then release into normal flow.
  const lift = -.87*Math.min(.45, Math.max(0,1-progress))*(1-smoothstep(.88,1,progress)) - .17*exit;
  return { x:x+dx, y:y+dy, width, scale: scale*(1-.16*exit), rotation, lift };
}

// The apertures follow the same centres as the particles. Clip only while
// printing, leaving the real card and its focus ring untouched at rest.
function aperture(t: number, row: number, i: number) {
  const p = row ? smoothstep(.584, .83, t) : smoothstep(.165,.73,t);
  if (p >= 1) return 'none';
  if (!p) return 'inset(50%)';
  const cut = 50*(1-p);
  if (!row) return `inset(${cut*.72}% ${cut}% round ${cut*.14}%)`;
  switch (kindOf(row)) {
    case 0: return `circle(${p*81}% at 50% 43%)`;
    case 1: {
      const scan = 146*p-12*i;
      return `polygon(0 0, ${scan}% 0, ${scan-10}% 100%, 0 100%)`;
    }
    case 2: return i < 2 ? `inset(${cut}% 0)` : `inset(0 ${cut}%)`;
    default: return i < 2 ? `inset(0 0 0 ${2*cut}%)` : `inset(0 ${2*cut}% 0 0)`;
  }
}

function Leaf({ progress, side, row, children }: React.PropsWithChildren<{
  progress: MotionValue<number>; side: number; row: number;
}>) {
  const i = Math.round(side + 1.5);
  const transform = useTransform(progress, t => {
    if (row) {
      const {x,y,width,scale,rotation,lift} = placement(row,i,t);
      return `translate3d(${100*(x/width-.5)}%, calc(-50% + ${y*100}cqw + ${lift*100}svh),0) rotate(${rotation}deg) scale(${scale})`;
    }
    const { x, y, yaw, roll, depth, pitch } = pose(t, side);
    return `perspective(1050px) translate3d(calc(${x * 100}% + var(--gap) * ${x}), ${y * 100}%, ${depth}px) rotateZ(${roll}deg) rotateY(${yaw}deg) rotateX(${pitch}deg)`;
  });
  const clipPath = useTransform(progress, t => aperture(t,row,i));
  const pointerEvents = useTransform(progress, t => t > (row ? .715 : .5) ? 'auto' : 'none');
  const width = row ? layouts[kindOf(row)][i][2]*100+'%' : undefined;
  return (
    <motion.li className="swarm__card" style={{ width, transform, clipPath, pointerEvents, zIndex: 10-Math.round(Math.abs(side)*2) }}>
      {children}
    </motion.li>
  );
}

function Spread({ phase, index, anchor, children }: React.PropsWithChildren<{
  phase: MotionValue<number>; index: number; anchor: React.RefObject<HTMLDivElement>;
}>) {
  const cards = React.Children.toArray(children);
  const reveal = (e: React.FocusEvent) => {
    if (!e.target.matches(':focus-visible') || (phase.get() >= (index ? .84 : .98) && phase.get() <= 1.08)) return;
    const section = anchor.current!;
    const rect = section.getBoundingClientRect();
    const offset = index ? rect.top : rect.bottom - innerHeight;
    window.scrollBy({ top: offset, behavior: 'instant' });
  };
  return (
    <ul className="swarm__grid" onFocus={reveal} style={{ '--size': cards.length } as React.CSSProperties}>
      {cards.map((card, i) => <Leaf key={i} progress={phase} row={index} side={i - (cards.length - 1) / 2}>{card}</Leaf>)}
    </ul>
  );
}

function AlbumRow({ index, album, children }: React.PropsWithChildren<{ index: number; album: MotionValue<number> }>) {
  const row = useRef<HTMLDivElement>(null);
  const phase = useTransform(album, value => Math.min(1.5, Math.max(0, value-index+1)));
  return (
    <div ref={row} className="album-row">
      <Spread phase={phase} index={index} anchor={row}>{children}</Spread>
    </div>
  );
}
