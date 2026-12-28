import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Sparkles, Check, ArrowRight, Download,
  Users, School, Globe2, Clock, Mail, Phone, Crown,
  Target, Rocket, Handshake, Quote,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';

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
  price: string;
  highlight?: boolean;
  benefits: string[];
}

const TIERS: TierData[] = [
  {
    slug: 'title',
    name: 'Title Package',
    price: '₹80,000',
    highlight: true,
    benefits: [
      'Logo on the front side of the Hackathon T-shirt',
      'Logo above the title of the Hackathon on posters and banners',
      'Free stall at the venue of the Hackathon',
      'Publicity through seminars (2 days, 350 students, if required)',
      'Domain-specific students\u2019 database',
      'All benefits of lower tiers included',
    ],
  },
  {
    slug: 'diamond',
    name: 'Diamond Package',
    price: '₹60,000',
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
    price: '₹40,000',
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
    price: '₹35,000',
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
    price: '₹25,000',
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
  { price: '₹20,000', benefit: 'Logo on all event posters & digital materials, recognition during sessions' },
  { price: '₹15,000', benefit: 'Logo on social media creatives & event banners, flyer distribution' },
  { price: '₹10,000', benefit: 'Social media shoutout + recognition during closing ceremony' },
];

/** Clean logo tile — logo always shown in full color, with a confident lift-on-hover only. */
const LogoCard: React.FC<{ entry: PastEntry }> = ({ entry }) => (
  <div className="group relative bg-[#F7F2E9] border border-[#D9C5AD] rounded-xl p-6 h-full flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-[#B76549]/60 hover:shadow-[0_22px_48px_-24px_rgba(81,66,57,0.4)]">
    <div className="h-16 w-full flex items-center justify-center mb-5">
      {entry.logo ? (
        <img
          src={entry.logo}
          alt={`${entry.name} logo`}
          className="max-h-16 max-w-[85%] w-auto object-contain"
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

  const downloadBrochure = () => {
    const lines = [
      'MCKVIE HACKATHON 2K27 - SPONSORSHIP PROSPECTUS & PARTNERSHIP PACKAGES',
      'MCKV Institute of Engineering, Liluah, Howrah - 711204',
      '13 March 2027',
      '',
      'PARTNERSHIP PACKAGES',
      ...TIERS.flatMap((t) => [t.name + ': ' + t.price, ...t.benefits.map((b) => '  - ' + b), '']),
      'CUSTOM PACKAGES',
      ...CUSTOM_TIERS.map((c) => '  - ' + c.price + ': ' + c.benefit),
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
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-[#EDE2D1]">
      <div className="container-x relative-z">

        {/* ================= HERO — editorial split with floating stat ================= */}
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
          <Reveal>
            <SectionHeading
              index="10"
              label="MCKVIE Hackathon 2K27 · Sponsorship"
              title={<>Put your brand <span>in the spotlight.</span></>}
              description="A 12-hour offline, open-innovation hackathon jointly hosted by GDGoC MCKVIE and the Department of CSE (AI & ML), bringing together aspiring developers from 50+ colleges to build real-world solutions."
            />
            <div className="flex flex-wrap gap-3 mt-7">
              <a href="#tiers" className="btn btn--hot" data-magnetic>
                <Sparkles className="w-4 h-4" /> Explore packages
              </a>
              <button type="button" onClick={downloadBrochure} className="btn btn--ghost">
                <Download className="w-4 h-4" /> {downloaded ? 'Downloaded' : 'Download prospectus'}
              </button>
            </div>
          </Reveal>

          <Reveal delay={1}>
            <div className="relative">
              <div className="holo-screen aspect-[4/3] animate-float">
                <img src={ASSETS.mascotMinionChampion} alt="MCKVIE Hackathon mascot lifting the trophy" loading="eager" />
              </div>
              <div className="absolute -bottom-6 -left-6 sm:-left-10 cyber-panel bg-[#F7F2E9] border-[#D9C5AD] p-4 sm:p-5 shadow-[0_24px_60px_-20px_rgba(81,66,57,0.35)] max-w-[220px]">
                <p className="font-['Orbitron'] text-2xl font-black text-[#B76549]">13 March</p>
                <p className="mono-label mt-1">Tentative date · 2027</p>
                <div className="h-px bg-[#D9C5AD] my-3" />
                <p className="text-xs text-[#827367] leading-relaxed">MCKV Institute of Engineering, Liluah, Howrah</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ================= WHY SPONSOR — narrative + reasons, from the official proposal ================= */}
        <section className="mt-24">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 items-start">
            <Reveal>
              <span className="mono-label mono-label--hot">// Why sponsor us</span>
              <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mt-3 leading-snug">
                Invest in the next generation of innovators, developers and technology leaders.
              </h2>
              <div className="relative mt-6 pl-6 border-l-2 border-[#B76549]/40">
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

            <div className="grid sm:grid-cols-1 gap-4">
              {REASONS.map((r, i) => (
                <Reveal key={r.title} variant="soft" delay={i}>
                  <div className="flex gap-4 cyber-panel hover-lift p-5 transition-transform duration-300 hover:-translate-y-1">
                    <div className="w-11 h-11 rounded-lg bg-[#B76549]/10 flex items-center justify-center shrink-0">
                      <r.icon className="w-5 h-5 text-[#B76549]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#514239] mb-1">{r.title}</h3>
                      <p className="text-xs text-[#827367] leading-relaxed">{r.copy}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= STATS ================= */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-20">
          {METRICS.map((m, i) => (
            <Reveal key={m.label} delay={i}>
              <div className="cyber-panel hover-lift spotlight h-full p-5 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <m.icon className="w-[18px] h-[18px] text-[#B76549]" />
                  <span className="mono-label tabular-nums">0{i + 1}</span>
                </div>
                <p className="font-['Orbitron'] text-2xl font-black text-[#514239]">{m.stat}</p>
                <p className="text-xs font-semibold text-[#B76549] mt-1 mb-1">{m.label}</p>
                {m.note && <p className="mono-label">{m.note}</p>}
              </div>
            </Reveal>
          ))}
        </div>

        {/* ================= PAST SPONSORS — clean logo wall ================= */}
        <section className="mt-20">
          <div className="flex items-center gap-3 mb-8">
            <span className="chip chip--hot">Past sponsors</span>
            <div className="h-px flex-1 bg-[#D9C5AD]" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PAST_SPONSORS.map((entry, i) => (
              <Reveal key={entry.id} variant="soft" delay={i}>
                <LogoCard entry={entry} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= PAST PARTNERS — clean logo wall ================= */}
        <section className="mt-16">
          <div className="flex items-center gap-3 mb-8">
            <span className="chip">Community & campus partners</span>
            <div className="h-px flex-1 bg-[#D9C5AD]" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PAST_PARTNERS.map((entry, i) => (
              <Reveal key={entry.id} variant="soft" delay={i}>
                <LogoCard entry={entry} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= SPONSORSHIP TIERS — deliberate visual hierarchy ================= */}
        <section id="tiers" className="mt-24 scroll-mt-28">
          <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />

          {/* Title — flagship banner, full width, distinct from the grid below */}
          <Reveal delay={0}>
            <article className="mt-10 relative overflow-hidden rounded-2xl border-2 border-[#B76549] bg-gradient-to-br from-[#F7F2E9] to-[#EDE2D1] p-8 sm:p-10 transition-transform duration-300 hover:-translate-y-1">
              <span className="absolute top-0 right-0 bg-[#B76549] text-[#F7F2E9] text-[10px] font-['JetBrains_Mono'] tracking-widest uppercase px-4 py-1.5 rounded-bl-lg">
                Flagship
              </span>
              <div className="grid md:grid-cols-[auto_1fr_auto] gap-6 items-center">
                <div className="w-14 h-14 rounded-xl bg-[#B76549] flex items-center justify-center shrink-0">
                  <Crown className="w-7 h-7 text-[#F7F2E9]" />
                </div>
                <div>
                  <span className="mono-label mono-label--hot">// Most visible package</span>
                  <h3 className="font-['Orbitron'] text-xl font-bold text-[#514239] mt-1 mb-2">{titleTier.name}</h3>
                  <p className="font-['Orbitron'] text-3xl font-black text-gradient-hot mb-4">{titleTier.price}</p>
                  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                    {titleTier.benefits.map((b) => (
                      <li key={b} className="flex gap-2 text-[12px] text-[#827367] leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#B76549] shrink-0 mt-0.5" /> {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to={`/sponsors/payment/${titleTier.slug}`} className="btn btn--hot shrink-0 self-start md:self-center" data-magnetic>
                  Select Title <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          </Reveal>

          {/* Diamond + Gold — secondary pair, larger cards */}
          <div className="grid md:grid-cols-2 gap-5 mt-6">
            {midTiers.map((tier, i) => (
              <Reveal key={tier.slug} delay={i + 1}>
                <article className="cyber-panel hover-lift spotlight h-full p-7 flex flex-col transition-transform duration-300 hover:-translate-y-1">
                  <span className="mono-label mono-label--hot mb-2">// Premium package</span>
                  <h3 className="font-['Orbitron'] text-lg font-bold text-[#514239] mb-2">{tier.name}</h3>
                  <p className="font-['Orbitron'] text-2xl font-black text-gradient-hot mb-5">{tier.price}</p>
                  <ul className="space-y-2.5 border-t border-[#D9C5AD] pt-5 flex-1">
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex gap-2 text-[12px] text-[#827367] leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#B76549] shrink-0 mt-0.5" /> {b}
                      </li>
                    ))}
                  </ul>
                  <Link to={`/sponsors/payment/${tier.slug}`} className="btn btn--ghost w-full mt-6">
                    Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Silver + Bronze — quieter secondary pair */}
          <div className="grid md:grid-cols-2 gap-5 mt-5">
            {lowTiers.map((tier, i) => (
              <Reveal key={tier.slug} delay={i + 3}>
                <article className="border border-[#D9C5AD] rounded-xl hover-lift h-full p-6 flex flex-col bg-[#F7F2E9]/60 transition-transform duration-300 hover:-translate-y-1">
                  <span className="mono-label mb-2">// Partnership package</span>
                  <h3 className="text-base font-bold text-[#514239] mb-2">{tier.name}</h3>
                  <p className="text-xl font-black text-[#B76549] mb-4">{tier.price}</p>
                  <ul className="space-y-2 border-t border-[#D9C5AD] pt-4 flex-1">
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex gap-2 text-[12px] text-[#827367] leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#B76549] shrink-0 mt-0.5" /> {b}
                      </li>
                    ))}
                  </ul>
                  <Link to={`/sponsors/payment/${tier.slug}`} className="btn btn--ghost w-full mt-5">
                    Select {tier.name.replace(' Package', '')} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Custom — minimal price strip, visually quietest */}
          <Reveal delay={5}>
            <div className="mt-5 rounded-xl border border-dashed border-[#D9C5AD] p-6">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                <h3 className="font-['Orbitron'] text-base font-bold text-[#514239]">Custom Package</h3>
                <span className="mono-label">// Flexible tiers</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {CUSTOM_TIERS.map((c) => (
                  <div key={c.price} className="border-l-2 border-[#B76549]/40 pl-4">
                    <p className="text-lg font-black text-[#B76549] mb-1">{c.price}</p>
                    <p className="text-[12px] text-[#827367] leading-relaxed">{c.benefit}</p>
                  </div>
                ))}
              </div>
              <Link to="/sponsors/payment/custom" className="btn btn--ghost w-full mt-5">
                Select Custom Package <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
        </section>

        {/* ================= CONTACT CTA ================= */}
        <Reveal>
          <div className="cyber-panel hover-lift spotlight mt-24 p-8 sm:p-12">
            <div className="grid lg:grid-cols-[1fr_1fr] gap-10 items-start">
              <div>
                <Mail className="w-7 h-7 text-[#B76549] mb-4" />
                <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
                <p className="lead text-sm mb-6">
                  Reach 400+ student developers from 50+ colleges. Bespoke sponsorship tiers, workshop hosting
                  and recruitment booths tailored to your objectives.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                    className="btn btn--hot"
                    data-magnetic
                  >
                    <Mail className="w-4 h-4" /> Email the committee
                  </a>
                  <Link to="/contact" className="btn btn--ghost">
                    Contact committee <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {CONTACTS.map((c, i) => (
                  <Reveal key={c.name} variant="soft" delay={i}>
                    <div className="border border-[#D9C5AD] rounded-lg p-3 hover-lift transition-transform duration-300 hover:-translate-y-1">
                      <p className="text-sm font-semibold text-[#514239]">{c.name}</p>
                      <a
                        href={`tel:${c.phone.replace(/\s/g, '')}`}
                        className="flex items-center gap-1.5 text-[12px] text-[#827367] mt-1 hover:text-[#B76549] transition-colors"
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