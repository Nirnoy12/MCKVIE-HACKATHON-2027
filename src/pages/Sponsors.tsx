import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Download, Sparkles, Check, ArrowRight, Users, TrendingUp, Code2, Award, Mail } from 'lucide-react';
import { DETAILED_SPONSORS, SPONSORSHIP_TIERS } from '../data/mockData';
import { Reveal } from '../components/Reveal';
import { FlipTile } from '../components/FlipTile';
import { SectionHeading } from '../components/SectionHeading';

const EMAIL = 'nirnoychatterjee2004@gmail.com';

const metrics = [
  { icon: Users, stat: '600+', label: 'Vetted student hackers', desc: 'Top innovators from 200+ colleges across India' },
  { icon: TrendingUp, stat: '50,000+', label: 'Targeted outreach', desc: 'Impressions across technical campus networks' },
  { icon: Code2, stat: '150+ MVPs', label: 'Working prototypes', desc: 'API trials and code deployed in 36 hours' },
  { icon: Award, stat: '₹2.5L+', label: 'Bounties & prizes', desc: 'High engagement through branded problem statements' },
];

const tierLabel = (tier: string) => tier === 'Community & Media' ? 'Community & Media' : `${tier} Partner`;

export const Sponsors: React.FC = () => {
  const [downloaded, setDownloaded] = useState(false);

  const downloadBrochure = () => {
    const content = `MCKVIE HACKATHON 2K27 - SPONSORSHIP PROSPECTUS & PARTNERSHIP PACKAGES
Venue: MCKV Institute of Engineering, Liluah, Howrah - 711204
Event Dates: March 12-14, 2027

Why Sponsor?
- 600+ In-Person Student Developers & Innovators
- 50,000+ Digital Impressions Across Technical Campuses
- Direct Talent Acquisition & API Sandbox Adoption
- Dedicated Industry Mentorship & Keynote Sessions

Tier Summary:
1. Title Partner: Rs 3,00,000 (Presented By, Keynote, Innovation Pod, Full Resume Access, Custom Bounty)
2. Platinum Partner: Rs 1,75,000 (Workshop, Opt-in Resumes, Branded Track Bounty, Booth)
3. Gold Partner: Rs 1,00,000 (Lightning Talk, Track Challenge, Swag Distribution)
4. Silver Partner: Rs 50,000 (Logo Branding, Community Access, Product Vouchers)

Official Contact:
Email: ${EMAIL}
Phone: +91 33 2654 9315 / 17
`;
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'MCKVIE_Hackathon_2027_Sponsorship_Brochure.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(element.href);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  const groups = [
    { title: 'Title partner', items: DETAILED_SPONSORS.filter((s) => s.tier === 'Title Partner'), hot: true },
    { title: 'Platinum partners', items: DETAILED_SPONSORS.filter((s) => s.tier === 'Platinum') },
    { title: 'Gold partners', items: DETAILED_SPONSORS.filter((s) => s.tier === 'Gold') },
    { title: 'Silver & ecosystem partners', items: DETAILED_SPONSORS.filter((s) => s.tier === 'Silver' || s.tier === 'Community & Media') },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="container-x relative-z">
        <SectionHeading
          index="10"
          label="Industry partners"
          title={<>Sponsors & <span>partners</span></>}
          description="Developer platforms and infrastructure providers powering the 2K27 build floor."
          center
        />

        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <button type="button" onClick={downloadBrochure} className="btn btn--hot" data-magnetic>
            <Download className="w-4 h-4" /> {downloaded ? 'Prospectus downloaded' : 'Download prospectus (.txt)'}
          </button>
          <a href="#tiers" className="btn btn--ghost"><Sparkles className="w-4 h-4 text-[#B76549]" /> View packages</a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
          {metrics.map((m, i) => (
            <Reveal key={m.label} delay={(i % 3 + 1) as 1 | 2 | 3}>
              <div className="cyber-panel hover-lift spotlight h-full p-5">
                <m.icon className="w-5 h-5 text-[#B76549] mb-4" />
                <p className="font-['Orbitron'] text-2xl font-black text-[#514239]">{m.stat}</p>
                <p className="text-xs font-semibold text-[#B76549] mt-1 mb-2">{m.label}</p>
                <p className="text-[11px] text-[#827367] leading-relaxed">{m.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Sponsor marquee — UTOPIA-style seamless 26s scroll */}
        <div className="marquee-viewport mt-12 border-y border-white/10 py-4" aria-label="Partners">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
                {DETAILED_SPONSORS.map((s) => (
                  <span key={`${copy}-${s.id}`} className="flex items-center gap-4 px-8 text-sm text-[#827367]">
                    <span className="text-[#514239]">{s.name}</span>
                    <span className="text-[#B76549]/40">·</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {groups.map((group) => (
          <section key={group.title} className="mt-16">
            <div className="flex items-center gap-3 mb-6">
              <span className={`chip ${group.hot ? 'chip--hot' : ''}`}>{group.title}</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>
            <div className={`grid gap-4 ${group.items.length > 2 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2'}`}>
              {group.items.map((sp, i) => (
                <Reveal key={sp.id} delay={(i % 3 + 1) as 1 | 2 | 3}>
                  <FlipTile
                    height={300}
                    ariaLabel={`${sp.name} — flip for details`}
                    front={
                      <>
                        <div className="w-12 h-12 rounded-lg border border-white/10 flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-[#B76549]" />
                        </div>
                        <h3 className="font-['Orbitron'] text-sm font-medium text-[#514239] mt-6 mb-1">{sp.name}</h3>
                        <p className="mono-label text-[#B76549] mb-3">{tierLabel(sp.tier)}</p>
                        <p className="text-xs text-[#C77B5B]">{sp.tagline}</p>
                        <span className="mono-label mt-auto pt-4 border-t border-white/10">Flip for details</span>
                      </>
                    }
                    back={
                      <div
                        className="h-full flex flex-col"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="mono-label text-[#B76549] mb-3">{tierLabel(sp.tier)}</span>
                        <h3 className="text-sm font-medium text-[#514239] mb-2">{sp.name}</h3>
                        <p className="text-xs text-[#827367] leading-relaxed">{sp.description}</p>
                        {sp.bounty && (
                          <p className="mono-label text-[#B76549] mt-3">{sp.bounty}</p>
                        )}
                        <a href={sp.website} target="_blank" rel="noopener noreferrer" className="btn btn--ghost w-full mt-auto">
                          Visit partner <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    }
                  />
                </Reveal>
              ))}
            </div>
          </section>
        ))}

        {/* Tiers */}
        <section id="tiers" className="mt-20 scroll-mt-28">
          <SectionHeading index="11" label="Partnership packages" title={<>Sponsorship <span>tiers</span></>} center />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
            {SPONSORSHIP_TIERS.map((tier, i) => (
              <Reveal key={tier.name} delay={(i % 3 + 1) as 1 | 2 | 3}>
                <article className="cyber-panel hover-lift spotlight h-full p-6 flex flex-col">
                  <span className="mono-label mono-label--hot mb-2">{tier.badge}</span>
                  <h3 className="font-['Orbitron'] text-base font-bold text-[#514239] mb-3">{tier.name}</h3>
                  <p className="font-['Orbitron'] text-2xl font-black text-gradient-hot mb-5">{tier.price}</p>
                  <ul className="space-y-2.5 border-t border-white/10 pt-5 flex-1">
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex gap-2 text-[11px] text-[#827367] leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#B76549] shrink-0 mt-0.5" /> {b}
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact" className="btn btn--ghost w-full mt-6">
                    Select {tier.name} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA */}
        <Reveal>
          <div className="cyber-panel hover-lift spotlight mt-20 p-8 sm:p-12 text-center">
            <Mail className="w-7 h-7 text-[#B76549] mx-auto mb-4" />
            <h2 className="font-['Orbitron'] text-xl sm:text-3xl font-bold text-[#514239] mb-3">Partner with MCKVIE Hackathon 2K27</h2>
            <p className="lead text-sm max-w-2xl mx-auto mb-6">
              Bespoke sponsorship tiers, API bounty tracks, workshop hosting and recruitment booths tailored to your objectives.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href={`mailto:${EMAIL}?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202K27`} className="btn btn--hot" data-magnetic>
                <Mail className="w-4 h-4" /> Email the secretariat
              </a>
              <Link to="/contact" className="btn btn--ghost">Contact committee <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Sponsors;
