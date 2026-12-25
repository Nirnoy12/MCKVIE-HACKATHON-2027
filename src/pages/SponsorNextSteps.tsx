import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, HandHeart, ExternalLink } from 'lucide-react';
import { Reveal } from '../components/Reveal';

/* Change this to your real Google Form link once ready. */
const GOOGLE_FORM_URL = 'https://forms.gle/REPLACE_WITH_ACTUAL_FORM_LINK';

const TIER_NAMES: Record<string, string> = {
  'title': 'Title Package',
  'diamond': 'Diamond Package',
  'gold': 'Gold Package',
  'silver': 'Silver Package',
  'bronze': 'Bronze Package',
  'custom': 'Custom Package',
};

export const SponsorNextSteps: React.FC = () => {
  const { tier } = useParams<{ tier: string }>();
  const tierName = (tier && TIER_NAMES[tier]) || 'Sponsorship Package';

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24 bg-jet">
      <div className="container-x relative-z">
        <Reveal>
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-goggle-slate hover:text-amber-cyber mb-6 sponsor-hover-zoom">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
          <p className="text-xs text-amber-cyber font-semibold mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
          <h1 className="text-3xl sm:text-5xl font-black text-crisp-white mb-10">{tierName}</h1>
        </Reveal>

        {/* 3-step tracker — each step is clickable and jumps to the matching section */}
        <Reveal delay={1}>
          <div className="grid sm:grid-cols-3 gap-3 mb-8">
            <Link
              to="/sponsors#tiers"
              className="rounded-lg border border-white/10 bg-terminal px-4 py-3 text-sm text-goggle-slate hover:border-amber-cyber hover:text-crisp-white transition-colors sponsor-hover-zoom"
            >
              <span className="text-amber-cyber font-semibold mr-2">01</span> Select a tier
            </Link>
            <a
              href="#contact-step"
              className="rounded-lg border border-amber-cyber bg-terminal px-4 py-3 text-sm text-crisp-white font-semibold sponsor-hover-zoom"
            >
              <span className="text-amber-cyber mr-2">02</span> Contact the team
            </a>
            <a
              href="#submit-step"
              className="rounded-lg border border-white/10 bg-terminal px-4 py-3 text-sm text-goggle-slate hover:border-electric-blue hover:text-crisp-white transition-colors sponsor-hover-zoom"
            >
              <span className="text-amber-cyber font-semibold mr-2">03</span> Submit your details
            </a>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-5">
          <Reveal delay={1}>
            <div id="contact-step" className="sponsor-step-target rounded-xl border border-white/10 bg-terminal p-7 h-full flex flex-col hover-lift sponsor-hover-zoom scroll-mt-28">
              <HandHeart className="w-5 h-5 text-amber-cyber mb-3" />
              <p className="text-xs text-amber-cyber font-semibold mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="text-xl font-bold text-crisp-white mb-2">Talk to the sponsorship team</h2>
              <p className="text-sm text-goggle-slate mb-6 flex-1">
                Get in touch to discuss the {tierName} and confirm the details.
              </p>
              <Link to="/contact" className="btn btn--ghost w-full">
                Contact the team <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={2}>
            <div id="submit-step" className="sponsor-step-target rounded-xl border border-white/10 bg-terminal p-7 h-full flex flex-col hover-lift sponsor-hover-zoom scroll-mt-28">
              <HandHeart className="w-5 h-5 text-electric-blue mb-3" />
              <p className="text-xs text-electric-blue font-semibold mb-2">AFTER CONFIRMATION</p>
              <h2 className="text-xl font-bold text-crisp-white mb-2">Submit your sponsorship details</h2>
              <p className="text-sm text-goggle-slate mb-6 flex-1">
                Once the team confirms your package, use the Google Form to send your sponsorship details.
              </p>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full sponsor-hover-zoom"
                style={{ background: '#F7A81B', color: '#0D0E12' }}
              >
                Open submission form <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-[11px] text-goggle-slate mt-2 text-center">Opens the Google Form in a new tab</p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
};

export default SponsorNextSteps;