import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, HandHeart, ExternalLink, FileText,
  Check, ShieldCheck, Clock3, Sparkles,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { ASSETS } from '../assets';

/* Change this to your real Google Form link once ready. */
const GOOGLE_FORM_URL = 'https://forms.gle/REPLACE_WITH_ACTUAL_FORM_LINK';

interface TierInfo {
  name: string;
  price: string;
  highlight?: string[];
}

const TIER_INFO: Record<string, TierInfo> = {
  'title': { name: 'Title Package', price: '₹80,000', highlight: ['Front-of-shirt logo', 'Free venue stall', 'Student database access'] },
  'diamond': { name: 'Diamond Package', price: '₹60,000', highlight: ['"Presented by" branding', 'Placement cell collaboration', 'Judging panel invite'] },
  'gold': { name: 'Gold Package', price: '₹40,000', highlight: ['Certificate & lanyard branding', 'Social media ad campaign', 'Judging panel invite'] },
  'silver': { name: 'Silver Package', price: '₹35,000', highlight: ['Premium logo placement', 'On-stage acknowledgment', 'Promotional booth'] },
  'bronze': { name: 'Bronze Package', price: '₹25,000', highlight: ['Website visibility', 'Merchandise rights', 'Direct participant access'] },
  'custom': { name: 'Custom Package', price: 'From ₹10,000', highlight: ['Flexible scope', 'Tailored to your budget', 'Scalable visibility'] },
};

const PREP_CHECKLIST = [
  'Your organization\u2019s name and official logo (vector or high-resolution)',
  'A short description of your brand or product for event materials',
  'A point of contact for coordination before and during the event',
  'Your preferred mode of payment and billing details',
];

const TRUST_SIGNALS = [
  { icon: ShieldCheck, label: 'Confirmed by committee', copy: 'No payment is processed until your package is verbally confirmed.' },
  { icon: Clock3, label: '~1 business day', copy: 'Typical response time once you reach out to the team.' },
  { icon: Sparkles, label: 'Fully customizable', copy: 'Branding placements can be discussed and adjusted with the team.' },
];

