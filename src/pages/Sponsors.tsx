import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Sparkles, Check, ArrowRight, Download,
  Users, School, Globe2, Clock, Mail, Phone,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { FlipTile } from '../components/FlipTile';
import { SectionHeading } from '../components/SectionHeading';

/* ------------------------------------------------------------------
   Local data — kept inside this file only. Source: MCKVIE Hackathon
   2K27 Sponsorship Proposal (real past sponsors/partners; current-year
   tiers are plain pricing cards since no sponsor is confirmed yet).
------------------------------------------------------------------ */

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

interface PastEntry {
  id: string;
  name: string;
  tagline: string;
}

const PAST_SPONSORS: PastEntry[] = [
  { id: 'time', name: 'T.I.M.E.', tagline: 'Triumphant Institute of Management Education — management & test-prep education partner.' },
  { id: 'imperial', name: 'Imperial Overseas Educational Consultants', tagline: 'Study-abroad and higher-education consultancy connecting students to global universities.' },
  { id: 'iete', name: 'IETE', tagline: "The Institution of Electronics and Telecommunication Engineers — India's premier professional body for electronics & telecom engineers." },
  { id: 'perplexity', name: 'Perplexity', tagline: 'AI-powered answer engine, supporting student innovation and technical outreach.' },
  { id: 'kompath', name: 'Kompath Printing House', tagline: 'Print & branding partner handling banners, posters and merchandise for past editions.' },
  { id: 'ktech', name: 'K-Tech', tagline: 'Learn & Prosper — technical training and skill-development partner for student developers.' },
];

