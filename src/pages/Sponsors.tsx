import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2, Sparkles, Check, ArrowRight, ArrowLeft,
  Users, School, Globe2, Clock, Mail, Phone, Crown,
  Target, Rocket, Handshake, Quote, ShieldCheck, Clock3, FileDown,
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
   way back up. Slow, heavy expo-out ease with a touch of blur-in.
   ============================================================ */
type RevealVariant = 'up' | 'left' | 'right' | 'scale';

const PREMIUM_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'; // expo-out — slow start blends into a soft settle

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
      variant === 'left' ? { x: -64, opacity: 0, filter: 'blur(6px)' }
      : variant === 'right' ? { x: 64, opacity: 0, filter: 'blur(6px)' }
      : variant === 'scale' ? { scale: 0.9, opacity: 0, filter: 'blur(8px)' }
      : { y: 56, opacity: 0, filter: 'blur(6px)' };

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        from,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.9,
          delay: delay * 0.08,
          ease: PREMIUM_EASE,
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

/** Headline with a left-to-right "ink reveal" sweep, tied to the same bidirectional scroll trigger. */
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
          duration: 1.1,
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
      <span aria-hidden className="text-[#D9C5AD]">{children}</span>
      <span ref={inkRef} className="absolute inset-0 overflow-hidden whitespace-nowrap text-[#514239]" style={{ width: 0 }}>
        {children}
      </span>
    </div>
  );
};

/** Cursor-spotlight tracker — same technique as the Home page's countdown/stats cards. */
const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100";
const spotlightStyle = {
  background: 'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,240,0.65), rgba(183,102,72,0.07) 46%, transparent 72%)',
};

/** Glass card — the premium, backdrop-blurred surface used throughout the Home page. */
const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#A96D58]/20 bg-[#F7F2E9]/82 backdrop-blur-xl shadow-[0_18px_48px_-30px_rgba(81,66,57,0.38),inset_0_1px_0_rgba(255,255,255,0.78)] transition-[border-color,box-shadow,background-color,transform] duration-300 hover:border-[#A96D58]/35 hover:bg-[#F7F2E9]/92 hover:shadow-[0_24px_52px_-28px_rgba(81,66,57,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]';

/** Clay-morphism icon badge — soft puffy dual-shadow surface instead of a flat tint. */
const CLAY =
  'bg-gradient-to-br from-[#F7F2E9] to-[#EDE2D1] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.7),inset_-2px_-2px_5px_rgba(183,101,73,0.18),3px_4px_10px_-2px_rgba(81,66,57,0.22)]';

/* ============================================================
   RIPPLE — a short-lived expanding circle from the click point,
   the classic tactile "material" confirmation. Attached only to
   primary buttons via onMouseDown, so it reads as a deliberate
   tactile cue rather than decoration.
   ============================================================ */
const addRipple = (e: React.MouseEvent<HTMLElement>) => {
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
    background: 'rgba(255,255,255,0.4)',
    pointerEvents: 'none',
    transform: 'scale(0)',
    opacity: '1',
    zIndex: '0',
    transition: 'transform 0.65s cubic-bezier(0.16,1,0.3,1), opacity 0.65s ease-out',
  } as CSSStyleDeclaration);
  const computed = window.getComputedStyle(el);
  if (computed.position === 'static') el.style.position = 'relative';
  el.style.overflow = 'hidden';
  el.appendChild(span);
  requestAnimationFrame(() => {
    span.style.transform = 'scale(1)';
    span.style.opacity = '0';
  });
  window.setTimeout(() => span.remove(), 680);
};

/* ============================================================
   MAGNETIC BUTTON — wraps any button/link; it pulls gently
   toward the cursor within a small radius and settles back on
   leave. Used only on the handful of primary call-to-action
   buttons so it reads as a deliberate touch, not a gimmick.
   ============================================================ */
