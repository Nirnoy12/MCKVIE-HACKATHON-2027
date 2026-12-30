import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2, Sparkles, Check, ArrowRight,
  Users, School, Globe2, Clock, Mail, Phone, Crown,
  Target, Rocket, Handshake, Quote, ShieldCheck, Clock3, FileDown, Copy,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';

gsap.registerPlugin(ScrollTrigger);

const GENERAL_EMAIL = 'gdgoc@mckvie.edu.in';

const CONTACTS = [
  { name: 'Debayan Ghosh', phone: '+91 6291 873010' },
  { name: 'Indrajit Biswas', phone: '+91 8617204007' },
  { name: 'Prasun Kumar Ghosh', phone: '+91 8327644478' },
  { name: 'Ankush Raj Saha', phone: '+91 7003897566' },
];

const METRICS = [
  { icon: Users, stat: '400+', label: 'Expected participants' },
  { icon: Building2, stat: '200', label: 'Participating teams' },
  { icon: School, stat: '50+', label: 'Colleges represented', note: 'previous edition' },
  { icon: Globe2, stat: '100+', label: 'Participants outside MCKVIE', note: 'previous edition' },
  { icon: Clock, stat: '12 hrs', label: 'Continuous hacking', note: 'previous edition' },
];

const TRUST_SIGNALS = [
  { icon: ShieldCheck, label: 'Confirmed by the organizing committee' },
  { icon: Clock3, label: 'Response within ~1 business day' },
  { icon: Users, label: '50+ colleges reached last edition' },
];

const REASONS = [
  {
    icon: Target,
    title: 'Connect with emerging talent',
    copy: 'Reach 400+ student developers and problem-solvers who are actively building, not just attending.',
  },
  {
    icon: Rocket,
    title: 'Engage the developer community',
    copy: 'Get your brand in front of aspiring tech professionals from 50+ colleges across the region.',
  },
  {
    icon: Handshake,
    title: 'Be part of the ecosystem',
    copy: 'Support an environment built on innovation, collaboration and meaningful impact for students.',
  },
];

interface PastEntry {
  id: string;
  name: string;
  tagline: string;
  logo?: any;
  /** Visual scale boost for logos that render visually smaller than others at the same box height. */
  boost?: number;
}

const PAST_SPONSORS: PastEntry[] = [
  { id: 'time', name: 'T.I.M.E.', tagline: 'Management & test-prep education partner.', logo: ASSETS.logoTime },
  { id: 'imperial', name: 'Imperial Overseas Educational Consultants', tagline: 'Study-abroad consultancy connecting students to global universities.', logo: ASSETS.logoImperial, boost: 1.22 },
  { id: 'iete', name: 'IETE', tagline: "India's premier professional body for electronics & telecom engineers.", logo: ASSETS.logoIete, boost: 1.2 },
  { id: 'perplexity', name: 'Perplexity', tagline: 'AI-powered answer engine, supporting student innovation.', logo: ASSETS.logoPerplexity, boost: 1.35 },
  { id: 'kompath', name: 'Kompath Printing House', tagline: 'Print & branding partner for banners, posters and merchandise.', logo: ASSETS.logoKompath },
  { id: 'ktech', name: 'K-Tech', tagline: 'Technical training and skill-development partner.', logo: ASSETS.logoKtech },
];

const PAST_PARTNERS: PastEntry[] = [
  { id: 'gdg-tms', name: 'GDG on Campus · Techno Main Salt Lake', tagline: 'Student-led developer community.', logo: ASSETS.logoGdgTms, boost: 1.18 },
  { id: 'gdg-rcc', name: 'GDG · RCC Institute of Information Technology', tagline: 'Collaborating on technical sessions and hackathons.', logo: ASSETS.logoGdgRcc, boost: 1.2 },
  { id: 'gdg-mckvie', name: 'GDG on Campus · MCKV Institute of Engineering', tagline: 'Our own campus chapter — co-hosts of MCKVIE Hackathon.', logo: ASSETS.logoGdgMckvie },
  { id: 'gdg-aot', name: 'GDG on Campus · Academy of Technology', tagline: 'Student developer community partner.', logo: ASSETS.logoGdgAot, boost: 1.18 },
  { id: 'gdg-iem', name: 'GDG on Campus · Institute of Engineering & Management', tagline: 'Collaborative campus tech community.', logo: ASSETS.logoGdgIem, boost: 1.18 },
  { id: 'gdg-stcet', name: "GDG on Campus · St. Thomas' College of Engineering & Technology", tagline: 'Student developer community, Kolkata.', logo: ASSETS.logoGdgStcet, boost: 1.18 },
];

interface TierData {
  slug: string;
  name: string;
  highlight?: boolean;
  benefits: string[];
}

const TIERS: TierData[] = [
  {
    slug: 'title',
    name: 'Title Package',
    highlight: true,
    benefits: [
      'Logo on front of Hackathon T-shirt',
      'Logo above event title on all posters & banners',
      'Free stall at the venue',
      'Publicity via seminars (2 days, 350 students)*',
      "Domain-specific students' database",
      'All lower-tier benefits included',
    ],
  },
  {
    slug: 'diamond',
    name: 'Diamond Package',
    benefits: [
      'Logo on front of Hackathon T-shirt',
      'Exclusive "Presented by" tag',
      'Branding on certificates, lanyards & kits',
      'Dedicated social media ad campaign',
      'Placement-cell recruitment collaboration',
      'VIP invite to judging panel / keynote',
      'All lower-tier benefits included',
    ],
  },
  {
    slug: 'gold',
    name: 'Gold Package',
    benefits: [
      'Exclusive "Presented by" tag',
      'Branding on certificates, lanyards & kits',
      'Dedicated social media ad campaign',
      'Placement-cell recruitment collaboration',
      'VIP invite to judging panel / keynote',
      'All lower-tier benefits included',
    ],
  },
  {
    slug: 'silver',
    name: 'Silver Package',
    benefits: [
      'Exclusive "In association with" title',
      'Premium, larger logo placement',
      'Ads on official social handles',
      'Promotional booth at the event',
      'Stage acknowledgment at ceremonies',
      '2-3 social media shoutouts',
      'All lower-tier benefits included',
    ],
  },
  {
    slug: 'bronze',
    name: 'Bronze Package',
    benefits: [
      'Exclusive "Brought to you by" tag',
      'Logo featured on event website',
      'Right to distribute merchandise',
      'Direct access to participants & top performers',
      'All custom-tier benefits included',
    ],
  },
];

