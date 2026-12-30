import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft, ArrowRight, HandHeart, ExternalLink, FileText,
  Check, ShieldCheck, Clock3, Sparkles, Copy,
} from 'lucide-react';
import { ASSETS } from '../assets';

gsap.registerPlugin(ScrollTrigger);

/* Change this to your real Google Form link once ready. */
const GOOGLE_FORM_URL = 'https://forms.gle/REPLACE_WITH_ACTUAL_FORM_LINK';
const GENERAL_EMAIL = 'gdgoc@mckvie.edu.in';

interface TierInfo {
  name: string;
  price: string;
  highlight?: string[];
}

const TIER_INFO: Record<string, TierInfo> = {
  'title': { name: 'Title Package', price: '₹80,000', highlight: ['Front-of-shirt logo', 'Free venue stall', 'Student database access'] },
  'diamond': { name: 'Diamond Package', price: '₹60,000', highlight: ['"Presented by" branding', 'Placement cell collaboration', 'Judging panel invite'] },
  'gold': { name: 'Gold Package', price: '₹40,000', highlight: ['Certificate & lanyard branding', 'Social media ad campaign', 'Judging panel invite'] },
  'silver': { name: 'Silver Package', price: '₹35,000', highlight: ['Premium logo placement', 'On-stage acknowledgment', 'Promotional booth'] },
  'bronze': { name: 'Bronze Package', price: '₹25,000', highlight: ['Website visibility', 'Merchandise rights', 'Direct participant access'] },
  'custom': { name: 'Custom Package', price: 'From ₹10,000', highlight: ['Flexible scope', 'Tailored to your budget', 'Scalable visibility'] },
};

const PREP_CHECKLIST = [
  'Your organization\u2019s name and official logo (vector or high-resolution)',
  'A short description of your brand or product for event materials',
  'A point of contact for coordination before and during the event',
  'Your preferred mode of payment and billing details',
];

const TRUST_SIGNALS = [
  { icon: ShieldCheck, label: 'Confirmed by committee', copy: 'No payment is processed until your package is verbally confirmed.' },
  { icon: Clock3, label: '~1 business day', copy: 'Typical response time once you reach out to the team.' },
  { icon: Sparkles, label: 'Fully customizable', copy: 'Branding placements can be discussed and adjusted with the team.' },
];

/* ============================================================
   Shared system — identical to Sponsors.tsx, so the two pages
   feel like one continuous flow: GSAP ScrollTrigger reveal that
   plays forward on the way down and reverses on the way back up,
   a slower, heavier expo-out ease with a touch of blur-in.
   ============================================================ */
type RevealVariant = 'up' | 'left' | 'right' | 'scale';

const PREMIUM_EASE = 'expo.out'; // slow settle into rest — GSAP built-in expo-out ease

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
          duration: 1.08,
          delay: delay * 0.095,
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

const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[380ms] group-hover:opacity-100';
const spotlightStyle = {
  background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.9), rgba(37,99,235,0.05) 48%, transparent 74%)',
};

