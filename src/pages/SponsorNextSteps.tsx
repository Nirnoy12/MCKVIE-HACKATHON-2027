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
   Shared system — GPU-only transform + opacity (zero blur filter)
   for locked 60-120fps on desktop and mobile.
   ============================================================ */
type RevealVariant = 'up' | 'left' | 'right' | 'scale';

const PREMIUM_EASE = 'expo.out';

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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const from: gsap.TweenVars =
      variant === 'left' ? { x: -32, opacity: 0 }
      : variant === 'right' ? { x: 32, opacity: 0 }
      : variant === 'scale' ? { scale: 0.95, opacity: 0 }
      : { y: 26, opacity: 0 };

    const ctx = gsap.context(() => {
      gsap.fromTo(el, from, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.78,
        delay: Math.min(delay, 4) * 0.06,
        ease: PREMIUM_EASE,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      });
    });
    return () => ctx.revert();
  }, [variant, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

const IS_FINE_POINTER = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  'pointer-events-none absolute inset-0 hidden sm:block opacity-0 transition-opacity duration-[320ms] group-hover:opacity-100';
const spotlightStyle = {
  background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.9), rgba(37,99,235,0.05) 48%, transparent 74%)',
};

const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_12px_28px_-10px_rgba(15,23,42,0.10),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:border-[#2563EB]/40 hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_22px_44px_-14px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF]';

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
    if (!el || !IS_FINE_POINTER() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.48, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.48, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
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
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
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

  // Subtle scroll-linked parallax drift on the side mascot card (desktop only).
  useEffect(() => {
    const el = mascotRef.current;
    if (!el || !window.matchMedia('(min-width: 1024px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 12 },
        {
          y: -12,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  // Progress bar fills once when entering view.
  useEffect(() => {
    const el = progressBarRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgressVisible(true);
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 92%',
        once: true,
        onEnter: () => setProgressVisible(true),
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip pt-24 sm:pt-28 pb-16 sm:pb-24 bg-gradient-to-b from-[#F6F7F9] via-[#F1F3F7] to-[#F6F7F9]">
      {/* Shared keyframes: lightweight shimmer sweep + rim dash. */}
      <style>{`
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
          animation: sponsor-rim-dash 10s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sponsor-rim-flow { animation: none; }
        }
      `}</style>

      {/* Lightweight architectural circuit grid + static radial ambient tint (zero blur recompute!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] z-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 46% 52% at 12% 16%, rgba(37,99,235,0.08), transparent 70%), radial-gradient(ellipse 44% 50% at 88% 24%, rgba(100,116,139,0.07), transparent 72%), linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 80% at 50% 18%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 80% at 50% 18%, black 40%, transparent 100%)',
        }}
      />
      <div className="container-x relative-z px-4 sm:px-6">

        <Reveal variant="left">
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-[#525C6D] hover:text-[#2563EB] transition-colors mb-5 sm:mb-6">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
        </Reveal>

        {/* ================= HEADER + TIER SUMMARY CARD ================= */}
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 lg:gap-10 items-center mb-9 sm:mb-12">
          <Reveal variant="left">
            <p className="mono-label mono-label--hot mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
            <h1 className="font-['Bricolage_Grotesque'] text-[1.95rem] leading-[1.08] sm:text-5xl font-extrabold tracking-[-0.04em] text-[#0B0F19] mb-3">{info.name}</h1>
            <p className="text-sm text-[#525C6D] max-w-xl">
              Three quick steps stand between your brand and the build floor. Here's exactly what happens next —
              no upfront payment, no commitment until your package is confirmed.
            </p>
          </Reveal>

          <Reveal variant="right" delay={1}>
            <div
              onMouseMove={handleCardSpot}
              className="group relative overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[#1E293B] p-[1px] shadow-[0_16px_40px_-18px_rgba(15,23,42,0.5),0_2px_8px_rgba(15,23,42,0.16)]"
              style={{ background: 'linear-gradient(145deg, #1E293B 0%, #0D1524 48%, #162238 100%)' }}
            >
              {/* Animated subtle Cobalt rim trace (hidden on mobile for 60fps) */}
              <svg
                className="pointer-events-none absolute inset-0 hidden sm:block h-full w-full"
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
              <div className="relative overflow-hidden rounded-[21px] sm:rounded-[25px] bg-[linear-gradient(135deg,#0B1220_0%,#111C30_55%,#0F172A_100%)] p-5 sm:p-7">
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
                  className="pointer-events-none absolute inset-0 hidden sm:block opacity-0 transition-opacity duration-[360ms] group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(56,189,248,0.12), transparent 65%)',
                  }}
                />
                <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/65" />
                <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-r border-t border-[#F59E0B]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-l border-b border-[#F59E0B]/50" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-r border-b border-[#38BDF8]/50" />

                <div className="relative flex flex-wrap items-start justify-between gap-3 mb-4 sm:mb-5">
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
          <div className="mb-8 sm:mb-10 rounded-2xl border border-[#DCE1EA] bg-white p-4 sm:p-5 max-w-2xl shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_12px_28px_-14px_rgba(15,23,42,0.10),inset_0_1px_0_#FFFFFF]">
            <div ref={progressBarRef} className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
                  Onboarding Progress
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
                  Step 2 of 3
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#E2E6EE] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#38BDF8] rounded-full transition-[width] duration-[1000ms] ease-out"
                  style={{ width: progressVisible ? '66%' : '0%' }}
                />
              </div>
            </div>

            <div className="relative grid grid-cols-3 gap-2">
              <div className="absolute top-4 left-[16.66%] right-[16.66%] h-px bg-[#DCE1EA]" />
              {[
                { n: '01', label: 'Select a tier', href: '/sponsors#tiers', state: 'done' },
                { n: '02', label: 'Contact the team', href: '#contact-step', state: 'active' },
                { n: '03', label: 'Submit details', href: '#submit-step', state: 'pending' },
              ].map((step) => (
                <a key={step.n} href={step.href} className="relative z-10 flex flex-col items-center gap-1.5 sm:gap-2 group text-center">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-['JetBrains_Mono'] border-2 transition-all duration-200 group-hover:scale-110 ${
                      step.state === 'active'
                        ? 'bg-[#0F172A] border-[#0F172A] text-white shadow-[0_6px_16px_-4px_rgba(15,23,42,0.45)] ring-4 ring-[#2563EB]/15'
                        : step.state === 'done'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                        : 'bg-white border-[#DCE1EA] text-[#94A3B8]'
                    }`}
                  >
                    {step.state === 'done' ? <Check className="w-4 h-4" strokeWidth={2.5} /> : step.n}
                  </span>
                  <span className={`text-[10.5px] sm:text-[11px] leading-tight font-medium ${step.state === 'active' ? 'text-[#0B0F19] font-semibold' : 'text-[#525C6D]'} group-hover:text-[#2563EB] transition-colors`}>
                    {step.label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        {/* ================= MAIN ACTION CARDS + VISUAL ================= */}
        <div className="grid lg:grid-cols-[1fr_1fr_228px] gap-4 sm:gap-5 items-stretch">
          <Reveal variant="left" delay={1}>
            <div
              id="contact-step"
              onMouseMove={handleCardSpot}
              className="group relative overflow-hidden rounded-[22px] border border-[#E2E6EE] bg-[linear-gradient(155deg,#F2F7FF_0%,#FFFFFF_46%,#FFFFFF_100%)] p-5 sm:p-6 h-full flex flex-col scroll-mt-28 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_14px_30px_-12px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:-translate-y-1 hover:border-[#2563EB]/45 hover:shadow-[0_8px_18px_-6px_rgba(15,23,42,0.09),0_24px_46px_-14px_rgba(15,23,42,0.17)]"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#38BDF8]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-l border-b border-[#2563EB]/45" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b border-[#2563EB]/45" />
              <span aria-hidden="true" className="pointer-events-none select-none absolute -top-2 right-3 font-['Bricolage_Grotesque'] text-[3.8rem] font-extrabold leading-none text-[#0F172A]/[0.04]">
                01
              </span>
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />

              <div className="relative flex items-center justify-between gap-2 mb-4">
                <div className="w-11 h-11 rounded-full border border-white ring-2 ring-[#2563EB]/15 flex items-center justify-center bg-[linear-gradient(135deg,#FFFFFF_0%,#EFF6FF_65%,#DBEAFE_100%)] shadow-[0_4px_12px_-3px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF] transition-transform duration-300 group-hover:scale-105">
                  <HandHeart className="w-5 h-5 text-[#2563EB]" />
                </div>
                <span className="inline-flex items-center rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-2.5 py-0.5 font-['JetBrains_Mono'] text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                  Step 01 · Confirm
                </span>
              </div>

              <p className="relative font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#2563EB] mb-1.5">
                Confirm your package
              </p>
              <h2 className="relative font-['Bricolage_Grotesque'] text-xl sm:text-[22px] font-extrabold tracking-[-0.02em] text-[#0B0F19] mb-2">
                Talk to the sponsorship team
              </h2>
              <p className="relative text-[13.5px] text-[#475569] leading-relaxed mb-6 flex-1">
                Get in touch to discuss the <span className="font-semibold text-[#0F172A]">{info.name}</span> and confirm the details. The committee typically responds within one business day.
              </p>
              <Magnetic strength={10} className="w-full">
                <ProgressLink to="/contact" className="btn btn--ghost !py-2.5 w-full justify-center hover:!border-[#2563EB] hover:!bg-[#2563EB] hover:!text-white">
                  Contact the team <ArrowRight className="w-4 h-4" />
                </ProgressLink>
              </Magnetic>
              <button
                type="button"
                onClick={copyEmail}
                className={`toggle-squash relative mt-3 mx-auto inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-['JetBrains_Mono'] transition-all duration-300 ${
                  emailCopied
                    ? 'border-[#0D9488]/35 bg-[#F0FDFA] text-[#0D9488] font-semibold'
                    : 'border-[#DCE1EA] bg-white text-[#475569] hover:border-[#2563EB]/40 hover:text-[#2563EB]'
                }`}
              >
                {emailCopied ? <Check className="w-3 h-3" strokeWidth={2.5} /> : <Copy className="w-3 h-3" />}
                {emailCopied ? 'Email copied!' : `Copy ${GENERAL_EMAIL}`}
              </button>
            </div>
          </Reveal>

          <Reveal variant="right" delay={2}>
            <div
              id="submit-step"
              onMouseMove={handleCardSpot}
              className="group relative overflow-hidden rounded-[22px] border border-[#E2E6EE] bg-[linear-gradient(155deg,#F0FCFF_0%,#FFFFFF_46%,#FFFFFF_100%)] p-5 sm:p-6 h-full flex flex-col scroll-mt-28 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_14px_30px_-12px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:-translate-y-1 hover:border-[#06B6D4]/50 hover:shadow-[0_8px_18px_-6px_rgba(15,23,42,0.09),0_24px_46px_-14px_rgba(15,23,42,0.17)]"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F172A] via-[#06B6D4] to-[#2563EB]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-l border-b border-[#06B6D4]/45" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b border-[#06B6D4]/45" />
              <span aria-hidden="true" className="pointer-events-none select-none absolute -top-2 right-3 font-['Bricolage_Grotesque'] text-[3.8rem] font-extrabold leading-none text-[#0F172A]/[0.04]">
                02
              </span>
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />

              <div className="relative flex items-center justify-between gap-2 mb-4">
                <div className="w-11 h-11 rounded-full border border-white ring-2 ring-[#06B6D4]/15 flex items-center justify-center bg-[linear-gradient(135deg,#FFFFFF_0%,#ECFEFF_65%,#CFFAFE_100%)] shadow-[0_4px_12px_-3px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF] transition-transform duration-300 group-hover:scale-105">
                  <FileText className="w-5 h-5 text-[#0891B2]" />
                </div>
                <span className="inline-flex items-center rounded-full border border-[#06B6D4]/30 bg-[#ECFEFF] px-2.5 py-0.5 font-['JetBrains_Mono'] text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#0E7490]">
                  Step 02 · Submit
                </span>
              </div>

              <p className="relative font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#0891B2] mb-1.5">
                After confirmation
              </p>
              <h2 className="relative font-['Bricolage_Grotesque'] text-xl sm:text-[22px] font-extrabold tracking-[-0.02em] text-[#0B0F19] mb-2">
                Submit your sponsorship details
              </h2>
              <p className="relative text-[13.5px] text-[#475569] leading-relaxed mb-6 flex-1">
                Once the team confirms your package, hold the button below to confirm and open the official Google Form.
              </p>
              <Magnetic strength={10} className="w-full">
                <HoldConfirmButton href={GOOGLE_FORM_URL} label="Hold to open form" />
              </Magnetic>
              <p className="relative font-['JetBrains_Mono'] text-[10.5px] text-[#64748B] mt-3 text-center">
                Hold 0.85s · or{' '}
                <a
                  href={GOOGLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2563EB] font-semibold underline underline-offset-2 hover:text-[#1D4ED8] transition-colors"
                >
                  open directly ↗
                </a>
              </p>
            </div>
          </Reveal>

          {/* Side visual — Machined Obsidian Showcase Pedestal (matches top summary console!) */}
          <Reveal variant="scale" delay={3} className="hidden lg:block h-full">
            <div
              ref={mascotRef}
              className="relative overflow-hidden rounded-[22px] border border-[#1E293B] bg-[linear-gradient(155deg,#0B1220_0%,#111C30_58%,#0F172A_100%)] p-4 h-full flex flex-col items-center justify-between shadow-[0_14px_34px_-16px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.3) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />
              <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 border-l border-t border-[#38BDF8]/60" />
              <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 border-r border-t border-[#F59E0B]/55" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-l border-b border-[#F59E0B]/50" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b border-[#38BDF8]/55" />

              <div className="relative flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[9px] font-bold uppercase tracking-[0.12em] text-[#38BDF8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                  Partners
                </span>
                <span className="font-['JetBrains_Mono'] text-[9px] text-[#64748B]">2K27</span>
              </div>

              <div className="relative my-3 w-full rounded-xl bg-white p-2.5 shadow-[0_8px_22px_-8px_rgba(0,0,0,0.45)]">
                <img
                  src={ASSETS.mascotMinionDuo}
                  alt="Two mascots shaking hands, representing a sponsorship partnership"
                  className="w-full h-auto object-contain"
                />
              </div>

              <div className="relative text-center">
                <p className="font-['Bricolage_Grotesque'] text-xs font-extrabold text-white leading-tight">
                  Let&apos;s build together
                </p>
                <p className="font-['JetBrains_Mono'] text-[9px] uppercase tracking-[0.1em] text-[#94A3B8] mt-1">
                  GDGoC × CSE (AI &amp; ML)
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ================= TRUST SIGNALS ================= */}
        <div className="grid sm:grid-cols-3 gap-4 mt-5 sm:mt-6">
          {TRUST_SIGNALS.map((t, i) => {
            const accents = [
              {
                surface: 'bg-[linear-gradient(155deg,#F2F7FF_0%,#FFFFFF_55%)] border-[#DCE7FB] hover:border-[#2563EB]/45',
                bar: 'from-[#0F172A] via-[#2563EB] to-[#38BDF8]',
                ring: 'ring-[#2563EB]/15 bg-[linear-gradient(135deg,#FFFFFF_0%,#EFF6FF_100%)] text-[#2563EB]',
                idx: 'text-[#2563EB]',
              },
              {
                surface: 'bg-[linear-gradient(155deg,#FFFBF0_0%,#FFFFFF_55%)] border-[#F3E5C2] hover:border-[#D97706]/45',
                bar: 'from-[#92400E] via-[#D97706] to-[#F59E0B]',
                ring: 'ring-[#D97706]/15 bg-[linear-gradient(135deg,#FFFFFF_0%,#FFFBEB_100%)] text-[#D97706]',
                idx: 'text-[#B45309]',
              },
              {
                surface: 'bg-[linear-gradient(155deg,#F2FDFA_0%,#FFFFFF_55%)] border-[#C9EFE8] hover:border-[#0D9488]/45',
                bar: 'from-[#115E59] via-[#0D9488] to-[#2DD4BF]',
                ring: 'ring-[#0D9488]/15 bg-[linear-gradient(135deg,#FFFFFF_0%,#F0FDFA_100%)] text-[#0D9488]',
                idx: 'text-[#0F766E]',
              },
            ];
            const a = accents[i % accents.length];
            return (
              <Reveal key={t.label} variant="up" delay={i}>
                <div
                  onMouseMove={handleCardSpot}
                  className={`group relative overflow-hidden rounded-2xl border ${a.surface} p-4 sm:p-5 h-full shadow-[0_2px_6px_-1px_rgba(15,23,42,0.04),0_10px_24px_-12px_rgba(15,23,42,0.10),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:-translate-y-1`}
                >
                  <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r ${a.bar}`} />
                  <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                  <div className="relative flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-full border border-white ring-2 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-3px_rgba(15,23,42,0.14)] transition-transform duration-300 group-hover:scale-105 ${a.ring}`}>
                      <t.icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13.5px] font-bold text-[#0B0F19] leading-snug">{t.label}</p>
                        <span className={`font-['JetBrains_Mono'] text-[9.5px] font-bold tabular-nums opacity-55 ${a.idx}`}>
                          0{i + 1}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">{t.copy}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* ================= INTERACTIVE PREP CHECKLIST WITH CIRCULAR RING ================= */}
        <Reveal variant="up" delay={4}>
          <div
            onMouseMove={handleCardSpot}
            className="group relative overflow-hidden mt-6 rounded-[20px] sm:rounded-[24px] border border-dashed border-[#CBD5E1] bg-white p-5 sm:p-7 shadow-[0_10px_28px_-16px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] transition-transform duration-[320ms] hover:-translate-y-1"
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