const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({
  children,
  strength = 16,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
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
   VELOCITY TILT — a 3D tilt that follows the pointer across a
   card's surface, like glossy touch-responsive glass.
   ============================================================ */
const TiltCard: React.FC<{ children: React.ReactNode; className?: string; max?: number }> = ({
  children,
  className = '',
  max = 7,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(el, { transformPerspective: 700 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.45, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * max);
      ry(px * max);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`} style={{ transformStyle: 'preserve-3d' }}>
      {children}
    </div>
  );
};

/* ============================================================
   BUTTON → PROGRESS — for buttons that navigate elsewhere.
   On click it ripples, fills a thin progress sweep across the
   button and swaps the label for a spinner, then navigates.
   ============================================================ */
const ProgressLink: React.FC<{ to: string; className?: string; children: React.ReactNode }> = ({
  to,
  className = '',
  children,
}) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const fillRef = useRef<HTMLSpanElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (loading) return;
    addRipple(e);
    setLoading(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !fillRef.current) {
      navigate(to);
      return;
    }
    gsap.fromTo(
      fillRef.current,
      { width: '0%' },
      { width: '100%', duration: 0.6, ease: 'power2.inOut', onComplete: () => navigate(to) }
    );
  };

  return (
    <button type="button" onClick={handleClick} className={`relative overflow-hidden ${className}`}>
      <span ref={fillRef} className="absolute inset-y-0 left-0 bg-white/20 z-[1]" style={{ width: 0 }} aria-hidden="true" />
      <span className="relative z-[2] inline-flex items-center justify-center gap-1.5">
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
   REUSABLE: textured, wood-framed section wrapper with corner dots
   ============================================================ */
const SectionFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div
    className={`relative rounded-[26px] border-[5px] border-[#B76549] bg-[#F7F2E9] p-5 sm:p-7 overflow-hidden ${className}`}
    style={{
      backgroundImage: 'radial-gradient(rgba(181,101,29,0.10) 1px, transparent 1.4px)',
      backgroundSize: '14px 14px',
    }}
  >
    <span className="absolute top-3.5 left-3.5 w-2.5 h-2.5 rounded-full bg-[#6b4a35]/70" />
    <span className="absolute top-3.5 right-3.5 w-2.5 h-2.5 rounded-full bg-[#6b4a35]/70" />
    <span className="absolute bottom-3.5 left-3.5 w-2.5 h-2.5 rounded-full bg-[#6b4a35]/70" />
    <span className="absolute bottom-3.5 right-3.5 w-2.5 h-2.5 rounded-full bg-[#6b4a35]/70" />
    <div className="relative z-10">{children}</div>
  </div>
);

/** Large faint watermark number behind a section heading — editorial-style visual hierarchy. */
const SectionWatermark: React.FC<{ n: string }> = ({ n }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none select-none absolute -top-6 sm:-top-10 left-1/2 -translate-x-1/2 font-['Orbitron'] font-black text-[#B76549]/[0.06] text-[6rem] sm:text-[9rem] leading-none"
  >
    {n}
  </span>
);

/* ============================================================
   REUSABLE: logo-only grid card — glass surface, bigger logos,
   skeleton shimmer while the logo loads, velocity tilt + cursor
   spotlight on hover.
   ============================================================ */
const GridLogoCard: React.FC<{ entry: PastEntry }> = ({ entry }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <TiltCard max={6}>
      <div
        onMouseMove={handleCardSpot}
        className={`group ${GLASS} h-28 sm:h-32 flex items-center justify-center p-5 hover:-translate-y-2`}
      >
        <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
        {entry.logo ? (
          <>
            {!loaded && (
              <div
                className="absolute inset-4 rounded-md bg-[length:200%_100%]"
                style={{
                  backgroundImage: 'linear-gradient(90deg, rgba(217,197,173,0.35) 25%, rgba(247,242,233,0.7) 50%, rgba(217,197,173,0.35) 75%)',
                  animation: 'skeleton-shimmer 1.4s ease-in-out infinite',
                }}
                aria-hidden="true"
              />
            )}
            <img
              src={entry.logo}
              alt={`${entry.name} logo`}
              onLoad={() => setLoaded(true)}
              className={`relative max-h-16 sm:max-h-20 max-w-[84%] object-contain transition-all duration-300 group-hover:scale-[1.07] ${loaded ? 'opacity-100' : 'opacity-0'}`}
              style={entry.boost ? { transform: `scale(${entry.boost})` } : undefined}
              loading="lazy"
            />
          </>
        ) : (
          <span className="relative text-sm font-semibold text-[#514239] text-center px-2">{entry.name}</span>
        )}
      </div>
    </TiltCard>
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
          duration: 1.6,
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

/** Shared card for every tier — glass surface, cursor spotlight, consistent hover on all tiers including Flagship. */
const TierCard: React.FC<{ tier: TierData; flagship?: boolean; compact?: boolean }> = ({ tier, flagship, compact }) => {
  if (flagship) {
    return (
      <div className="gradient-border rounded-[26px]">
        <div onMouseMove={handleCardSpot} className={`group ${GLASS} !rounded-[26px] !border-0 p-5 sm:p-8 hover:-translate-y-1.5`}>
          <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
          <span className="absolute top-0 right-0 bg-[#B76549] text-[#F7F2E9] text-[10px] font-['JetBrains_Mono'] tracking-widest uppercase px-3 sm:px-4 py-1 sm:py-1.5 rounded-bl-lg rounded-tr-[21px] z-10">
            Flagship
          </span>
          <div className="relative z-10 flex flex-col md:flex-row gap-5 sm:gap-6 md:items-center pt-3">
            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${CLAY}`}>
              <Crown className="w-6 h-6 sm:w-7 sm:h-7 text-[#B76549]" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="mono-label mono-label--hot">// Most visible package</span>
              <h3 className="font-['Orbitron'] text-lg sm:text-xl font-bold text-[#514239] mt-1 mb-4">{tier.name}</h3>
              <ul className="grid grid-cols-1 gap-y-2.5">
                {tier.benefits.map((b) => (
                  <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#514239] leading-relaxed items-start">
                    <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span className="md:whitespace-nowrap">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Magnetic strength={12} className="w-full md:w-auto shrink-0">
              <ProgressLink to={`/sponsors/payment/${tier.slug}`} className="btn btn--hot w-full md:w-auto justify-center">
                Select Title <ArrowRight className="w-3.5 h-3.5" />
              </ProgressLink>
            </Magnetic>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      onMouseMove={handleCardSpot}
      className={`group ${GLASS} ${compact ? 'p-5 sm:p-6' : 'p-5 sm:p-7'} h-full flex flex-col hover:-translate-y-1.5`}
    >
      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
      <span className={`relative mono-label mb-2 ${!compact ? 'mono-label--hot' : ''}`}>
        {compact ? '// Partnership package' : '// Premium package'}
      </span>
      <h3 className={`relative font-['Orbitron'] font-bold text-[#514239] mb-4 ${compact ? 'text-base sm:text-lg' : 'text-lg'}`}>{tier.name}</h3>
      <ul className="relative space-y-2.5 border-t border-[#C7A98B] pt-4 sm:pt-5 flex-1">
        {tier.benefits.map((b) => (
          <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#514239] leading-relaxed items-start">
            <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" strokeWidth={2.5} />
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

export const Sponsors: React.FC = () => {
  const heroImgFloatRef = useRef<HTMLDivElement>(null);
  const blobsRef = useRef<HTMLDivElement>(null);

  // Mascot: a playful pop-in on page load (scale + rotate settle), then the idle float loop.
  useEffect(() => {
    const el = heroImgFloatRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let floatTween: gsap.core.Tween | undefined;
    const entrance = gsap.fromTo(
      el,
      { scale: 0.55, rotate: -14, opacity: 0 },
      {
        scale: 1,
        rotate: 0,
        opacity: 1,
        duration: 0.95,
        delay: 0.2,
        ease: 'back.out(1.6)',
        onComplete: () => {
          floatTween = gsap.to(el, { y: -6, duration: 4.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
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
    <div className="relative min-h-screen overflow-x-clip pt-24 sm:pt-28 pb-16 sm:pb-20 bg-[#EDE2D1]">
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
          padding: 2px;
        }
        .gradient-border::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: conic-gradient(from var(--angle), #B76549, #E8D5B7, #D9A878, #B76549);
          animation: border-spin 7s linear infinite;
          z-index: 0;
        }
        .gradient-border > * {
          position: relative;
          z-index: 1;
        }
      `}</style>

      {/* Soft atmospheric color blobs behind the page — depth, with scroll-linked parallax drift. */}
      <div ref={blobsRef} className="pointer-events-none fixed inset-x-0 top-0 h-screen overflow-hidden -z-10" aria-hidden="true">
        <div data-blob className="absolute top-10 -left-20 w-[340px] h-[340px] rounded-full bg-[#B76549]/18 blur-[90px]" />
        <div data-blob className="absolute top-40 right-[-70px] w-[400px] h-[400px] rounded-full bg-[#A96D58]/14 blur-[110px]" />
        <div data-blob className="absolute top-96 left-1/3 w-[280px] h-[280px] rounded-full bg-[#D9C5AD]/25 blur-[80px]" />
      </div>

      <div className="container-x relative-z px-4 sm:px-6">

        {/* ================= HERO — compact ================= */}
        <Reveal variant="scale">
          <div className={`${GLASS} !rounded-[26px] border-2 !border-[#A96D58]/30 p-5 sm:p-7`}>
            <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-10 items-center">
              <Reveal variant="left" delay={1}>
                <div className="inline-block relative mb-3">
                  <div className="absolute inset-0 bg-[#8B4A2B] rounded-xl rotate-[-1deg]" />
                  <span className="relative block font-['Orbitron'] text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#FCEFD9] px-3 py-1.5 rounded-xl">
                    Sponsor MCKVIE Hackathon 2K27
                  </span>
                </div>
                <h1 className="font-['Orbitron'] text-2xl sm:text-4xl font-black leading-[1.05] mb-3 tracking-tight">
                  <SweepHeading>Put your brand</SweepHeading>{' '}
                  <span className="text-[#B76549]">in the spotlight.</span>
                </h1>
                <p className="text-sm sm:text-[15px] text-[#827367] leading-relaxed max-w-lg">
                  A 12-hour offline, open-innovation hackathon jointly hosted by GDGoC MCKVIE and the Department of
                  CSE (AI &amp; ML), bringing together aspiring developers from 50+ colleges.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
                  <Magnetic strength={12}>
                    <a href="#tiers" onMouseDown={addRipple} className="btn btn--hot justify-center sm:justify-start relative overflow-hidden">
                      <Sparkles className="w-4 h-4" /> Explore packages
                    </a>
                  </Magnetic>
                  <Magnetic strength={12}>
                    <a
                      href="https://drive.google.com/file/d/16Hk9du650o3gwZhAwRHccBPGCgsI9XEd/view?usp=drivesdk"
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseDown={addRipple}
                      className="btn btn--ghost justify-center sm:justify-start relative overflow-hidden"
                    >
                      <FileDown className="w-4 h-4" /> Download Brochure
                    </a>
                  </Magnetic>
                </div>
                <div className="flex flex-col gap-1.5 mt-5">
                  {TRUST_SIGNALS.map((t) => (
                    <div key={t.label} className="flex items-center gap-2 text-xs text-[#827367]">
                      <t.icon className="w-3.5 h-3.5 text-[#B76549] shrink-0" />
                      <span>{t.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal variant="right" delay={2}>
                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  <div
                    ref={heroImgFloatRef}
                    className="relative bg-white/90 border-2 border-[#F0C9A6] rounded-xl overflow-hidden h-32 w-32 sm:h-44 sm:w-44 shrink-0 transition-transform duration-300 hover:scale-[1.05] hover:rotate-2"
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
                    className="group relative flex-1 min-w-0 bg-white/70 border border-[#F0C9A6] rounded-xl p-4 sm:p-5 overflow-hidden transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                    <p className="relative font-['Orbitron'] text-lg sm:text-xl font-black text-[#B76549]">13 March</p>
                    <p className="relative mono-label mt-0.5">Tentative date · 2027</p>
                    <div className="relative h-px bg-[#C7A98B] my-2" />
                    <p className="relative text-xs sm:text-sm text-[#827367] leading-relaxed">MCKV Institute of Engineering, Liluah, Howrah</p>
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
              <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mt-3 leading-snug">
                Invest in the next generation of innovators, developers and technology leaders.
              </h2>
              <div className="relative mt-5 pl-5 sm:pl-6 border-l-2 border-[#B76549]/40">
                <Quote className="w-5 h-5 text-[#B76549]/40 absolute -left-[11px] -top-1 bg-[#EDE2D1]" />
                <p className="text-sm text-[#827367] leading-relaxed italic">
                  "By sponsoring MCKVIE Hackathon 2K27, you are investing in the next generation of innovators,
                  developers, and technology leaders. Our 12-hour offline hackathon brings together talented
                  student developers, creative problem-solvers, and ambitious builders to tackle real-world
                  challenges through technology."
                </p>
                <p className="mono-label mt-3">— GDGoC MCKVIE, Sponsorship Proposal 2K27</p>
              </div>
            </Reveal>

            <div className="grid sm:grid-cols-1 gap-3.5">
              {REASONS.map((r, i) => (
                <Reveal key={r.title} variant="right" delay={i}>
                  <div onMouseMove={handleCardSpot} className={`group ${GLASS} flex gap-4 p-5 hover:-translate-y-1.5`}>
                    <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                    <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${CLAY}`}>
                      <r.icon className="w-5 h-5 text-[#B76549]" />
                    </div>
                    <div className="relative">
                      <h3 className="text-sm font-semibold text-[#514239] mb-1">{r.title}</h3>
                      <p className="text-xs text-[#827367] leading-relaxed">{r.copy}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= METRICS — bento-style, first tile larger ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 sm:gap-4 mt-10 sm:mt-14">
          {METRICS.map((m, i) => (
            <Reveal key={m.label} variant="up" delay={i} className={i === 0 ? 'col-span-2 sm:col-span-2' : 'col-span-1'}>
              <TiltCard max={5}>
                <div onMouseMove={handleCardSpot} className={`group ${GLASS} h-full p-4 sm:p-5 hover:-translate-y-1.5`}>
                  <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                  <div className={`relative w-9 h-9 rounded-lg flex items-center justify-center mb-3 sm:mb-4 ${CLAY}`}>
                    <m.icon className={`${i === 0 ? 'w-[20px] h-[20px]' : 'w-[16px] h-[16px]'} text-[#B76549]`} />
                  </div>
                  <p className={`relative font-['Orbitron'] font-black text-[#514239] ${i === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>
                    <CountUpStat value={m.stat} />
                  </p>
                  <p className="relative text-xs font-semibold text-[#B76549] mt-1 mb-1">{m.label}</p>
                  {m.note && <p className="relative mono-label">{m.note}</p>}
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        {/* ================= PAST SPONSORS — 3-per-row logo grid ================= */}
        <section className="relative mt-14 sm:mt-18">
          <SectionWatermark n="02" />
          <Reveal variant="left">
            <div className="relative flex items-center gap-3 mb-5 sm:mb-6">
              <span className="chip chip--hot">Past sponsors</span>
              <div className="h-px flex-1 bg-[#C7A98B]" />
            </div>
          </Reveal>
          <Reveal variant="up">
            <SectionFrame>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                {PAST_SPONSORS.map((entry, i) => (
                  <Reveal key={entry.id} variant="up" delay={i}>
                    <GridLogoCard entry={entry} />
                  </Reveal>
                ))}
              </div>
            </SectionFrame>
          </Reveal>
        </section>

        {/* ================= PAST PARTNERS — 3-per-row logo grid ================= */}
        <section className="mt-9 sm:mt-11">
          <Reveal variant="left">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <span className="chip">Community & campus partners</span>
              <div className="h-px flex-1 bg-[#C7A98B]" />
            </div>
          </Reveal>
          <Reveal variant="up">
            <SectionFrame>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                {PAST_PARTNERS.map((entry, i) => (
                  <Reveal key={entry.id} variant="up" delay={i}>
                    <GridLogoCard entry={entry} />
                  </Reveal>
                ))}
              </div>
            </SectionFrame>
          </Reveal>
        </section>

        {/* ================= SPONSORSHIP TIERS ================= */}
        <section id="tiers" className="relative mt-14 sm:mt-18 scroll-mt-24">
          <SectionWatermark n="03" />
          <Reveal variant="up">
            <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />
          </Reveal>

          <Reveal variant="scale" delay={0} className="relative mt-7 sm:mt-9">
            <TierCard tier={titleTier} flagship />
          </Reveal>

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
            {midTiers.map((tier, i) => (
              <Reveal key={tier.slug} variant={i === 0 ? 'left' : 'right'} delay={i + 1}>
                <TierCard tier={tier} />
              </Reveal>
            ))}
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
            {lowTiers.map((tier, i) => (
              <Reveal key={tier.slug} variant={i === 0 ? 'left' : 'right'} delay={i + 3}>
                <TierCard tier={tier} compact />
              </Reveal>
            ))}
          </div>

          <Reveal variant="up" delay={5} className="relative">
            <div onMouseMove={handleCardSpot} className={`group relative overflow-hidden rounded-xl border border-dashed border-[#D9C5AD] bg-[#F7F2E9]/60 backdrop-blur-xl mt-5 sm:mt-6 p-5 sm:p-7 transition-transform duration-300 hover:-translate-y-1.5`}>
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
              <div className="relative flex items-center justify-between flex-wrap gap-2 mb-5">
                <h3 className="font-['Orbitron'] text-base sm:text-lg font-bold text-[#514239]">Custom Package</h3>
                <span className="mono-label">// Flexible tiers</span>
              </div>
              <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                {CUSTOM_TIERS.map((c) => (
                  <div key={c.label} className="border-l-2 border-[#B76549]/50 pl-4">
                    <p className="text-sm font-bold text-[#B76549] mb-1">{c.label}</p>
                    <p className="text-sm font-semibold text-[#514239] leading-relaxed">{c.benefit}</p>
                  </div>
                ))}
              </div>
              <ProgressLink to="/sponsors/payment/custom" className="relative btn btn--ghost w-full justify-center mt-6">
                Select Custom Package <ArrowRight className="w-3.5 h-3.5" />
              </ProgressLink>
            </div>
          </Reveal>
        </section>

        {/* ================= CONTACT ================= */}
        <Reveal variant="up">
          <div className={`${GLASS} mt-14 sm:mt-18 p-6 sm:p-10`}>
            <div className="grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-10 items-start">
              <div>
                <Mail className="w-7 h-7 text-[#B76549] mb-4" />
                <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
                <p className="lead text-sm mb-6">
                  Reach 400+ student developers from 50+ colleges. Bespoke sponsorship tiers, workshop hosting
                  and recruitment booths tailored to your objectives.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  <Magnetic strength={12}>
                    <a
                      href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                      onMouseDown={addRipple}
                      className="btn btn--hot justify-center sm:justify-start relative overflow-hidden"
                    >
                      <Mail className="w-4 h-4" /> Email
                    </a>
                  </Magnetic>
                  <Magnetic strength={12}>
                    <Link to="/contact" onMouseDown={addRipple} className="btn btn--ghost justify-center sm:justify-start relative overflow-hidden">
                      Contact <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Magnetic>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {CONTACTS.map((c, i) => (
                  <Reveal key={c.name} variant="up" delay={i}>
                    <div onMouseMove={handleCardSpot} className="group relative overflow-hidden border border-[#D9C5AD] rounded-lg p-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#B76549]/40">
                      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                      <p className="relative text-sm font-semibold text-[#514239]">{c.name}</p>
                      <a
                        href={`tel:${c.phone.replace(/\s/g, '')}`}
                        className="relative flex items-center gap-1.5 text-[12px] text-[#827367] mt-1 hover:text-[#B76549] transition-colors"
                      >
                        <Phone className="w-3 h-3" /> {c.phone}
                      </a>
                    </div>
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