const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white/95 backdrop-blur-xl shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_14px_32px_-10px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF,inset_0_-1px_0_rgba(15,23,42,0.04)] transition-[border-color,box-shadow,background-color,transform] duration-[380ms] hover:border-[#2563EB]/40 hover:bg-white hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_26px_54px_-14px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF]';

/** Clay-morphism icon badge — soft puffy dual-shadow surface in the Platinum × Obsidian palette. */
const CLAY =
  'bg-gradient-to-br from-white to-[#EEF1F6] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(15,23,42,0.08),3px_4px_10px_-2px_rgba(15,23,42,0.12)]';

/** Polarity-aware pond ripple from the click point — slowed ~18% for a calmer feel. */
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

/** Magnetic wrapper — pulls gently toward cursor with weighted aluminum glide. */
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

/** Button → Progress + Loading Shimmer — for in-app navigation (Contact the team). */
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
   HOLD TO CONFIRM — tactile press-and-hold action button for
   launching the external sponsorship submission form. Includes
   a smooth Cobalt/Amber fill bar and confirmed flash.
   ============================================================ */
const HoldConfirmButton: React.FC<{
  href: string;
  label: string;
  confirmLabel?: string;
  holdMs?: number;
}> = ({ href, label, confirmLabel = 'Opening form…', holdMs = 850 }) => {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const fillRef = useRef<HTMLSpanElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const cancelHold = () => {
    if (confirmed) return;
    setHolding(false);
    tweenRef.current?.kill();
    if (fillRef.current) {
      gsap.to(fillRef.current, { width: '0%', duration: 0.3, ease: 'power2.out' });
    }
  };

  const completeHold = () => {
    setHolding(false);
    setConfirmed(true);
    window.open(href, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => {
      setConfirmed(false);
      if (fillRef.current) gsap.set(fillRef.current, { width: '0%' });
    }, 1800);
  };

  const startHold = () => {
    if (confirmed) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      completeHold();
      return;
    }
    setHolding(true);
    tweenRef.current?.kill();
    if (fillRef.current) {
      tweenRef.current = gsap.fromTo(
        fillRef.current,
        { width: '0%' },
        { width: '100%', duration: holdMs / 1000, ease: 'power1.inOut', onComplete: completeHold }
      );
    }
  };

  useEffect(() => () => { tweenRef.current?.kill(); }, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') cancelHold();
      }}
      className={`shimmer-btn relative btn btn--hot w-full justify-center overflow-hidden select-none touch-none transition-transform duration-200 ${
        holding ? 'scale-[0.97]' : ''
      } ${confirmed ? '!bg-[#0D9488] !border-[#0D9488]/60' : ''}`}
      aria-label={`${label}. Hold briefly to confirm and open in a new tab.`}
    >
      <span
        ref={fillRef}
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#2563EB]/70 to-[#38BDF8]/55 z-[1]"
        style={{ width: 0 }}
        aria-hidden="true"
      />
      <span className="relative z-[2] inline-flex items-center justify-center gap-2">
        {confirmed ? (
          <>
            <Check className="w-4 h-4 text-white" strokeWidth={2.5} /> {confirmLabel}
          </>
        ) : (
          <>
            {holding ? 'Keep holding…' : label} <ExternalLink className="w-4 h-4" />
          </>
        )}
      </span>
    </button>
  );
};

