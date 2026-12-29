import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2, Sparkles, Check, ArrowRight, ArrowLeft, Download,
  Users, School, Globe2, Clock, Mail, Phone, Crown,
  Target, Rocket, Handshake, Quote, ChevronDown,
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

interface SpotlightEntry extends PastEntry {
  description: string;
  link?: string;
}

const SPOTLIGHT: SpotlightEntry[] = [
  {
    id: 'time',
    name: 'T.I.M.E.',
    tagline: '',
    logo: ASSETS.logoTime,
    description:
      "T.I.M.E. has spent decades helping students prepare for competitive exams and plan their academic futures with confidence. As a sponsor of MCKVIE Hackathon, they continue that mission by supporting young developers early in their careers — encouraging the same discipline and ambition that goes into cracking a tough entrance exam.",
    link: 'https://www.time4education.com/',
  },
  {
    id: 'imperial',
    name: 'Imperial Overseas Educational Consultants',
    tagline: '',
    logo: ASSETS.logoImperial,
    boost: 1.22,
    description:
      'Imperial Overseas works with students across the region who dream of studying abroad, guiding them through university selection, applications and visas. Their support for MCKVIE Hackathon reflects a shared belief: that talented students deserve a clear path to global opportunity, whether that path runs through a classroom or a 12-hour hackathon.',
    link: '#', // TODO: add Imperial Overseas' official website link here
  },
  {
    id: 'iete',
    name: 'IETE',
    tagline: '',
    logo: ASSETS.logoIete,
    boost: 1.2,
    description:
      "The Institution of Electronics and Telecommunication Engineers is one of India's most respected professional bodies, representing engineers across electronics, telecom and allied fields. Their partnership brings decades of technical credibility to MCKVIE Hackathon and connects student builders to a much larger professional community.",
    link: 'https://www.iete.org/',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    tagline: '',
    logo: ASSETS.logoPerplexity,
    boost: 1.35,
    description:
      "Perplexity is reshaping how people search for and understand information, using AI to deliver direct, well-sourced answers instead of a list of links. By backing MCKVIE Hackathon, they're investing in the next generation of builders who are already growing up with AI as a everyday tool rather than a novelty.",
    link: 'https://www.perplexity.ai/',
  },
  {
    id: 'kompath',
    name: 'Kompath Printing House',
    tagline: '',
    logo: ASSETS.logoKompath,
    description:
      'Every banner, poster and piece of merchandise that gives MCKVIE Hackathon its on-ground identity passes through Kompath Printing House. Their craftsmanship turns a digital design into something hackers can actually hold, wear and remember long after the weekend ends.',
    link: '#', // TODO: add Kompath Printing House's official website / page link here
  },
  {
    id: 'ktech',
    name: 'K-Tech',
    tagline: '',
    logo: ASSETS.logoKtech,
    description:
      'K-Tech focuses on practical, hands-on technical training that bridges the gap between classroom theory and real-world skill. Their support for MCKVIE Hackathon lines up naturally with their mission — giving students a high-pressure, real environment to apply exactly the kind of skills they train people to build.',
    link: '#', // TODO: add K-Tech's official website / page link here
  },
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
   way back up, exactly like the Home page's pinned timeline.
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
      <span aria-hidden className="text-[#CBD5E1]">{children}</span>
      <span ref={inkRef} className="absolute inset-0 overflow-hidden whitespace-nowrap text-[#0F172A]" style={{ width: 0 }}>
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
  background: 'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.85), rgba(37,99,235,0.05) 46%, transparent 72%)',
};

/** Glass card — crisp porcelain glass with 3-layer optical shadow elevation. */
const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white/96 backdrop-blur-xl shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_14px_32px_-10px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF,inset_0_-1px_0_rgba(15,23,42,0.04)] transition-[border-color,box-shadow,background-color,transform] duration-300 hover:border-[#2563EB]/38 hover:bg-white hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_26px_54px_-14px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF]';

/* ============================================================
   REUSABLE: recessed brushed-platinum architectural frame
   ============================================================ */
const SectionFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div
    className={`relative rounded-[26px] border border-[#DCE1EA] bg-[#EEF1F6]/85 backdrop-blur-xl p-5 sm:p-7 overflow-hidden shadow-[inset_0_2px_6px_rgba(15,23,42,0.06),0_16px_40px_-26px_rgba(15,23,42,0.12)] ${className}`}
    style={{
      backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1.4px)',
      backgroundSize: '16px 16px',
    }}
  >
    <span className="absolute top-3.5 left-3.5 w-2 h-2 rounded-full bg-[#2563EB]/55" />
    <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-[#D97706]/55" />
    <span className="absolute bottom-3.5 left-3.5 w-2 h-2 rounded-full bg-[#D97706]/55" />
    <span className="absolute bottom-3.5 right-3.5 w-2 h-2 rounded-full bg-[#2563EB]/55" />
    <div className="relative z-10">{children}</div>
  </div>
);

