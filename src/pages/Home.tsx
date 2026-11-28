import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  Calendar, 
  MapPin, 
  Trophy, 
  Code2, 
  ChevronRight, 
  ChevronDown, 
  ArrowRight, 
  CheckCircle2, 
  Zap, 
  Users, 
  Brain,
  Coins,
  Activity,
  Leaf,
  GraduationCap,
  Layers
} from 'lucide-react';
import { CountdownTimer } from '../components/CountdownTimer';
import { HACKATHON_CONFIG, TRACKS, PRIZES, FAQS, SPONSORS } from '../data/mockData';

export const Home: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Track icon helper
  const renderTrackIcon = (iconName: string) => {
    switch (iconName) {
      case 'Brain':
        return <Brain className="w-6 h-6 text-[#F7A81B]" />;
      case 'Coins':
        return <Coins className="w-6 h-6 text-[#1B75BC]" />;
      case 'Activity':
        return <Activity className="w-6 h-6 text-[#F7A81B]" />;
      case 'Leaf':
        return <Leaf className="w-6 h-6 text-[#1B75BC]" />;
      case 'GraduationCap':
        return <GraduationCap className="w-6 h-6 text-[#F7A81B]" />;
      default:
        return <Sparkles className="w-6 h-6 text-[#1B75BC]" />;
    }
  };

  return (
    <div className="relative overflow-hidden pt-24 pb-16">
      {/* Background Cyber Accents in Cyber Amber & Electric Code Blue */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#F7A81B]/15 via-[#1B75BC]/15 to-[#F7A81B]/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-2/3 right-0 w-96 h-96 bg-[#1B75BC]/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#F7A81B]/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-8 pb-20">
        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs sm:text-sm font-semibold mb-6 animate-pulse">
          <span className="w-2 h-2 rounded-full bg-[#F7A81B] animate-ping" />
          <span>Registrations Open • 36-Hour National Hackathon</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#F4F6F9] mb-6">
          MCKVIE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F7A81B] via-[#FFAE33] to-[#1B75BC]">HACKATHON</span> <span className="text-[#F7A81B] font-mono">2027</span>
        </h1>
        <p className="text-lg sm:text-xl lg:text-2xl text-[#F4F6F9] font-medium max-w-3xl mx-auto mb-4">
          Innovate • Build • Transform
        </p>
        <p className="text-sm sm:text-base text-[#6E7785] max-w-2xl mx-auto mb-10 leading-relaxed">
          Join 600+ top student developers, designers, and problem-solvers for 36 hours of adrenaline-fueled building at MCKV Institute of Engineering.
        </p>

        {/* Meta badges: Date & Location */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm text-[#F4F6F9] mb-12">
          <div className="flex items-center gap-2 bg-[#141C2B]/90 border border-[#6E7785]/30 px-4 py-2 rounded-xl backdrop-blur-sm">
            <Calendar className="w-4 h-4 text-[#F7A81B]" />
            <span className="font-medium">{HACKATHON_CONFIG.dateRange}</span>
          </div>
          <div className="flex items-center gap-2 bg-[#141C2B]/90 border border-[#6E7785]/30 px-4 py-2 rounded-xl backdrop-blur-sm">
            <MapPin className="w-4 h-4 text-[#1B75BC]" />
            <span className="font-medium">Liluah, Howrah, Kolkata W.B.</span>
          </div>
          <div className="flex items-center gap-2 bg-[#141C2B]/90 border border-[#6E7785]/30 px-4 py-2 rounded-xl backdrop-blur-sm">
            <Trophy className="w-4 h-4 text-[#F7A81B]" />
            <span className="font-medium">₹2,50,000+ Prize Pool</span>
          </div>
        </div>

        {/* Live Countdown */}
        <div className="mb-12">
          <div className="text-xs uppercase font-mono tracking-widest text-[#6E7785] mb-4">
            Hacking Commences In
          </div>
          <CountdownTimer targetDate={HACKATHON_CONFIG.startDateISO} />
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <Link
            to="/contact"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold bg-[#F7A81B] hover:bg-[#E09614] text-[#0D0E12] shadow-lg shadow-[#F7A81B]/25 hover:shadow-[#F7A81B]/40 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
          >
            <span>Register Your Team</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#tracks"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold bg-[#141C2B] hover:bg-[#141C2B]/80 border border-[#6E7785]/30 hover:border-[#F7A81B]/50 text-[#F4F6F9] transition-all flex items-center justify-center gap-2"
          >
            <Layers className="w-4 h-4 text-[#1B75BC]" />
            <span>Explore Tracks</span>
          </a>
        </div>
      </section>

      {/* Stats Counter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 p-6 rounded-2xl bg-[#141C2B]/60 border border-[#6E7785]/25 backdrop-blur-md">
          {HACKATHON_CONFIG.stats.map((stat, idx) => (
            <div key={idx} className="text-center p-3">
              <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F7A81B] to-[#1B75BC] font-mono">
                {stat.value}
              </div>
              <div className="text-xs text-[#6E7785] font-semibold mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B75BC]/15 border border-[#1B75BC]/40 text-[#1B75BC] text-xs font-semibold mb-4">
              <Zap className="w-3.5 h-3.5" />
              <span>About The Hackathon</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F4F6F9] mb-6 leading-tight">
              A Launchpad for India's Brightest Engineers & Innovators
            </h2>
            <p className="text-[#6E7785] leading-relaxed mb-6 text-sm sm:text-base">
              Organized by the Department of Computer Science & Engineering at <strong className="text-[#F4F6F9]">MCKV Institute of Engineering (MCKVIE)</strong>, this 36-hour hackathon brings together university students across the nation to build ground-truth tech solutions.
            </p>
            <div className="space-y-3.5">
              {[
                "36 Hours of immersive, round-the-clock mentorship from FAANG & unicorn startup architects",
                "Complimentary high-speed gigabit Wi-Fi, food, caffeine bars, and resting areas",
                "Direct entry into startup incubators and fast-track tech internship evaluations",
                "Cutting-edge hardware kits (Raspberry Pi 5, ESP32, LoRa) available on campus"
              ].map((point, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#F7A81B] flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-[#F4F6F9]">{point}</span>
                </div>
              ))}
            </div>

            <div className="pt-8 flex items-center gap-4">
              <Link
                to="/schedule"
                className="text-[#F7A81B] text-sm font-semibold flex items-center gap-1.5 hover:gap-2.5 transition-all"
              >
                <span>View Full 36-Hour Schedule</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Visual Showcase Card */}
          <div className="relative">
            <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-[#6E7785]/30 shadow-2xl relative group">
              <img
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80"
                alt="Hackers collaborating at MCKVIE"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-[#141C2B]/95 border border-[#6E7785]/30 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-[#F4F6F9] font-bold text-sm">MCKVIE Central Computing Pod</h4>
                    <p className="text-xs text-[#6E7785]">Home to 600+ hackers, 120 teams, and non-stop energy</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs bg-[#F7A81B]/15 text-[#F7A81B] border border-[#F7A81B]/40 px-2.5 py-0.5 rounded font-mono font-bold">
                      HYBRID
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tracks Section */}
      <section id="tracks" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs font-semibold mb-4">
            <Code2 className="w-3.5 h-3.5" />
            <span>Problem Statements</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F4F6F9] mb-4">
            6 Specialized Innovation Tracks
          </h2>
          <p className="text-[#6E7785] text-sm sm:text-base">
            Select a theme that challenges your skills. Build software or integrated hardware prototypes that solve genuine real-world bottlenecks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRACKS.map((track) => (
            <div
              key={track.id}
              className="p-6 rounded-2xl bg-[#141C2B]/60 border border-[#6E7785]/25 hover:border-[#F7A81B]/60 transition-all duration-300 group hover:-translate-y-1 shadow-lg hover:shadow-[#F7A81B]/10 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#0D0E12] border border-[#6E7785]/30 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  {renderTrackIcon(track.icon)}
                </div>
                <h3 className="text-lg font-bold text-[#F4F6F9] mb-2 group-hover:text-[#F7A81B] transition-colors">
                  {track.title}
                </h3>
                <p className="text-sm text-[#6E7785] leading-relaxed mb-6">
                  {track.description}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap gap-2 pt-4 border-t border-[#6E7785]/20">
                  {track.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#0D0E12] text-[#F4F6F9] border border-[#6E7785]/30"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Prize Pool Section */}
      <section id="prizes" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs font-semibold mb-4">
            <Trophy className="w-3.5 h-3.5" />
            <span>Rewards & Recognition</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F4F6F9] mb-4">
            ₹2,50,000+ in Cash Prizes & Bounties
          </h2>
          <p className="text-[#6E7785] text-sm sm:text-base">
            Compete for champion honors, direct fast-track internships, credits, and recognition from industry executives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {PRIZES.slice(0, 3).map((prize, idx) => {
            const isWinner = idx === 0;
            return (
              <div
                key={prize.id}
                className={`p-8 rounded-2xl relative overflow-hidden transition-all duration-300 ${
                  isWinner
                    ? 'bg-gradient-to-b from-[#F7A81B]/15 via-[#141C2B] to-[#0D0E12] border-2 border-[#F7A81B] shadow-2xl shadow-[#F7A81B]/15 scale-105 z-10'
                    : 'bg-[#141C2B]/70 border border-[#6E7785]/30 hover:border-[#F7A81B]/50'
                }`}
              >
                {isWinner && (
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full bg-[#F7A81B] text-[#0D0E12] text-xs font-black uppercase tracking-wider">
                      Grand Winner
                    </span>
                  </div>
                )}
                <div className="text-xs uppercase font-mono tracking-wider text-[#6E7785] mb-2">
                  {prize.badge}
                </div>
                <h3 className="text-xl font-bold text-[#F4F6F9] mb-4">{prize.title}</h3>
                <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F7A81B] via-[#FFAE33] to-[#1B75BC] font-mono mb-6">
                  {prize.amount}
                </div>
                <div className="space-y-2.5 border-t border-[#6E7785]/20 pt-6">
                  {prize.perks.map((perk, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F4F6F9]">
                      <CheckCircle2 className="w-4 h-4 text-[#F7A81B] flex-shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Special category prizes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRIZES.slice(3).map((prize) => (
            <div
              key={prize.id}
              className="p-6 rounded-2xl bg-[#141C2B]/50 border border-[#6E7785]/25 hover:border-[#F7A81B]/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-[#F7A81B] uppercase tracking-wider">{prize.badge}</span>
                <span className="text-xl font-bold text-[#F4F6F9] font-mono">{prize.amount}</span>
              </div>
              <h4 className="text-base font-bold text-[#F4F6F9] mb-3">{prize.title}</h4>
              <div className="space-y-1.5 text-xs text-[#6E7785]">
                {prize.perks.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1B75BC]" />
                    <span className="text-[#F4F6F9]">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sponsors & Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h3 className="text-xs font-mono uppercase tracking-widest text-[#6E7785] mb-2">
            Backed By Industry Leaders
          </h3>
          <p className="text-xl font-bold text-[#F4F6F9]">Our 2027 Partners & Sponsors</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {SPONSORS.map((sponsor, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-[#141C2B]/60 border border-[#6E7785]/25 flex flex-col items-center justify-center text-center hover:border-[#F7A81B]/50 transition-colors group"
            >
              <span className="text-sm font-bold text-[#F4F6F9] group-hover:text-[#F7A81B] transition-colors">
                {sponsor.name}
              </span>
              <span className="text-[10px] text-[#6E7785] mt-1 uppercase font-mono">{sponsor.tier}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-24 scroll-mt-24">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B75BC]/15 border border-[#1B75BC]/40 text-[#1B75BC] text-xs font-semibold mb-3">
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl font-extrabold text-[#F4F6F9] mb-2">Frequently Asked Questions</h2>
          <p className="text-sm text-[#6E7785]">Everything you need to know about the 2027 edition</p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#141C2B]/70 border border-[#6E7785]/25 overflow-hidden transition-colors"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <span className="text-sm sm:text-base font-semibold text-[#F4F6F9]">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#6E7785] transition-transform duration-200 flex-shrink-0 ${
                    openFaq === idx ? 'rotate-180 text-[#F7A81B]' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-sm text-[#6E7785] leading-relaxed border-t border-[#6E7785]/20 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden p-8 sm:p-14 bg-gradient-to-r from-[#141C2B] via-[#0D0E12] to-[#141C2B] border-2 border-[#F7A81B]/40 text-center shadow-2xl">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F4F6F9] tracking-tight">
              Ready to Build the Future at MCKVIE?
            </h2>
            <p className="text-sm sm:text-base text-[#6E7785]">
              Gather your squad, prepare your laptops, and prepare for 36 hours of unforgettable coding, mentorship, and breakthrough ideas.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link
                to="/contact"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold bg-[#F7A81B] hover:bg-[#E09614] text-[#0D0E12] shadow-lg shadow-[#F7A81B]/25 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 fill-[#0D0E12]" />
                <span>Submit Your Application</span>
              </Link>
              <Link
                to="/teams"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold bg-[#141C2B] hover:bg-[#141C2B]/80 border border-[#6E7785]/40 text-[#F4F6F9] transition-all flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4 text-[#1B75BC]" />
                <span>Meet the Organizing Team</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
