import React, { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { Mail } from 'lucide-react';
import { Wedge, swell } from './Chapters';

const EMAIL = 'nirnoychatterjee2004@gmail.com';
const MAIL = `mailto:${EMAIL}?subject=Mentor%20or%20Judge%20Interest%20-%20MCKVIE%20Hackathon%202K27`;
const LINES = ['Want to join as', 'a mentor or judge?'];

interface Props {
  cinema: boolean;
  marker: React.RefObject<HTMLDivElement>;
  /** Where the travelling mascot lands. */
  slot: React.RefObject<HTMLDivElement>;
}

/** The last cut: terracotta, the mascot comes back to full size, and the page hands over to the footer. */
export const Finale: React.FC<Props> = ({ cinema, marker, slot }) => {
  const { scrollYProgress } = useScroll({ target: marker, offset: ['start end', 'start 0.15'] });
  const enter = useSpring(scrollYProgress, { stiffness: 48, damping: 20, mass: 0.8 });
  const first = useTransform(enter, [0.25, 0.8], ['110%', '0%']);
  const second = useTransform(enter, [0.4, 0.95], ['110%', '0%']);
  const rest = useTransform(enter, [0.65, 1], [0, 1]);
  const bladeNear = useTransform(enter, (v) => -10 * swell(v));

  // The button leans a little towards the cursor.
  const lean = { x: useSpring(useMotionValue(0), { stiffness: 200, damping: 15 }), y: useSpring(useMotionValue(0), { stiffness: 200, damping: 15 }) };
  const button = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <div ref={marker} />
      <section className="finale" aria-labelledby="finale-title">
        {cinema && (
          <motion.div className="chapter__blade chapter__blade--far" style={{ y: bladeNear }} aria-hidden="true">
            <Wedge enter={enter} />
          </motion.div>
        )}
        <Wedge enter={cinema ? enter : undefined} className={cinema ? 'wedge--surface' : 'wedge--calm'} />
        <div className="finale__surface">
          <div className="container-x finale__grid">
            <div>
              <h2 id="finale-title" className="finale__title" aria-label={LINES.join(' ')}>
                {LINES.map((line, i) => (
                  <span key={line} className="finale__mask" aria-hidden="true">
                    <motion.span style={cinema ? { y: i ? second : first } : undefined}>{line}</motion.span>
                  </span>
                ))}
              </h2>
              <motion.div style={cinema ? { opacity: rest } : undefined}>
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
