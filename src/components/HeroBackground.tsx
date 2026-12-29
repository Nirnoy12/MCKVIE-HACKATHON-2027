import React from 'react';

/**
 * Independent atmospheric background layer with 60-30-10 warm alabaster/sandstone
 * lighting, subtle Next-Gen AI teal-slate & copper circuit linework, and tactile grain.
 */
export const HeroBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Warm sandstone stage behind the character */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(64% 82% at 76% 48%, #CCB199 0%, #DFCCB6 46%, #EFE4D3 100%)',
        }}
      />

      {/* Crisp alabaster wash keeping Hero typography high-contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 72% at 22% 48%, rgba(250, 246, 238, 0.94) 0%, rgba(239, 228, 211, 0.45) 56%, rgba(239, 228, 211, 0) 100%)',
        }}
      />

      {/* Complementary Next-Gen AI teal-mist accent glow behind character goggles */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(34% 46% at 76% 36%, rgba(31, 122, 140, 0.08) 0%, rgba(31, 122, 140, 0) 70%)',
        }}
      />

      {/* Soft clay edge vignette on far right */}
      <div
        className="absolute inset-y-0 right-0 w-[38%]"
        style={{
          background:
            'linear-gradient(90deg, rgba(201, 174, 150, 0) 0%, rgba(183, 101, 73, 0.08) 65%, rgba(169, 109, 88, 0.14) 100%)',
        }}
      />

      {/* Subtle architectural / neural circuit framing linework — left edge */}
      <svg
        className="absolute left-0 bottom-0 h-[56%] w-[14%] opacity-55"
        viewBox="0 0 220 500"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 160 L58 218 L58 410 L132 484 L132 500"
          stroke="#C2A58C"
          strokeWidth="1.25"
        />
        <path
          d="M0 185 L44 229 L44 430 L110 496"
          stroke="#1F7A8C"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <path
          d="M0 320 L84 404 L84 500"
          stroke="#C8B097"
          strokeWidth="2.2"
          opacity="0.45"
        />
        <circle cx="58" cy="218" r="2.5" fill="#B76549" fillOpacity="0.6" />
        <circle cx="44" cy="229" r="2" fill="#1F7A8C" fillOpacity="0.55" />
      </svg>

      {/* Subtle architectural / neural circuit framing linework — right edge */}
      <svg
        className="absolute right-0 top-[6%] h-[78%] w-[12%] opacity-55"
        viewBox="0 0 200 720"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M196 40 L166 70 L166 250 L144 272 L144 470 L168 494 L168 720"
          stroke="#C2A58C"
          strokeWidth="1.2"
        />
        <path
          d="M180 86 L180 280 L158 302 L158 462 L188 492 L188 680"
          stroke="#1F7A8C"
          strokeOpacity="0.26"
          strokeWidth="1"
        />
        <path
          d="M200 180 L176 204 L176 340"
          stroke="#B76549"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <circle cx="144" cy="272" r="2.4" fill="#1F7A8C" fillOpacity="0.55" />
        <circle cx="168" cy="494" r="2.4" fill="#B76549" fillOpacity="0.55" />
      </svg>

      {/* Very fine tactile parchment grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.8'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
};
