import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2, Check, ArrowRight,
  Users, School, Globe2, Clock, Mail, Phone,
  Quote, ShieldCheck, Clock3, FileDown, Copy,
  Minus, ArrowDownRight,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';

/* ============================================================
   BESPOKE EDITORIAL MARKS — crisp architectural SVGs replacing
   generic "AI-looking" stock icons (sparkles, rockets, trophies).
   ============================================================ */
const WhatsAppMark: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.264 8.264 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.183 8.183 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-.12-.74-.21-1.23-.49-1.38-.74-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29z" />
  </svg>
);

const ReasonNodeMark: React.FC<{ variant: 'talent' | 'community' | 'ecosystem'; className?: string }> = ({
  variant,
  className = 'w-7 h-7',
}) => {
  if (variant === 'talent') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="rn-bezel" x1="5" y1="5" x2="31" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <radialGradient id="rn-lens" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="45%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="18" r="13" fill="url(#rn-bezel)" stroke="#64748B" strokeWidth="0.7" />
        <circle cx="18" cy="18" r="9.6" fill="url(#rn-lens)" stroke="#FFFFFF" strokeWidth="0.9" />
        <circle cx="18" cy="18" r="5.4" fill="none" stroke="#BAE6FD" strokeOpacity="0.65" strokeWidth="0.8" />
        <path d="M18 3.5v3.2M18 29.3v3.2M3.5 18h3.2M29.3 18h3.2" stroke="#0F172A" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="18" cy="18" r="2.7" fill="#FACC15" stroke="#FEF9C3" strokeWidth="0.7" />
        <ellipse cx="14.5" cy="14" rx="2.6" ry="1.3" transform="rotate(-30 14.5 14)" fill="#FFFFFF" fillOpacity="0.55" />
      </svg>
    );
  }
  if (variant === 'community') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="rn-gold-node" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
          <linearGradient id="rn-strut" x1="8" y1="9" x2="28" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <path d="M18 10 9.5 25M18 10l8.5 15M9.5 25h17" stroke="url(#rn-strut)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="18" cy="19.5" r="3" fill="#0F172A" stroke="#FCD34D" strokeWidth="1" />
        <circle cx="18" cy="9.5" r="4.5" fill="url(#rn-gold-node)" stroke="#FEF08A" strokeWidth="0.8" />
        <circle cx="9.5" cy="25" r="4.3" fill="url(#rn-gold-node)" stroke="#FEF08A" strokeWidth="0.8" />
        <circle cx="26.5" cy="25" r="4.3" fill="url(#rn-gold-node)" stroke="#FEF08A" strokeWidth="0.8" />
        <circle cx="16.5" cy="8" r="1.1" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="8" cy="23.5" r="1" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="25" cy="23.5" r="1" fill="#FFFFFF" fillOpacity="0.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rn-teal-a" x1="5" y1="10" x2="21" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#99F6E4" />
          <stop offset="50%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#115E59" />
        </linearGradient>
        <linearGradient id="rn-teal-b" x1="15" y1="10" x2="31" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="55%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="18" r="8.2" stroke="url(#rn-teal-a)" strokeWidth="3.6" />
      <circle cx="22" cy="18" r="8.2" stroke="url(#rn-teal-b)" strokeWidth="3.6" />
      <circle cx="14" cy="18" r="8.2" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.8" />
      <circle cx="22" cy="18" r="8.2" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.8" />
      <circle cx="18" cy="18" r="2.2" fill="#0F172A" stroke="#99F6E4" strokeWidth="0.8" />
    </svg>
  );
};

const TierEmblem: React.FC<{ slug: string; className?: string }> = ({ slug, className = 'w-7 h-7' }) => {
  if (slug === 'title') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="t-gold" x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="35%" stopColor="#FACC15" />
            <stop offset="72%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="t-gold-dark" x1="6" y1="24" x2="30" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>
        <path d="M7.5 24.5 5 11.5l7 5.2L18 8l6 8.7 7-5.2-2.5 13h-21Z" fill="url(#t-gold)" stroke="#FEF08A" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M18 8v16.5" stroke="#FEF9C3" strokeOpacity="0.45" strokeWidth="1" />
        <rect x="7" y="25" width="22" height="3.8" rx="1.4" fill="url(#t-gold-dark)" stroke="#FDE047" strokeWidth="0.6" />
        <circle cx="5" cy="10.5" r="1.5" fill="#FEF08A" />
        <circle cx="18" cy="7" r="1.8" fill="#FEF9C3" />
        <circle cx="31" cy="10.5" r="1.5" fill="#FEF08A" />
        <circle cx="18" cy="19.5" r="1.6" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="0.5" />
      </svg>
    );
  }
  if (slug === 'diamond') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="d-top" x1="8" y1="6" x2="28" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="d-left" x1="4" y1="14" x2="18" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="d-right" x1="18" y1="14" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="60%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <polygon points="10.5,7 25.5,7 32,14.5 4,14.5" fill="url(#d-top)" />
        <polygon points="4,14.5 18,30.5 13,14.5" fill="url(#d-left)" />
        <polygon points="13,14.5 23,14.5 18,30.5" fill="#7DD3FC" fillOpacity="0.85" />
        <polygon points="23,14.5 32,14.5 18,30.5" fill="url(#d-right)" />
        <polygon points="10.5,7 13,14.5 23,14.5 25.5,7" fill="#FFFFFF" fillOpacity="0.55" />
        <polygon points="10.5,7 25.5,7 32,14.5 18,30.5 4,14.5" stroke="#1E40AF" strokeOpacity="0.35" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M12.5 9.5h8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }
  if (slug === 'gold') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="g-bar-top" x1="7" y1="10" x2="29" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="40%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="g-bar-side" x1="4" y1="18" x2="32" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>
        <polygon points="4.5,24.5 8.5,13 27.5,13 31.5,24.5" fill="url(#g-bar-side)" stroke="#92400E" strokeWidth="0.7" strokeLinejoin="round" />
        <polygon points="9.5,11.5 26.5,11.5 28.5,21 7.5,21" fill="url(#g-bar-top)" stroke="#FEF08A" strokeWidth="0.8" strokeLinejoin="round" />
        <rect x="12" y="14.5" width="12" height="3.8" rx="0.8" fill="#B45309" fillOpacity="0.28" stroke="#FEF08A" strokeOpacity="0.6" strokeWidth="0.5" />
        <path d="M10.5 13h7" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" />
        <polygon points="7.5,21 28.5,21 31.5,24.5 4.5,24.5" fill="#92400E" fillOpacity="0.45" />
      </svg>
    );
  }
  if (slug === 'silver') {
    return (
      <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="s-rim" x1="5" y1="4" x2="31" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="s-face" x1="9" y1="8" x2="27" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path d="M13 24.5 10.5 32l4-1.8 1.5 2.3L18 25M23 24.5 25.5 32l-4-1.8-1.5 2.3L18 25" fill="#64748B" opacity="0.7" />
        <circle cx="18" cy="16.5" r="11" fill="url(#s-rim)" stroke="#64748B" strokeWidth="0.7" />
        <circle cx="18" cy="16.5" r="8.2" fill="url(#s-face)" stroke="#FFFFFF" strokeWidth="0.9" />
        <circle cx="18" cy="16.5" r="6.3" fill="none" stroke="#94A3B8" strokeWidth="0.6" strokeDasharray="1.8 1.4" />
        <path d="M18 11.8l1.2 2.8 3 .3-2.2 2 .6 3-2.6-1.5-2.6 1.5.6-3-2.2-2 3-.3 1.2-2.8Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="0.6" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="b-rim" x1="5" y1="4" x2="31" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFEDD5" />
          <stop offset="45%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#7C2D12" />
        </linearGradient>
        <linearGradient id="b-face" x1="9" y1="8" x2="27" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="52%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
      </defs>
      <path d="M13 24.5 10.5 32l4-1.8 1.5 2.3L18 25M23 24.5 25.5 32l-4-1.8-1.5 2.3L18 25" fill="#9A3412" opacity="0.75" />
      <circle cx="18" cy="16.5" r="11" fill="url(#b-rim)" stroke="#7C2D12" strokeWidth="0.7" />
      <circle cx="18" cy="16.5" r="8.2" fill="url(#b-face)" stroke="#FFEDD5" strokeWidth="0.8" />
      <circle cx="18" cy="16.5" r="6.3" fill="none" stroke="#7C2D12" strokeOpacity="0.45" strokeWidth="0.6" strokeDasharray="1.8 1.4" />
      <path d="M18 11.8l1.2 2.8 3 .3-2.2 2 .6 3-2.6-1.5-2.6 1.5.6-3-2.2-2 3-.3 1.2-2.8Z" fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.6" strokeLinejoin="round" />
    </svg>
  );
};