const CUSTOM_TIERS = [
  { label: 'Tier A', benefit: 'Logo on posters & digital materials, session recognition' },
  { label: 'Tier B', benefit: 'Logo on social creatives & banners, flyer distribution' },
  { label: 'Tier C', benefit: 'Social media shoutout + closing ceremony recognition' },
];

/* ============================================================
   BIDIRECTIONAL SCROLL REVEAL — GSAP ScrollTrigger, same engine
   as the Home page. toggleActions "play reverse play reverse"
   means it plays forward on the way down AND reverses on the
   way back up.
   ============================================================ */
type RevealVariant = 'up' | 'left' | 'right' | 'scale';

const Reveal: React.FC<{
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}> = ({ children, variant = 'up', delay = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const from: gsap.TweenVars =
      variant === 'left' ? { x: -46, opacity: 0 }
      : variant === 'right' ? { x: 46, opacity: 0 }
      : variant === 'scale' ? { scale: 0.93, opacity: 0 }
      : { y: 38, opacity: 0 };

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        from,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.92,
          delay: delay * 0.085,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    });
    return () => ctx.revert();
  }, [variant, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

/** Headline with a left-to-right "ink reveal" sweep, tied to bidirectional scroll trigger. */
const SweepHeading: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const ink = inkRef.current;
    if (!wrap || !ink) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(ink, { width: '100%' });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ink,
        { width: '0%' },
        {
          width: '100%',
          duration: 1.35,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            end: 'bottom 15%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className={`relative inline-block ${className}`}>
      <span aria-hidden className="text-[#CBD5E1]">{children}</span>
      <span ref={inkRef} className="absolute inset-0 overflow-hidden whitespace-nowrap text-[#0B0F19]" style={{ width: 0 }}>
        {children}
      </span>
    </div>
  );
};

/** Cursor-spotlight tracker */
const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[380ms] group-hover:opacity-100";
const spotlightStyle = {
  background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.9), rgba(37,99,235,0.05) 48%, transparent 74%)',
};

