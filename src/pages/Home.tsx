import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronDown, Check, Code2, Calendar, MapPin, Trophy,
  Users, Brain, Coins, Activity, Leaf, GraduationCap, Sparkles,
  Shield, Cpu, Briefcase, Coffee
} from 'lucide-react';
import { CountdownTimer } from '../components/CountdownTimer';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { FlipTile } from '../components/FlipTile';
import { ASSETS } from '../assets';
import { DigitalDescent } from '../components/DigitalDescent';
import { HACKATHON_CONFIG, TRACKS, PRIZES, FAQS, SPONSORS } from '../data/mockData';

const trackIcon = (name: string) => {
  const props = { className: 'w-[18px] h-[18px] text-[#827367]' };
  switch (name) {
    case 'Brain': return <Brain {...props} />;
    case 'Coins': return <Coins {...props} />;
    case 'Activity': return <Activity {...props} />;
    case 'Leaf': return <Leaf {...props} />;
    case 'GraduationCap': return <GraduationCap {...props} />;
    default: return <Sparkles {...props} />;
  }
};

const advantages = [
  { icon: Shield, title: '36 hours of mentorship', copy: 'Architects from product companies review designs on the floor.' },
  { icon: Cpu, title: 'Hardware on site', copy: 'Raspberry Pi 5, ESP32 and LoRa kits for physical builds.' },
  { icon: Briefcase, title: 'Incubation access', copy: 'Fast-track internship and incubator evaluations for finalists.' },
  { icon: Coffee, title: 'Food and workspace', copy: 'Gigabit Wi-Fi, meals, caffeine and resting areas included.' },
];

