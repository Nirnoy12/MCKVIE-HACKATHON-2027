import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, HandHeart, ExternalLink, FileText, Check } from 'lucide-react';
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

const PREP_CHECKLIST = [
  'Your organization\u2019s name and official logo (vector or high-resolution)',
  'A short description of your brand or product for event materials',
  'A point of contact for coordination before and during the event',
  'Your preferred mode of payment and billing details',
];

const STEPS = [
  { n: '01', label: 'Select a tier', href: '/sponsors#tiers', key: 'select' },
  { n: '02', label: 'Contact the team', href: '#contact-step', key: 'contact' },
  { n: '03', label: 'Submit your details', href: '#submit-step', key: 'submit' },
];

export const SponsorNextSteps: React.FC = () => {
  const { tier } = useParams<{ tier: string }>();
  const tierName = (tier && TIER_NAMES[tier]) || 'Sponsorship Package';

  return (
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-[#EDE2D1]">
      <div className="container-x relative-z">
        <Reveal>
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-[#827367] hover:text-[#B76549] transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
          <p className="mono-label mono-label--hot mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
          <h1 className="font-['Orbitron'] text-3xl sm:text-5xl font-black text-[#514239] mb-2">{tierName}</h1>
          <p className="text-sm text-[#827367] max-w-xl mb-10">
            Three quick steps stand between your brand and the build floor. Here's exactly what happens next.
          </p>
        </Reveal>

        {/* Connected-line stepper — step 2 is the live step on this page */}
        <Reveal delay={1}>
          <div className="relative flex items-center justify-between mb-12 max-w-2xl">
            <div className="absolute top-4 left-4 right-4 h-px bg-[#D9C5AD]" />
            {STEPS.map((step, i) => (
              <a
                key={step.key}
                href={step.href}
                className="relative z-10 flex flex-col items-center gap-2 group"
                {...(step.key === 'select' ? {} : {})}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-['JetBrains_Mono'] border-2 transition-colors ${
                    i === 1
                      ? 'bg-[#B76549] border-[#B76549] text-[#F7F2E9]'
                      : i === 0
                      ? 'bg-[#F7F2E9] border-[#B76549] text-[#B76549]'
                      : 'bg-[#F7F2E9] border-[#D9C5AD] text-[#827367]'
                  }`}
                >
                  {i === 0 ? <Check className="w-4 h-4" /> : step.n}
                </span>
                <span className={`text-[11px] font-medium whitespace-nowrap ${i === 1 ? 'text-[#514239]' : 'text-[#827367]'} group-hover:text-[#B76549] transition-colors`}>
                  {step.label}
                </span>
              </a>
            ))}
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-5">
          <Reveal delay={1}>
            <div id="contact-step" className="sponsor-step-target cyber-panel hover-lift spotlight p-7 h-full flex flex-col scroll-mt-28">
              <HandHeart className="w-5 h-5 text-[#B76549] mb-3" />
              <p className="mono-label mono-label--hot mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="text-xl font-bold text-[#514239] mb-2">Talk to the sponsorship team</h2>
              <p className="text-sm text-[#827367] mb-6 flex-1">
                Get in touch to discuss the {tierName} and confirm the details. The committee typically responds
                within one business day.
              </p>
              <Link to="/contact" className="btn btn--ghost w-full">
                Contact the team <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={2}>
            <div id="submit-step" className="sponsor-step-target cyber-panel hover-lift spotlight p-7 h-full flex flex-col scroll-mt-28">
              <FileText className="w-5 h-5 text-[#B76549] mb-3" />
              <p className="mono-label mono-label--hot mb-2">AFTER CONFIRMATION</p>
              <h2 className="text-xl font-bold text-[#514239] mb-2">Submit your sponsorship details</h2>
              <p className="text-sm text-[#827367] mb-6 flex-1">
                Once the team confirms your package, use the Google Form to send your sponsorship details.
              </p>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--hot w-full"
                data-magnetic
              >
                Open submission form <ExternalLink className="w-4 h-4" />
              </a>
              <p className="mono-label mt-2 text-center">Opens the Google Form in a new tab</p>
            </div>
          </Reveal>
        </div>

        {/* What to prepare — adds genuine, practical content */}
        <Reveal delay={3}>
          <div className="mt-6 rounded-xl border border-dashed border-[#D9C5AD] p-6">
            <h3 className="mono-label mono-label--hot mb-4">// What to keep ready before you reach out</h3>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {PREP_CHECKLIST.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-[#514239] leading-relaxed">
                  <Check className="w-4 h-4 text-[#B76549] shrink-0 mt-0.5" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default SponsorNextSteps;