/* ============================================================
   REUSABLE: logo-only grid card — glass surface, bigger logos,
   cursor spotlight + lift on hover.
   ============================================================ */
const GridLogoCard: React.FC<{ entry: PastEntry }> = ({ entry }) => (
  <div
    onMouseMove={handleCardSpot}
    className={`group ${GLASS} h-28 sm:h-32 flex items-center justify-center p-5 hover:-translate-y-1.5`}
  >
    <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
    {entry.logo ? (
      <img
        src={entry.logo}
        alt={`${entry.name} logo`}
        className="relative max-h-16 sm:max-h-20 max-w-[84%] object-contain transition-transform duration-300 group-hover:scale-[1.05]"
        style={entry.boost ? { transform: `scale(${entry.boost})` } : undefined}
        loading="lazy"
      />
    ) : (
      <span className="relative text-sm font-semibold text-[#0F172A] text-center px-2">{entry.name}</span>
    )}
  </div>
);

/* ============================================================
   FEATURED SPONSOR SPOTLIGHT — carousel, glass card, fade/slide
   on every prev/next/dot interaction.
   ============================================================ */
const SpotlightCarousel: React.FC<{ items: SpotlightEntry[] }> = ({ items }) => {
  const [index, setIndex] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const total = items.length;

  const animateTo = (next: number) => {
    const el = contentRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIndex(next);
      return;
    }
    gsap.to(el, {
      opacity: 0,
      y: 8,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setIndex(next);
        gsap.fromTo(el, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
      },
    });
  };

  const go = (dir: number) => animateTo((index + dir + total) % total);
  const current = items[index];
  const hasRealLink = current.link && current.link !== '#';

  return (
    <div className={`${GLASS} p-5 sm:p-8`}>
      <div ref={contentRef} className="grid md:grid-cols-[260px_1fr] gap-6 sm:gap-8 items-center">
        <div
          onMouseMove={handleCardSpot}
          className="group relative bg-white border border-[#CBD5E1] rounded-2xl h-40 sm:h-48 flex items-center justify-center p-6 overflow-hidden shadow-sm"
        >
          <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
          {current.logo ? (
            <img
              src={current.logo}
              alt={`${current.name} logo`}
              className="relative max-h-20 sm:max-h-24 max-w-[85%] object-contain"
              style={current.boost ? { transform: `scale(${current.boost})` } : undefined}
              loading="lazy"
            />
          ) : (
            <span className="relative text-base font-bold text-[#0F172A] text-center">{current.name}</span>
          )}
        </div>

        <div>
          <h3 className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-[#0F172A] mb-2">{current.name}</h3>
          <p className="text-sm text-[#475569] leading-relaxed">{current.description}</p>
          {hasRealLink && (
            <a
              href={current.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] underline underline-offset-4 hover:text-[#1D4ED8] transition-colors mt-4"
            >
              Visit official page <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 mt-6 sm:mt-7">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous sponsor"
          className="w-9 h-9 rounded-full border border-[#DCE1EA] bg-white flex items-center justify-center text-[#0B0F19] transition-all duration-200 hover:bg-[#0F172A] hover:text-white hover:border-[#0F172A] hover:scale-110 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              onClick={() => animateTo(i)}
              aria-label={`Go to ${it.name}`}
              className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-6 bg-[#0F172A]' : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next sponsor"
          className="w-9 h-9 rounded-full border border-[#DCE1EA] bg-white flex items-center justify-center text-[#0B0F19] transition-all duration-200 hover:bg-[#0F172A] hover:text-white hover:border-[#0F172A] hover:scale-110 active:scale-95"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/** Shared card for every tier — distinct metallic/gemstone accent bar & multi-layer elevation. */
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

const TierCard: React.FC<{ tier: TierData; flagship?: boolean; compact?: boolean }> = ({ tier, flagship, compact }) => {
  if (flagship) {
    return (
      <div onMouseMove={handleCardSpot} className={`group ${GLASS} !rounded-[26px] border-2 !border-[#0F172A]/25 p-5 sm:p-8 hover:-translate-y-1.5`}>
        <span className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#F59E0B]" aria-hidden="true" />
        <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
        <span className="absolute top-0 right-0 bg-[#0F172A] text-[#F59E0B] text-[10px] font-['JetBrains_Mono'] font-bold tracking-widest uppercase px-3 sm:px-4 py-1 sm:py-1.5 rounded-bl-xl rounded-tr-[22px] z-10">
          Flagship
        </span>
        <div className="relative z-10 flex flex-col md:flex-row gap-5 sm:gap-6 md:items-center pt-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0F172A] ring-1 ring-[#F59E0B]/35 flex items-center justify-center shrink-0 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.45)] transition-transform duration-300 group-hover:scale-105">
            <Crown className="w-6 h-6 sm:w-7 sm:h-7 text-[#F59E0B]" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="mono-label mono-label--hot">// Most visible package</span>
            <h3 className="font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-[#0B0F19] mt-1 mb-4">{tier.name}</h3>
            <ul className="grid grid-cols-1 gap-y-2.5">
              {tier.benefits.map((b, idx) => (
                <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#0B0F19] leading-relaxed items-start">
                  <Check className={`w-4 h-4 shrink-0 mt-0.5 ${idx % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'}`} strokeWidth={2.5} />
                  <span className="md:whitespace-nowrap">{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link to={`/sponsors/payment/${tier.slug}`} className="btn btn--hot w-full md:w-auto justify-center shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95" data-magnetic>
            Select Title <ArrowRight className="w-3.5 h-3.5 text-[#F59E0B]" />
          </Link>
        </div>
      </div>
    );
  }

  const style = TIER_STYLES[tier.slug] ?? TIER_STYLES.diamond;
  return (
    <article
      onMouseMove={handleCardSpot}
      className={`group ${GLASS} ${style.hover} ${compact ? 'p-5 sm:p-6' : 'p-5 sm:p-7'} h-full flex flex-col hover:-translate-y-1.5`}
    >
      <span className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.bar} opacity-85`} aria-hidden="true" />
      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
      <span className={`relative mono-label mb-2 font-semibold ${style.eyebrow}`}>
        {compact ? '// Partnership package' : '// Premium package'}
      </span>
      <h3 className={`relative font-['Bricolage_Grotesque'] font-extrabold text-[#0B0F19] mb-4 ${compact ? 'text-base sm:text-lg' : 'text-xl'}`}>{tier.name}</h3>
      <ul className="relative space-y-2.5 border-t border-[#E2E6EE] pt-4 sm:pt-5 flex-1">
        {tier.benefits.map((b) => (
          <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#0B0F19] leading-relaxed items-start">
            <Check className={`w-4 h-4 shrink-0 mt-0.5 ${style.check}`} strokeWidth={2.5} />
            <span className="min-w-0 break-words">{b}</span>
          </li>
        ))}
      </ul>
      <Link to={`/sponsors/payment/${tier.slug}`} className="relative btn btn--ghost w-full justify-center mt-6">
        Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </article>
  );
};

export const Sponsors: React.FC = () => {
  const [downloaded, setDownloaded] = useState(false);
  const heroImgFloatRef = useRef<HTMLDivElement>(null);

  // Idle float on the hero mascot, matching the Home page's card float loops.
  useEffect(() => {
    const el = heroImgFloatRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tween = gsap.to(el, { y: -6, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    return () => {
      tween.kill();
      gsap.set(el, { clearProps: 'transform' });
    };
  }, []);

  const downloadBrochure = () => {
    const lines = [
      'MCKVIE HACKATHON 2K27 - SPONSORSHIP PROSPECTUS & PARTNERSHIP PACKAGES',
      'MCKV Institute of Engineering, Liluah, Howrah - 711204',
      '13 March 2027',
      '',
      'PARTNERSHIP PACKAGES',
      ...TIERS.flatMap((t) => [t.name, ...t.benefits.map((b) => '  - ' + b), '']),
      'CUSTOM PACKAGES',
      ...CUSTOM_TIERS.map((c) => '  - ' + c.label + ': ' + c.benefit),
      '',
      'CONTACT',
      'Email: ' + GENERAL_EMAIL,
      ...CONTACTS.map((c) => c.name + ': ' + c.phone),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const element = document.createElement('a');
    element.href = url;
    element.download = 'MCKVIE_Hackathon_2027_Sponsorship_Prospectus.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3000);
  };

  const titleTier = TIERS.find((t) => t.highlight)!;
  const midTiers = TIERS.filter((t) => t.slug === 'diamond' || t.slug === 'gold');
  const lowTiers = TIERS.filter((t) => t.slug === 'silver' || t.slug === 'bronze');

  return (
    <div className="relative min-h-screen overflow-x-clip pt-24 sm:pt-28 pb-16 sm:pb-20 bg-gradient-to-b from-[#F6F7F9] via-[#F1F3F7] to-[#F6F7F9]">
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
                <p className="text-sm text-[#525C6D] leading-relaxed max-w-lg">
                  A 12-hour offline, open-innovation hackathon jointly hosted by GDGoC MCKVIE and the Department of
                  CSE (AI &amp; ML), bringing together aspiring developers from 50+ colleges.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
                  <a href="#tiers" className="btn btn--hot justify-center sm:justify-start transition-transform duration-200 hover:scale-105 active:scale-95" data-magnetic>
                    <Sparkles className="w-4 h-4 text-[#38BDF8]" /> Explore packages
                  </a>
                  <button
                    type="button"
                    onClick={downloadBrochure}
                    className="btn btn--ghost justify-center sm:justify-start transition-transform duration-200 hover:scale-105 active:scale-95"
                  >
                    <Download className="w-4 h-4 text-[#2563EB]" /> {downloaded ? 'Downloaded' : 'Download prospectus'}
                  </button>
                </div>
              </Reveal>

              <Reveal variant="right" delay={2}>
                <div className="flex items-center gap-3 sm:gap-4">
                  <div ref={heroImgFloatRef} className="relative bg-white border border-[#E2E6EE] rounded-2xl overflow-hidden h-28 w-28 sm:h-36 sm:w-36 shrink-0 shadow-sm">
                    <img
                      src={ASSETS.mascotMinionChampion}
                      alt="MCKVIE Hackathon mascot lifting the trophy"
                      className="w-full h-full object-contain p-2.5"
                      loading="eager"
                    />
                  </div>
                  <div
                    onMouseMove={handleCardSpot}
                    className="group relative flex-1 bg-white/90 border border-[#E2E6EE] rounded-2xl p-3.5 sm:p-4 overflow-hidden shadow-sm transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                    <p className="relative font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-[#0B0F19]">13 March</p>
                    <p className="relative mono-label mt-0.5">Tentative date · 2027</p>
                    <div className="relative h-px bg-[#E2E6EE] my-2" />
                    <p className="relative text-xs text-[#525C6D] leading-relaxed">MCKV Institute of Engineering, Liluah, Howrah</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Reveal>

        {/* ================= WHY SPONSOR ================= */}
        <section className="mt-10 sm:mt-14">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-7 lg:gap-10 items-start">
            <Reveal variant="left">
              <span className="mono-label mono-label--hot">// Why sponsor us</span>
              <h2 className="font-['Bricolage_Grotesque'] text-xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0B0F19] mt-3 leading-snug">
                Invest in the next generation of innovators, developers and technology leaders.
              </h2>
              <div className="relative mt-5 pl-5 sm:pl-6 border-l-2 border-[#0F172A]/25">
                <Quote className="w-5 h-5 text-[#2563EB]/70 absolute -left-[11px] -top-1 bg-[#F2F4F8]" />
                <p className="text-sm text-[#525C6D] leading-relaxed italic">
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
                  { box: 'bg-[#EFF6FF] border-blue-200/80 text-[#2563EB]' },
                  { box: 'bg-[#FFFBEB] border-amber-200/80 text-[#D97706]' },
                  { box: 'bg-[#F0FDFA] border-teal-200/80 text-[#0D9488]' },
                ];
                const t = tones[i % tones.length];
                return (
                  <Reveal key={r.title} variant="right" delay={i}>
                    <div onMouseMove={handleCardSpot} className={`group ${GLASS} flex gap-4 p-5 hover:-translate-y-1.5`}>
                      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                      <div className={`relative w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${t.box}`}>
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

        {/* ================= METRICS ================= */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mt-10 sm:mt-14">
          {METRICS.map((m, i) => {
            const mTones = ['text-[#2563EB]', 'text-[#D97706]', 'text-[#0D9488]', 'text-[#4F46E5]', 'text-[#D97706]'];
            const mTone = mTones[i % mTones.length];
            return (
              <Reveal key={m.label} variant="up" delay={i}>
                <div onMouseMove={handleCardSpot} className={`group ${GLASS} h-full p-4 sm:p-5 hover:-translate-y-1.5`}>
                  <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                  <div className="relative flex items-center justify-between mb-3 sm:mb-4">
                    <m.icon className={`w-[18px] h-[18px] ${mTone}`} />
                    <span className="mono-label tabular-nums">0{i + 1}</span>
                  </div>
                  <p className="relative font-['Bricolage_Grotesque'] text-2xl sm:text-3xl font-extrabold text-[#0B0F19]">{m.stat}</p>
                  <p className={`relative text-xs font-semibold mt-1 mb-1 ${mTone}`}>{m.label}</p>
                  {m.note && <p className="relative mono-label">{m.note}</p>}
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* ================= FEATURED SPONSOR SPOTLIGHT ================= */}
        <section className="mt-12 sm:mt-16">
          <Reveal variant="left">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <span className="chip chip--hot">Sponsor spotlight</span>
              <div className="h-px flex-1 bg-[#DCE1EA]" />
            </div>
          </Reveal>
          <Reveal variant="scale">
            <SpotlightCarousel items={SPOTLIGHT} />
          </Reveal>
        </section>

        {/* ================= PAST SPONSORS — 3-per-row logo grid ================= */}
        <section className="mt-10 sm:mt-12">
          <Reveal variant="left">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <span className="chip chip--hot">Past sponsors</span>
              <div className="h-px flex-1 bg-[#DCE1EA]" />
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
              <div className="h-px flex-1 bg-[#DCE1EA]" />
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
        <section id="tiers" className="mt-12 sm:mt-16 scroll-mt-24">
          <Reveal variant="up">
            <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />
          </Reveal>

          <Reveal variant="scale" delay={0} className="mt-7 sm:mt-9">
            <TierCard tier={titleTier} flagship />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
            {midTiers.map((tier, i) => (
              <Reveal key={tier.slug} variant={i === 0 ? 'left' : 'right'} delay={i + 1}>
                <TierCard tier={tier} />
              </Reveal>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
            {lowTiers.map((tier, i) => (
              <Reveal key={tier.slug} variant={i === 0 ? 'left' : 'right'} delay={i + 3}>
                <TierCard tier={tier} compact />
              </Reveal>
            ))}
          </div>

          <Reveal variant="up" delay={5}>
            <div onMouseMove={handleCardSpot} className={`group relative overflow-hidden rounded-2xl border border-dashed border-[#CBD5E1] bg-white/85 backdrop-blur-xl mt-5 sm:mt-6 p-5 sm:p-7 transition-transform duration-300 hover:-translate-y-1.5`}>
              <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
              <div className="relative flex items-center justify-between flex-wrap gap-2 mb-5">
                <h3 className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-[#0B0F19]">Custom Package</h3>
                <span className="mono-label">// Flexible tiers</span>
              </div>
              <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                {CUSTOM_TIERS.map((c, idx) => (
                  <div key={c.label} className={`border-l-2 pl-4 ${idx === 0 ? 'border-[#2563EB]' : idx === 1 ? 'border-[#D97706]' : 'border-[#0D9488]'}`}>
                    <p className={`text-sm font-bold mb-1 ${idx === 0 ? 'text-[#2563EB]' : idx === 1 ? 'text-[#D97706]' : 'text-[#0D9488]'}`}>{c.label}</p>
                    <p className="text-sm font-semibold text-[#0B0F19] leading-relaxed">{c.benefit}</p>
                  </div>
                ))}
              </div>
              <Link to="/sponsors/payment/custom" className="relative btn btn--ghost w-full justify-center mt-6">
                Select Custom Package <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
        </section>

        {/* ================= CONTACT ================= */}
        <Reveal variant="up">
          <div className={`${GLASS} mt-12 sm:mt-16 p-6 sm:p-10`}>
            <div className="grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-10 items-start">
              <div>
                <Mail className="w-7 h-7 text-[#2563EB] mb-4" />
                <h2 className="font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-[#0B0F19] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
                <p className="lead text-sm mb-6">
                  Reach 400+ student developers from 50+ colleges. Bespoke sponsorship tiers, workshop hosting
                  and recruitment booths tailored to your objectives.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  <a
                    href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                    className="btn btn--hot justify-center sm:justify-start transition-transform duration-200 hover:scale-105 active:scale-95"
                    data-magnetic
                  >
                    <Mail className="w-4 h-4" /> Email
                  </a>
                  <Link to="/contact" className="btn btn--ghost justify-center sm:justify-start transition-transform duration-200 hover:scale-105 active:scale-95">
                    Contact <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {CONTACTS.map((c, i) => (
                  <Reveal key={c.name} variant="up" delay={i}>
                    <div onMouseMove={handleCardSpot} className="group relative overflow-hidden border border-[#E2E6EE] bg-[#F8F9FB] rounded-xl p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#2563EB]/40">
                      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                      <p className="relative text-sm font-semibold text-[#0B0F19]">{c.name}</p>
                      <a
                        href={`tel:${c.phone.replace(/\s/g, '')}`}
                        className="relative flex items-center gap-1.5 text-[12px] text-[#525C6D] mt-1 hover:text-[#2563EB] transition-colors"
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