gsap.registerPlugin(ScrollTrigger);

const GENERAL_EMAIL = 'gdgoc@mckvie.edu.in';
const BROCHURE_FILE_ID = '16Hk9du650o3gwZhAwRHccBPGCgsI9XEd';
const BROCHURE_VIEW_URL = `https://drive.google.com/file/d/${BROCHURE_FILE_ID}/view?usp=drivesdk`;
const BROCHURE_DOWNLOAD_URL = `https://drive.google.com/uc?export=download&id=${BROCHURE_FILE_ID}`;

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

const REASONS: { variant: 'talent' | 'community' | 'ecosystem'; title: string; copy: string }[] = [
  {
    variant: 'talent',
    title: 'Connect with emerging talent',
    copy: 'Reach 400+ student developers and problem-solvers who are actively building, not just attending.',
  },
  {
    variant: 'community',
    title: 'Engage the developer community',
    copy: 'Get your brand in front of aspiring tech professionals from 50+ colleges across the region.',
  },
  {
    variant: 'ecosystem',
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
   SCROLL REVEAL — GPU-only transform + opacity (zero blur filter)
   for locked 60-120fps on desktop and mobile.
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const from: gsap.TweenVars =
      variant === 'left' ? { x: -32, opacity: 0 }
      : variant === 'right' ? { x: 32, opacity: 0 }
      : variant === 'scale' ? { scale: 0.96, opacity: 0 }
      : { y: 26, opacity: 0 };

    const ctx = gsap.context(() => {
      gsap.fromTo(el, from, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.72,
        delay: Math.min(delay, 5) * 0.06,
        ease: 'power3.out',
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

/** Headline with a left-to-right "ink reveal" sweep (GPU clip-path, wraps cleanly on mobile). */
const SweepHeading: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const ink = inkRef.current;
    if (!wrap || !ink) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(ink, { clipPath: 'inset(0 0% 0 0)' });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ink,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          duration: 1.2,
          ease: 'power2.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className={`relative inline-block ${className}`}>
      <span aria-hidden className="text-[#CBD5E1]">{children}</span>
      <span ref={inkRef} className="absolute inset-0 text-[#0B0F19]">
        {children}
      </span>
    </div>
  );
};

const IS_FINE_POINTER = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Cursor-spotlight tracker (desktop hover pointers only — zero cost on mobile). */
const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
  if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const spotlightGlow =
  "pointer-events-none absolute inset-0 hidden sm:block opacity-0 transition-opacity duration-[320ms] group-hover:opacity-100";
const spotlightStyle = {
  background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.9), rgba(37,99,235,0.05) 48%, transparent 74%)',
};

/** Crisp porcelain card — zero expensive backdrop-blur stacking over fixed layers. */
const GLASS =
  'relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_12px_28px_-10px_rgba(15,23,42,0.10),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:border-[#2563EB]/40 hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_22px_44px_-14px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF]';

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

/* ============================================================
   VELOCITY TILT — desktop hover pointers only (zero cost on mobile).
   ============================================================ */
const TiltCard: React.FC<{ children: React.ReactNode; className?: string; max?: number }> = ({
  children,
  className = '',
  max = 5,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const glare = glareRef.current;
    if (!el || !IS_FINE_POINTER() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(el, { transformPerspective: 800 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.56, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.56, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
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
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {children}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden sm:block rounded-2xl transition-opacity duration-400"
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
    className={`relative rounded-[22px] sm:rounded-[26px] border border-[#DCE1EA] bg-[#EEF1F6] p-3.5 sm:p-6 overflow-hidden shadow-[inset_0_2px_7px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(255,255,255,0.85),0_14px_32px_-22px_rgba(15,23,42,0.12)] ${className}`}
    style={{
      backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.05) 1px, transparent 1.3px)',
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
        { y: 24, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, grid);
    return () => ctx.revert();
  }, [entries]);

  return (
    <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
      {entries.map((entry, i) => (
        <div key={entry.id} data-logo-item>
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

const COMPARE_FEATURES: { label: string; tiers: boolean[] }[] = [
  { label: 'Logo on front of Hackathon T-shirt', tiers: [true, true, false, false, false] },
  { label: 'Logo above event title (posters & banners)', tiers: [true, false, false, false, false] },
  { label: 'Free stall at the venue', tiers: [true, false, false, false, false] },
  { label: 'Seminar publicity (2 days, 350 students)*', tiers: [true, false, false, false, false] },
  { label: "Domain-specific students' database", tiers: [true, false, false, false, false] },
  { label: 'Exclusive "Presented by" tag', tiers: [true, true, true, false, false] },
  { label: 'Branding on certificates, lanyards & kits', tiers: [true, true, true, false, false] },
  { label: 'Dedicated social media ad campaign', tiers: [true, true, true, false, false] },
  { label: 'Placement-cell recruitment collaboration', tiers: [true, true, true, false, false] },
  { label: 'VIP judging panel / keynote invite', tiers: [true, true, true, false, false] },
  { label: 'Exclusive "In association with" title', tiers: [true, true, true, true, false] },
  { label: 'Premium logo placement (larger & highlighted)', tiers: [true, true, true, true, false] },
  { label: 'Running ads on official social handles', tiers: [true, true, true, true, false] },
  { label: 'Promotional booth setup at the event', tiers: [true, true, true, true, false] },
  { label: 'Stage acknowledgment at ceremonies', tiers: [true, true, true, true, false] },
  { label: '2-3 exclusive social media shoutouts', tiers: [true, true, true, true, false] },
  { label: 'Exclusive "Brought to you by" tag', tiers: [true, true, true, true, true] },
  { label: 'Website logo & merchandise rights', tiers: [true, true, true, true, true] },
  { label: 'Direct interaction with participants & top performers', tiers: [true, true, true, true, true] },
];

/** Tier metadata for architectural hierarchy (no prices shown publicly). */
const TIER_META: Record<
  string,
  {
    index: string;
    pill: string;
    bar: string;
    surface: string;
    halo: string;
    tick: string;
    tileBg: string;
    checkBg: string;
    check: string;
    eyebrow: string;
    hover: string;
    medallionBg: string;
    medallionRing: string;
    iconColor: string;
    pillClass: string;
    btnHover: string;
  }
> = {
  diamond: {
    index: '02',
    pill: 'Presented by · T-shirt',
    bar: 'from-[#0F172A] via-[#2563EB] to-[#38BDF8]',
    surface: 'bg-[linear-gradient(155deg,#F2F7FF_0%,#FFFFFF_48%,#FFFFFF_100%)]',
    halo: 'bg-[#2563EB]/15',
    tick: 'border-[#2563EB]/45',
    tileBg: 'border-[#DBEAFE]/80 bg-[#F8FBFF]/80 group-hover:border-[#BFDBFE]',
    checkBg: 'bg-[#EFF6FF] text-[#2563EB]',
    check: 'text-[#2563EB]',
    eyebrow: 'text-[#2563EB]',
    hover: 'hover:border-[#2563EB]/45',
    medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 65%, #DBEAFE 100%)',
    medallionRing: 'ring-[#2563EB]/15',
    iconColor: 'text-[#2563EB]',
    pillClass: 'border-[#2563EB]/25 bg-[#EFF6FF] text-[#1D4ED8]',
    btnHover: 'hover:!border-[#2563EB] hover:!bg-[#2563EB] hover:!text-white',
  },
  gold: {
    index: '03',
    pill: 'Judging · Ad Campaign',
    bar: 'from-[#92400E] via-[#D97706] to-[#F59E0B]',
    surface: 'bg-[linear-gradient(155deg,#FFFBF0_0%,#FFFFFF_48%,#FFFFFF_100%)]',
    halo: 'bg-[#F59E0B]/15',
    tick: 'border-[#D97706]/45',
    tileBg: 'border-[#FDE68A]/70 bg-[#FFFDF7]/85 group-hover:border-[#FCD34D]',
    checkBg: 'bg-[#FFFBEB] text-[#D97706]',
    check: 'text-[#D97706]',
    eyebrow: 'text-[#B45309]',
    hover: 'hover:border-[#D97706]/50',
    medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 65%, #FEF3C7 100%)',
    medallionRing: 'ring-[#D97706]/15',
    iconColor: 'text-[#D97706]',
    pillClass: 'border-[#D97706]/25 bg-[#FFFBEB] text-[#B45309]',
    btnHover: 'hover:!border-[#D97706] hover:!bg-[#D97706] hover:!text-white',
  },
  silver: {
    index: '04',
    pill: 'In association with',
    bar: 'from-[#334155] via-[#64748B] to-[#94A3B8]',
    surface: 'bg-[linear-gradient(155deg,#F4F6FA_0%,#FFFFFF_48%,#FFFFFF_100%)]',
    halo: 'bg-[#64748B]/15',
    tick: 'border-[#64748B]/40',
    tileBg: 'border-[#E2E8F0] bg-[#F8FAFC]/85 group-hover:border-[#CBD5E1]',
    checkBg: 'bg-[#F1F5F9] text-[#334155]',
    check: 'text-[#475569]',
    eyebrow: 'text-[#475569]',
    hover: 'hover:border-[#64748B]/45',
    medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 65%, #E2E8F0 100%)',
    medallionRing: 'ring-[#64748B]/15',
    iconColor: 'text-[#334155]',
    pillClass: 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]',
    btnHover: 'hover:!border-[#0F172A] hover:!bg-[#0F172A] hover:!text-white',
  },
  bronze: {
    index: '05',
    pill: 'Brought to you by',
    bar: 'from-[#7C2D12] via-[#B45309] to-[#EA580C]',
    surface: 'bg-[linear-gradient(155deg,#FFF7F0_0%,#FFFFFF_48%,#FFFFFF_100%)]',
    halo: 'bg-[#EA580C]/10',
    tick: 'border-[#B45309]/40',
    tileBg: 'border-[#FED7AA]/70 bg-[#FFF9F5]/85 group-hover:border-[#FDBA74]',
    checkBg: 'bg-[#FFF7ED] text-[#B45309]',
    check: 'text-[#B45309]',
    eyebrow: 'text-[#9A3412]',
    hover: 'hover:border-[#B45309]/45',
    medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 65%, #FFEDD5 100%)',
    medallionRing: 'ring-[#B45309]/15',
    iconColor: 'text-[#B45309]',
    pillClass: 'border-[#FDBA74]/50 bg-[#FFF7ED] text-[#9A3412]',
    btnHover: 'hover:!border-[#B45309] hover:!bg-[#B45309] hover:!text-white',
  },
};

const TierCard: React.FC<{ tier: TierData; flagship?: boolean; compact?: boolean; side?: 'left' | 'right' | 'rise' }> = ({ tier, flagship, compact, side }) => {
  if (flagship) {
    return (
      <div
        data-tier-card="flagship"
        onMouseMove={handleCardSpot}
        className="group relative overflow-hidden rounded-[24px] sm:rounded-[28px] border border-[#1E293B] p-[1px] shadow-[0_16px_40px_-18px_rgba(15,23,42,0.52),0_2px_8px_rgba(15,23,42,0.16)]"
        style={{
          background: 'linear-gradient(145deg, #1E293B 0%, #0D1524 45%, #162238 100%)',
        }}
      >
        {/* Subtle orbiting architectural Cobalt signal line along outer rim (hidden on mobile for 60fps) */}
        <svg
          className="pointer-events-none absolute inset-0 hidden sm:block h-full w-full"
          viewBox="0 0 1200 420"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect
            x="1"
            y="1"
            width="1198"
            height="418"
            rx="27"
            fill="none"
            stroke="rgba(56,189,248,0.45)"
            strokeWidth="1.5"
            strokeDasharray="160 1100"
            className="sponsor-rim-flow"
          />
        </svg>

        <div className="relative overflow-hidden rounded-[23px] sm:rounded-[27px] bg-[linear-gradient(135deg,#0B1220_0%,#111C30_52%,#0F172A_100%)] p-5 sm:p-8 lg:p-10">
          {/* Precision architectural grid + lightweight radial glows (zero GPU blur cost) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(148,163,184,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.28) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 92% 8%, rgba(37,99,235,0.24), transparent 44%), radial-gradient(circle at 6% 96%, rgba(245,158,11,0.14), transparent 40%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden sm:block opacity-0 transition-opacity duration-[360ms] group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(56,189,248,0.11), transparent 65%)',
            }}
          />
          {/* Corner ticks */}
          <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-l border-t border-[#38BDF8]/60" />
          <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-r border-t border-[#F59E0B]/60" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-l border-b border-[#F59E0B]/50" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-r border-b border-[#38BDF8]/50" />

          {/* Header row */}
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div
                data-tier-crown
                className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl border border-[#F59E0B]/35 bg-[linear-gradient(135deg,#1E293B_0%,#0F172A_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_28px_-8px_rgba(245,158,11,0.35)] transition-transform duration-300 group-hover:scale-105"
              >
                <TierEmblem slug="title" className="h-10 w-10 sm:h-11 sm:w-11 drop-shadow-[0_4px_10px_rgba(245,158,11,0.35)]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.16em] text-[#38BDF8]">
                    01 // Exclusive Flagship
                  </span>
                  <span
                    data-tier-badge
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/15 px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.12em] text-[#FCD34D]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                    Limited · 1 Slot
                  </span>
                </div>
                <h3 className="mt-1.5 font-['Bricolage_Grotesque'] text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-[-0.03em] text-white">
                  {tier.name}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
                  Top-billing brand ownership across campus, merchandise, stage, and digital reach.
                </p>
              </div>
            </div>

            <Magnetic strength={10} className="w-full sm:w-auto shrink-0">
              <ProgressLink
                to={`/sponsors/payment/${tier.slug}`}
                tone="light"
                className="btn w-full sm:w-auto justify-center rounded-full border border-white/20 bg-white px-6 py-3 text-sm font-bold text-[#0F172A] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.5),inset_0_1px_0_#FFFFFF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#2563EB] hover:text-white"
              >
                Select Title <ArrowRight className="h-4 w-4" />
              </ProgressLink>
            </Magnetic>
          </div>

          {/* 2-column dark-glass benefit matrix */}
          <ul className="relative z-10 mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {tier.benefits.map((b) => (
              <li
                key={b}
                data-tier-benefit
                className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 sm:py-3 text-xs sm:text-[13px] font-medium leading-snug text-[#E2E8F0] transition-colors duration-200 hover:border-[#38BDF8]/35 hover:bg-white/[0.09]"
              >
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#38BDF8]/15 text-[#38BDF8]">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {/* Bottom impact telemetry strip */}
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {[
                { val: '400+', lbl: 'Developers' },
                { val: '50+', lbl: 'Colleges' },
                { val: '200', lbl: 'Teams' },
                { val: '12 hrs', lbl: 'Offline Floor' },
              ].map((s) => (
                <div key={s.lbl} className="flex items-baseline gap-1.5">
                  <span className="font-['Bricolage_Grotesque'] text-sm sm:text-base font-extrabold text-white tabular-nums">
                    {s.val}
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    {s.lbl}
                  </span>
                </div>
              ))}
            </div>
            <span className="font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.12em] text-[#64748B]">
              *Seminars subject to academic schedule
            </span>
          </div>
        </div>
      </div>
    );
  }

  const meta = TIER_META[tier.slug] ?? TIER_META.diamond;
  const isOddCount = tier.benefits.length % 2 === 1;
  return (
    <article
      data-tier-card={side ?? 'rise'}
      onMouseMove={handleCardSpot}
      className={`group relative overflow-hidden rounded-[20px] sm:rounded-[22px] border border-[#E2E6EE] ${meta.surface} ${meta.hover} p-4 sm:p-5 h-full flex flex-col shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_12px_26px_-12px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:-translate-y-1 hover:shadow-[0_8px_18px_-6px_rgba(15,23,42,0.09),0_22px_40px_-14px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF]`}
    >
      <span
        data-tier-bar
        className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${meta.bar} origin-left`}
        aria-hidden="true"
      />
      {/* Subtle architectural corner ticks */}
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-l border-b opacity-60 ${meta.tick}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b opacity-60 ${meta.tick}`} />
      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
      {/* Subtle watermark numeral */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-2 right-3 font-['Bricolage_Grotesque'] text-[3.2rem] font-extrabold leading-none text-[#0F172A]/[0.04]"
      >
        {meta.index}
      </span>

      {/* Compact single-row header: realistic material emblem + title + inline positioning pill */}
      <div className="relative flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white ring-2 ${meta.medallionRing} shadow-[0_6px_14px_-4px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF] transition-transform duration-300 group-hover:scale-105`}
            style={{ background: meta.medallionBg }}
          >
            <TierEmblem slug={tier.slug} className="h-8 w-8 drop-shadow-[0_2px_4px_rgba(15,23,42,0.18)]" />
          </div>
          <div className="min-w-0">
            <span className={`block font-['JetBrains_Mono'] text-[9.5px] font-bold uppercase tracking-[0.14em] leading-none ${meta.eyebrow}`}>
              {meta.index} // {compact ? 'Partner tier' : 'Core tier'}
            </span>
            <h3 className="font-['Bricolage_Grotesque'] text-lg sm:text-[21px] font-extrabold text-[#0B0F19] leading-tight mt-0.5 truncate">
              {tier.name}
            </h3>
          </div>
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-['JetBrains_Mono'] text-[9.5px] font-semibold uppercase tracking-[0.06em] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ${meta.pillClass}`}>
          {meta.pill}
        </span>
      </div>

      {/* Compact 2-column sculpted benefit matrix (all content preserved, ~40% less height) */}
      <ul className="relative border-t border-[#E2E6EE]/90 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 flex-1 content-start">
        {tier.benefits.map((b, idx) => {
          const spanFull = isOddCount && idx === tier.benefits.length - 1;
          return (
            <li
              key={b}
              data-tier-benefit
              className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[12px] font-medium text-[#1E293B] leading-snug transition-colors duration-200 group-hover:text-[#0B0F19] ${meta.tileBg} ${
                spanFull ? 'sm:col-span-2' : ''
              }`}
            >
              <span className={`mt-[1px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${meta.checkBg}`}>
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
              <span className="min-w-0 break-words">{b}</span>
            </li>
          );
        })}
      </ul>

      <ProgressLink
        to={`/sponsors/payment/${tier.slug}`}
        className={`relative btn btn--ghost !py-2.5 !text-[13px] w-full justify-center mt-4 transition-all duration-300 ${meta.btnHover}`}
      >
        Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
      </ProgressLink>
    </article>
  );
};

/* ============================================================
   ORIGIN-AWARE CONTACT CARD — clicking pops a sleek quick-action
   bar (Call | WhatsApp | Copy) that scales from the corner of
   the card.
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

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
  const isCobalt = accent.includes('2563EB');
  const waNumber = phone.replace(/\D/g, '');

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
      className="group relative overflow-hidden border border-[#E2E6EE] bg-[#F8FAFC]/80 rounded-xl p-3.5 sm:p-4 cursor-pointer select-none shadow-[inset_0_1px_0_#FFFFFF] transition-all duration-[380ms] hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:bg-white hover:shadow-[0_8px_20px_-8px_rgba(15,23,42,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
    >
      <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
      <div className="relative flex items-center gap-2.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white font-['Bricolage_Grotesque'] text-xs font-extrabold shadow-[0_3px_10px_-3px_rgba(15,23,42,0.18)] ${
            isCobalt
              ? 'bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#1D4ED8] ring-2 ring-[#2563EB]/15'
              : 'bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] text-[#B45309] ring-2 ring-[#D97706]/15'
          }`}
          aria-hidden="true"
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#0B0F19] truncate leading-tight">{name}</p>
          <div className="flex items-center justify-between gap-1.5 mt-0.5">
            <span className="flex items-center gap-1 text-[11.5px] font-medium text-[#475569] tabular-nums">
              <Phone className={`w-3 h-3 shrink-0 ${accent}`} /> {phone}
            </span>
            <span className="font-['JetBrains_Mono'] text-[9px] uppercase tracking-[0.06em] text-[#94A3B8] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              {open ? 'close' : 'tap'}
            </span>
          </div>
        </div>
      </div>
      <div
        className={`relative grid grid-cols-3 gap-1.5 overflow-hidden transition-all duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom-right ${
          open ? 'max-h-12 mt-2 opacity-100 scale-100' : 'max-h-0 mt-0 opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <a
          href={`tel:${phone.replace(/\s/g, '')}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-1 rounded-lg bg-[#0F172A] text-white text-[10.5px] sm:text-[11px] font-semibold min-h-[38px] py-1.5 whitespace-nowrap transition-transform duration-200 active:scale-95 hover:bg-[#2563EB]"
        >
          <Phone className="w-3 h-3 shrink-0" /> Call
        </a>
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-1 rounded-lg bg-[#25D366] text-white text-[10.5px] sm:text-[11px] font-semibold min-h-[38px] py-1.5 whitespace-nowrap transition-transform duration-200 active:scale-95 hover:bg-[#1DA851]"
        >
          <WhatsAppMark className="w-3.5 h-3.5 shrink-0" /> WhatsApp
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className={`flex items-center justify-center gap-1 rounded-lg border text-[10.5px] sm:text-[11px] font-semibold min-h-[38px] py-1.5 whitespace-nowrap transition-all duration-200 active:scale-95 ${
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

type TierFilter = 'all' | 'flagship' | 'core' | 'starter' | 'compare';

const TIER_TABS: { id: TierFilter; label: string }[] = [
  { id: 'all', label: 'All Packages' },
  { id: 'flagship', label: 'Flagship' },
  { id: 'core', label: 'Diamond & Gold' },
  { id: 'starter', label: 'Silver & Bronze' },
  { id: 'compare', label: 'Compare Matrix' },
];

export const Sponsors: React.FC = () => {
  const heroImgFloatRef = useRef<HTMLDivElement>(null);
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [brochureDownloaded, setBrochureDownloaded] = useState(false);

  // Opens the brochure preview in a new tab AND triggers direct download simultaneously.
  const handleBrochureClick = () => {
    const dlLink = document.createElement('a');
    dlLink.href = BROCHURE_DOWNLOAD_URL;
    dlLink.download = 'MCKVIE-Hackathon-2K27-Brochure.pdf';
    dlLink.rel = 'noopener noreferrer';
    dlLink.style.display = 'none';
    document.body.appendChild(dlLink);
    dlLink.click();
    dlLink.remove();
    setBrochureDownloaded(true);
    window.setTimeout(() => setBrochureDownloaded(false), 2400);
  };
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

  // Choreographed GPU-only scroll entrance for Sponsorship Tiers (zero blur filter for 60fps).
  useEffect(() => {
    const wrap = tiersWrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const flagship = wrap.querySelector<HTMLElement>('[data-tier-card="flagship"]');
      if (flagship) {
        const crown = flagship.querySelector<HTMLElement>('[data-tier-crown]');
        const benefits = Array.from(flagship.querySelectorAll<HTMLElement>('[data-tier-benefit]'));

        const tl = gsap.timeline({
          scrollTrigger: { trigger: flagship, start: 'top 92%', once: true },
        });
        tl.fromTo(
          flagship,
          { y: 28, scale: 0.97, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        if (crown) {
          tl.fromTo(crown, { scale: 0.82, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.56, ease: 'back.out(1.4)', clearProps: 'transform' }, '-=0.48');
        }
        if (benefits.length) {
          tl.fromTo(
            benefits,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.44, stagger: 0.045, ease: 'power2.out', clearProps: 'transform,opacity' },
            '-=0.45'
          );
        }
      }

      const directional = Array.from(wrap.querySelectorAll<HTMLElement>('[data-tier-card="left"], [data-tier-card="right"]'));
      directional.forEach((card) => {
        const isLeft = card.dataset.tierCard === 'left';
        const bar = card.querySelector<HTMLElement>('[data-tier-bar]');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: card, start: 'top 92%', once: true },
        });
        tl.fromTo(
          card,
          { x: isLeft ? -26 : 26, y: 18, opacity: 0 },
          { x: 0, y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        if (bar) {
          tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.65, ease: 'power2.out', clearProps: 'transform' }, '-=0.45');
        }
      });

      const rising = Array.from(wrap.querySelectorAll<HTMLElement>('[data-tier-card="rise"]'));
      if (rising.length) {
        gsap.fromTo(
          rising,
          { y: 26, scale: 0.98, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.68,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: rising[0], start: 'top 92%', once: true },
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
                duration: 0.62,
                delay: 0.14 + idx * 0.12,
                ease: 'power2.out',
                clearProps: 'transform',
                scrollTrigger: { trigger: rising[0], start: 'top 92%', once: true },
              }
            );
          }
        });
      }

      const custom = wrap.querySelector<HTMLElement>('[data-tier-card="custom"]');
      if (custom) {
        const cols = Array.from(custom.querySelectorAll<HTMLElement>('[data-custom-col]'));
        const tl = gsap.timeline({
          scrollTrigger: { trigger: custom, start: 'top 92%', once: true },
        });
        tl.fromTo(
          custom,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.68, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        if (cols.length) {
          tl.fromTo(
            cols,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.48, stagger: 0.09, ease: 'power2.out', clearProps: 'transform,opacity' },
            '-=0.4'
          );
        }
      }

      const matrix = wrap.querySelector<HTMLElement>('[data-tier-card="compare"]');
      if (matrix) {
        gsap.fromTo(
          matrix,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.52, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    }, wrap);

    return () => {
      ctx.revert();
    };
  }, [tierFilter]);

  // Mascot: a calm pop-in on page load, then a gentle idle float loop (desktop only).
  useEffect(() => {
    const el = heroImgFloatRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let floatTween: gsap.core.Tween | undefined;
    const entrance = gsap.fromTo(
      el,
      { scale: 0.72, rotate: -8, opacity: 0 },
      {
        scale: 1,
        rotate: 0,
        opacity: 1,
        duration: 0.9,
        delay: 0.12,
        ease: 'back.out(1.4)',
        onComplete: () => {
          if (IS_FINE_POINTER()) {
            floatTween = gsap.to(el, { y: -5, duration: 5.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
          }
        },
      }
    );
    return () => {
      entrance.kill();
      floatTween?.kill();
      gsap.set(el, { clearProps: 'transform,opacity' });
    };
  }, []);

  const titleTier = TIERS.find((t) => t.highlight)!;
  const midTiers = TIERS.filter((t) => t.slug === 'diamond' || t.slug === 'gold');
  const lowTiers = TIERS.filter((t) => t.slug === 'silver' || t.slug === 'bronze');

  return (
    <div className="relative min-h-screen overflow-x-clip pt-24 sm:pt-28 pb-16 sm:pb-20 bg-gradient-to-b from-[#F8F9FB] via-[#F1F3F7] to-[#F8F9FB]">
      {/* Shared keyframes: lightweight skeleton shimmer + shimmer sweep + rim dash. */}
      <style>{`
        @keyframes skeleton-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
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
        @keyframes sponsor-rim-dash {
          to { stroke-dashoffset: -1260; }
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
        className="pointer-events-none absolute inset-x-0 top-0 h-[680px] z-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 46% 52% at 12% 16%, rgba(37,99,235,0.08), transparent 70%), radial-gradient(ellipse 44% 50% at 88% 24%, rgba(100,116,139,0.07), transparent 72%), linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 80% at 50% 18%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 80% at 50% 18%, black 40%, transparent 100%)',
        }}
      />

      <div className="container-x relative-z px-4 sm:px-6">

        {/* ================= HERO — flagship compact console ================= */}
        <Reveal variant="scale">
          <div onMouseMove={handleCardSpot} className={`group ${GLASS} !rounded-[26px] border !border-[#DCE1EA] p-5 sm:p-8`}>
            <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[46%] opacity-55"
              style={{
                backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1.2px)',
                backgroundSize: '18px 18px',
                maskImage: 'linear-gradient(to left, black 35%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to left, black 35%, transparent 100%)',
              }}
            />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-l border-b border-[#2563EB]/35" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-r border-b border-[#D97706]/35" />

            <div className="relative z-10 grid lg:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-10 items-center">
              <Reveal variant="left" delay={1}>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E6EE] bg-white px-3.5 py-1.5 shadow-[0_2px_6px_rgba(15,23,42,0.06),0_10px_24px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_#FFFFFF] mb-4">
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                  <span className="font-['JetBrains_Mono'] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0F19]">
                    Sponsorship 2K27
                  </span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">•</span>
                  <span className="font-['JetBrains_Mono'] text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.08em] text-[#525C6D]">
                    GDGoC × CSE (AI &amp; ML)
                  </span>
                </div>
                <h1 className="font-['Bricolage_Grotesque'] text-[1.75rem] leading-[1.12] sm:text-4xl font-extrabold tracking-[-0.04em] sm:leading-tight mb-3">
                  <SweepHeading>Put your brand</SweepHeading>{' '}
                  <span className="text-gradient-hot">in the spotlight.</span>
                </h1>
                <p className="text-sm text-[#475569] leading-relaxed max-w-lg">
                  A 12-hour offline, open-innovation hackathon jointly hosted by GDGoC MCKVIE and the Department of
                  CSE (AI &amp; ML), bringing together aspiring developers from 50+ colleges.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5">
                  <Magnetic strength={10} className="w-full sm:w-auto">
                    <a href="#tiers" onMouseDown={(e) => addRipple(e, 'dark')} className="btn btn--hot shimmer-btn toggle-squash w-full sm:w-auto justify-center relative overflow-hidden">
                      <ArrowDownRight className="w-4 h-4 text-[#F59E0B]" /> Explore packages
                    </a>
                  </Magnetic>
                  <Magnetic strength={10} className="w-full sm:w-auto">
                    <a
                      href={BROCHURE_VIEW_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseDown={(e) => addRipple(e, 'light')}
                      onClick={handleBrochureClick}
                      className="btn btn--ghost shimmer-btn toggle-squash w-full sm:w-auto justify-center relative overflow-hidden"
                    >
                      {brochureDownloaded ? (
                        <>
                          <Check className="w-4 h-4 text-[#0D9488]" strokeWidth={2.5} /> Brochure Downloading…
                        </>
                      ) : (
                        <>
                          <FileDown className="w-4 h-4 text-[#2563EB]" /> Download Brochure
                        </>
                      )}
                    </a>
                  </Magnetic>
                </div>
              </Reveal>

              <Reveal variant="right" delay={2}>
                <div className="flex flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center gap-3.5 sm:gap-4">
                  <div
                    ref={heroImgFloatRef}
                    className="relative self-center min-[420px]:self-auto rounded-2xl border border-[#E2E6EE] ring-4 ring-[#2563EB]/[0.06] bg-[linear-gradient(155deg,#FFFFFF_0%,#F1F5F9_100%)] overflow-hidden h-28 w-28 min-[420px]:h-32 min-[420px]:w-32 sm:h-44 sm:w-44 shrink-0 shadow-[0_12px_28px_-10px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF] transition-transform duration-300 hover:scale-[1.04] hover:rotate-1"
                  >
                    <img
                      src={ASSETS.mascotMinionChampion}
                      alt="MCKVIE Hackathon mascot lifting the trophy"
                      className="w-full h-full object-contain p-2.5"
                      loading="eager"
                    />
                  </div>
                  <TiltCard max={6} className="flex-1 min-w-0">
                    <div
                      onMouseMove={handleCardSpot}
                      className="relative overflow-hidden rounded-2xl border border-[#1E293B] p-[1px] shadow-[0_16px_36px_-14px_rgba(15,23,42,0.48)] transition-transform duration-[360ms] hover:-translate-y-1"
                      style={{ background: 'linear-gradient(145deg, #1E293B 0%, #0D1524 50%, #162238 100%)' }}
                    >
                      <svg
                        className="pointer-events-none absolute inset-0 hidden sm:block h-full w-full"
                        viewBox="0 0 280 180"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <rect
                          x="1"
                          y="1"
                          width="278"
                          height="178"
                          rx="15"
                          fill="none"
                          stroke="rgba(56,189,248,0.48)"
                          strokeWidth="1.5"
                          strokeDasharray="90 830"
                          className="sponsor-rim-flow"
                        />
                      </svg>
                      <div className="relative overflow-hidden rounded-[15px] bg-[linear-gradient(135deg,#0B1220_0%,#131E33_100%)] p-4 sm:p-5">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-[0.14]"
                          style={{
                            backgroundImage:
                              'linear-gradient(to right, rgba(148,163,184,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.28) 1px, transparent 1px)',
                            backgroundSize: '26px 26px',
                          }}
                        />
                        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 border-l border-t border-[#38BDF8]/65" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b border-[#F59E0B]/60" />
                        <div className="relative flex items-center gap-1.5 mb-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" aria-hidden="true" />
                          <span className="font-['JetBrains_Mono'] text-[9.5px] uppercase tracking-[0.14em] text-[#38BDF8]">
                            Event Date
                          </span>
                        </div>
                        <p className="relative font-['Bricolage_Grotesque'] text-lg sm:text-xl font-extrabold text-white tabular-nums">13 March</p>
                        <p className="relative font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.08em] text-[#94A3B8] mt-0.5">Tentative · 2027</p>
                        <div className="relative h-px bg-white/10 my-2.5" />
                        <p className="relative text-xs text-[#CBD5E1] leading-relaxed">MCKV Institute of Engineering, Liluah, Howrah</p>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              </Reveal>
            </div>

            {/* Full-width single-line trust signal bar — saves vertical space */}
            <div className="relative z-10 mt-6 pt-4 border-t border-[#E2E6EE]/90 flex flex-col sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between gap-2.5 sm:gap-4 sm:divide-x sm:divide-[#E2E6EE]">
              {TRUST_SIGNALS.map((t, idx) => (
                <div
                  key={t.label}
                  className={`flex items-center gap-2 text-xs font-medium text-[#475569] transition-colors duration-200 hover:text-[#0B0F19] ${
                    idx > 0 ? 'sm:pl-4' : ''
                  }`}
                >
                  <t.icon className={`w-3.5 h-3.5 shrink-0 ${idx === 0 ? 'text-[#2563EB]' : idx === 1 ? 'text-[#D97706]' : 'text-[#0D9488]'}`} />
                  <span className="whitespace-nowrap">{t.label}</span>
                </div>
              ))}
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

            <div className="relative pl-5 sm:pl-8">
              {/* Vertical braided Cobalt-Amber circuit spine echoing Home.tsx Event Timeline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[7px] top-6 bottom-6 w-[3px] rounded-full opacity-80"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, #2563EB 0px, #2563EB 8px, #D97706 8px, #D97706 16px)',
                }}
              />
              <div className="grid sm:grid-cols-1 gap-3.5">
                {REASONS.map((r, i) => {
                  const tones = [
                    { dot: 'bg-[#2563EB]', box: 'bg-gradient-to-br from-[#F8FBFF] to-[#EFF6FF] text-[#2563EB] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(37,99,235,0.14),3px_4px_10px_-2px_rgba(15,23,42,0.12)]' },
                    { dot: 'bg-[#D97706]', box: 'bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7]/80 text-[#D97706] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(217,119,6,0.16),3px_4px_10px_-2px_rgba(15,23,42,0.12)]' },
                    { dot: 'bg-[#0D9488]', box: 'bg-gradient-to-br from-[#F6FEFC] to-[#CCFBF1]/60 text-[#0D9488] shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.95),inset_-2px_-2px_5px_rgba(13,148,136,0.14),3px_4px_10px_-2px_rgba(15,23,42,0.12)]' },
                  ];
                  const t = tones[i % tones.length];
                  return (
                    <Reveal key={r.title} variant="right" delay={i}>
                      <div className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-5 sm:-left-8 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(15,23,42,0.28)] ${t.dot}`}
                          style={{ marginLeft: '1.5px' }}
                        />
                        <div onMouseMove={handleCardSpot} className={`group ${GLASS} flex gap-4 p-5 hover:-translate-y-1.5`}>
                          <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />
                          <div className={`relative w-12 h-12 rounded-2xl border border-white flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${t.box}`}>
                            <ReasonNodeMark variant={r.variant} className="w-7 h-7 drop-shadow-[0_2px_4px_rgba(15,23,42,0.15)]" />
                          </div>
                          <div className="relative">
                            <h3 className="text-sm font-bold text-[#0B0F19] mb-1">{r.title}</h3>
                            <p className="text-xs text-[#475569] leading-relaxed">{r.copy}</p>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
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

        {/* ================= SPONSORSHIP TIERS ================= */}
        <section id="tiers" className="relative mt-16 sm:mt-20 scroll-mt-24">
          <SectionWatermark n="02" />
          <Reveal variant="up">
            <SectionHeading index="02" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />
          </Reveal>

          {/* Tab Pill Glide + Toggle Squash filter */}
          <Reveal variant="up" delay={1} className="flex justify-center mt-6">
            <div
              ref={tabBarRef}
              role="tablist"
              aria-label="Filter sponsorship packages"
              className="relative inline-flex flex-wrap justify-center items-center gap-0.5 rounded-2xl sm:rounded-full border border-[#DCE1EA] bg-white p-1 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF] max-w-full"
            >
              <span
                ref={tabPillRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-full bg-[#0F172A] shadow-[0_4px_12px_-3px_rgba(15,23,42,0.35)] transition-[transform,width,height] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                    className={`toggle-squash relative z-10 rounded-full px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors duration-250 ${
                      active ? 'text-white' : 'text-[#475569] hover:text-[#0B0F19]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div ref={tiersWrapRef}>
            {(tierFilter === 'all' || tierFilter === 'flagship') && (
              <div className="relative mt-7 sm:mt-9">
                <TierCard tier={titleTier} flagship />
              </div>
            )}

            {(tierFilter === 'all' || tierFilter === 'core') && (
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mt-4 sm:mt-5">
                {midTiers.map((tier, i) => (
                  <TierCard key={tier.slug} tier={tier} side={i === 0 ? 'left' : 'right'} />
                ))}
              </div>
            )}

            {(tierFilter === 'all' || tierFilter === 'starter') && (
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mt-4 sm:mt-5">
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
                  className="group relative overflow-hidden rounded-[20px] sm:rounded-[22px] border border-[#DCE1EA] bg-[linear-gradient(160deg,#F8FAFC_0%,#FFFFFF_45%,#FFFFFF_100%)] mt-5 sm:mt-6 p-4 sm:p-6 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_12px_28px_-14px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF] transition-transform duration-[320ms] hover:-translate-y-1"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(15,23,42,0.04) 1px, transparent 1.2px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#2563EB] via-[#D97706] to-[#0D9488]"
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-l border-b border-[#2563EB]/35" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b border-[#0D9488]/35" />
                  <div className={spotlightGlow} style={spotlightStyle} aria-hidden="true" />

                  <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 mb-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <div>
                        <span className="block font-['JetBrains_Mono'] text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
                          06 // Tailored scope
                        </span>
                        <h3 className="font-['Bricolage_Grotesque'] text-lg sm:text-[21px] font-extrabold text-[#0B0F19] leading-tight">
                          Custom Package
                        </h3>
                      </div>
                      <span className="inline-flex items-center rounded-full border border-[#DCE1EA] bg-white px-2.5 py-0.5 font-['JetBrains_Mono'] text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#475569] shadow-sm">
                        Flexible deliverables
                      </span>
                    </div>

                    <ProgressLink
                      to="/sponsors/payment/custom"
                      tone="dark"
                      className="btn btn--hot !py-2.5 !px-5 !text-[12.5px] w-full sm:w-auto justify-center shrink-0"
                    >
                      Configure Custom <ArrowRight className="w-3.5 h-3.5 text-[#F59E0B]" />
                    </ProgressLink>
                  </div>

                  <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {CUSTOM_TIERS.map((c, idx) => {
                      const accents = [
                        { bg: 'from-[#F3F7FF] to-white', border: 'border-[#BFDBFE]/80 hover:border-[#2563EB]/60', dot: 'bg-[#2563EB]', text: 'text-[#1D4ED8]', tag: 'A' },
                        { bg: 'from-[#FFFBF0] to-white', border: 'border-[#FDE68A]/80 hover:border-[#D97706]/60', dot: 'bg-[#D97706]', text: 'text-[#B45309]', tag: 'B' },
                        { bg: 'from-[#F2FDFA] to-white', border: 'border-[#99F6E4]/80 hover:border-[#0D9488]/60', dot: 'bg-[#0D9488]', text: 'text-[#0F766E]', tag: 'C' },
                      ];
                      const a = accents[idx % accents.length];
                      return (
                        <div
                          key={c.label}
                          data-custom-col
                          className={`relative overflow-hidden rounded-xl border ${a.border} bg-gradient-to-br ${a.bg} p-4 shadow-[inset_0_1px_0_#FFFFFF] transition-all duration-300 hover:-translate-y-0.5`}
                        >
                          <span aria-hidden="true" className="pointer-events-none select-none absolute -bottom-2 right-2 font-['Bricolage_Grotesque'] text-[2.4rem] font-extrabold leading-none text-[#0F172A]/[0.04]">
                            {a.tag}
                          </span>
                          <div className="relative flex items-center gap-1.5 mb-1">
                            <span className={`h-1.5 w-1.5 rounded-full ${a.dot}`} aria-hidden="true" />
                            <p className={`font-['JetBrains_Mono'] text-[10.5px] font-bold uppercase tracking-[0.1em] ${a.text}`}>
                              {c.label}
                            </p>
                          </div>
                          <p className="relative text-[12px] font-medium text-[#1E293B] leading-snug">{c.benefit}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tierFilter === 'compare' && (
              <div
                data-tier-card="compare"
                className="relative mt-6 sm:mt-8 overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[#DCE1EA] bg-white shadow-[0_12px_32px_-16px_rgba(15,23,42,0.13),inset_0_1px_0_#FFFFFF]"
              >
                <p className="sm:hidden border-b border-[#E2E6EE] bg-[#F8FAFC] px-4 py-2 text-center font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                  Swipe horizontally to compare tiers →
                </p>
                <div className="overflow-x-auto [-webkit-overflow-scrolling:touch]">
                  <table className="w-full min-w-[660px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#E2E6EE] bg-[#F8FAFC]">
                        <th className="sticky left-0 z-10 bg-[#F8FAFC] py-3.5 sm:py-4 px-4 sm:px-5 font-['JetBrains_Mono'] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569] shadow-[2px_0_6px_-4px_rgba(15,23,42,0.15)]">
                          Deliverable
                        </th>
                        {TIERS.map((t, i) => (
                          <th
                            key={t.slug}
                            className={`py-4 px-3 text-center font-['Bricolage_Grotesque'] text-sm font-extrabold ${
                              i === 0 ? 'bg-[#0F172A] text-white' : 'text-[#0B0F19]'
                            }`}
                          >
                            <span className="block">{t.name.replace(' Package', '')}</span>
                            {i === 0 && (
                              <span className="mt-0.5 inline-block font-['JetBrains_Mono'] text-[9px] font-semibold uppercase tracking-[0.12em] text-[#F59E0B]">
                                Flagship
                              </span>
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {COMPARE_FEATURES.map((row) => (
                        <tr key={row.label} data-matrix-row className="group/row transition-colors duration-200 hover:bg-[#F8FAFC]">
                          <td className="sticky left-0 z-10 bg-white group-hover/row:bg-[#F8FAFC] py-3 sm:py-3.5 px-4 sm:px-5 text-[12px] sm:text-[13px] font-medium text-[#1E293B] shadow-[2px_0_6px_-4px_rgba(15,23,42,0.12)]">{row.label}</td>
                          {row.tiers.map((included, colIdx) => (
                            <td
                              key={colIdx}
                              className={`py-3.5 px-3 text-center ${colIdx === 0 ? 'bg-[#0F172A]/[0.03]' : ''}`}
                            >
                              {included ? (
                                <span
                                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                                    colIdx === 0
                                      ? 'bg-[#0F172A] text-[#F59E0B]'
                                      : colIdx === 1
                                      ? 'bg-[#EFF6FF] text-[#2563EB]'
                                      : colIdx === 2
                                      ? 'bg-[#FFFBEB] text-[#D97706]'
                                      : 'bg-[#F1F5F9] text-[#334155]'
                                  }`}
                                >
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                                </span>
                              ) : (
                                <span className="inline-flex h-6 w-6 items-center justify-center text-[#CBD5E1]">
                                  <Minus className="h-3.5 w-3.5" />
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-[#E2E6EE] bg-[#F8FAFC]/70">
                        <td className="py-4 px-5 font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                          *Subject to academic schedule
                        </td>
                        {TIERS.map((t, i) => (
                          <td key={t.slug} className={`py-4 px-2 text-center ${i === 0 ? 'bg-[#0F172A]/[0.03]' : ''}`}>
                            <ProgressLink
                              to={`/sponsors/payment/${t.slug}`}
                              tone={i === 0 ? 'dark' : 'light'}
                              className={`inline-flex items-center justify-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all duration-200 ${
                                i === 0
                                  ? 'bg-[#0F172A] text-white hover:bg-[#2563EB]'
                                  : 'border border-[#DCE1EA] bg-white text-[#0B0F19] hover:border-[#2563EB] hover:text-[#2563EB]'
                              }`}
                            >
                              Select <ArrowRight className="h-3 w-3" />
                            </ProgressLink>
                          </td>
                        ))}
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ================= PAST SPONSORS — staggered one-by-one logo grid ================= */}
        <section className="relative mt-16 sm:mt-20">
          <SectionWatermark n="03" />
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
        <section className="mt-10 sm:mt-12">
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

        {/* ================= CONTACT — Split Obsidian & Porcelain Console ================= */}
        <Reveal variant="up">
          <div className="relative overflow-hidden rounded-[24px] border border-[#DCE1EA] bg-white/95 mt-12 sm:mt-14 shadow-[0_14px_38px_-16px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF]">
            <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
              {/* Left machined Obsidian panel */}
              <div className="relative overflow-hidden bg-[linear-gradient(135deg,#0B1220_0%,#111C30_58%,#0F172A_100%)] p-6 sm:p-8 flex flex-col justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.12]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.3) 1px, transparent 1px)',
                    backgroundSize: '36px 36px',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'radial-gradient(circle at 92% 8%, rgba(37,99,235,0.24), transparent 48%)',
                  }}
                />
                <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-2.5 w-2.5 border-l border-b border-[#F59E0B]/50" />

                <div className="relative flex items-center gap-3 mb-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/30 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                    <Mail className="w-4 h-4 text-[#38BDF8]" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                    Secretariat Desk
                  </span>
                </div>
                <h2 className="relative font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-white tracking-[-0.02em] leading-snug mb-2.5">
                  Partner with MCKVIE Hackathon 2K27
                </h2>
                <p className="relative text-[13px] text-[#CBD5E1] leading-relaxed mb-5">
                  Reach 400+ student developers from 50+ colleges. Bespoke sponsorship tiers, workshop hosting
                  and recruitment booths tailored to your objectives.
                </p>
                <div className="relative flex flex-col min-[420px]:flex-row flex-wrap gap-2.5 sm:gap-3">
                  <Magnetic strength={10} className="w-full min-[420px]:w-auto">
                    <a
                      href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                      onMouseDown={(e) => addRipple(e, 'light')}
                      className="btn shimmer-btn !py-2.5 !px-5 !text-[13px] w-full min-[420px]:w-auto justify-center rounded-full border border-white/20 bg-white text-[#0F172A] font-bold shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#2563EB] hover:text-white relative overflow-hidden"
                    >
                      <Mail className="w-3.5 h-3.5" /> Email
                    </a>
                  </Magnetic>
                  <Magnetic strength={10} className="w-full min-[420px]:w-auto">
                    <Link
                      to="/contact"
                      onMouseDown={(e) => addRipple(e, 'dark')}
                      className="btn shimmer-btn !py-2.5 !px-5 !text-[13px] w-full min-[420px]:w-auto justify-center rounded-full border border-white/20 bg-white/[0.06] text-white font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:border-[#38BDF8]/50 hover:bg-white/[0.12] relative overflow-hidden"
                    >
                      Contact <ArrowRight className="w-3.5 h-3.5 text-[#F59E0B]" />
                    </Link>
                  </Magnetic>
                </div>
              </div>

              {/* Right crisp porcelain contact directory */}
              <div className="relative p-6 sm:p-8 flex flex-col justify-center bg-white">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
                    Direct Coordinators
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[9.5px] text-[#94A3B8]">
                    Tap card for Call / WhatsApp / Copy
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {CONTACTS.map((c, i) => (
                    <Reveal key={c.name} variant="up" delay={i}>
                      <ContactCard name={c.name} phone={c.phone} accent={i % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Sponsors;