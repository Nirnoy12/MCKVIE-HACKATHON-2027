import React from 'react';

/**
 * Independent layered 3D beveled travertine pedestal with frosted clear-glass
 * top plate, dual circular light emitters, delicate upward light shafts, and
 * soft grounded contact shadow beneath the particle character's sneakers.
 */
interface HeroPedestalProps {
  /** Ref passed to the contact shadow SVG group for zero-rerender cursor tracking */
  shadowRef?: React.RefObject<SVGGElement>;
}

export const HeroPedestal: React.FC<HeroPedestalProps> = ({ shadowRef }) => {

  return (
    <div
      className="pointer-events-none select-none relative w-full h-full"
      aria-hidden="true"
    >
      {/* Back soft atmospheric radial glow behind character */}
      <div
        className="absolute left-1/2 bottom-[14%] -translate-x-1/2 w-[92%] aspect-square rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 250, 238, 0.72) 0%, rgba(250, 238, 218, 0.32) 45%, rgba(250, 238, 218, 0) 72%)',
        }}
      />

      {/* Subtle upward light cones emitted from the two circular pedestal ports */}
      <svg
        className="absolute left-1/2 bottom-[24%] -translate-x-1/2 w-[90%] h-[52%] overflow-visible"
        viewBox="0 0 440 230"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="beam-left" x1="100" y1="215" x2="18" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.88" />
            <stop offset="38%" stopColor="#faedd8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#faedd8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beam-right" x1="340" y1="215" x2="422" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.88" />
            <stop offset="38%" stopColor="#faedd8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#faedd8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beam-edge" x1="0" y1="215" x2="0" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fffdf8" stopOpacity="0" />
          </linearGradient>
          <filter id="beam-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* Left & Right soft upward beams flanking the sneakers */}
        <g filter="url(#beam-blur)" className="animate-[pulse_5.5s_ease-in-out_infinite]">
          <polygon points="62,218 124,218 56,4 0,20" fill="url(#beam-left)" opacity="1" />
          <polygon points="316,218 378,218 440,20 384,4" fill="url(#beam-right)" opacity="1" />
        </g>

        {/* Crisp inner diagonal light edges */}
        <line x1="68" y1="218" x2="22" y2="26" stroke="#ffffff" strokeWidth="1.6" opacity="0.72" />
        <line x1="118" y1="218" x2="76" y2="34" stroke="#ffffff" strokeWidth="1.1" opacity="0.5" />
        <line x1="322" y1="218" x2="364" y2="34" stroke="#ffffff" strokeWidth="1.1" opacity="0.5" />
        <line x1="372" y1="218" x2="418" y2="26" stroke="#ffffff" strokeWidth="1.6" opacity="0.72" />
      </svg>

      {/* Beveled Travertine Pedestal + Frosted Glass Top Slab */}
      <svg
        className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[84%] max-w-[465px] h-auto"
        viewBox="0 0 460 128"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          {/* Travertine stone subtle procedural veining */}
          <filter id="travertine-tex" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.025 0.08"
              numOctaves="4"
              seed="14"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.78  0 0 0 0 0.69  0 0 0 0 0.58  0 0 0 0.22 0"
              in="noise"
              result="tinted"
            />
            <feComposite in="tinted" in2="SourceGraphic" operator="atop" />
          </filter>

          <linearGradient id="ped-front" x1="0" y1="48" x2="0" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d8c6b0" />
            <stop offset="18%" stopColor="#e5d6c3" />
            <stop offset="100%" stopColor="#ccb69b" />
          </linearGradient>

          <linearGradient id="ped-side-shade" x1="0" y1="0" x2="460" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b99e83" stopOpacity="0.52" />
            <stop offset="10%" stopColor="#f3e9da" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="90%" stopColor="#c5aa8f" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#a98e72" stopOpacity="0.48" />
          </linearGradient>

          <linearGradient id="ped-top" x1="0" y1="8" x2="0" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e9ddd0" stopOpacity="0.96" />
            <stop offset="55%" stopColor="#f2e7d9" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#d9c6b2" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="glass-slab-top" x1="56" y1="12" x2="404" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f7eee3" stopOpacity="0.88" />
            <stop offset="28%" stopColor="#efe4d7" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#faf3ea" stopOpacity="0.86" />
            <stop offset="78%" stopColor="#e6d6c5" stopOpacity="0.74" />
            <stop offset="100%" stopColor="#f4eadf" stopOpacity="0.9" />
          </linearGradient>

          <linearGradient id="glass-rim-front" x1="52" y1="54" x2="408" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a88f79" stopOpacity="0.82" />
            <stop offset="14%" stopColor="#e4d6c9" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#fffaf3" stopOpacity="0.95" />
            <stop offset="86%" stopColor="#cbb8a8" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#9e8570" stopOpacity="0.78" />
          </linearGradient>

          <radialGradient id="port-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffcf5" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#f5e6d2" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#e3cfb8" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="foot-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#463324" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#5d4532" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#5d4532" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft ambient pedestal drop shadow on floor */}
        <ellipse cx="230" cy="126" rx="224" ry="8" fill="#6b513b" opacity="0.18" />

        {/* Travertine base front vertical block */}
        <path
          d="M16 62 Q16 50 38 48 L422 48 Q444 50 444 62 L444 128 L16 128 Z"
          fill="url(#ped-front)"
          filter="url(#travertine-tex)"
        />
        {/* Cylindrical bevel lighting on front corners */}
        <path
          d="M16 62 Q16 50 38 48 L422 48 Q444 50 444 62 L444 128 L16 128 Z"
          fill="url(#ped-side-shade)"
        />
        {/* Subtle stone vein lines */}
        <path d="M98 66 Q112 88 122 128" stroke="#b69d81" strokeWidth="0.9" opacity="0.42" />
        <path d="M138 66 Q142 98 148 128" stroke="#bca48a" strokeWidth="0.65" opacity="0.32" />
        <path d="M312 68 Q304 94 318 128" stroke="#b89f85" strokeWidth="0.85" opacity="0.38" />
        <path d="M368 65 Q380 92 374 128" stroke="#b1977b" strokeWidth="0.8" opacity="0.32" />

        {/* Travertine top beveled surface */}
        <path
          d="M18 58 Q18 50 36 44 L86 12 Q96 8 112 8 L348 8 Q364 8 374 12 L424 44 Q442 50 442 58 Q442 66 420 67 L40 67 Q18 66 18 58 Z"
          fill="url(#ped-top)"
        />
        {/* Crisp top bevel specular highlight */}
        <path
          d="M36 65 L424 65"
          stroke="rgba(255,250,242,0.72)"
          strokeWidth="1.2"
        />

        {/* Frosted glass top slab — extruded edge thickness */}
        <path
          d="M46 47 L46 53 Q46 59 64 59 L396 59 Q414 59 414 53 L414 47 Z"
          fill="url(#glass-rim-front)"
        />
        {/* Frosted glass top face */}
        <path
          d="M47 46 Q47 42 58 38 L94 12 Q101 8 114 8 L346 8 Q359 8 366 12 L402 38 Q413 42 413 46 Q413 53 396 53 L64 53 Q47 53 47 46 Z"
          fill="url(#glass-slab-top)"
          stroke="rgba(255,252,247,0.88)"
          strokeWidth="1.35"
        />
        {/* Outer subtle dark refractive lip */}
        <path
          d="M47 46 Q47 53 64 53 L396 53 Q413 53 413 46"
          stroke="rgba(128,104,88,0.38)"
          strokeWidth="0.9"
          fill="none"
        />

        {/* Two circular light emitter rings on frosted glass */}
        <g opacity="0.96">
          <ellipse cx="96" cy="40" rx="34" ry="8.5" fill="url(#port-glow)" />
          <ellipse cx="96" cy="40" rx="28" ry="6.8" stroke="rgba(255,252,244,0.88)" strokeWidth="1.25" fill="none" />
          <ellipse cx="364" cy="40" rx="34" ry="8.5" fill="url(#port-glow)" />
          <ellipse cx="364" cy="40" rx="28" ry="6.8" stroke="rgba(255,252,244,0.88)" strokeWidth="1.25" fill="none" />
        </g>

        {/* Subtle grounded contact shadows directly under the particle sneakers */}
        <g ref={shadowRef}>
          <ellipse cx="182" cy="41" rx="42" ry="9" fill="url(#foot-shadow)" />
          <ellipse cx="278" cy="41" rx="42" ry="9" fill="url(#foot-shadow)" />
        </g>
      </svg>
    </div>
  );
};
