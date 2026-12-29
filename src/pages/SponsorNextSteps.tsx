import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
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
   glass cards with cursor-spotlight hover.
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
          duration: 0.75,
          delay: delay * 0.07,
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

const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100';
const spotlightStyle = {
  background: 'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.85), rgba(37,99,235,0.05) 46%, transparent 72%)',
};

const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white/96 backdrop-blur-xl shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_14px_32px_-10px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF,inset_0_-1px_0_rgba(15,23,42,0.04)] transition-[border-color,box-shadow,background-color,transform] duration-300 hover:border-[#2563EB]/38 hover:bg-white hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_26px_54px_-14px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF]';

export const SponsorNextSteps: React.FC = () => {
  const { tier } = useParams<{ tier: string }>();
  const info = (tier && TIER_INFO[tier]) || { name: 'Sponsorship Package', price: '' };

  const progressBarRef = useRef<HTMLDivElement>(null);
  const [progressVisible, setProgressVisible] = useState(false);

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

  return (
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-gradient-to-b from-[#F6F7F9] via-[#F1F3F7] to-[#F6F7F9]">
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
            <div onMouseMove={handleCardSpot} className={`group ${GLASS} p-6`}>
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
              <div className="relative flex items-start justify-between mb-4">
                <div>
                  <p className="mono-label mb-1">Selected package</p>
                  <p className="font-['Bricolage_Grotesque'] text-lg font-extrabold text-[#0B0F19]">{info.name}</p>
                </div>
                {info.price && (
                  <p className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-gradient-hot">{info.price}</p>
                )}
              </div>
              {info.highlight && (
                <ul className="relative space-y-2 border-t border-[#E2E6EE] pt-4">
                  {info.highlight.map((h) => (
                    <li key={h} className="flex gap-2 text-xs text-[#525C6D]">
                      <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" /> {h}
                    </li>
                  ))}
                </ul>
              )}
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
                className="h-full bg-gradient-to-r from-[#0F172A] to-[#2563EB] rounded-full transition-[width] duration-[900ms] ease-out"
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
                <HandHeart className="w-5 h-5 text-[#2563EB]" />
                <span className="mono-label">01 / 02</span>
              </div>
              <p className="relative mono-label mono-label--hot mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="relative font-['Bricolage_Grotesque'] text-xl font-extrabold text-[#0F172A] mb-2">Talk to the sponsorship team</h2>
              <p className="relative text-sm text-[#475569] mb-6 flex-1">
                Get in touch to discuss the {info.name} and confirm the details. The committee typically responds
                within one business day.
              </p>
              <Link to="/contact" className="relative btn btn--ghost w-full transition-transform duration-200 hover:scale-[1.02] active:scale-95">
                Contact the team <ArrowRight className="w-4 h-4" />
              </Link>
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
                <FileText className="w-5 h-5 text-[#06B6D4]" />
                <span className="mono-label">02 / 02</span>
              </div>
              <p className="relative mono-label mono-label--hot mb-2">AFTER CONFIRMATION</p>
              <h2 className="relative font-['Bricolage_Grotesque'] text-xl font-extrabold text-[#0F172A] mb-2">Submit your sponsorship details</h2>
              <p className="relative text-sm text-[#475569] mb-6 flex-1">
                Once the team confirms your package, use the Google Form to send your sponsorship details.
              </p>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="relative btn btn--hot w-full transition-transform duration-200 hover:scale-[1.02] active:scale-95"
                data-magnetic
              >
                Open submission form <ExternalLink className="w-4 h-4" />
              </a>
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
                <t.icon className="relative w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div className="relative">
                  <p className="text-sm font-semibold text-[#0F172A]">{t.label}</p>
                  <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{t.copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ================= PREP CHECKLIST ================= */}
        <Reveal variant="up" delay={4}>
          <div onMouseMove={handleCardSpot} className="group relative overflow-hidden mt-6 rounded-2xl border border-dashed border-[#CBD5E1] bg-white/75 backdrop-blur-xl p-6 transition-transform duration-300 hover:-translate-y-1.5">
            <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
            <h3 className="relative mono-label mono-label--hot mb-4">// What to keep ready before you reach out</h3>
            <ul className="relative grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {PREP_CHECKLIST.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-[#0F172A] leading-relaxed">
                  <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" /> {item}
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