import React from 'react';

/**
 * Light futuristic Aero-HUD atmospheric backdrop: cryo-pearl alabaster base,
 * cyan/azure refraction blooms, and precision architectural circuit linework.
 */
export const HeroBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Luminous pearl-platinum to whisper-ice gradient behind the character */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(64% 82% at 76% 48%, #E6ECF5 0%, #F0F3F8 46%, #F6F7F9 100%)',
        }}
      />

      {/* Crisp ceramic white wash keeping Hero typography razor-sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 72% at 22% 48%, rgba(255, 255, 255, 0.96) 0%, rgba(246, 247, 249, 0.55) 56%, rgba(246, 247, 249, 0) 100%)',
        }}
      />

      {/* Subtle dual-temperature cobalt & warm solar-gold halo behind character */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(36% 48% at 74% 38%, rgba(37, 99, 235, 0.1) 0%, transparent 68%), radial-gradient(30% 42% at 80% 62%, rgba(245, 158, 11, 0.08) 0%, transparent 70%)',
        }}
      />

      {/* Precision aero micro-grid */}
      <div
        className="absolute inset-0 opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          maskImage: 'radial-gradient(ellipse at center, #000 35%, transparent 90%)',
        }}
      />

      {/* Futuristic circuit framing linework — left edge */}
      <svg
        className="absolute left-0 bottom-0 h-[56%] w-[14%] opacity-55"
        viewBox="0 0 220 500"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 160 L58 218 L58 410 L132 484 L132 500"
          stroke="#CBD5E1"
          strokeWidth="1.4"
        />
        <path
          d="M0 185 L44 229 L44 430 L110 496"
          stroke="#2563EB"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <path
          d="M0 320 L84 404 L84 500"
          stroke="#D97706"
          strokeOpacity="0.28"
          strokeWidth="2.0"
        />
        <circle cx="58" cy="218" r="2.8" fill="#D97706" fillOpacity="0.7" />
        <circle cx="44" cy="229" r="2.4" fill="#2563EB" fillOpacity="0.85" />
      </svg>

      {/* Futuristic circuit framing linework — right edge */}
      <svg
        className="absolute right-0 top-[6%] h-[78%] w-[12%] opacity-55"
        viewBox="0 0 200 720"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M196 40 L166 70 L166 250 L144 272 L144 470 L168 494 L168 720"
          stroke="#CBD5E1"
          strokeWidth="1.4"
        />
        <path
          d="M180 86 L180 280 L158 302 L158 462 L188 492 L188 680"
          stroke="#D97706"
          strokeOpacity="0.3"
          strokeWidth="1.2"
        />
        <path
          d="M200 180 L176 204 L176 340"
          stroke="#2563EB"
          strokeOpacity="0.32"
          strokeWidth="1.6"
        />
        <circle cx="144" cy="272" r="2.8" fill="#2563EB" fillOpacity="0.85" />
        <circle cx="168" cy="494" r="2.8" fill="#D97706" fillOpacity="0.7" />
      </svg>
    </div>
  );
};
