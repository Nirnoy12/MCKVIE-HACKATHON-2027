import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft, ArrowRight, HandHeart, ExternalLink, FileText,
  Check, ShieldCheck, Clock3, Sparkles,
} from 'lucide-react';
import { ASSETS } from '../assets';

gsap.registerPlugin(ScrollTrigger);

/* Change this to your real Google Form link once ready. */
const GOOGLE_FORM_URL = 'https://forms.gle/REPLACE_WITH_ACTUAL_FORM_LINK';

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

const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100';
const spotlightStyle = {
  background: 'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,240,0.65), rgba(183,102,72,0.07) 46%, transparent 72%)',
};

const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#A96D58]/20 bg-[#F7F2E9]/82 backdrop-blur-xl shadow-[0_18px_48px_-30px_rgba(81,66,57,0.38),inset_0_1px_0_rgba(255,255,255,0.78)] transition-[border-color,box-shadow,background-color,transform] duration-300 hover:border-[#A96D58]/35 hover:bg-[#F7F2E9]/92 hover:shadow-[0_24px_52px_-28px_rgba(81,66,57,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]';

/** Clay-morphism icon badge — soft puffy dual-shadow surface instead of a flat tint. */
const CLAY =
  'bg-gradient-to-br from-[#F7F2E9] to-[#EDE2D1] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.7),inset_-2px_-2px_5px_rgba(183,101,73,0.18),3px_4px_10px_-2px_rgba(81,66,57,0.22)]';

/** Expanding ripple from the click point — attached to primary buttons via onMouseDown. */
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

