"use client";
// Grew out of "Hover Footer" by @mdafsarx on 21st.dev.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { createMeltingWord, type MeltingWord as Word } from "./melting-word";

/**
 * MCKVIE in giant outlines: {</>} draws itself and melts into the word, once for every time
 * it comes into view. The lines light up and give way under the cursor. Children are laid over the word; `data-drawn` tells
 * them when it is on, and `onWord` hands over the word itself; what it returns is called at the end.
 */
export const MeltingWord = ({ className, children, onWord }: { className?: string; children?: ReactNode; onWord?: (word: Word, still: boolean) => void | (() => void) }) => {
  const id = useId().replace(/:/g, "");
  const still = !!useReducedMotion();
  const box = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const glow = useRef<SVGRadialGradientElement>(null);
  const near = useInView(box);
  const seen = useInView(box, { amount: 0.3 });
  const ride = useRef(onWord);
  ride.current = onWord;
  const [drawn, setDrawn] = useState(false);
  // It is wiped only once it is wholly out of sight.
  useEffect(() => {
    if (!near) setDrawn(false);
    else if (seen) setDrawn(true);
  }, [near, seen]);
  useEffect(() => {
    if (!drawn) return;
    const word = createMeltingWord(box.current!, line.current!, lit.current!, glow.current!, still);
    const done = ride.current?.(word, still);
    word.run(true);
    return () => {
      done?.();
      word.run(false);
      word.dispose();
    };
  }, [drawn, still]);

  return (
    <div className={className}>
      <div className="relative" data-drawn={drawn || undefined}>
        <svg ref={box} viewBox="0 0 300 76" width="100%" className="block overflow-visible" aria-hidden="true">
          <defs>
            <radialGradient ref={glow} id={`${id}-glow`} gradientUnits="userSpaceOnUse" r="50" cx="150" cy="37">
              <stop offset="0%" />
              <stop offset="45%" stopOpacity="0.75" />
              <stop offset="100%" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* The whole area answers to the cursor, not just the lines */}
          <rect width="300" height="76" fill="transparent" />
          <path ref={line} className="[stroke-width:1] md:[stroke-width:0.4]" fill="none" stroke="#9A3A98" strokeLinejoin="round" />
          <path ref={lit} fill="none" stroke={`url(#${id}-glow)`} strokeWidth="0.9" strokeLinejoin="round" style={{ opacity: 0 }} />
        </svg>
        {children}
      </div>
    </div>
  );
};

export const FooterBackgroundGradient = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-0"
    style={{ background: "radial-gradient(125% 125% at 50% 10%, transparent 50%, rgba(140, 41, 129, 0.34) 100%)" }}
  />
);