export const SponsorNextSteps: React.FC = () => {
  const { tier } = useParams<{ tier: string }>();
  const info = (tier && TIER_INFO[tier]) || { name: 'Sponsorship Package', price: '' };

  const progressBarRef = useRef<HTMLDivElement>(null);
  const [progressVisible, setProgressVisible] = useState(false);
  const blobsRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [checkedItems, setCheckedItems] = useState<boolean[]>(() => PREP_CHECKLIST.map(() => false));

  const readyCount = checkedItems.filter(Boolean).length;
  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => prev.map((val, i) => (i === index ? !val : val)));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(GENERAL_EMAIL);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 1700);
    } catch {
      setEmailCopied(false);
    }
  };

  // Subtle scroll-linked parallax drift on the side mascot card.
  useEffect(() => {
    const el = mascotRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 14 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  // Progress bar fills in sync with the bidirectional reveal, same spirit as the Home page's scroll-linked timeline.
  useEffect(() => {
    const el = progressBarRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgressVisible(true);
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        end: 'bottom 10%',
        toggleActions: 'play reverse play reverse',
        onEnter: () => setProgressVisible(true),
        onLeaveBack: () => setProgressVisible(false),
      });
    });
    return () => ctx.revert();
  }, []);

  // Scroll-linked parallax on the background color blobs, matching Sponsors.tsx.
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

  return (
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-gradient-to-b from-[#F6F7F9] via-[#F1F3F7] to-[#F6F7F9]">
      {/* Shared keyframes: the rotating conic-gradient border on the tier-summary card. */}
      <style>{`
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
          transform: scaleX(1.03) scaleY(0.94);
        }
        @keyframes sponsor-rim-dash {
          to { stroke-dashoffset: -1100; }
        }
        .sponsor-rim-flow {
          animation: sponsor-rim-dash 9s linear infinite;
        }
      `}</style>

      {/* Architectural circuit grid echoing Home.tsx HeroBackground */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] z-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.035) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 75% at 50% 20%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 75% at 50% 20%, black 40%, transparent 100%)',
        }}
      />

      {/* Subtle architectural platinum-cobalt ambient depth with scroll-linked parallax drift, matching Sponsors.tsx. */}
      <div ref={blobsRef} className="pointer-events-none fixed inset-x-0 top-0 h-screen overflow-hidden z-0" aria-hidden="true">
        <div data-blob className="absolute -top-10 -left-20 w-[340px] h-[340px] rounded-full bg-[#2563EB]/[0.07] blur-[95px]" />
        <div data-blob className="absolute top-32 right-[-60px] w-[380px] h-[380px] rounded-full bg-[#64748B]/[0.06] blur-[105px]" />
        <div data-blob className="absolute top-96 left-1/3 w-[280px] h-[280px] rounded-full bg-[#2563EB]/[0.04] blur-[85px]" />
      </div>
      <div className="container-x relative-z px-4 sm:px-6">

        <Reveal variant="left">
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-[#525C6D] hover:text-[#2563EB] transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
        </Reveal>

        {/* ================= HEADER + TIER SUMMARY CARD ================= */}
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center mb-12">
          <Reveal variant="left">
            <p className="mono-label mono-label--hot mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
            <h1 className="font-['Bricolage_Grotesque'] text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] text-[#0B0F19] mb-3">{info.name}</h1>
            <p className="text-sm text-[#525C6D] max-w-xl">
              Three quick steps stand between your brand and the build floor. Here's exactly what happens next —
              no upfront payment, no commitment until your package is confirmed.
            </p>
          </Reveal>

          <Reveal variant="right" delay={1}>
            <div
              onMouseMove={handleCardSpot}
              className="group relative overflow-hidden rounded-[26px] border border-[#1E293B] p-[1px] shadow-[0_18px_46px_-18px_rgba(15,23,42,0.52),0_2px_8px_rgba(15,23,42,0.16)]"
              style={{ background: 'linear-gradient(145deg, #1E293B 0%, #0D1524 48%, #162238 100%)' }}
            >
              {/* Animated subtle Cobalt rim trace echoing Home countdown dial */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 520 280"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect
                  x="1"
                  y="1"
                  width="518"
                  height="278"
                  rx="25"
                  fill="none"
                  stroke="rgba(56,189,248,0.48)"
                  strokeWidth="1.5"
                  strokeDasharray="110 990"
                  className="sponsor-rim-flow"
                />
              </svg>
              <div className="relative overflow-hidden rounded-[25px] bg-[linear-gradient(135deg,#0B1220_0%,#111C30_55%,#0F172A_100%)] p-6 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.14]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(148,163,184,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.28) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[400ms] group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(56,189,248,0.12), transparent 65%)',
                  }}
                />
                <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/65" />
                <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-r border-t border-[#F59E0B]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-l border-b border-[#F59E0B]/50" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-r border-b border-[#38BDF8]/50" />

                <div className="relative flex items-start justify-between gap-4 mb-5">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" aria-hidden="true" />
                      <p className="font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                        Selected package
                      </p>
                    </div>
                    <p className="font-['Bricolage_Grotesque'] text-xl font-extrabold text-white">{info.name}</p>
                  </div>
                  {info.price && (
                    <p className="font-['Bricolage_Grotesque'] text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                      {info.price}
                    </p>
                  )}
                </div>
                {info.highlight && (
                  <ul className="relative space-y-2 border-t border-white/10 pt-4">
                    {info.highlight.map((h) => (
                      <li key={h} className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#E2E8F0]">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#38BDF8]/15 text-[#38BDF8]">
                          <Check className="w-2.5 h-2.5" strokeWidth={3} />
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="relative mt-4 font-['JetBrains_Mono'] text-[9.5px] uppercase tracking-[0.12em] text-[#64748B]">
                  No upfront payment until verbally confirmed
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ================= STEPPER WITH PROGRESS ================= */}
        <Reveal variant="up" delay={1}>
          <div ref={progressBarRef} className="mb-4 max-w-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="mono-label">Progress</span>
              <span className="mono-label mono-label--hot">Step 2 of 3</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#E2E6EE] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0F172A] to-[#2563EB] rounded-full transition-[width] duration-[1150ms] ease-out"
                style={{ width: progressVisible ? '66%' : '0%' }}
              />
            </div>
          </div>

          <div className="relative flex items-center justify-between mb-12 max-w-2xl">
            <div className="absolute top-4 left-4 right-4 h-px bg-[#DCE1EA]" />
            {[
              { n: '01', label: 'Select a tier', href: '/sponsors#tiers', state: 'done' },
              { n: '02', label: 'Contact the team', href: '#contact-step', state: 'active' },
              { n: '03', label: 'Submit your details', href: '#submit-step', state: 'pending' },
            ].map((step) => (
              <a key={step.n} href={step.href} className="relative z-10 flex flex-col items-center gap-2 group">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-['JetBrains_Mono'] border-2 transition-all duration-200 group-hover:scale-110 ${
                    step.state === 'active'
                      ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-md ring-2 ring-[#2563EB]/25'
                      : step.state === 'done'
                      ? 'bg-white border-[#2563EB] text-[#2563EB]'
                      : 'bg-white border-[#DCE1EA] text-[#94A3B8]'
                  }`}
                >
                  {step.state === 'done' ? <Check className="w-4 h-4" /> : step.n}
                </span>
                <span className={`text-[11px] font-medium whitespace-nowrap ${step.state === 'active' ? 'text-[#0B0F19] font-semibold' : 'text-[#525C6D]'} group-hover:text-[#2563EB] transition-colors`}>
                  {step.label}
                </span>
              </a>
            ))}
          </div>
        </Reveal>

        {/* ================= MAIN ACTION CARDS + VISUAL ================= */}
        <div className="grid lg:grid-cols-[1fr_1fr_auto] gap-5 items-stretch">
          <Reveal variant="left" delay={1}>
            <div
              id="contact-step"
              onMouseMove={handleCardSpot}
              className={`group ${GLASS} p-7 h-full flex flex-col scroll-mt-28 hover:-translate-y-1.5`}
            >
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
              <div className="relative flex items-center justify-between mb-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#F8FBFF] to-[#EFF6FF] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(37,99,235,0.14),3px_4px_10px_-2px_rgba(15,23,42,0.12)]">
                  <HandHeart className="w-5 h-5 text-[#2563EB]" />
                </div>
                <span className="mono-label">01 / 02</span>
              </div>
              <p className="relative mono-label mono-label--hot mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="relative font-['Bricolage_Grotesque'] text-xl font-extrabold text-[#0F172A] mb-2">Talk to the sponsorship team</h2>
              <p className="relative text-sm text-[#475569] mb-6 flex-1">
                Get in touch to discuss the {info.name} and confirm the details. The committee typically responds
                within one business day.
              </p>
              <Magnetic strength={10} className="w-full">
                <ProgressLink to="/contact" className="btn btn--ghost w-full justify-center">
                  Contact the team <ArrowRight className="w-4 h-4" />
                </ProgressLink>
              </Magnetic>
              <button
                type="button"
                onClick={copyEmail}
                className={`toggle-squash relative mt-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-['JetBrains_Mono'] transition-colors duration-300 ${
                  emailCopied ? 'text-[#0D9488] font-semibold' : 'text-[#525C6D] hover:text-[#2563EB]'
                }`}
              >
                {emailCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {emailCopied ? 'Email copied!' : `Copy ${GENERAL_EMAIL}`}
              </button>
            </div>
          </Reveal>

          <Reveal variant="right" delay={2}>
            <div
              id="submit-step"
              onMouseMove={handleCardSpot}
              className={`group ${GLASS} p-7 h-full flex flex-col scroll-mt-28 hover:-translate-y-1.5`}
            >
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
              <div className="relative flex items-center justify-between mb-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#F6FEFF] to-[#ECFEFF] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(6,182,212,0.15),3px_4px_10px_-2px_rgba(15,23,42,0.12)]">
                  <FileText className="w-5 h-5 text-[#06B6D4]" />
                </div>
                <span className="mono-label">02 / 02</span>
              </div>
              <p className="relative mono-label mono-label--hot mb-2">AFTER CONFIRMATION</p>
              <h2 className="relative font-['Bricolage_Grotesque'] text-xl font-extrabold text-[#0F172A] mb-2">Submit your sponsorship details</h2>
              <p className="relative text-sm text-[#475569] mb-6 flex-1">
                Once the team confirms your package, hold the button below to confirm and open the Google Form.
              </p>
              <Magnetic strength={10} className="w-full">
                <HoldConfirmButton href={GOOGLE_FORM_URL} label="Hold to open form" />
              </Magnetic>
              <p className="relative mono-label mt-2.5 text-center">
                Hold 0.85s · or{' '}
                <a
                  href={GOOGLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8] transition-colors"
                >
                  open directly ↗
                </a>
              </p>
            </div>
          </Reveal>

          {/* Side visual — scroll-linked subtle drift */}
          <Reveal variant="scale" delay={3}>
            <div ref={mascotRef} className="hidden lg:flex holo-screen w-48 h-full items-center justify-center p-4 will-change-transform">
              <img src={ASSETS.mascotMinionDuo} alt="Two mascots shaking hands, representing a sponsorship partnership" className="w-full h-auto" />
            </div>
          </Reveal>
        </div>

        {/* ================= TRUST SIGNALS ================= */}
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          {TRUST_SIGNALS.map((t, i) => (
            <Reveal key={t.label} variant="up" delay={i}>
              <div onMouseMove={handleCardSpot} className={`group ${GLASS} flex gap-3 p-4 h-full hover:-translate-y-1.5`}>
                <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                <div className={`relative w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${CLAY}`}>
                  <t.icon className={`w-4 h-4 ${i === 0 ? 'text-[#2563EB]' : i === 1 ? 'text-[#D97706]' : 'text-[#0D9488]'}`} />
                </div>
                <div className="relative">
                  <p className="text-sm font-semibold text-[#0F172A]">{t.label}</p>
                  <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{t.copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ================= INTERACTIVE PREP CHECKLIST WITH CIRCULAR RING ================= */}
        <Reveal variant="up" delay={4}>
          <div
            onMouseMove={handleCardSpot}
            className="group relative overflow-hidden mt-6 rounded-[24px] border border-dashed border-[#CBD5E1] bg-white/95 backdrop-blur-xl p-6 sm:p-7 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] transition-transform duration-[380ms] hover:-translate-y-1"
            style={{
              backgroundImage: 'radial-gradient(rgba(15,23,42,0.04) 1px, transparent 1.2px)',
              backgroundSize: '18px 18px',
            }}
          >
            <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
            <div className="relative flex items-center justify-between flex-wrap gap-4 mb-5">
              <div>
                <h3 className="mono-label mono-label--hot">// What to keep ready before you reach out</h3>
                <p className="text-xs text-[#64748B] mt-1">Tap each item to check off your readiness before contacting the committee.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0">
                  <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden="true">
                    <circle cx="24" cy="24" r="19" fill="none" stroke="#E2E6EE" strokeWidth="3.5" />
                    <circle
                      cx="24"
                      cy="24"
                      r="19"
                      fill="none"
                      stroke={readyCount === PREP_CHECKLIST.length ? '#0D9488' : '#2563EB'}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 19}
                      strokeDashoffset={2 * Math.PI * 19 * (1 - readyCount / PREP_CHECKLIST.length)}
                      className="transition-[stroke-dashoffset,stroke] duration-700 ease-out"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center font-['Bricolage_Grotesque'] text-xs font-extrabold text-[#0F172A] tabular-nums">
                    {readyCount}/{PREP_CHECKLIST.length}
                  </span>
                </div>
                <span className={`font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 ${readyCount === PREP_CHECKLIST.length ? 'text-[#0D9488]' : 'text-[#475569]'}`}>
                  {readyCount === PREP_CHECKLIST.length ? 'All set!' : 'Ready'}
                </span>
              </div>
            </div>
            <ul className="relative grid sm:grid-cols-2 gap-3">
              {PREP_CHECKLIST.map((item, idx) => {
                const done = checkedItems[idx];
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggleCheck(idx)}
                      className={`toggle-squash flex items-start gap-2.5 text-left w-full rounded-xl border p-3.5 group/item transition-all duration-300 ${
                        done
                          ? 'border-[#0D9488]/30 bg-[#F0FDFA]/60'
                          : 'border-[#E2E6EE] bg-white hover:border-[#2563EB]/40'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded-[5px] border flex items-center justify-center shrink-0 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                          done
                            ? 'bg-[#0D9488] border-[#0D9488] text-white scale-110'
                            : 'bg-white border-[#CBD5E1] text-transparent group-hover/item:border-[#2563EB]/60'
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                      <span
                        className={`text-[13px] font-medium leading-relaxed transition-colors duration-300 ${
                          done ? 'text-[#64748B] line-through' : 'text-[#0F172A]'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default SponsorNextSteps;