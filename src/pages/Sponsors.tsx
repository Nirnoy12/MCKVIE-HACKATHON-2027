import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  ExternalLink, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Users, 
  TrendingUp, 
  Code2, 
  Mail,
  Award
} from 'lucide-react';
import { DETAILED_SPONSORS, SPONSORSHIP_TIERS } from '../data/mockData';

export const Sponsors: React.FC = () => {
  const [downloaded, setDownloaded] = useState(false);

  const downloadBrochure = () => {
    setDownloaded(true);
    const content = `MCKVIE HACKATHON 2027 - SPONSORSHIP PROSPECTUS & PARTNERSHIP PACKAGES
Venue: MCKV Institute of Engineering, Liluah, Howrah - 711204
Event Dates: March 12-14, 2027

Why Sponsor?
- 600+ In-Person Student Developers & Innovators
- 50,000+ Digital Impressions Across Technical Campuses
- Direct Talent Acquisition & API Sandbox Adoption
- Dedicated Industry Mentorship & Keynote Sessions

Tier Summary:
1. Title Partner: ₹3,00,000 (Presented By, Keynote, Innovation Pod, Full Resume Access, Custom Bounty)
2. Platinum Partner: ₹1,75,000 (Workshop, Opt-in Resumes, Branded Track Bounty, Booth)
3. Gold Partner: ₹1,00,000 (Lightning Talk, Track Challenge, Swag Distribution)
4. Silver Partner: ₹50,000 (Logo Branding, Community Access, Product Vouchers)

Official Contact:
Email: nirnoychatterjee2004@gmail.com
Phone: +91 33 2654 9315 / 17
`;
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'MCKVIE_Hackathon_2027_Sponsorship_Brochure.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    setTimeout(() => setDownloaded(false), 3000);
  };

  const titleSponsors = DETAILED_SPONSORS.filter(s => s.tier === 'Title Partner');
  const platinumSponsors = DETAILED_SPONSORS.filter(s => s.tier === 'Platinum');
  const goldSponsors = DETAILED_SPONSORS.filter(s => s.tier === 'Gold');
  const silverAndCommunity = DETAILED_SPONSORS.filter(s => s.tier === 'Silver' || s.tier === 'Community & Media');

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs font-semibold mb-4">
          <Building2 className="w-3.5 h-3.5" />
          <span>Industry Partners & Ecosystem</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#F4F6F9] tracking-tight mb-4">
          Our Sponsors & Partners
        </h1>
        <p className="text-[#6E7785] text-sm sm:text-base leading-relaxed">
          MCKVIE Hackathon 2027 is backed by global tech leaders, cutting-edge developer platforms, and venture builders dedicated to empowering the next wave of engineers.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={downloadBrochure}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#F7A81B] hover:bg-[#E09614] text-[#0D0E12] transition-all shadow-md shadow-[#F7A81B]/20"
          >
            <Download className="w-4 h-4" />
            <span>{downloaded ? 'Brochure Downloaded!' : 'Download Sponsorship Prospectus (.txt)'}</span>
          </button>
          <a
            href="#tiers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#141C2B] border border-[#6E7785]/30 hover:border-[#F7A81B] text-[#F4F6F9] transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#F7A81B]" />
            <span>View Partnership Packages</span>
          </a>
        </div>
      </div>

      {/* Value Proposition Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-20">
        {[
          { icon: Users, stat: "600+", label: "Vetted Student Hackers", desc: "Top innovators selected from 200+ colleges across India" },
          { icon: TrendingUp, stat: "50,000+", label: "Targeted Outreach", desc: "Digital impressions across tech communities and student networks" },
          { icon: Code2, stat: "150+ MVPs", label: "Working Prototypes", desc: "Direct product integration, API trials, and code deployed in 36h" },
          { icon: Award, stat: "₹2.5L+", label: "Bounties & Prizes", desc: "High engagement through targeted brand problem statements" }
        ].map((item, idx) => (
          <div key={idx} className="p-6 rounded-2xl bg-[#141C2B]/60 border border-[#6E7785]/25 backdrop-blur-sm">
            <item.icon className="w-6 h-6 text-[#F7A81B] mb-3" />
            <div className="text-2xl font-black text-[#F4F6F9] font-mono">{item.stat}</div>
            <div className="text-xs font-bold text-[#F4F6F9] mt-1 mb-1">{item.label}</div>
            <div className="text-[11px] text-[#6E7785] leading-relaxed">{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Tier 1: Title Sponsor */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F7A81B] bg-[#F7A81B]/10 border border-[#F7A81B]/40 px-3 py-1 rounded-full">
            Title Partner
          </span>
          <div className="h-px flex-grow bg-[#141C2B]" />
        </div>

        <div className="grid grid-cols-1 gap-6">
          {titleSponsors.map((sp) => (
            <div
              key={sp.id}
              className="p-8 rounded-3xl bg-gradient-to-r from-[#141C2B] via-[#0D0E12] to-[#141C2B] border-2 border-[#F7A81B] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8"
            >
              <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#0D0E12] border border-[#6E7785]/40 p-4 flex items-center justify-center flex-shrink-0 shadow-inner">
                  <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start mb-2">
                    <h3 className="text-2xl font-black text-[#F4F6F9]">{sp.name}</h3>
                    <span className="text-xs font-bold bg-[#F7A81B] text-[#0D0E12] px-2.5 py-0.5 rounded-full font-mono">
                      Presenting Sponsor
                    </span>
                  </div>
                  <p className="text-xs text-[#F7A81B] font-medium mb-3">{sp.tagline}</p>
                  <p className="text-sm text-[#6E7785] max-w-xl leading-relaxed mb-4">{sp.description}</p>
                  {sp.bounty && (
                    <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#F7A81B] bg-[#F7A81B]/10 border border-[#F7A81B]/30 px-3 py-1 rounded-lg">
                      <Sparkles className="w-3.5 h-3.5 text-[#F7A81B]" />
                      <span>{sp.bounty}</span>
                    </div>
                  )}
                </div>
              </div>
              <a
                href={sp.website}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-xl text-xs font-bold bg-[#F7A81B] hover:bg-[#E09614] text-[#0D0E12] transition-all flex items-center gap-1.5 flex-shrink-0"
              >
                <span>Visit Partner</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Tier 2: Platinum Sponsors */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B75BC] bg-[#1B75BC]/15 border border-[#1B75BC]/40 px-3 py-1 rounded-full">
            Platinum Sponsors
          </span>
          <div className="h-px flex-grow bg-[#141C2B]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {platinumSponsors.map((sp) => (
            <div
              key={sp.id}
              className="p-6 rounded-2xl bg-[#141C2B]/70 border border-[#6E7785]/25 hover:border-[#1B75BC]/60 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-[#0D0E12] border border-[#6E7785]/30 p-2.5 flex items-center justify-center">
                    <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <a
                    href={sp.website}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#0D0E12] text-[#6E7785] hover:text-[#F4F6F9] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <h4 className="text-lg font-bold text-[#F4F6F9] mb-1 group-hover:text-[#1B75BC] transition-colors">
                  {sp.name}
                </h4>
                <p className="text-xs text-[#1B75BC] font-medium mb-3">{sp.tagline}</p>
                <p className="text-xs text-[#6E7785] leading-relaxed mb-4">{sp.description}</p>
              </div>

              {sp.bounty && (
                <div className="pt-3 border-t border-[#6E7785]/20 text-xs font-mono text-[#F7A81B] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#F7A81B]" />
                  <span>{sp.bounty}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tier 3: Gold Sponsors */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#F7A81B] bg-[#F7A81B]/10 border border-[#F7A81B]/30 px-3 py-1 rounded-full">
            Gold Sponsors
          </span>
          <div className="h-px flex-grow bg-[#141C2B]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goldSponsors.map((sp) => (
            <div
              key={sp.id}
              className="p-6 rounded-2xl bg-[#141C2B]/50 border border-[#6E7785]/25 hover:border-[#F7A81B]/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-[#0D0E12] border border-[#6E7785]/30 p-2 flex items-center justify-center">
                    <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <a
                    href={sp.website}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-[#0D0E12] text-[#6E7785] hover:text-[#F4F6F9] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <h4 className="text-base font-bold text-[#F4F6F9] mb-1">{sp.name}</h4>
                <p className="text-xs text-[#6E7785] mb-3">{sp.description}</p>
              </div>
              {sp.bounty && (
                <div className="pt-3 border-t border-[#6E7785]/20 text-xs font-mono text-[#F7A81B]">
                  {sp.bounty}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tier 4: Silver & Ecosystem Partners */}
      <div className="mb-24">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#6E7785] bg-[#141C2B] border border-[#6E7785]/25 px-3 py-1 rounded-full">
            Silver, Platform & Ecosystem Partners
          </span>
          <div className="h-px flex-grow bg-[#141C2B]" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {silverAndCommunity.map((sp) => (
            <a
              key={sp.id}
              href={sp.website}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-[#141C2B]/50 border border-[#6E7785]/25 hover:border-[#F7A81B]/50 transition-colors flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-xl bg-[#0D0E12] border border-[#6E7785]/30 p-2 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
              </div>
              <h5 className="text-sm font-bold text-[#F4F6F9] group-hover:text-[#F7A81B] transition-colors">
                {sp.name}
              </h5>
              <span className="text-[10px] text-[#6E7785] font-mono mt-1">{sp.tier}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Sponsorship Tiers Comparison Matrix */}
      <section id="tiers" className="mb-24 scroll-mt-28">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B75BC]/15 border border-[#1B75BC]/40 text-[#1B75BC] text-xs font-semibold mb-3">
            <span>Partnership Packages</span>
          </div>
          <h2 className="text-3xl font-extrabold text-[#F4F6F9] mb-3">Sponsorship Tiers & Benefits</h2>
          <p className="text-sm text-[#6E7785]">
            Select a tier that matches your corporate objectives, employer branding, and developer outreach targets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SPONSORSHIP_TIERS.map((tier, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#141C2B]/70 border border-[#6E7785]/25 hover:border-[#F7A81B]/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase text-[#6E7785]">{tier.badge}</span>
                </div>
                <h3 className="text-lg font-bold text-[#F4F6F9] mb-2">{tier.name}</h3>
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F7A81B] to-[#1B75BC] font-mono mb-6">
                  {tier.price}
                </div>

                <div className="space-y-3 border-t border-[#6E7785]/20 pt-5">
                  {tier.benefits.map((b, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-[#F4F6F9]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F7A81B] flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#6E7785]/20">
                <Link
                  to="/contact"
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#0D0E12] hover:bg-[#F7A81B] hover:text-[#0D0E12] text-[#F4F6F9] transition-colors flex items-center justify-center gap-1.5 border border-[#6E7785]/30"
                >
                  <span>Select {tier.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Become a Sponsor CTA Banner */}
      <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-[#141C2B] via-[#0D0E12] to-[#141C2B] border-2 border-[#F7A81B]/40 text-center relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#F4F6F9]">
            Want to Partner with MCKVIE Hackathon 2027?
          </h2>
          <p className="text-xs sm:text-sm text-[#6E7785] leading-relaxed">
            We offer bespoke sponsorship tiers, specialized API bounty tracks, tech workshop hosting, and talent recruitment booths tailored to your organizational needs.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <a
              href="mailto:nirnoychatterjee2004@gmail.com?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202027"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-[#F7A81B] hover:bg-[#E09614] text-[#0D0E12] transition-all flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>Email Secretariat: nirnoychatterjee2004@gmail.com</span>
            </a>
            <Link
              to="/contact"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-semibold bg-[#141C2B] hover:bg-[#141C2B]/80 border border-[#6E7785]/40 text-[#F4F6F9] transition-all flex items-center justify-center gap-2"
            >
              <span>Contact Committee</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