const PAST_PARTNERS: PastEntry[] = [
  { id: 'gdg-tms', name: 'GDG on Campus · Techno Main Salt Lake', tagline: 'Google Developer Group on Campus — student-led developer community.' },
  { id: 'gdg-rcc', name: 'GDG · RCC Institute of Information Technology', tagline: 'Google Developer Group — collaborating on technical sessions and hackathons.' },
  { id: 'gdg-mckvie', name: 'GDG on Campus · MCKV Institute of Engineering', tagline: "Our own campus chapter — co-hosts of MCKVIE Hackathon." },
  { id: 'gdg-aot', name: 'GDG on Campus · Academy of Technology', tagline: 'Google Developer Group on Campus — student developer community partner.' },
  { id: 'gdg-iem', name: 'GDG on Campus · Institute of Engineering & Management', tagline: 'Google Developer Group on Campus — collaborative tech community.' },
  { id: 'gdg-stcet', name: "GDG on Campus · St. Thomas' College of Engineering & Technology", tagline: 'Google Developer Group on Campus, Kolkata — student developer community.' },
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

const PAST_GROUPS = [
  { title: 'Past sponsors', items: PAST_SPONSORS, hot: true },
  { title: 'Community & campus partners', items: PAST_PARTNERS, hot: false },
];

export const Sponsors: React.FC = () => {
  const [downloaded, setDownloaded] = useState(false);

  const downloadBrochure = () => {
    const lines = [
      'MCKVIE HACKATHON 2K27 - SPONSORSHIP PROSPECTUS & PARTNERSHIP PACKAGES',
      'MCKV Institute of Engineering, Liluah, Howrah - 711204',
      'March 12-14, 2027',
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

  return (
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-[#EDE2D1]">
      <div className="container-x relative-z">
        <SectionHeading
          index="10"
          label="Industry partners"
          title={<>Sponsors & <span>partners</span></>}
          description="Organizations and campus communities that supported past editions, plus the 2K27 partnership packages."
          center
        />

        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <button type="button" onClick={downloadBrochure} className="btn btn--hot" data-magnetic>
            <Download className="w-4 h-4" /> {downloaded ? 'Prospectus downloaded' : 'Download prospectus (.txt)'}
          </button>
          <a href="#tiers" className="btn btn--ghost"><Sparkles className="w-4 h-4 text-[#B76549]" /> View packages</a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-14">
          {METRICS.map((m, i) => (
            <Reveal key={m.label} delay={(i % 3 + 1) as 1 | 2 | 3}>
              <div className="cyber-panel hover-lift spotlight h-full p-5">
                <m.icon className="w-5 h-5 text-[#B76549] mb-4" />
                <p className="font-['Orbitron'] text-2xl font-black text-[#514239]">{m.stat}</p>
                <p className="text-xs font-semibold text-[#B76549] mt-1 mb-2">{m.label}</p>
                {m.note && <p className="mono-label">{m.note}</p>}
              </div>
            </Reveal>
          ))}
        </div>

        {/* ---------- Past sponsors and community partners ---------- */}
        {PAST_GROUPS.map((group) => (
          <section key={group.title} className="mt-16">
            <div className="flex items-center gap-3 mb-6">
              <span className={`chip ${group.hot ? 'chip--hot' : ''}`}>{group.title}</span>
              <div className="h-px flex-1 bg-[#D9C5AD]" />
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.items.map((entry, i) => (
                <Reveal key={entry.id} variant="soft" delay={(i % 3 + 1) as 1 | 2 | 3}>
                  <FlipTile
                    height={200}
                    ariaLabel={`${entry.name} - flip for details`}
                    front={
                      <>
                        <div className="w-11 h-11 rounded-lg border border-[#D9C5AD] flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-[#B76549]" />
                        </div>
                        <h3 className="font-['Orbitron'] text-sm font-medium text-[#514239] mt-5 mb-2">{entry.name}</h3>
                        <span className="mono-label mt-auto pt-4 border-t border-[#D9C5AD]">Flip for details</span>
                      </>
                    }
                    back={
                      <div className="h-full flex flex-col">
                        <span className="mono-label text-[#B76549] mb-3">// Past edition</span>
                        <h3 className="text-sm font-medium text-[#514239] mb-2">{entry.name}</h3>
                        <p className="text-xs text-[#827367] leading-relaxed">{entry.tagline}</p>
                      </div>
                    }
                  />
                </Reveal>
              ))}
            </div>
          </section>
        ))}

        {/* ---------- Sponsorship tiers ---------- */}
        <section id="tiers" className="mt-20 scroll-mt-28">
          <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
            {TIERS.map((tier, i) => (
              <Reveal key={tier.slug} delay={(i % 3 + 1) as 1 | 2 | 3}>
                <article className="cyber-panel hover-lift spotlight h-full p-6 flex flex-col">
                  <span className="mono-label mono-label--hot mb-2">{tier.highlight ? '// Featured package' : '// Partnership package'}</span>
                  <h3 className="font-['Orbitron'] text-base font-bold text-[#514239] mb-3">{tier.name}</h3>
                  <p className="font-['Orbitron'] text-2xl font-black text-gradient-hot mb-5">{tier.price}</p>
                  <ul className="space-y-2.5 border-t border-[#D9C5AD] pt-5 flex-1">
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex gap-2 text-[11px] text-[#827367] leading-relaxed">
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

          {/* Custom tier — small table, not a full card */}
          <Reveal delay={2}>
            <div className="rounded-xl border border-[#D9C5AD] bg-[#F7F2E9] p-6 mt-5 hover-lift sponsor-hover-zoom">
              <h3 className="text-lg font-bold text-[#514239] mb-4">Custom Package</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                {CUSTOM_TIERS.map((c) => (
                  <div key={c.price} className="border border-[#D9C5AD] rounded-lg p-4">
                    <p className="text-xl font-black text-[#B76549] mb-2">{c.price}</p>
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

        {/* ---------- Contact CTA ---------- */}
        <Reveal>
          <div className="cyber-panel hover-lift spotlight mt-20 p-8 sm:p-12 text-center">
            <Mail className="w-7 h-7 text-[#B76549] mx-auto mb-4" />
            <h2 className="font-['Orbitron'] text-xl sm:text-3xl font-bold text-[#514239] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
            <p className="lead text-sm max-w-2xl mx-auto mb-6">
              Bespoke sponsorship tiers, workshop hosting and recruitment booths tailored to your objectives.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              <a
                href={`mailto:${GENERAL_EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`}
                className="btn btn--hot"
              >
                <Mail className="w-4 h-4" /> Email the committee
              </a>
              <Link to="/contact" className="btn btn--ghost">
                Contact committee <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
              {CONTACTS.map((c) => (
                <div key={c.name} className="border border-[#D9C5AD] rounded-lg p-3 sponsor-hover-zoom">
                  <p className="text-sm font-semibold text-[#514239]">{c.name}</p>
                  <a
                    href={`tel:${c.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-1.5 text-[12px] text-[#827367] mt-1 hover:text-[#B76549]"
                  >
                    <Phone className="w-3 h-3" /> {c.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Sponsors;
