import React, { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cancelFrame, frame, MotionValue, motion, useInView, useMotionValue, useTransform } from 'motion/react';

const CrewSwarm = lazy(() => import('./CrewSwarm'));
const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/**
 * The diagonal that cuts in ahead of every section. Only a transform changes,
 * so nothing is repainted while scrolling.
 */
export const Wedge: React.FC<{ scale?: MotionValue<number>; className?: string }> = ({ scale, className = '' }) => {
  const still = useMotionValue(0.7);
  const scaleY = scale ?? still;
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


// The year gathers, holds, then lands as the heading behind the badges, which are already pinned over it.
// One unit of phase is 242svh of scroll.
const PHASE = 242;
const STAGE_HEIGHT = 302;
const timeline = (progress: number) => progress * STAGE_HEIGHT / PHASE;

// Keep native scroll and input momentum. Only interpolate large steps in
// the artwork, using the same position for the shader and the heading.
function useCrewClock(stage: React.RefObject<HTMLDivElement>) {
  const phase = useMotionValue(0);

  useLayoutEffect(() => {
    const el = stage.current!;
    let height = 0, start = 0, length = 0;
    let target = 0, shown = 0, lastInput = 0;

    const publish = () => {
      phase.set(timeline(Math.min(1, Math.max(0, shown / length))));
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
          target <= height || target >= length || timestamp-lastInput > 125) {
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
      height = window.innerHeight;
      length = rect.height;
      start = rect.top + window.scrollY - height;
      target = shown = window.scrollY - start;
      if (height && length) publish();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(document.body);
    measure();
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', measure);
    return () => {
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', measure);
      resize.disconnect();
      cancelFrame(step);
    };
  }, [stage, phase]);
  return phase;
}

export function CrewStage({ children }: { children: (heading: React.ReactNode) => React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const phase = useCrewClock(stage);
  const near = useInView(stage, { once: true, margin: '100px' });
  const titleOpacity = useTransform(phase, [1.07, 1.17], [0, 1]);
  const fallback = useTransform(phase, [.71, .85], [1, 0]);
  return (
    <section id="intelligence" className="crew-stage" aria-labelledby="organisers-title">
      <div className="year-stage__ink" aria-hidden="true">
        <div className="year-stage__day" />
        {near && !failed && <Artwork onFail={onFail}><CrewSwarm progress={phase} onFail={onFail} /></Artwork>}
        <motion.span style={{ position: 'relative', opacity: fallback }}>2K27</motion.span>
      </div>
      <div ref={stage} className="year-stage" style={{ height: STAGE_HEIGHT + 'svh' }}>
        <div id="organisers" aria-hidden="true" />
      </div>
      {children(
        <div className="crew-heading">
          <h2 className="chapter__title" id="organisers-title"><motion.span style={{ opacity: titleOpacity }}>Core team</motion.span></h2>
        </div>,
      )}
      <div className="crew-stage__tail" />
    </section>
  );
}
