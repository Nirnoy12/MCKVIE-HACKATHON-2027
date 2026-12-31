"use client";
// Adapted from "Hover Footer" by @mdafsarx on 21st.dev.
import { useId, useState, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/utils";

/** Giant outlined word that draws itself, and lights up under the cursor. */
export const TextHoverEffect = ({
  text,
  duration = 0.15,
  className,
}: {
  text: string;
  duration?: number;
  className?: string;
}) => {
  const id = useId().replace(/:/g, "");
  const still = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState({ cx: "50%", cy: "50%" });

  const follow = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setSpot({
      cx: `${((e.clientX - box.left) / box.width) * 100}%`,
      cy: `${((e.clientY - box.top) / box.height) * 100}%`,
    });
  };
  const word = {
    x: "50%",
    y: "50%",
    textAnchor: "middle" as const,
    dominantBaseline: "middle" as const,
    className: "fill-transparent font-[helvetica] text-7xl font-bold",
  };

  return (
    <svg
      viewBox="0 0 300 76"
      width="100%"
      xmlns="http://www.w3.org/2000/svg"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={follow}
      className={cn("block select-none uppercase", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-ink`} gradientUnits="userSpaceOnUse" x1="0" x2="300" y1="0" y2="0">
          <stop offset="0%" stopColor="#B58CFF" />
          <stop offset="35%" stopColor="#B5367A" />
          <stop offset="70%" stopColor="#DE4968" />
          <stop offset="100%" stopColor="#FE9F6D" />
        </linearGradient>
        <motion.radialGradient
          id={`${id}-spot`}
          gradientUnits="userSpaceOnUse"
          r="22%"
          initial={{ cx: "50%", cy: "50%" }}
          animate={spot}
          transition={{ duration: still ? 0 : duration, ease: "easeOut" }}
        >
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </motion.radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="100%" height="100%" fill={`url(#${id}-spot)`} />
        </mask>
      </defs>
      <motion.text
        {...word}
        stroke="#8C2981"
        strokeOpacity={0.9}
        strokeWidth="0.35"
        strokeDasharray={1000}
        initial={{ strokeDashoffset: still ? 0 : 1000 }}
        whileInView={{ strokeDashoffset: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 4, ease: "easeInOut" }}
      >
        {text}
      </motion.text>
      <text
        {...word}
        stroke={`url(#${id}-ink)`}
        strokeWidth="0.8"
        mask={`url(#${id}-mask)`}
        style={{ opacity: hovered ? 1 : 0, transition: "opacity 0.3s" }}
      >
        {text}
      </text>
    </svg>
  );
};

export const FooterBackgroundGradient = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-0"
    style={{ background: "radial-gradient(125% 125% at 50% 10%, transparent 50%, rgba(140, 41, 129, 0.34) 100%)" }}
  />
);
