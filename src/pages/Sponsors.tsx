import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2, Sparkles, Check, ArrowRight, Download,
  Users, School, Globe2, Clock, Mail, Phone, Crown,
  Target, Rocket, Handshake, Quote,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import BlurText from '../components/reactbits/BlurText';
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
  imgClass?: string;
}

const PAST_SPONSORS: PastEntry[] = [
  { id: 'time', name: 'T.I.M.E.', tagline: 'Management & test-prep education partner.', logo: ASSETS.logoTime },
  { id: 'imperial', name: 'Imperial Overseas Educational Consultants', tagline: 'Study-abroad consultancy connecting students to global universities.', logo: ASSETS.logoImperial },
  { id: 'iete', name: 'IETE', tagline: "India's premier professional body for electronics & telecom engineers.", logo: ASSETS.logoIete },
  { id: 'perplexity', name: 'Perplexity', tagline: 'AI-powered answer engine, supporting student innovation.', logo: ASSETS.logoPerplexity },
  { id: 'kompath', name: 'Kompath Printing House', tagline: 'Print & branding partner for banners, posters and merchandise.', logo: ASSETS.logoKompath },
  { id: 'ktech', name: 'K-Tech', tagline: 'Technical training and skill-development partner.', logo: ASSETS.logoKtech },
];

const PAST_PARTNERS: PastEntry[] = [
  { id: 'gdg-tms', name: 'GDG on Campus · Techno Main Salt Lake', tagline: 'Student-led developer community.', logo: ASSETS.logoGdgTms },
  { id: 'gdg-rcc', name: 'GDG · RCC Institute of Information Technology', tagline: 'Collaborating on technical sessions and hackathons.', logo: ASSETS.logoGdgRcc },
  { id: 'gdg-mckvie', name: 'GDG on Campus · MCKV Institute of Engineering', tagline: 'Our own campus chapter — co-hosts of MCKVIE Hackathon.', logo: ASSETS.logoGdgMckvie },
  { id: 'gdg-aot', name: 'GDG on Campus · Academy of Technology', tagline: 'Student developer community partner.', logo: ASSETS.logoGdgAot },
  { id: 'gdg-iem', name: 'GDG on Campus · Institute of Engineering & Management', tagline: 'Collaborative campus tech community.', logo: ASSETS.logoGdgIem },
  { id: 'gdg-stcet', name: "GDG on Campus · St. Thomas' College of Engineering & Technology", tagline: 'Student developer community, Kolkata.', logo: ASSETS.logoGdgStcet },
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
      'Logo on the front side of the Hackathon T-shirt',
      'Logo above the title of the Hackathon in posters and banners',
      'Free stall at the venue of the Hackathon',
      'Publicity through seminars (2 days, 350 students) (*if required)',
      "Domain Specific students' database",
      'All benefits of lower tiers included',
    ],
  },
  {
    slug: 'diamond',
    name: 'Diamond Package',
    benefits: [
      'Logo on the front side of the Hackathon T-shirt',
      'Exclusive "Presented by" tag across all event branding',
      'Prime branding on certificates, lanyards & registration kits',
      'Customized promotional campaign with dedicated social media ads + boosted posts',
      'Sponsorship collaboration with placement cell for recruitment drives',
      'VIP invitation for brand representatives in keynote slots / judging panel',
      'All benefits of lower tiers included',
    ],
  },
  {
    slug: 'gold',
    name: 'Gold Package',
    benefits: [
      'Exclusive "Presented by" tag across all event branding',
      'Prime branding on certificates, lanyards & registration kits',
      'Customized promotional campaign with dedicated social media ads + boosted posts',
      'Sponsorship collaboration with placement cell for recruitment drives',
      'VIP invitation for brand representatives in keynote slots / judging panel',
      'All benefits of lower tiers included',
    ],
  },
  {
    slug: 'silver',
    name: 'Silver Package',
    benefits: [
      'Exclusive "In association with" title on all promotional collaterals',
      'Premium logo placement (larger & highlighted)',
      'Running ads on official social media handles (Instagram/Facebook/LinkedIn)',
      'Promotional booth setup at the event',
      'On-stage acknowledgment during inauguration & closing ceremony',
      '2-3 exclusive social media shoutouts',
      'All benefits of lower tiers included',
    ],
  },
  {
    slug: 'bronze',
    name: 'Bronze Package',
    benefits: [
      'Exclusive "Brought to you by" tag on posters, website & stage backdrops',
      'Website visibility (logo featured on event site)',
      'Right to distribute merchandise/goodies',
      'Direct interaction opportunities with participants & top performers',
      'All benefits of custom tiers included',
    ],
  },
];

