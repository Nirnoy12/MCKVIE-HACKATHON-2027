import React from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

const SPRING = { stiffness: 110, damping: 28, restDelta: 0.001 };

/**
 * The hero copy leaves in layers as you scroll: the heading fastest, the rest trailing it,
 * and returns in the same order on the way back up.
 */
export const HeroLayer: React.FC<{ depth: number; still: boolean; children: React.ReactNode }> = ({ depth, still, children }) => {
  const { scrollY } = useScroll();
  const progress = useSpring(scrollY, SPRING);
  const y = useTransform(progress, [0, 700], [0, -140 * depth]);
  const x = useTransform(progress, [0, 700], [0, -90 * depth]);
  const opacity = useTransform(progress, [120, 560], [1, 0]);
  return (
    <div>
      {still ? children : <motion.div style={{ x, y, opacity }}>{children}</motion.div>}
    </div>
  );
};