/** Magnetic wrapper — pulls the button gently toward the cursor within a small radius. */
const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({
  children,
  strength = 12,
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

/** Button → Progress — for the one button that navigates elsewhere in-app (Contact the team). */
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

export const SponsorNextSteps: React.FC = () => {
  const { tier } = useParams<{ tier: string }>();
  const info = (tier && TIER_INFO[tier]) || { name: 'Sponsorship Package', price: '' };

  const progressBarRef = useRef<HTMLDivElement>(null);
  const [progressVisible, setProgressVisible] = useState(false);
  const blobsRef = useRef<HTMLDivElement>(null);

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
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-[#EDE2D1]">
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

      {/* Soft atmospheric color blobs with scroll-linked parallax drift, matching Sponsors.tsx. */}
      <div ref={blobsRef} className="pointer-events-none fixed inset-x-0 top-0 h-screen overflow-hidden -z-10" aria-hidden="true">
        <div data-blob className="absolute top-10 -left-20 w-[340px] h-[340px] rounded-full bg-[#B76549]/18 blur-[90px]" />
        <div data-blob className="absolute top-40 right-[-70px] w-[400px] h-[400px] rounded-full bg-[#A96D58]/14 blur-[110px]" />
        <div data-blob className="absolute top-96 left-1/3 w-[280px] h-[280px] rounded-full bg-[#D9C5AD]/25 blur-[80px]" />
      </div>

      <div className="container-x relative-z px-4 sm:px-6">

        <Reveal variant="left">
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-[#827367] hover:text-[#B76549] transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
        </Reveal>

        {/* ================= HEADER + TIER SUMMARY CARD ================= */}
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center mb-12">
          <Reveal variant="left">
            <p className="mono-label mono-label--hot mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
            <h1 className="font-['Orbitron'] text-3xl sm:text-5xl font-black text-[#514239] mb-3 tracking-tight">{info.name}</h1>
            <p className="text-sm text-[#827367] max-w-xl">
              Three quick steps stand between your brand and the build floor. Here's exactly what happens next —
              no upfront payment, no commitment until your package is confirmed.
            </p>
          </Reveal>

          <Reveal variant="right" delay={1}>
            <div className="gradient-border rounded-2xl">
              <div onMouseMove={handleCardSpot} className={`group ${GLASS} !rounded-2xl !border-0 p-6`}>
                <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                <div className="relative flex items-start justify-between mb-4">
                  <div>
                    <p className="mono-label mb-1">Selected package</p>
                    <p className="font-['Orbitron'] text-lg font-bold text-[#514239]">{info.name}</p>
                  </div>
                  {info.price && (
                    <p className="font-['Orbitron'] text-2xl font-black text-gradient-hot">{info.price}</p>
                  )}
                </div>
                {info.highlight && (
                  <ul className="relative space-y-2 border-t border-[#D9C5AD] pt-4">
                    {info.highlight.map((h) => (
                      <li key={h} className="flex gap-2 text-xs text-[#827367]">
                        <Check className="w-3.5 h-3.5 text-[#B76549] shrink-0 mt-0.5" /> {h}
                      </li>
                    ))}
                  </ul>
                )}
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
            <div className="h-1.5 rounded-full bg-[#D9C5AD] overflow-hidden">
              <div
                className="h-full bg-[#B76549] rounded-full transition-[width] duration-[900ms] ease-out"
                style={{ width: progressVisible ? '66%' : '0%' }}
              />
            </div>
          </div>

          <div className="relative flex items-center justify-between mb-12 max-w-2xl">
            <div className="absolute top-4 left-4 right-4 h-px bg-[#D9C5AD]" />
            {[
              { n: '01', label: 'Select a tier', href: '/sponsors#tiers', state: 'done' },
              { n: '02', label: 'Contact the team', href: '#contact-step', state: 'active' },
              { n: '03', label: 'Submit your details', href: '#submit-step', state: 'pending' },
            ].map((step) => (
              <a key={step.n} href={step.href} className="relative z-10 flex flex-col items-center gap-2 group">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-['JetBrains_Mono'] border-2 transition-all duration-200 group-hover:scale-110 ${
                    step.state === 'active'
                      ? 'bg-[#B76549] border-[#B76549] text-[#F7F2E9]'
                      : step.state === 'done'
                      ? 'bg-[#F7F2E9] border-[#B76549] text-[#B76549]'
                      : 'bg-[#F7F2E9] border-[#D9C5AD] text-[#827367]'
                  }`}
                >
                  {step.state === 'done' ? <Check className="w-4 h-4" /> : step.n}
                </span>
                <span className={`text-[11px] font-medium whitespace-nowrap ${step.state === 'active' ? 'text-[#514239]' : 'text-[#827367]'} group-hover:text-[#B76549] transition-colors`}>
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
              <div className={`relative w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${CLAY}`}>
                <HandHeart className="w-5 h-5 text-[#B76549]" />
              </div>
              <div className="relative flex items-center justify-between mb-1">
                <span className="mono-label">01 / 02</span>
              </div>
              <p className="relative mono-label mono-label--hot mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="relative text-xl font-bold text-[#514239] mb-2">Talk to the sponsorship team</h2>
              <p className="relative text-sm text-[#827367] mb-6 flex-1">
                Get in touch to discuss the {info.name} and confirm the details. The committee typically responds
                within one business day.
              </p>
              <Magnetic strength={10} className="w-full">
                <ProgressLink to="/contact" className="btn btn--ghost w-full justify-center">
                  Contact the team <ArrowRight className="w-4 h-4" />
                </ProgressLink>
              </Magnetic>
            </div>
          </Reveal>

          <Reveal variant="right" delay={2}>
            <div
              id="submit-step"
              onMouseMove={handleCardSpot}
              className={`group ${GLASS} p-7 h-full flex flex-col scroll-mt-28 hover:-translate-y-1.5`}
            >
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
              <div className={`relative w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${CLAY}`}>
                <FileText className="w-5 h-5 text-[#B76549]" />
              </div>
              <div className="relative flex items-center justify-between mb-1">
                <span className="mono-label">02 / 02</span>
              </div>
              <p className="relative mono-label mono-label--hot mb-2">AFTER CONFIRMATION</p>
              <h2 className="relative text-xl font-bold text-[#514239] mb-2">Submit your sponsorship details</h2>
              <p className="relative text-sm text-[#827367] mb-6 flex-1">
                Once the team confirms your package, use the Google Form to send your sponsorship details.
              </p>
              <Magnetic strength={10} className="w-full">
                <a
                  href={GOOGLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseDown={addRipple}
                  className="relative btn btn--hot w-full justify-center overflow-hidden"
                >
                  Open submission form <ExternalLink className="w-4 h-4" />
                </a>
              </Magnetic>
              <p className="relative mono-label mt-2 text-center">Opens the Google Form in a new tab</p>
            </div>
          </Reveal>

          {/* Side visual — hidden on small screens, adds warmth without being decorative filler */}
          <Reveal variant="scale" delay={3}>
            <div className="hidden lg:flex holo-screen w-48 h-full items-center justify-center p-4">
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
                  <t.icon className="w-4 h-4 text-[#B76549]" />
                </div>
                <div className="relative">
                  <p className="text-sm font-semibold text-[#514239]">{t.label}</p>
                  <p className="text-xs text-[#827367] mt-0.5 leading-relaxed">{t.copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ================= PREP CHECKLIST ================= */}
        <Reveal variant="up" delay={4}>
          <div onMouseMove={handleCardSpot} className="group relative overflow-hidden mt-6 rounded-xl border border-dashed border-[#D9C5AD] bg-[#F7F2E9]/60 backdrop-blur-xl p-6 transition-transform duration-300 hover:-translate-y-1.5">
            <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
            <h3 className="relative mono-label mono-label--hot mb-4">// What to keep ready before you reach out</h3>
            <ul className="relative grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {PREP_CHECKLIST.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-[#514239] leading-relaxed">
                  <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default SponsorNextSteps;