const CUSTOM_TIERS = [
  { label: 'Tier A', benefit: 'Logo on all event posters & digital materials, recognition during sessions' },
  { label: 'Tier B', benefit: 'Logo on social media creatives & event banners, flyer distribution' },
  { label: 'Tier C', benefit: 'Social media shoutout + recognition during closing ceremony' },
];

/** Clean logo tile — logo always shown in full color, with a confident lift-on-hover only. */
const LogoCard: React.FC<{ entry: PastEntry }> = ({ entry }) => (
  <div className="spz-reveal group relative bg-[#F7F2E9] border border-[#D9C5AD] rounded-xl p-5 sm:p-6 h-full flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-[#B76549]/60 hover:shadow-[0_22px_48px_-24px_rgba(81,66,57,0.4)]">
    <div className="h-16 w-full flex items-center justify-center mb-5">
      {entry.logo ? (
        <img
          src={entry.logo}
          alt={`${entry.name} logo`}
          className={`${entry.imgClass ?? 'max-h-16'} max-w-[85%] w-auto object-contain`}
          loading="lazy"
        />
      ) : (
        <div className="w-14 h-14 rounded-full border border-[#D9C5AD] flex items-center justify-center">
          <Building2 className="w-6 h-6 text-[#B76549]" />
        </div>
      )}
    </div>
    <h3 className="text-sm font-semibold text-[#514239] leading-snug">{entry.name}</h3>
    <p className="text-xs text-[#827367] mt-2 leading-relaxed">{entry.tagline}</p>
    <span className="mt-4 h-[2px] w-8 bg-[#B76549]/0 group-hover:bg-[#B76549] group-hover:w-14 rounded-full transition-all duration-300" />
  </div>
);

