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
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-[#EDE2D1]">
      <div className="container-x relative-z">
        <Reveal>
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-[#827367] hover:text-[#B76549] mb-6">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
          <p className="mono-label mono-label--hot mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
          <h1 className="display text-3xl sm:text-5xl text-[#514239] mb-10">{tierName}</h1>
        </Reveal>

        {/* 3-step tracker - each step is clickable and jumps to the matching section */}
        <Reveal delay={1}>
          <div className="grid sm:grid-cols-3 gap-3 mb-8">
            <Link
              to="/sponsors#tiers"
              className="rounded-lg border border-[#D9C5AD] bg-[#F7F2E9] px-4 py-3 text-sm text-[#827367] hover:border-[#B76549] hover:text-[#514239] transition-colors"
            >
              <span className="text-[#B76549] font-semibold mr-2">01</span> Select a tier
            </Link>
            <a
              href="#contact-step"
              className="rounded-lg border border-[#B76549] bg-[#F7F2E9] px-4 py-3 text-sm text-[#514239] font-semibold"
            >
              <span className="text-[#B76549] mr-2">02</span> Contact the team
            </a>
            <a
              href="#submit-step"
              className="rounded-lg border border-[#D9C5AD] bg-[#F7F2E9] px-4 py-3 text-sm text-[#827367] hover:border-[#C77B5B] hover:text-[#514239] transition-colors"
            >
              <span className="text-[#B76549] font-semibold mr-2">03</span> Submit your details
            </a>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-5">
          <Reveal delay={1}>
            <div id="contact-step" className="rounded-xl border border-[#D9C5AD] bg-[#F7F2E9] p-7 h-full flex flex-col hover-lift scroll-mt-28">
              <HandHeart className="w-5 h-5 text-[#B76549] mb-3" />
              <p className="mono-label mono-label--hot mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="text-xl font-bold text-[#514239] mb-2">Talk to the sponsorship team</h2>
              <p className="text-sm text-[#827367] mb-6 flex-1">
                Get in touch to discuss the {tierName} and confirm the details.
              </p>
              <Link to="/contact" className="btn btn--hot w-full">
                Contact the team <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={2}>
            <div id="submit-step" className="rounded-xl border border-[#D9C5AD] bg-[#F7F2E9] p-7 h-full flex flex-col hover-lift scroll-mt-28">
              <HandHeart className="w-5 h-5 text-[#C77B5B] mb-3" />
              <p className="mono-label mb-2">AFTER CONFIRMATION</p>
              <h2 className="text-xl font-bold text-[#514239] mb-2">Submit your sponsorship details</h2>
              <p className="text-sm text-[#827367] mb-6 flex-1">
                Once the team confirms your package, use the Google Form to send your sponsorship details.
              </p>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost w-full"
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