/** Glass card — crisp porcelain glass with 3-layer optical shadow elevation. */
const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white/95 backdrop-blur-xl shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_14px_32px_-10px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF,inset_0_-1px_0_rgba(15,23,42,0.04)] transition-[border-color,box-shadow,background-color,transform] duration-[380ms] hover:border-[#2563EB]/40 hover:bg-white hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_26px_54px_-14px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF]';

/* ============================================================
   POND RIPPLE — polarity-aware expanding ripple from click point.
   Dark buttons get a soft translucent white ripple; light buttons
   get a subtle cool cobalt ripple. Slowed ~18% for a calmer feel.
   ============================================================ */
const addRipple = (e: React.MouseEvent<HTMLElement>, tone: 'light' | 'dark' = 'dark') => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2.2;
  const span = document.createElement('span');
  Object.assign(span.style, {
    position: 'absolute',
    left: `${e.clientX - rect.left - size / 2}px`,
    top: `${e.clientY - rect.top - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '9999px',
    background: tone === 'light' ? 'rgba(37, 99, 235, 0.14)' : 'rgba(255, 255, 255, 0.34)',
    pointerEvents: 'none',
    transform: 'scale(0)',
    opacity: '1',
    zIndex: '0',
    transition: 'transform 0.78s cubic-bezier(0.16,1,0.3,1), opacity 0.78s ease-out',
  } as CSSStyleDeclaration);
  const computed = window.getComputedStyle(el);
  if (computed.position === 'static') el.style.position = 'relative';
  el.style.overflow = 'hidden';
  el.appendChild(span);
  requestAnimationFrame(() => {
    span.style.transform = 'scale(1)';
    span.style.opacity = '0';
  });
  window.setTimeout(() => span.remove(), 820);
};

/* ============================================================
   MAGNETIC BUTTON — weighted pull toward cursor, softened &
   slowed ~18% so it glides like brushed aluminum.
   ============================================================ */
const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({
  children,
  strength = 10,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.48, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.48, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const relX = e.clientX - (r.left + r.width / 2);
      const relY = e.clientY - (r.top + r.height / 2);
      x((relX / r.width) * strength);
      y((relY / r.height) * strength);
    };
    const onLeave = () => {
      x(0);
      y(0);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </div>
  );
};

/* ============================================================
   VELOCITY TILT — 3D optical glass tilt with a subtle specular
   sheen that tracks the pointer across the surface.
   ============================================================ */
const TiltCard: React.FC<{ children: React.ReactNode; className?: string; max?: number }> = ({
  children,
  className = '',
  max = 6,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const glare = glareRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(el, { transformPerspective: 800 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.56, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.56, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * max);
      ry(px * max);
      if (glare) {
        glare.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        glare.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
        glare.style.opacity = '1';
      }
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      if (glare) glare.style.opacity = '0';
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`relative will-change-transform ${className}`} style={{ transformStyle: 'preserve-3d' }}>
      {children}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500"
        style={{
          opacity: 0,
          background: 'radial-gradient(200px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.42), transparent 68%)',
        }}
      />
    </div>
  );
};

/* ============================================================
   BUTTON → PROGRESS + LOADING SHIMMER — redirect buttons sweep
   a subtle diagonal sheen on hover, then fill a smooth progress
   bar + bottom Cobalt hairline before navigating.
   ============================================================ */
const ProgressLink: React.FC<{
  to: string;
  className?: string;
  tone?: 'light' | 'dark';
  children: React.ReactNode;
}> = ({ to, className = '', tone = 'light', children }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const fillRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (loading) return;
    addRipple(e, tone);
    setLoading(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !fillRef.current) {
      navigate(to);
      return;
    }
    if (lineRef.current) {
      gsap.fromTo(lineRef.current, { width: '0%' }, { width: '100%', duration: 0.74, ease: 'power2.inOut' });
    }
    gsap.fromTo(
      fillRef.current,
      { width: '0%' },
      { width: '100%', duration: 0.74, ease: 'power2.inOut', onComplete: () => navigate(to) }
    );
  };

  return (
    <button type="button" onClick={handleClick} className={`shimmer-btn relative overflow-hidden ${className}`}>
      <span
        ref={fillRef}
        className={`absolute inset-y-0 left-0 z-[1] ${tone === 'dark' ? 'bg-white/15' : 'bg-[#2563EB]/10'}`}
        style={{ width: 0 }}
        aria-hidden="true"
      />
      <span
        ref={lineRef}
        className={`absolute bottom-0 left-0 h-[2px] z-[2] ${tone === 'dark' ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'}`}
        style={{ width: 0 }}
        aria-hidden="true"
      />
      <span className="relative z-[3] inline-flex items-center justify-center gap-1.5">
        {loading ? (
          <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />
        ) : (
          children
        )}
      </span>
    </button>
  );
};

/* ============================================================
   REUSABLE: recessed brushed-platinum architectural frame
   (subtle skeuomorphic bevel + machined corner rivets)
   ============================================================ */
const SectionFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div
    className={`relative rounded-[26px] border border-[#DCE1EA] bg-[#EEF1F6]/85 backdrop-blur-xl p-5 sm:p-7 overflow-hidden shadow-[inset_0_2px_7px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(255,255,255,0.85),0_16px_40px_-26px_rgba(15,23,42,0.12)] ${className}`}
    style={{
      backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1.4px)',
      backgroundSize: '16px 16px',
    }}
  >
    <span className="absolute top-3.5 left-3.5 w-2 h-2 rounded-full bg-[#2563EB]/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_1px_2px_rgba(15,23,42,0.25)]" />
    <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-[#D97706]/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_1px_2px_rgba(15,23,42,0.25)]" />
    <span className="absolute bottom-3.5 left-3.5 w-2 h-2 rounded-full bg-[#D97706]/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_1px_2px_rgba(15,23,42,0.25)]" />
    <span className="absolute bottom-3.5 right-3.5 w-2 h-2 rounded-full bg-[#2563EB]/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_1px_2px_rgba(15,23,42,0.25)]" />
    <div className="relative z-10">{children}</div>
  </div>
);

/** Large faint watermark number behind a section heading — editorial-style visual hierarchy. */
const SectionWatermark: React.FC<{ n: string }> = ({ n }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none select-none absolute -top-6 sm:-top-10 left-1/2 -translate-x-1/2 font-['Bricolage_Grotesque'] font-extrabold text-[#0F172A]/[0.045] text-[6rem] sm:text-[9rem] leading-none"
  >
    {n}
  </span>
);

/* ============================================================
   REUSABLE: logo-only grid card — glass surface, skeleton
   handoff shimmer, velocity tilt + subtle partner name caption
   on hover.
   ============================================================ */
const GridLogoCard: React.FC<{ entry: PastEntry; index: number }> = ({ entry, index }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <TiltCard max={5}>
      <div
        onMouseMove={handleCardSpot}
        className={`group ${GLASS} h-28 sm:h-32 flex flex-col items-center justify-center p-5 hover:-translate-y-1.5`}
      >
        <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
        <span className="pointer-events-none absolute top-2.5 right-3 font-['JetBrains_Mono'] text-[10px] font-semibold text-[#94A3B8] opacity-0 transition-opacity duration-300 group-hover:opacity-100 tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </span>
        {entry.logo ? (
          <>
            {!loaded && (
              <div
                className="absolute inset-4 rounded-md bg-[length:200%_100%]"
                style={{
                  backgroundImage: 'linear-gradient(90deg, rgba(226,230,238,0.45) 25%, rgba(255,255,255,0.92) 50%, rgba(226,230,238,0.45) 75%)',
                  animation: 'skeleton-shimmer 1.75s ease-in-out infinite',
                }}
                aria-hidden="true"
              />
            )}
            <img
              src={entry.logo}
              alt={`${entry.name} logo`}
              onLoad={() => setLoaded(true)}
              className={`relative max-h-14 sm:max-h-[74px] max-w-[82%] object-contain transition-all duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.05] ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.95]'}`}
              style={entry.boost ? { transform: `scale(${entry.boost})` } : undefined}
              loading="lazy"
            />
          </>
        ) : (
          <span className="relative text-sm font-semibold text-[#0B0F19] text-center px-2">{entry.name}</span>
        )}
        <span className="pointer-events-none absolute inset-x-2.5 bottom-2 truncate text-center text-[10px] font-medium text-[#475569] opacity-0 translate-y-1.5 transition-all duration-[380ms] ease-out group-hover:opacity-100 group-hover:translate-y-0">
          {entry.name}
        </span>
      </div>
    </TiltCard>
  );
};

/* ============================================================
   STAGGERED LOGO GRID — one single ScrollTrigger coordinates
   every card so Past Sponsors & Partners appear cleanly
   one by one in a calm, deliberate wave.
   ============================================================ */
const StaggeredLogoGrid: React.FC<{ entries: PastEntry[] }> = ({ entries }) => {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = Array.from(grid.querySelectorAll<HTMLElement>('[data-logo-item]'));
    if (!items.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { y: 30, scale: 0.94, opacity: 0, filter: 'blur(6px)' },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.82,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, grid);
    return () => ctx.revert();
  }, [entries]);

  return (
    <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
      {entries.map((entry, i) => (
        <div key={entry.id} data-logo-item className="will-change-transform">
          <GridLogoCard entry={entry} index={i} />
        </div>
      ))}
    </div>
  );
};

/**
 * Count-up for the metric numbers — fires once when the number scrolls into view.
 * Deliberately uses its own IntersectionObserver instead of ScrollTrigger: ScrollTrigger
 * caches trigger positions at creation time, and images/logos loading further down the
 * page can shift things enough that the cached position goes stale, making the count
 * appear to "already be done" by the time it's visible. IntersectionObserver re-checks
 * the real, current position on every scroll tick, so it isn't affected by that at all.
 */