export const Home: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative overflow-x-clip bg-[#EDE2D1]">
      {/* ================= THE DIGITAL DESCENT — 7-stage cinematic journey ================= */}
      <DigitalDescent />

      {/* ================= HERO — one rich visual, quiet chrome ================= */}
      <section className="relative pt-32 pb-24">
        <div className="container-x grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="hero-stagger">
            <p className="mono-label flex items-center gap-2 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B76549] neon-pulse" />
              Registration open
            </p>

            <h1 className="parallax-far mix-difference-hero display text-[2.25rem] leading-[1.05] sm:text-5xl lg:text-[4rem] text-[#514239]">
              MCKVIE
              <br />
              <span className="text-gradient-hot glitch inline-block" data-text="HACKATHON">HACKATHON</span>
              <br />
              2K27
            </h1>

            <p className="mt-6 text-lg text-[#827367]">Innovate • Build • Transform</p>
            <p className="water-reflection-text mt-10 font-['Orbitron'] text-sm tracking-[0.2em] text-[#C77B5B]" aria-hidden="true">Innovate • Build • Transform</p>
            <p className="mt-4 text-sm text-[#827367] leading-6 max-w-xl">
              600+ students. 36 hours. One campus in Liluah. Build software or hardware in teams of two to four.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 mono-label">
              <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#827367]" />March 12–14, 2027</span>
              <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#827367]" />Liluah, Howrah</span>
              <span className="flex items-center gap-2"><Trophy className="w-4 h-4 text-[#827367]" />₹2,50,000+ pool</span>
            </div>

            <div className="mt-12"><CountdownTimer targetDate={HACKATHON_CONFIG.startDateISO} /></div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn--hot" data-magnetic>Register your team <ArrowRight className="w-4 h-4" /></Link>
              <a href="#tracks" className="btn btn--ghost">Explore tracks</a>
            </div>
          </div>

          <figure className="parallax-near">
            <div
              className="spotlight relative rounded-xl overflow-hidden border border-white/10"
              onPointerMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--spot-x', `${Math.round(((e.clientX - box.left) / Math.max(box.width, 1)) * 100)}%`);
                e.currentTarget.style.setProperty('--spot-y', `${Math.round(((e.clientY - box.top) / Math.max(box.height, 1)) * 100)}%`);
              }}
            >
              <div className="ambient-drift">
                <img
                  src={ASSETS.cyberpunkMinionHero}
                  alt="Hooded hacker mascot in a neon cyberpunk city — MCKVIE Hackathon 2K27"
                  className="w-full h-auto block scale-110"
                  fetchPriority="high"
                />
              </div>
              <div className="beam-layer" aria-hidden="true" />
            </div>
            <figcaption className="mono-label mt-4 flex items-center justify-between gap-4">
              <span>The city never sleeps</span>
              <span>36 hours · 6 tracks · 1 campus</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ================= TELEMETRY — seamless 28s marquee ================= */}
      <section className="marquee-viewport border-y border-white/10" aria-label="Hackathon statistics">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
              {HACKATHON_CONFIG.stats.map((stat) => (
                <div key={`${copy}-${stat.label}`} className="flex items-center gap-3 border-r border-white/10 px-8 py-5">
                  <span className="text-2xl font-medium tabular-nums text-[#514239]">{stat.value}</span>
                  <span className="mono-label">{stat.label}</span>
                  <span className="text-[#B76549]/40" aria-hidden="true">·</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ================= ABOUT — mission briefing ================= */}
      <section id="about" className="section-pad container-x scroll-mt-24">
        <SectionHeading
          index="01"
          label="Mission briefing"
          title="Built by students, for builders"
          description="Organized by the Department of Computer Science and Engineering at MCKV Institute of Engineering, this hackathon brings students from across India to build working prototypes in 36 hours."
        />

        <div className="grid lg:grid-cols-2 gap-12 items-center mt-12">
          <div className="space-y-4">
            {[
              'Mentors from product companies join each team for design and architecture reviews',
              'Gigabit Wi-Fi, meals, caffeine and resting areas are included',
              'Finalists get fast-track internship and startup incubator evaluations',
              'Raspberry Pi 5, ESP32 and LoRa kits are available on campus',
            ].map((point) => (
              <div key={point} className="flex items-start gap-3">
                <Check className="w-[18px] h-[18px] text-[#827367] mt-0.5 shrink-0" />
                <span className="text-sm text-[#514239]">{point}</span>
              </div>
            ))}
            <Link to="/schedule" className="inline-flex items-center gap-2 mt-4 text-sm text-[#B76549] hover:text-[#514239] transition-colors">
              View the 36-hour schedule <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="holo-screen aspect-[1600/1067]">
            <img src={ASSETS.mascotMinionDuo} alt="Two hacker mascots collaborating at a laptop" loading="lazy" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
          {advantages.map((a, i) => (
            <Reveal key={a.title} variant="soft" delay={i}>
              <FlipTile
                height={220}
                ariaLabel={`${a.title} — flip for details`}
                front={
                  <>
                    <a.icon className="w-[18px] h-[18px] text-[#B76549]" />
                    <h3 className="text-sm font-medium text-[#514239] mt-auto mb-2">{a.title}</h3>
                    <p className="text-sm text-[#827367] leading-6">{a.copy}</p>
                  </>
                }
                back={
                  <>
                    <span className="mono-label text-[#B76549]">// {a.title}</span>
                    <p className="text-sm text-[#827367] leading-6 mt-auto">{a.copy}</p>
                    <Link to="/schedule" className="text-sm text-[#B76549] mt-4 flex items-center gap-2">
                      See the schedule <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                }
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= TRACKS — mission cards ================= */}
      <section id="tracks" className="section-pad container-x scroll-mt-24">
        <SectionHeading
          index="02"
          label="Problem statements"
          title="Six innovation tracks"
          description="Choose a theme and build software or integrated hardware around it. These are the tracks published for the event."
          center
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {TRACKS.map((track, i) => (
            <Reveal key={track.id} delay={i} className="h-full">
              <FlipTile
                height={300}
                ariaLabel={`${track.title} — flip for tags`}
                front={
                  <>
                    <div className="flex items-center justify-between mb-6">
                      {trackIcon(track.icon)}
                      <span className="mono-label tabular-nums">0{i + 1}</span>
                    </div>
                    <h3 className="text-sm font-medium text-[#514239] mb-3">{track.title}</h3>
                    <p className="text-sm text-[#827367] leading-6">{track.description}</p>
                    <span className="mono-label mt-auto pt-4 border-t border-white/10">Click or drag to flip</span>
                  </>
                }
                back={
                  <>
                    <span className="mono-label text-[#B76549]">Track 0{i + 1} // tags</span>
                    <h3 className="text-sm font-medium text-[#514239] mt-4">{track.title}</h3>
                    <div className="flex flex-wrap gap-2 mt-6">
                      {track.tags.map((t) => <span key={t} className="chip">{`#${t}`}</span>)}
                    </div>
                    <Link to="/contact" className="text-sm text-[#B76549] mt-auto flex items-center gap-2">
                      Register for this track <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                }
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= PRIZES — one painted object, solid figures ================= */}
      <section id="prizes" className="section-pad border-y border-white/10 scroll-mt-24">
        <div className="container-x">
          <SectionHeading
            index="03"
            label="Rewards and recognition"
            title="Cash prizes and bounties"
            description="Compete for champion honours, internships, cloud credits and recognition from industry judges."
            center
          />

          <div className="grid lg:grid-cols-[minmax(0,340px)_1fr] gap-12 items-start mt-12">
            <div className="relative max-w-sm mx-auto w-full">
              <img
                src={ASSETS.mascotMinionChampion}
                alt="Hacker mascot lifting the MCKVIE Hackathon 2K27 trophy"
                className="w-full h-auto block"
                loading="lazy"
              />
              <div className="beam-layer" style={{ '--beam-tilt': '-8deg' } as React.CSSProperties} aria-hidden="true" />
              <p className="mono-label mt-4 text-center">Grand champion · MCKVIE 2K27</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PRIZES.map((prize, i) => (
                <Reveal key={prize.id} variant="soft" delay={i} className="h-full">
                  <FlipTile
                    height={300}
                    ariaLabel={`${prize.title} — flip for perks`}
                    front={
                      <>
                        <p className="mono-label mb-4">{prize.badge}</p>
                        <h3 className="text-sm font-medium text-[#514239] mb-3">{prize.title}</h3>
                        <p className={`text-2xl font-medium tabular-nums mb-auto ${i === 0 ? 'text-[#B76549]' : 'text-[#514239]'}`}>{prize.amount}</p>
                        <span className="mono-label pt-4 border-t border-white/10">Flip for perks</span>
                      </>
                    }
                    back={
                      <>
                        <p className="mono-label text-[#B76549] mb-4">{prize.badge}</p>
                        <h3 className="text-sm font-medium text-[#514239] mb-4">{prize.title}</h3>
                        <ul className="space-y-3">
                          {prize.perks.map((perk) => (
                            <li key={perk} className="flex gap-3 text-sm text-[#827367] leading-5">
                              <span className="w-1 h-1 rounded-full bg-[#B76549] mt-2 shrink-0" />{perk}
                            </li>
                          ))}
                        </ul>
                      </>
                    }
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= SPONSORS — plain wordmarks ================= */}
      <section className="section-pad container-x">
        <SectionHeading index="04" label="Partners" title="Platforms and sponsors" center />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-4">
          {SPONSORS.map((sponsor, i) => (
            <Reveal key={sponsor.name} variant="soft" delay={i}>
              <FlipTile
                height={120}
                ariaLabel={`${sponsor.name} — flip for tier`}
                front={
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-medium text-[#514239]">{sponsor.name}</span>
                    <span className="mono-label mt-2">{sponsor.tier}</span>
                  </div>
                }
                back={
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <span className="mono-label text-[#B76549]">Partner</span>
                    <span className="text-sm text-[#514239] mt-2">{sponsor.name}</span>
                    <Link to="/sponsors" className="text-xs text-[#B76549] mt-2">View partnerships</Link>
                  </div>
                }
              />
            </Reveal>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/sponsors" className="btn btn--ghost">View partnership packages <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>

      {/* ================= FAQ — terminal accordion ================= */}
      <section id="faq" className="section-pad container-x scroll-mt-24">
        <SectionHeading index="05" label="Support" title="Frequently asked questions" center />
        <Reveal variant="late" className="max-w-3xl mx-auto mt-4">
        <div className="border border-white/10 bg-[#F7F2E9] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 mono-label">Support · MCKVIE 2K27</div>
          <div className="divide-y divide-white/10">
            {FAQS.map((faq, idx) => (
              <Reveal key={faq.question} variant="split" delay={idx}>
              <div>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-white/[0.03] transition-colors"
                  aria-expanded={openFaq === idx}
                  aria-controls={`faq-panel-${idx}`}
                >
                  <span className="flex items-start gap-4">
                    <span className="mono-label tabular-nums shrink-0">Q{String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-sm font-medium text-[#514239]">{faq.question}</span>
                  </span>
                  <ChevronDown className={`w-4 h-4 shrink-0 text-[#827367] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div id={`faq-panel-${idx}`} className="px-5 pb-5 pl-[3.5rem] text-sm text-[#827367] leading-6">
                    <span className="mono-label block mb-1">A{String(idx + 1).padStart(2, '0')}</span>
                    {faq.answer}
                  </div>
                )}
              </div>
              </Reveal>
            ))}
          </div>
        </div>
        </Reveal>
      </section>

      {/* ================= CTA — plain surface, two actions ================= */}
      <section className="border-t border-white/10">
        <div className="container-x py-24">
          <div className="cyber-panel hover-lift spotlight p-12 text-center">
            <h2 className="display text-2xl sm:text-4xl text-[#514239]">Ready to build at MCKVIE</h2>
            <p className="text-sm text-[#827367] leading-6 max-w-xl mx-auto mt-4">
              Gather your team, bring your laptops, and join 36 hours of building, mentoring and prototyping.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <Link to="/contact" className="btn btn--hot" data-magnetic>Register your team <ArrowRight className="w-4 h-4" /></Link>
              <Link to="/teams" className="btn btn--ghost"><Users className="w-4 h-4" /> Meet the organizers</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