export const SponsorNextSteps: React.FC = () => {
  const { tier } = useParams<{ tier: string }>();
  const info = (tier && TIER_INFO[tier]) || { name: 'Sponsorship Package', price: '' };

  return (
    <div className="relative min-h-screen overflow-x-clip pt-28 pb-24 bg-[#EDE2D1]">
      <div className="container-x relative-z">

        <Reveal>
          <Link to="/sponsors#tiers" className="inline-flex items-center gap-2 text-sm text-[#827367] hover:text-[#B76549] transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Change sponsorship tier
          </Link>
        </Reveal>

        {/* ================= HEADER + TIER SUMMARY CARD ================= */}
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center mb-14">
          <Reveal>
            <p className="mono-label mono-label--hot mb-2">MCKVIE HACKATHON 2K27 · SPONSORSHIP NEXT STEPS</p>
            <h1 className="font-['Orbitron'] text-3xl sm:text-5xl font-black text-[#514239] mb-3">{info.name}</h1>
            <p className="text-sm text-[#827367] max-w-xl">
              Three quick steps stand between your brand and the build floor. Here's exactly what happens next —
              no upfront payment, no commitment until your package is confirmed.
            </p>
          </Reveal>

          <Reveal delay={1}>
            <div className="cyber-panel p-6 relative overflow-hidden">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="mono-label mb-1">Selected package</p>
                  <p className="font-['Orbitron'] text-lg font-bold text-[#514239]">{info.name}</p>
                </div>
                {info.price && (
                  <p className="font-['Orbitron'] text-2xl font-black text-gradient-hot">{info.price}</p>
                )}
              </div>
              {info.highlight && (
                <ul className="space-y-2 border-t border-[#D9C5AD] pt-4">
                  {info.highlight.map((h) => (
                    <li key={h} className="flex gap-2 text-xs text-[#827367]">
                      <Check className="w-3.5 h-3.5 text-[#B76549] shrink-0 mt-0.5" /> {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </div>

        {/* ================= STEPPER WITH PROGRESS ================= */}
        <Reveal delay={1}>
          <div className="mb-4 max-w-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="mono-label">Progress</span>
              <span className="mono-label mono-label--hot">Step 2 of 3</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#D9C5AD] overflow-hidden">
              <div className="h-full bg-[#B76549] rounded-full" style={{ width: '66%' }} />
            </div>
          </div>

          <div className="relative flex items-center justify-between mb-14 max-w-2xl">
            <div className="absolute top-4 left-4 right-4 h-px bg-[#D9C5AD]" />
            {[
              { n: '01', label: 'Select a tier', href: '/sponsors#tiers', state: 'done' },
              { n: '02', label: 'Contact the team', href: '#contact-step', state: 'active' },
              { n: '03', label: 'Submit your details', href: '#submit-step', state: 'pending' },
            ].map((step) => (
              <a key={step.n} href={step.href} className="relative z-10 flex flex-col items-center gap-2 group">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-['JetBrains_Mono'] border-2 transition-colors ${
                    step.state === 'active'
                      ? 'bg-[#B76549] border-[#B76549] text-[#F7F2E9]'
                      : step.state === 'done'
                      ? 'bg-[#F7F2E9] border-[#B76549] text-[#B76549]'
                      : 'bg-[#F7F2E9] border-[#D9C5AD] text-[#827367]'
                  }`}
                >
                  {step.state === 'done' ? <Check className="w-4 h-4" /> : step.n}
                </span>
                <span className={`text-[11px] font-medium whitespace-nowrap ${step.state === 'active' ? 'text-[#514239]' : 'text-[#827367]'} group-hover:text-[#B76549] transition-colors`}>
                  {step.label}
                </span>
              </a>
            ))}
          </div>
        </Reveal>

        {/* ================= MAIN ACTION CARDS + VISUAL ================= */}
        <div className="grid lg:grid-cols-[1fr_1fr_auto] gap-5 items-stretch">
          <Reveal delay={1}>
            <div id="contact-step" className="sponsor-step-target cyber-panel hover-lift spotlight p-7 h-full flex flex-col scroll-mt-28">
              <div className="flex items-center justify-between mb-3">
                <HandHeart className="w-5 h-5 text-[#B76549]" />
                <span className="mono-label">01 / 02</span>
              </div>
              <p className="mono-label mono-label--hot mb-2">CONFIRM YOUR PACKAGE</p>
              <h2 className="text-xl font-bold text-[#514239] mb-2">Talk to the sponsorship team</h2>
              <p className="text-sm text-[#827367] mb-6 flex-1">
                Get in touch to discuss the {info.name} and confirm the details. The committee typically responds
                within one business day.
              </p>
              <Link to="/contact" className="btn btn--ghost w-full">
                Contact the team <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={2}>
            <div id="submit-step" className="sponsor-step-target cyber-panel hover-lift spotlight p-7 h-full flex flex-col scroll-mt-28">
              <div className="flex items-center justify-between mb-3">
                <FileText className="w-5 h-5 text-[#B76549]" />
                <span className="mono-label">02 / 02</span>
              </div>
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

          {/* Side visual — hidden on small screens, adds warmth without being decorative filler */}
          <Reveal delay={3}>
            <div className="hidden lg:flex holo-screen w-48 h-full items-center justify-center p-4">
              <img src={ASSETS.mascotMinionDuo} alt="Two mascots shaking hands, representing a sponsorship partnership" className="w-full h-auto" />
            </div>
          </Reveal>
        </div>

        {/* ================= TRUST SIGNALS ================= */}
        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          {TRUST_SIGNALS.map((t, i) => (
            <Reveal key={t.label} variant="soft" delay={i}>
              <div className="flex gap-3 border border-[#D9C5AD] rounded-xl p-4 h-full">
                <t.icon className="w-5 h-5 text-[#B76549] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#514239]">{t.label}</p>
                  <p className="text-xs text-[#827367] mt-0.5 leading-relaxed">{t.copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ================= PREP CHECKLIST ================= */}
        <Reveal delay={4}>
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