const CountUpStat: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const match = value.match(/^([^\d]*)(\d+)(.*)$/);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!match || reduced) {
      el.textContent = value;
      return;
    }
    const [, prefix, numStr, suffix] = match;
    const target = parseInt(numStr, 10);
    el.textContent = `${prefix}0${suffix}`;

    let played = false;
    let tween: gsap.core.Tween | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played) return;
        played = true;
        const counter = { val: 0 };
        tween = gsap.to(counter, {
          val: target,
          duration: 1.95,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(counter.val)}${suffix}`;
          },
        });
        observer.disconnect();
      },
      { threshold: 0.4 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
};

/** Tier accent mapping */
const TIER_STYLES: Record<string, { bar: string; check: string; eyebrow: string; hover: string }> = {
  diamond: {
    bar: 'from-[#2563EB] to-[#0EA5E9]',
    check: 'text-[#2563EB]',
    eyebrow: 'text-[#2563EB]',
    hover: 'hover:border-[#2563EB]/45',
  },
  gold: {
    bar: 'from-[#D97706] to-[#F59E0B]',
    check: 'text-[#D97706]',
    eyebrow: 'text-[#D97706]',
    hover: 'hover:border-[#D97706]/50',
  },
  silver: {
    bar: 'from-[#475569] to-[#94A3B8]',
    check: 'text-[#475569]',
    eyebrow: 'text-[#475569]',
    hover: 'hover:border-[#64748B]/45',
  },
  bronze: {
    bar: 'from-[#B45309] to-[#EA580C]',
    check: 'text-[#B45309]',
    eyebrow: 'text-[#B45309]',
    hover: 'hover:border-[#B45309]/45',
  },
};

const TierCard: React.FC<{ tier: TierData; flagship?: boolean; compact?: boolean; side?: 'left' | 'right' | 'rise' }> = ({ tier, flagship, compact, side }) => {
  if (flagship) {
    return (
      <div
        data-tier-card="flagship"
        className="gradient-border rounded-[26px] shadow-[0_4px_14px_-2px_rgba(15,23,42,0.06),0_20px_48px_-16px_rgba(37,99,235,0.14)] will-change-transform"
      >
        <div onMouseMove={handleCardSpot} className={`group ${GLASS} !bg-white !rounded-[24px] !border-0 !shadow-none p-5 sm:p-8 hover:-translate-y-0.5`}>
          <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
          <span
            data-tier-badge
            className="absolute top-0 right-0 bg-[#0F172A] text-[#F59E0B] text-[10px] font-['JetBrains_Mono'] font-bold tracking-widest uppercase px-3 sm:px-4 py-1 sm:py-1.5 rounded-bl-xl rounded-tr-[24px] z-10"
          >
            Flagship
          </span>
          <div className="relative z-10 flex flex-col md:flex-row gap-5 sm:gap-6 md:items-center pt-3">
            <div
              data-tier-crown
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0F172A] ring-1 ring-[#F59E0B]/35 flex items-center justify-center shrink-0 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.45)] transition-transform duration-300 group-hover:scale-105"
            >
              <Crown className="w-6 h-6 sm:w-7 sm:h-7 text-[#F59E0B]" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="mono-label mono-label--hot">// Most visible package</span>
              <h3 className="font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-[#0B0F19] mt-1 mb-4">{tier.name}</h3>
              <ul className="grid grid-cols-1 gap-y-2.5">
                {tier.benefits.map((b) => (
                  <li key={b} data-tier-benefit className="flex gap-2.5 text-sm font-semibold text-[#0B0F19] leading-relaxed items-start">
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#2563EB]" strokeWidth={2.5} />
                    <span className="md:whitespace-nowrap">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Magnetic strength={10} className="w-full md:w-auto shrink-0">
              <ProgressLink to={`/sponsors/payment/${tier.slug}`} tone="dark" className="btn btn--hot w-full md:w-auto justify-center">
                Select Title <ArrowRight className="w-3.5 h-3.5 text-[#F59E0B]" />
              </ProgressLink>
            </Magnetic>
          </div>
        </div>
      </div>
    );
  }

  const style = TIER_STYLES[tier.slug] ?? TIER_STYLES.diamond;
  return (
    <article
      data-tier-card={side ?? 'rise'}
      onMouseMove={handleCardSpot}
      className={`group ${GLASS} ${style.hover} ${compact ? 'p-5 sm:p-6' : 'p-5 sm:p-7'} h-full flex flex-col hover:-translate-y-1.5 will-change-transform`}
    >
      <span
        data-tier-bar
        className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.bar} opacity-85 origin-left`}
        aria-hidden="true"
      />
      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
      <span className={`relative mono-label mb-2 font-semibold ${style.eyebrow}`}>
        {compact ? '// Partnership package' : '// Premium package'}
      </span>
      <h3 className={`relative font-['Bricolage_Grotesque'] font-extrabold text-[#0B0F19] mb-4 ${compact ? 'text-base sm:text-lg' : 'text-xl'}`}>{tier.name}</h3>
      <ul className="relative space-y-2.5 border-t border-[#E2E6EE] pt-4 sm:pt-5 flex-1">
        {tier.benefits.map((b) => (
          <li key={b} data-tier-benefit className="flex gap-2.5 text-sm font-semibold text-[#0B0F19] leading-relaxed items-start">
            <Check className={`w-4 h-4 shrink-0 mt-0.5 ${style.check}`} strokeWidth={2.5} />
            <span className="min-w-0 break-words">{b}</span>
          </li>
        ))}
      </ul>
      <ProgressLink to={`/sponsors/payment/${tier.slug}`} className="relative btn btn--ghost w-full justify-center mt-6">
        Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
      </ProgressLink>
    </article>
  );
};

/* ============================================================
   ORIGIN-AWARE CONTACT CARD — clicking pops a sleek quick-action
   bar (Call | Copy) that scales from the corner of the card.
   ============================================================ */
