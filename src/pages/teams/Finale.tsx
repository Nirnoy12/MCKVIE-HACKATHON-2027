import React, { useRef } from 'react';
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { Mail } from 'lucide-react';
import { Wedge } from './Chapters';

const EMAIL = 'nirnoychatterjee2004@gmail.com';
const MAIL = `mailto:${EMAIL}?subject=Mentor%20or%20Judge%20Interest%20-%20MCKVIE%20Hackathon%202K27`;
const LINES = ['Want to join as', 'a mentor or judge?'];

const rise = (v: number) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };

interface Props {
  cinema: boolean;
  marker: React.RefObject<HTMLDivElement>;
  /** Where the travelling mascot lands. */
  slot: React.RefObject<HTMLDivElement>;
}

const glide = [.22, 1, .36, 1] as const;

/** The last cut: two blades and the night panel sweep up to one angle, the mascot lands, the invitation opens. */
export const Finale: React.FC<Props> = ({ cinema, marker, slot }) => {
  const { scrollYProgress } = useScroll({ target: marker, offset: ['start end', 'start 0.35'] });
  const enter = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.7 });
  // Each blade leads the next, and they close up as they settle.
  const near = useTransform(enter, v => .12 + .88 * rise(v));
  const mid = useTransform(enter, v => `${(-.55 - 2.6 * Math.sin(Math.PI * Math.min(1, v))).toFixed(3)}vw`);
  const far = useTransform(enter, v => `${(-1.1 - 5.6 * Math.sin(Math.PI * Math.min(1, v))).toFixed(3)}vw`);
  // The words play on their own clock once they are in view, so they never stop half-way.
  const copy = useRef<HTMLDivElement>(null);
  const seen = useInView(copy, { amount: .35 });
  const shown = !cinema || seen;
  const step = (i: number) => ({ duration: cinema ? .95 : 0, delay: shown && cinema ? .08 + i * .1 : 0, ease: glide });

  // The button leans a little towards the cursor.
  const lean = { x: useSpring(useMotionValue(0), { stiffness: 200, damping: 15 }), y: useSpring(useMotionValue(0), { stiffness: 200, damping: 15 }) };
  const button = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <div ref={marker} />
      <section className="finale" aria-labelledby="finale-title">
        {cinema && (
          <>
            <motion.div className="finale__blade finale__blade--far" style={{ y: far }} aria-hidden="true"><Wedge scale={near} /></motion.div>
            <motion.div className="finale__blade" style={{ y: mid }} aria-hidden="true"><Wedge scale={near} /></motion.div>
          </>
        )}
        <Wedge scale={cinema ? near : undefined} className={cinema ? 'wedge--surface' : 'wedge--calm'} />
        <div className="finale__surface">
          <div className="container-x finale__grid">
            <div ref={copy}>
              <h2 id="finale-title" className="finale__title" aria-label={LINES.join(' ')}>
                {LINES.map((line, i) => (
                  <span key={line} className="finale__mask" aria-hidden="true">
                    <motion.span initial={false} animate={{ y: shown ? '0%' : '112%', rotate: shown ? 0 : 3 }} transition={step(i)}>{line}</motion.span>
                  </span>
                ))}
              </h2>
              <motion.div initial={false} animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 26 }} transition={step(2.4)}>
                <p className="finale__lead">Senior engineers, tech leads and founders are welcome.</p>
                <motion.a
                  ref={button}
                  href={MAIL}
                  className="finale__button"
                  style={lean}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    const box = button.current!.getBoundingClientRect();
                    lean.x.set((e.clientX - box.left - box.width / 2) * 0.15);
                    lean.y.set((e.clientY - box.top - box.height / 2) * 0.3);
                  }}
                  onPointerLeave={() => {
                    lean.x.set(0);
                    lean.y.set(0);
                  }}
                >
                  <Mail className="w-4 h-4" /> Email the committee
                </motion.a>
              </motion.div>
            </div>
            <div ref={slot} className="finale__slot" />
          </div>
        </div>
      </section>
    </>
  );
};