export const Sponsors: React.FC = () => {
  const [downloaded, setDownloaded] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const flagshipRef = useRef<HTMLDivElement>(null);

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

  // Hero entrance (runs once, above the fold) + scroll-triggered batch reveal for every
  // card further down the page — same GSAP "language" the Home page uses.
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set('.spz-reveal', { opacity: 1, y: 0 });
        return;
      }

      // Hero copy + badge — simple entrance stagger on load
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Gentle idle float for the date badge
      if (badgeRef.current) {
        gsap.to(badgeRef.current, {
          y: -5,
          duration: 4.2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      // Scroll-triggered batch reveal for every card below the fold
      gsap.set('.spz-reveal', { y: 26, opacity: 0 });
      ScrollTrigger.batch('.spz-reveal', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            stagger: 0.08,
            overwrite: true,
          }),
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Cursor-spotlight glow (same technique as the Home page's countdown card)
  const handleSpot = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div ref={pageRef} className="relative min-h-screen overflow-x-clip pt-24 sm:pt-28 pb-20 sm:pb-24 bg-[#EDE2D1]">
      <div className="container-x relative-z px-4 sm:px-6">

        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-16 items-center">
          <div>
            <div className="hero-reveal">
              <SectionHeading
                index="10"
                label="MCKVIE Hackathon 2K27 · Sponsorship"
                title={<>Put your brand <span>in the spotlight.</span></>}
                description="A 12-hour offline, open-innovation hackathon jointly hosted by GDGoC MCKVIE and the Department of CSE (AI & ML), bringing together aspiring developers from 50+ colleges to build real-world solutions."
              />
            </div>
            <div className="hero-reveal flex flex-col sm:flex-row flex-wrap gap-3 mt-7">
              <a href="#tiers" className="btn btn--hot justify-center sm:justify-start" data-magnetic>
                <Sparkles className="w-4 h-4" /> Explore packages
              </a>
              <button type="button" onClick={downloadBrochure} className="btn btn--ghost justify-center sm:justify-start">
                <Download className="w-4 h-4" /> {downloaded ? 'Downloaded' : 'Download prospectus'}
              </button>
            </div>
          </div>

          <div className="hero-reveal relative pb-8 sm:pb-0">
            <div className="holo-screen aspect-[4/3]">
              <img src={ASSETS.mascotMinionChampion} alt="MCKVIE Hackathon mascot lifting the trophy" loading="eager" />
            </div>
            <div
              ref={badgeRef}
              onMouseMove={handleSpot}
              className="group sm:absolute sm:-bottom-6 sm:-left-10 mt-4 sm:mt-0 relative overflow-hidden cyber-panel bg-[#F7F2E9] border-[#D9C5AD] p-4 sm:p-5 shadow-[0_24px_60px_-20px_rgba(81,66,57,0.35)] sm:max-w-[220px] transition-transform duration-300 hover:-translate-y-1"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(160px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,240,0.65), rgba(183,102,72,0.08) 45%, transparent 72%)',
                }}
                aria-hidden="true"
              />
              <p className="relative font-['Orbitron'] text-xl sm:text-2xl font-black text-[#B76549]">13 March</p>
              <p className="relative mono-label mt-1">Tentative date · 2027</p>
              <div className="relative h-px bg-[#C7A98B] my-3" />
              <p className="relative text-xs text-[#827367] leading-relaxed">MCKV Institute of Engineering, Liluah, Howrah</p>
            </div>
          </div>
        </div>

        <section className="mt-16 sm:mt-24">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-10 items-start">
            <div className="spz-reveal">
              <span className="mono-label mono-label--hot">// Why sponsor us</span>
              <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mt-3 leading-snug">
                <BlurText
                  text="Invest in the next generation of innovators, developers and technology leaders."
                  animateBy="words"
                  direction="top"
                  effect="blur"
                  delay={45}
                  stepDuration={0.3}
                />
              </h2>
              <div className="relative mt-6 pl-5 sm:pl-6 border-l-2 border-[#B76549]/40">
                <Quote className="w-5 h-5 text-[#B76549]/40 absolute -left-[11px] -top-1 bg-[#EDE2D1]" />
                <p className="text-sm text-[#827367] leading-relaxed italic">
                  "By sponsoring MCKVIE Hackathon 2K27, you are investing in the next generation of innovators,
                  developers, and technology leaders. Our 12-hour offline hackathon brings together talented
                  student developers, creative problem-solvers, and ambitious builders to tackle real-world
                  challenges through technology."
                </p>
                <p className="mono-label mt-3">— GDGoC MCKVIE, Sponsorship Proposal 2K27</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-1 gap-4">
              {REASONS.map((r) => (
                <div key={r.title} className="spz-reveal flex gap-4 cyber-panel hover-lift p-5 transition-transform duration-300 hover:-translate-y-1">
                  <div className="w-11 h-11 rounded-lg bg-[#B76549]/10 flex items-center justify-center shrink-0">
                    <r.icon className="w-5 h-5 text-[#B76549]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#514239] mb-1">{r.title}</h3>
                    <p className="text-xs text-[#827367] leading-relaxed">{r.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mt-16 sm:mt-20">
          {METRICS.map((m, i) => (
            <div key={m.label} className="spz-reveal cyber-panel hover-lift spotlight h-full p-4 sm:p-5 transition-transform duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <m.icon className="w-[18px] h-[18px] text-[#B76549]" />
                <span className="mono-label tabular-nums">0{i + 1}</span>
              </div>
              <p className="font-['Orbitron'] text-xl sm:text-2xl font-black text-[#514239]">{m.stat}</p>
              <p className="text-xs font-semibold text-[#B76549] mt-1 mb-1">{m.label}</p>
              {m.note && <p className="mono-label">{m.note}</p>}
            </div>
          ))}
        </div>

        <section className="mt-16 sm:mt-20">
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
            <span className="chip chip--hot">
              <BlurText text="Past sponsors" animateBy="letters" direction="top" effect="blur" delay={18} stepDuration={0.22} />
            </span>
            <div className="h-px flex-1 bg-[#C7A98B]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PAST_SPONSORS.map((entry) => (
              <LogoCard key={entry.id} entry={entry} />
            ))}
          </div>
        </section>

        <section className="mt-14 sm:mt-16">
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
            <span className="chip">
              <BlurText text="Community & campus partners" animateBy="words" direction="top" effect="blur" delay={30} stepDuration={0.25} />
            </span>
            <div className="h-px flex-1 bg-[#C7A98B]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PAST_PARTNERS.map((entry) => (
              <LogoCard key={entry.id} entry={entry} />
            ))}
          </div>
        </section>

        <section id="tiers" className="mt-20 sm:mt-24 scroll-mt-24">
          <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />

          <div
            ref={flagshipRef}
            onMouseMove={handleSpot}
            className="spz-reveal group mt-8 sm:mt-10 relative overflow-hidden rounded-2xl border-2 border-[#B76549] bg-gradient-to-br from-[#F7F2E9] to-[#EDE2D1] p-5 sm:p-8 lg:p-10 transition-transform duration-300 hover:-translate-y-1"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,240,0.55), rgba(183,102,72,0.1) 45%, transparent 72%)',
              }}
              aria-hidden="true"
            />
            <span className="absolute top-0 right-0 bg-[#B76549] text-[#F7F2E9] text-[10px] font-['JetBrains_Mono'] tracking-widest uppercase px-3 sm:px-4 py-1 sm:py-1.5 rounded-bl-lg">
              Flagship
            </span>
            <div className="relative flex flex-col md:flex-row gap-5 sm:gap-6 md:items-center pt-4 sm:pt-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#B76549] flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6 sm:w-7 sm:h-7 text-[#F7F2E9]" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="mono-label mono-label--hot">// Most visible package</span>
                <h3 className="font-['Orbitron'] text-lg sm:text-xl font-bold text-[#514239] mt-1 mb-4">{titleTier.name}</h3>
                <ul className="grid grid-cols-1 gap-y-2.5">
                  {titleTier.benefits.map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#514239] leading-relaxed items-start">
                      <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span className="md:whitespace-nowrap">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to={`/sponsors/payment/${titleTier.slug}`}
                className="btn btn--hot w-full md:w-auto justify-center shrink-0"
                data-magnetic
              >
                Select Title <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
            {midTiers.map((tier) => (
              <article key={tier.slug} className="spz-reveal cyber-panel hover-lift spotlight h-full p-5 sm:p-7 flex flex-col transition-transform duration-300 hover:-translate-y-1">
                <span className="mono-label mono-label--hot mb-2">// Premium package</span>
                <h3 className="font-['Orbitron'] text-lg font-bold text-[#514239] mb-4">{tier.name}</h3>
                <ul className="space-y-2.5 border-t border-[#C7A98B] pt-4 sm:pt-5 flex-1">
                  {tier.benefits.map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#514239] leading-relaxed items-start">
                      <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span className="min-w-0 break-words">{b}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/sponsors/payment/${tier.slug}`}
                  className="btn btn--ghost w-full justify-center mt-6"
                >
                  Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
            {lowTiers.map((tier) => (
              <article key={tier.slug} className="spz-reveal border border-[#D9C5AD] rounded-xl hover-lift h-full p-5 sm:p-6 flex flex-col bg-[#F7F2E9]/60 transition-transform duration-300 hover:-translate-y-1">
                <span className="mono-label mb-2">// Partnership package</span>
                <h3 className="font-['Orbitron'] text-base sm:text-lg font-bold text-[#514239] mb-4">{tier.name}</h3>
                <ul className="space-y-2.5 border-t border-[#C7A98B] pt-4 sm:pt-5 flex-1">
                  {tier.benefits.map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm font-semibold text-[#514239] leading-relaxed items-start">
                      <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span className="min-w-0 break-words">{b}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/sponsors/payment/${tier.slug}`}
                  className="btn btn--ghost w-full justify-center mt-6"
                >
                  Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            ))}
          </div>

          <div className="spz-reveal border border-dashed border-[#D9C5AD] rounded-xl mt-5 sm:mt-6 p-5 sm:p-7 bg-[#F7F2E9]/40 transition-transform duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
              <h3 className="font-['Orbitron'] text-base sm:text-lg font-bold text-[#514239]">Custom Package</h3>
              <span className="mono-label">// Flexible tiers</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {CUSTOM_TIERS.map((c) => (
                <div key={c.label} className="border-l-2 border-[#B76549]/50 pl-4">
                  <p className="text-sm font-bold text-[#B76549] mb-1">{c.label}</p>
                  <p className="text-sm font-semibold text-[#514239] leading-relaxed">{c.benefit}</p>
                </div>
              ))}
            </div>
            <Link to="/sponsors/payment/custom" className="btn btn--ghost w-full justify-center mt-6">
              Select Custom Package <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        <div className="spz-reveal cyber-panel mt-16 sm:mt-24 p-6 sm:p-10 lg:p-12">
          <div className="grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-10 items-start">
            <div>
              <Mail className="w-7 h-7 text-[#B76549] mb-4" />
              <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
              <p className="lead text-sm mb-6">
                Reach 400+ student developers from 50+ colleges. Bespoke sponsorship tiers, workshop hosting
                and recruitment booths tailored to your objectives.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                  className="btn btn--hot justify-center sm:justify-start"
                  data-magnetic
                >
                  <Mail className="w-4 h-4" /> Email
                </a>
                <Link to="/contact" className="btn btn--ghost justify-center sm:justify-start">
                  Contact <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {CONTACTS.map((c) => (
                <div key={c.name} className="spz-reveal border border-[#D9C5AD] rounded-lg p-3 hover-lift transition-transform duration-300 hover:-translate-y-1">
                  <p className="text-sm font-semibold text-[#514239]">{c.name}</p>
                  <a
                    href={`tel:${c.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-1.5 text-[12px] text-[#827367] mt-1 hover:text-[#B76549] transition-colors"
                  >
                    <Phone className="w-3 h-3" /> {c.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sponsors;