const ContactCard: React.FC<{ name: string; phone: string; accent: string }> = ({ name, phone, accent }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [open]);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleCardSpot}
      onClick={() => setOpen((v) => !v)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
      className="group relative overflow-hidden border border-[#E2E6EE] bg-[#F8F9FB] rounded-xl p-3.5 cursor-pointer select-none transition-all duration-[380ms] hover:-translate-y-1 hover:border-[#2563EB]/40 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
    >
      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
      <p className="relative text-sm font-semibold text-[#0B0F19]">{name}</p>
      <div className="relative flex items-center justify-between gap-2 mt-1">
        <span className="flex items-center gap-1.5 text-[12px] text-[#475569]">
          <Phone className={`w-3 h-3 ${accent}`} /> {phone}
        </span>
        <span className="font-['JetBrains_Mono'] text-[10px] text-[#94A3B8] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {open ? 'close' : 'actions'}
        </span>
      </div>
      <div
        className={`relative grid grid-cols-2 gap-1.5 overflow-hidden transition-all duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom-right ${
          open ? 'max-h-14 mt-2.5 opacity-100 scale-100' : 'max-h-0 mt-0 opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <a
          href={`tel:${phone.replace(/\s/g, '')}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-1 rounded-lg bg-[#0F172A] text-white text-[11px] font-semibold py-1.5 transition-transform duration-200 active:scale-95 hover:bg-[#2563EB]"
        >
          <Phone className="w-3 h-3" /> Call
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className={`flex items-center justify-center gap-1 rounded-lg border text-[11px] font-semibold py-1.5 transition-all duration-200 active:scale-95 ${
            copied
              ? 'border-[#0D9488]/40 bg-[#F0FDFA] text-[#0D9488]'
              : 'border-[#DCE1EA] bg-white text-[#0B0F19] hover:border-[#2563EB]/40 hover:text-[#2563EB]'
          }`}
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
};

type TierFilter = 'all' | 'flagship' | 'core' | 'starter';

const TIER_TABS: { id: TierFilter; label: string }[] = [
  { id: 'all', label: 'All Packages' },
  { id: 'flagship', label: 'Flagship' },
  { id: 'core', label: 'Diamond & Gold' },
  { id: 'starter', label: 'Silver & Bronze' },
];

export const Sponsors: React.FC = () => {
  const heroImgFloatRef = useRef<HTMLDivElement>(null);
  const blobsRef = useRef<HTMLDivElement>(null);
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const tabBarRef = useRef<HTMLDivElement>(null);
  const tabPillRef = useRef<HTMLSpanElement>(null);
  const tiersWrapRef = useRef<HTMLDivElement>(null);

  // Tab Pill Glide — smoothly slides the Obsidian pill under the active tab.
  useLayoutEffect(() => {
    const bar = tabBarRef.current;
    const pill = tabPillRef.current;
    if (!bar || !pill) return;
    const syncPill = () => {
      const activeBtn = bar.querySelector<HTMLButtonElement>(`[data-tab="${tierFilter}"]`);
      if (!activeBtn) return;
      pill.style.width = `${activeBtn.offsetWidth}px`;
      pill.style.height = `${activeBtn.offsetHeight}px`;
      pill.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
    };
    syncPill();
    window.addEventListener('resize', syncPill);
    return () => window.removeEventListener('resize', syncPill);
  }, [tierFilter]);

  // Choreographed scroll-triggered entrance for Sponsorship Tiers (works on All Packages & filtered tabs).
  useEffect(() => {
    const wrap = tiersWrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Flagship card: dramatic settle + crown pop + staggered benefits
      const flagship = wrap.querySelector<HTMLElement>('[data-tier-card="flagship"]');
      if (flagship) {
        const crown = flagship.querySelector<HTMLElement>('[data-tier-crown]');
        const badge = flagship.querySelector<HTMLElement>('[data-tier-badge]');
        const benefits = Array.from(flagship.querySelectorAll<HTMLElement>('[data-tier-benefit]'));

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: flagship,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        });
        tl.fromTo(
          flagship,
          { y: 40, scale: 0.96, opacity: 0, filter: 'blur(6px)' },
          { y: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.96, ease: 'power3.out' }
        );
        if (crown) {
          tl.fromTo(crown, { scale: 0.78, rotate: -8 }, { scale: 1, rotate: 0, duration: 0.72, ease: 'back.out(1.5)' }, '-=0.68');
        }
        if (badge) {
          tl.fromTo(badge, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power2.out' }, '-=0.65');
        }
        if (benefits.length) {
          tl.fromTo(
            benefits,
            { x: -14, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.58, stagger: 0.07, ease: 'power2.out' },
            '-=0.58'
          );
        }
      }

      // Paired Diamond & Gold cards: glide in from opposite sides + draw top hairline + staggered bullets
      const directional = Array.from(wrap.querySelectorAll<HTMLElement>('[data-tier-card="left"], [data-tier-card="right"]'));
      directional.forEach((card) => {
        const isLeft = card.dataset.tierCard === 'left';
        const bar = card.querySelector<HTMLElement>('[data-tier-bar]');
        const benefits = Array.from(card.querySelectorAll<HTMLElement>('[data-tier-benefit]'));

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        });
        tl.fromTo(
          card,
          { x: isLeft ? -42 : 42, y: 24, opacity: 0, filter: 'blur(4px)' },
          { x: 0, y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.94, ease: 'power3.out' }
        );
        if (bar) {
          tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.88, ease: 'power2.out' }, '-=0.66');
        }
        if (benefits.length) {
          tl.fromTo(
            benefits,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.52, stagger: 0.05, ease: 'power2.out' },
            '-=0.62'
          );
        }
      });

      // Silver & Bronze compact cards: calm staggered rise + draw top hairline
      const rising = Array.from(wrap.querySelectorAll<HTMLElement>('[data-tier-card="rise"]'));
      if (rising.length) {
        gsap.fromTo(
          rising,
          { y: 38, scale: 0.97, opacity: 0, filter: 'blur(4px)' },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.9,
            stagger: 0.16,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rising[0],
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
        rising.forEach((card, idx) => {
          const bar = card.querySelector<HTMLElement>('[data-tier-bar]');
          if (bar) {
            gsap.fromTo(
              bar,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.86,
                delay: 0.18 + idx * 0.16,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: rising[0],
                  start: 'top 90%',
                  end: 'bottom 10%',
                  toggleActions: 'play reverse play reverse',
                },
              }
            );
          }
        });
      }

      // Custom Package card: smooth settle + Tier A / B / C stagger
      const custom = wrap.querySelector<HTMLElement>('[data-tier-card="custom"]');
      if (custom) {
        const cols = Array.from(custom.querySelectorAll<HTMLElement>('[data-custom-col]'));
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: custom,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        });
        tl.fromTo(
          custom,
          { y: 34, scale: 0.98, opacity: 0, filter: 'blur(4px)' },
          { y: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.92, ease: 'power3.out' }
        );
        if (cols.length) {
          tl.fromTo(
            cols,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.62, stagger: 0.12, ease: 'power2.out' },
            '-=0.55'
          );
        }
      }
    }, wrap);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, [tierFilter]);

  // Mascot: a calm pop-in on page load, then a slow idle float loop.
  useEffect(() => {
    const el = heroImgFloatRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let floatTween: gsap.core.Tween | undefined;
    const entrance = gsap.fromTo(
      el,
      { scale: 0.62, rotate: -12, opacity: 0 },
      {
        scale: 1,
        rotate: 0,
        opacity: 1,
        duration: 1.15,
        delay: 0.22,
        ease: 'back.out(1.45)',
        onComplete: () => {
          floatTween = gsap.to(el, { y: -6, duration: 5.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        },
      }
    );
    return () => {
      entrance.kill();
      floatTween?.kill();
      gsap.set(el, { clearProps: 'transform,opacity' });
    };
  }, []);

  // Scroll-linked parallax on the background color blobs — each drifts at its own speed/direction
  // as the page scrolls, giving a cinematic sense of depth behind the content.
  useEffect(() => {
    const root = blobsRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const blobs = Array.from(root.querySelectorAll<HTMLElement>('[data-blob]'));
    const ctx = gsap.context(() => {
      blobs.forEach((blob, i) => {
        const speed = [70, -110, 140][i % 3];
        gsap.to(blob, {
          y: speed,
          ease: 'none',
          scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  const titleTier = TIERS.find((t) => t.highlight)!;
  const midTiers = TIERS.filter((t) => t.slug === 'diamond' || t.slug === 'gold');
  const lowTiers = TIERS.filter((t) => t.slug === 'silver' || t.slug === 'bronze');

  return (
    <div className="relative min-h-screen overflow-x-clip pt-24 sm:pt-28 pb-16 sm:pb-20 bg-gradient-to-b from-[#F8F9FB] via-[#F1F3F7] to-[#F8F9FB]">
      {/* Shared keyframes: skeleton shimmer + the rotating conic-gradient border on the Flagship tier. */}
      <style>{`
        @keyframes skeleton-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @property --angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes border-spin {
          to { --angle: 360deg; }
        }
        .gradient-border {
          position: relative;
          padding: 1.5px;
          overflow: hidden;
        }
        .gradient-border::before {
          content: '';
          position: absolute;
          inset: -25%;
          background: conic-gradient(
            from var(--angle),
            #DCE1EA 0deg,
            #DCE1EA 235deg,
            rgba(37, 99, 235, 0.35) 280deg,
            #2563EB 315deg,
            #0F172A 338deg,
            #DCE1EA 360deg
          );
          animation: border-spin 10s linear infinite;
          z-index: 0;
        }
        .gradient-border > * {
          position: relative;
          z-index: 1;
        }
        .shimmer-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 22%, rgba(255,255,255,0.28) 50%, transparent 78%);
          transform: translateX(-120%);
          transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
          z-index: 1;
        }
        .shimmer-btn:hover::after {
          transform: translateX(120%);
        }
        .toggle-squash:active {
          transform: scaleX(1.04) scaleY(0.93);
        }
      `}</style>

      {/* Subtle architectural platinum-cobalt ambient depth with scroll-linked parallax drift. */}
      <div ref={blobsRef} className="pointer-events-none fixed inset-x-0 top-0 h-screen overflow-hidden z-0" aria-hidden="true">
        <div data-blob className="absolute -top-10 -left-20 w-[340px] h-[340px] rounded-full bg-[#2563EB]/[0.07] blur-[95px]" />
        <div data-blob className="absolute top-32 right-[-60px] w-[380px] h-[380px] rounded-full bg-[#64748B]/[0.06] blur-[105px]" />
        <div data-blob className="absolute top-96 left-1/3 w-[280px] h-[280px] rounded-full bg-[#2563EB]/[0.04] blur-[85px]" />
      </div>

      <div className="container-x relative-z px-4 sm:px-6">

        {/* ================= HERO — compact ================= */}
        <Reveal variant="scale">
          <div className={`${GLASS} !rounded-[26px] border !border-[#DCE1EA] p-5 sm:p-7`}>
            <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-10 items-center">
              <Reveal variant="left" delay={1}>
                <div className="inline-block relative mb-3">
                  <div className="absolute inset-0 bg-[#0F172A] rounded-xl rotate-[-1deg] shadow-md" />
                  <span className="relative block font-['JetBrains_Mono'] text-[10px] sm:text-xs font-bold tracking-widest uppercase text-white px-3.5 py-1.5 rounded-xl">
                    Sponsor MCKVIE Hackathon 2K27
                  </span>
                </div>
                <h1 className="font-['Bricolage_Grotesque'] text-2xl sm:text-4xl font-extrabold tracking-[-0.04em] leading-tight mb-3">
                  <SweepHeading>Put your brand</SweepHeading>{' '}
                  <span className="text-gradient-hot">in the spotlight.</span>
                </h1>
                <p className="text-sm text-[#475569] leading-relaxed max-w-lg">
                  A 12-hour offline, open-innovation hackathon jointly hosted by GDGoC MCKVIE and the Department of
                  CSE (AI &amp; ML), bringing together aspiring developers from 50+ colleges.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
                  <Magnetic strength={10}>
                    <a href="#tiers" onMouseDown={(e) => addRipple(e, 'dark')} className="btn btn--hot shimmer-btn justify-center sm:justify-start relative overflow-hidden">
                      <Sparkles className="w-4 h-4 text-[#F59E0B]" /> Explore packages
                    </a>
                  </Magnetic>
                  <Magnetic strength={10}>
                    <a
                      href="https://drive.google.com/file/d/16Hk9du650o3gwZhAwRHccBPGCgsI9XEd/view?usp=drivesdk"
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseDown={(e) => addRipple(e, 'light')}
                      className="btn btn--ghost shimmer-btn justify-center sm:justify-start relative overflow-hidden"
                    >
                      <FileDown className="w-4 h-4 text-[#2563EB]" /> Download Brochure
                    </a>
                  </Magnetic>
                </div>
                <div className="flex flex-col gap-1.5 mt-5">
                  {TRUST_SIGNALS.map((t, idx) => (
                    <div key={t.label} className="flex items-center gap-2 text-xs text-[#475569]">
                      <t.icon className={`w-3.5 h-3.5 shrink-0 ${idx === 0 ? 'text-[#2563EB]' : idx === 1 ? 'text-[#D97706]' : 'text-[#0D9488]'}`} />
                      <span>{t.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal variant="right" delay={2}>
                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  <div
                    ref={heroImgFloatRef}
                    className="relative bg-white border border-[#E2E6EE] rounded-2xl overflow-hidden h-32 w-32 sm:h-44 sm:w-44 shrink-0 shadow-[0_6px_16px_-4px_rgba(15,23,42,0.12)] transition-transform duration-300 hover:scale-[1.04] hover:rotate-1"
                  >
                    <img
                      src={ASSETS.mascotMinionChampion}
                      alt="MCKVIE Hackathon mascot lifting the trophy"
                      className="w-full h-full object-contain p-2.5"
                      loading="eager"
                    />
                  </div>
                  <div
                    onMouseMove={handleCardSpot}
                    className="group relative flex-1 min-w-0 bg-white border border-[#E2E6EE] rounded-2xl p-4 sm:p-5 overflow-hidden shadow-[0_4px_14px_-4px_rgba(15,23,42,0.1)] transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                    <p className="relative font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-[#0B0F19]">13 March</p>
                    <p className="relative mono-label mt-0.5">Tentative date · 2027</p>
                    <div className="relative h-px bg-[#E2E6EE] my-2" />
                    <p className="relative text-xs sm:text-sm text-[#475569] leading-relaxed">MCKV Institute of Engineering, Liluah, Howrah</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Reveal>

        {/* ================= WHY SPONSOR ================= */}
        <section className="relative mt-12 sm:mt-16">
          <SectionWatermark n="01" />
          <div className="relative grid lg:grid-cols-[0.9fr_1.1fr] gap-7 lg:gap-10 items-start">
            <Reveal variant="left">
              <span className="mono-label mono-label--hot">// Why sponsor us</span>
              <h2 className="font-['Bricolage_Grotesque'] text-xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0B0F19] mt-3 leading-snug">
                Invest in the next generation of innovators, developers and technology leaders.
              </h2>
              <div className="relative mt-5 pl-5 sm:pl-6 border-l-2 border-[#0F172A]/25">
                <Quote className="w-5 h-5 text-[#2563EB]/70 absolute -left-[11px] -top-1 bg-[#F2F4F8]" />
                <p className="text-sm text-[#475569] leading-relaxed italic">
                  "By sponsoring MCKVIE Hackathon 2K27, you are investing in the next generation of innovators,
                  developers, and technology leaders. Our 12-hour offline hackathon brings together talented
                  student developers, creative problem-solvers, and ambitious builders to tackle real-world
                  challenges through technology."
                </p>
                <p className="mono-label mt-3">— GDGoC MCKVIE, Sponsorship Proposal 2K27</p>
              </div>
            </Reveal>

            <div className="grid sm:grid-cols-1 gap-3.5">
              {REASONS.map((r, i) => {
                const tones = [
                  { box: 'bg-gradient-to-br from-[#F8FBFF] to-[#EFF6FF] text-[#2563EB] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(37,99,235,0.14),3px_4px_10px_-2px_rgba(15,23,42,0.12)]' },
                  { box: 'bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7]/80 text-[#D97706] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(217,119,6,0.16),3px_4px_10px_-2px_rgba(15,23,42,0.12)]' },
                  { box: 'bg-gradient-to-br from-[#F6FEFC] to-[#CCFBF1]/60 text-[#0D9488] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(13,148,136,0.14),3px_4px_10px_-2px_rgba(15,23,42,0.12)]' },
                ];
                const t = tones[i % tones.length];
                return (
                  <Reveal key={r.title} variant="right" delay={i}>
                    <div onMouseMove={handleCardSpot} className={`group ${GLASS} flex gap-4 p-5 hover:-translate-y-1.5`}>
                      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                      <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${t.box}`}>
                        <r.icon className="w-5 h-5" />
                      </div>
                      <div className="relative">
                        <h3 className="text-sm font-bold text-[#0B0F19] mb-1">{r.title}</h3>
                        <p className="text-xs text-[#475569] leading-relaxed">{r.copy}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= METRICS — bento-style, first tile larger ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 sm:gap-4 mt-10 sm:mt-14">
          {METRICS.map((m, i) => {
            const mTones = [
              { text: 'text-[#2563EB]', badge: 'from-[#F8FBFF] to-[#EFF6FF] text-[#2563EB]' },
              { text: 'text-[#D97706]', badge: 'from-[#FFFDF7] to-[#FEF3C7]/80 text-[#D97706]' },
              { text: 'text-[#0D9488]', badge: 'from-[#F6FEFC] to-[#CCFBF1]/60 text-[#0D9488]' },
              { text: 'text-[#4F46E5]', badge: 'from-[#F7F8FF] to-[#E0E7FF]/70 text-[#4F46E5]' },
              { text: 'text-[#D97706]', badge: 'from-[#FFFDF7] to-[#FEF3C7]/80 text-[#D97706]' },
            ];
            const mTone = mTones[i % mTones.length];
            return (
              <Reveal key={m.label} variant="up" delay={i} className={i === 0 ? 'col-span-2 sm:col-span-2' : 'col-span-1'}>
                <TiltCard max={5} className="h-full">
                  <div onMouseMove={handleCardSpot} className={`group ${GLASS} h-full p-4 sm:p-5 hover:-translate-y-1.5`}>
                    <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                    <div className="relative flex items-center justify-between mb-3 sm:mb-4">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center bg-gradient-to-br ${mTone.badge} shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(15,23,42,0.08),2px_3px_8px_-2px_rgba(15,23,42,0.12)]`}>
                        <m.icon className={i === 0 ? 'w-[20px] h-[20px]' : 'w-[16px] h-[16px]'} />
                      </div>
                      <span className="mono-label tabular-nums">0{i + 1}</span>
                    </div>
                    <p className={`relative font-['Bricolage_Grotesque'] font-extrabold text-[#0B0F19] ${i === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>
                      <CountUpStat value={m.stat} />
                    </p>
                    <p className={`relative text-xs font-semibold mt-1 mb-1 ${mTone.text}`}>{m.label}</p>
                    {m.note && <p className="relative mono-label">{m.note}</p>}
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>

        {/* ================= PAST SPONSORS — staggered one-by-one logo grid ================= */}
        <section className="relative mt-14 sm:mt-18">
          <SectionWatermark n="02" />
          <Reveal variant="left">
            <div className="relative flex items-center gap-3 mb-5 sm:mb-6">
              <span className="chip chip--hot">Past sponsors</span>
              <div className="h-px flex-1 bg-[#DCE1EA]" />
            </div>
          </Reveal>
          <Reveal variant="up">
            <SectionFrame>
              <StaggeredLogoGrid entries={PAST_SPONSORS} />
            </SectionFrame>
          </Reveal>
        </section>

        {/* ================= PAST PARTNERS — staggered one-by-one logo grid ================= */}
        <section className="mt-9 sm:mt-11">
          <Reveal variant="left">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <span className="chip chip--amber">Community &amp; campus partners</span>
              <div className="h-px flex-1 bg-[#DCE1EA]" />
            </div>
          </Reveal>
          <Reveal variant="up">
            <SectionFrame>
              <StaggeredLogoGrid entries={PAST_PARTNERS} />
            </SectionFrame>
          </Reveal>
        </section>

        {/* ================= SPONSORSHIP TIERS ================= */}
        <section id="tiers" className="relative mt-14 sm:mt-18 scroll-mt-24">
          <SectionWatermark n="03" />
          <Reveal variant="up">
            <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />
          </Reveal>

          {/* Tab Pill Glide + Toggle Squash filter */}
          <Reveal variant="up" delay={1} className="flex justify-center mt-6">
            <div
              ref={tabBarRef}
              role="tablist"
              aria-label="Filter sponsorship packages"
              className="relative inline-flex flex-wrap items-center gap-0.5 rounded-full border border-[#DCE1EA] bg-white/95 backdrop-blur-xl p-1 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF]"
            >
              <span
                ref={tabPillRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-full bg-[#0F172A] shadow-[0_4px_12px_-3px_rgba(15,23,42,0.35)] transition-[transform,width,height] duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: 0, height: 0 }}
              />
              {TIER_TABS.map((tab) => {
                const active = tierFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    data-tab={tab.id}
                    aria-selected={active}
                    onClick={() => setTierFilter(tab.id)}
                    className={`toggle-squash relative z-10 rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${
                      active ? 'text-white' : 'text-[#475569] hover:text-[#0B0F19]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div ref={tiersWrapRef} className="will-change-transform">
            {(tierFilter === 'all' || tierFilter === 'flagship') && (
              <div className="relative mt-7 sm:mt-9">
                <TierCard tier={titleTier} flagship />
              </div>
            )}

            {(tierFilter === 'all' || tierFilter === 'core') && (
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
                {midTiers.map((tier, i) => (
                  <TierCard key={tier.slug} tier={tier} side={i === 0 ? 'left' : 'right'} />
                ))}
              </div>
            )}

            {(tierFilter === 'all' || tierFilter === 'starter') && (
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
                {lowTiers.map((tier) => (
                  <TierCard key={tier.slug} tier={tier} compact side="rise" />
                ))}
              </div>
            )}

            {tierFilter === 'all' && (
              <div className="relative">
                <div
                  data-tier-card="custom"
                  onMouseMove={handleCardSpot}
                  className="group relative overflow-hidden rounded-2xl border border-dashed border-[#CBD5E1] bg-white/95 backdrop-blur-xl mt-5 sm:mt-6 p-5 sm:p-7 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.1)] transition-transform duration-[380ms] hover:-translate-y-1.5 will-change-transform"
                >
                  <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                  <div className="relative flex items-center justify-between flex-wrap gap-2 mb-5">
                    <h3 className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-[#0B0F19]">Custom Package</h3>
                    <span className="mono-label">// Flexible tiers</span>
                  </div>
                  <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                    {CUSTOM_TIERS.map((c, idx) => (
                      <div key={c.label} data-custom-col className={`border-l-2 pl-4 ${idx === 0 ? 'border-[#2563EB]' : idx === 1 ? 'border-[#D97706]' : 'border-[#0D9488]'}`}>
                        <p className={`text-sm font-bold mb-1 ${idx === 0 ? 'text-[#2563EB]' : idx === 1 ? 'text-[#D97706]' : 'text-[#0D9488]'}`}>{c.label}</p>
                        <p className="text-sm font-semibold text-[#0B0F19] leading-relaxed">{c.benefit}</p>
                      </div>
                    ))}
                  </div>
                  <ProgressLink to="/sponsors/payment/custom" className="relative btn btn--ghost w-full justify-center mt-6">
                    Select Custom Package <ArrowRight className="w-3.5 h-3.5" />
                  </ProgressLink>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ================= CONTACT ================= */}
        <Reveal variant="up">
          <div className={`${GLASS} mt-14 sm:mt-18 p-6 sm:p-10`}>
            <div className="grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-10 items-start">
              <div>
                <Mail className="w-7 h-7 text-[#2563EB] mb-4" />
                <h2 className="font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-[#0B0F19] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
                <p className="lead text-sm mb-6">
                  Reach 400+ student developers from 50+ colleges. Bespoke sponsorship tiers, workshop hosting
                  and recruitment booths tailored to your objectives.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  <Magnetic strength={10}>
                    <a
                      href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                      onMouseDown={(e) => addRipple(e, 'dark')}
                      className="btn btn--hot shimmer-btn justify-center sm:justify-start relative overflow-hidden"
                    >
                      <Mail className="w-4 h-4 text-[#F59E0B]" /> Email
                    </a>
                  </Magnetic>
                  <Magnetic strength={10}>
                    <Link to="/contact" onMouseDown={(e) => addRipple(e, 'light')} className="btn btn--ghost shimmer-btn justify-center sm:justify-start relative overflow-hidden">
                      Contact <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Magnetic>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {CONTACTS.map((c, i) => (
                  <Reveal key={c.name} variant="up" delay={i}>
                    <ContactCard name={c.name} phone={c.phone} accent={i % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'} />
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Sponsors;
