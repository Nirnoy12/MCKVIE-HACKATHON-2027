import React from 'react';

/**
 * Independent atmospheric background layer matching the warm cream parchment
 * lighting and subtle geometric framing lines of the reference design.
 */
export const HeroBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Base warm parchment gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(65% 75% at 74% 52%, #f8f1e4 0%, #f1e6d5 46%, #e9d9c4 100%)',
        }}
      />

      {/* Left-side brighter airy daylight wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 72% at 22% 48%, rgba(251, 248, 241, 0.92) 0%, rgba(246, 241, 231, 0.55) 55%, rgba(246, 241, 231, 0) 100%)',
        }}
      />

      {/* Warm sandstone edge vignette on far right */}
      <div
        className="absolute inset-y-0 right-0 w-[38%]"
        style={{
          background:
            'linear-gradient(90deg, rgba(232, 213, 191, 0) 0%, rgba(229, 208, 184, 0.42) 65%, rgba(224, 200, 173, 0.62) 100%)',
        }}
      />

      {/* Subtle architectural / circuit framing linework — left edge */}
      <svg
        className="absolute left-0 bottom-0 h-[56%] w-[14%] opacity-45"
        viewBox="0 0 220 500"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 160 L58 218 L58 410 L132 484 L132 500"
          stroke="#ccb59e"
          strokeWidth="1.25"
        />
        <path
          d="M0 185 L44 229 L44 430 L110 496"
          stroke="#d7c3ae"
          strokeWidth="1"
        />
        <path
          d="M0 320 L84 404 L84 500"
          stroke="#c8b097"
          strokeWidth="2.2"
          opacity="0.45"
        />
        <circle cx="58" cy="218" r="2.2" fill="#c7b099" />
      </svg>

      {/* Subtle architectural / circuit framing linework — right edge */}
      <svg
        className="absolute right-0 top-[6%] h-[78%] w-[12%] opacity-50"
        viewBox="0 0 200 720"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M196 40 L166 70 L166 250 L144 272 L144 470 L168 494 L168 720"
          stroke="#cbb49c"
          strokeWidth="1.2"
        />
        <path
          d="M180 86 L180 280 L158 302 L158 462 L188 492 L188 680"
          stroke="#d7c2ac"
          strokeWidth="1"
        />
        <path
          d="M200 180 L176 204 L176 340"
          stroke="#c5ad95"
          strokeWidth="1.5"
          opacity="0.5"
        />
        <circle cx="144" cy="272" r="2" fill="#c5ad95" />
        <circle cx="168" cy="494" r="2" fill="#c5ad95" />
      </svg>

      {/* Subtle bottom-left corner soft bevel accent */}
      <svg
        className="absolute left-0 top-[24%] h-[28%] w-[8%] opacity-30"
        viewBox="0 0 120 260"
        fill="none"
        preserveAspectRatio="none"
      >
        <path d="M0 0 L42 42 L42 200 L0 242" stroke="#cbb59e" strokeWidth="1" />
      </svg>

      {/* Very fine tactile parchment grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.8'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
};
