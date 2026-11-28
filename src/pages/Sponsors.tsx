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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-4">
          <Building2 className="w-3.5 h-3.5" />
          <span>Industry Partners & Ecosystem</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
          Our Sponsors & Partners
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          MCKVIE Hackathon 2027 is backed by global tech leaders, cutting-edge developer platforms, and venture builders dedicated to empowering the next wave of engineers.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={downloadBrochure}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow-md shadow-cyan-500/20"
          >
            <Download className="w-4 h-4" />
            <span>{downloaded ? 'Brochure Downloaded!' : 'Download Sponsorship Prospectus (.txt)'}</span>
          </button>
          <a
            href="#tiers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:border-cyan-500 text-slate-300 hover:text-white transition-colors"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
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
          <div key={idx} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm">
            <item.icon className="w-6 h-6 text-cyan-400 mb-3" />
            <div className="text-2xl font-black text-white font-mono">{item.stat}</div>
            <div className="text-xs font-bold text-slate-300 mt-1 mb-1">{item.label}</div>
            <div className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Tier 1: Title Sponsor */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/70 border border-cyan-800/80 px-3 py-1 rounded-full">
            Title Partner
          </span>
          <div className="h-px flex-grow bg-slate-800" />
        </div>

        <div className="grid grid-cols-1 gap-6">
          {titleSponsors.map((sp) => (
            <div
              key={sp.id}
              className="p-8 rounded-3xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-indigo-950/40 border-2 border-cyan-500/50 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8"
            >
              <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-950/80 border border-slate-700/80 p-4 flex items-center justify-center flex-shrink-0 shadow-inner">
                  <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start mb-2">
                    <h3 className="text-2xl font-black text-white">{sp.name}</h3>
                    <span className="text-xs font-bold bg-cyan-400 text-slate-950 px-2.5 py-0.5 rounded-full font-mono">
                      Presenting Sponsor
                    </span>
                  </div>
                  <p className="text-xs text-cyan-300 font-medium mb-3">{sp.tagline}</p>
                  <p className="text-sm text-slate-300 max-w-xl leading-relaxed mb-4">{sp.description}</p>
                  {sp.bounty && (
                    <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-lg">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>{sp.bounty}</span>
                    </div>
                  )}
                </div>
              </div>
              <a
                href={sp.website}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all flex items-center gap-1.5 flex-shrink-0"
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
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400 bg-purple-950/70 border border-purple-800/80 px-3 py-1 rounded-full">
            Platinum Sponsors
          </span>
          <div className="h-px flex-grow bg-slate-800" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {platinumSponsors.map((sp) => (
            <div
              key={sp.id}
              className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-purple-500/50 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-center">
                    <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <a
                    href={sp.website}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <h4 className="text-lg font-bold text-white mb-1 group-hover:text-purple-300 transition-colors">
                  {sp.name}
                </h4>
                <p className="text-xs text-purple-400/90 font-medium mb-3">{sp.tagline}</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{sp.description}</p>
              </div>

              {sp.bounty && (
                <div className="pt-3 border-t border-slate-800/80 text-xs font-mono text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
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
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-950/70 border border-amber-800/80 px-3 py-1 rounded-full">
            Gold Sponsors
          </span>
          <div className="h-px flex-grow bg-slate-800" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goldSponsors.map((sp) => (
            <div
              key={sp.id}
              className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center">
                    <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
                  </div>
                  <a
                    href={sp.website}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <h4 className="text-base font-bold text-white mb-1">{sp.name}</h4>
                <p className="text-xs text-slate-400 mb-3">{sp.description}</p>
              </div>
              {sp.bounty && (
                <div className="pt-3 border-t border-slate-800/80 text-xs font-mono text-amber-300">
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
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
            Silver, Platform & Ecosystem Partners
          </span>
          <div className="h-px flex-grow bg-slate-800" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {silverAndCommunity.map((sp) => (
            <a
              key={sp.id}
              href={sp.website}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-cyan-500/40 transition-colors flex flex-col items-center text-center group"
            >
              <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <img src={sp.logo} alt={sp.name} className="max-w-full max-h-full object-contain" />
              </div>
              <h5 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
                {sp.name}
              </h5>
              <span className="text-[10px] text-slate-400 font-mono mt-1">{sp.tier}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Sponsorship Tiers Comparison Matrix */}
      <section id="tiers" className="mb-24 scroll-mt-28">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-3">
            <span>Partnership Packages</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white mb-3">Sponsorship Tiers & Benefits</h2>
          <p className="text-sm text-slate-400">
            Select a tier that matches your corporate objectives, employer branding, and developer outreach targets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SPONSORSHIP_TIERS.map((tier, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-mono uppercase text-slate-400">{tier.badge}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{tier.name}</h3>
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-mono mb-6">
                  {tier.price}
                </div>

                <div className="space-y-3 border-t border-slate-800/80 pt-5">
                  {tier.benefits.map((b, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-800/80">
                <Link
                  to="/contact"
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-white transition-colors flex items-center justify-center gap-1.5"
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
      <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-blue-950/40 via-slate-900 to-cyan-950/40 border border-cyan-500/30 text-center relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            Want to Partner with MCKVIE Hackathon 2027?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            We offer bespoke sponsorship tiers, specialized API bounty tracks, tech workshop hosting, and talent recruitment booths tailored to your organizational needs.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <a
              href="mailto:nirnoychatterjee2004@gmail.com?subject=Sponsorship%20Inquiry%20-%20MCKVIE%20Hackathon%202027"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>Email Secretariat: nirnoychatterjee2004@gmail.com</span>
            </a>
            <Link
              to="/contact"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white transition-all flex items-center justify-center gap-2"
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
