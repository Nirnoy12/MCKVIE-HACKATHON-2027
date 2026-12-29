import React from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Twitter,
  ArrowUpRight,
  Cpu,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ASSETS } from '../assets';
import { HACKATHON_CONFIG } from '../data/mockData';

const REPO_URL = 'https://github.com/Nirnoy12/MCKVIE-HACKATHON-2027';
const EMAIL = 'nirnoychatterjee2004@gmail.com';

const quickLinks = [
  { name: 'Home', path: '/' },
  { name: 'Schedule', path: '/schedule' },
  { name: 'Events', path: '/events' },
  { name: 'Teams', path: '/teams' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Sponsors', path: '/sponsors' },
  { name: 'Contact', path: '/contact' },
];

const aiResources = [
  { name: 'Next-Gen AI Tracks', path: '/events' },
  { name: '36-Hour Timeline', path: '/schedule' },
  { name: 'Sponsorship Tiers', path: '/sponsors' },
  { name: 'Register Team', path: '/register' },
];

export const Footer: React.FC = () => (
  <footer
    className="relative z-[35] overflow-hidden border-t border-[#A96D58]/40 bg-gradient-to-b from-[#171210] via-[#1C1613] to-[#120E0C] text-[#F7F2E9] shadow-[0_-24px_60px_-24px_rgba(24,16,12,0.55)]"
    style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
  >
    {/* Top luminous Next-Gen AI horizon line */}
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
      style={{
        background:
          'linear-gradient(90deg, transparent 0%, #B76549 20%, #F7A81B 50%, #38BDF8 78%, transparent 100%)',
      }}
      aria-hidden="true"
    />

    {/* Subtle neural circuit grid overlay */}
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.07]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(217, 197, 173, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 197, 173, 0.4) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
      aria-hidden="true"
    />

    {/* Warm ambient AI spotlight accents */}
    <div
      className="pointer-events-none absolute -top-24 left-[12%] h-72 w-72 rounded-full bg-[#B76549]/20 blur-[90px]"
      aria-hidden="true"
    />
    <div
      className="pointer-events-none absolute -bottom-24 right-[10%] h-72 w-72 rounded-full bg-[#38BDF8]/12 blur-[95px]"
      aria-hidden="true"
    />

    <div className="container-x relative z-10 pt-16 pb-10">
      <div className="grid grid-cols-1 gap-10 pb-12 border-b border-[#D9C5AD]/15 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        {/* Brand & Next-Gen AI Lockup */}
        <div className="lg:col-span-4 space-y-5">
          <Link to="/" className="inline-flex items-center gap-3.5 group" aria-label="MCKVIE Hackathon 2K27 — home">
            <div className="rounded-2xl bg-[#F7F2E9] p-1.5 shadow-[0_10px_28px_-8px_rgba(247,168,27,0.38)] ring-1 ring-[#F7A81B]/40 transition-transform duration-300 group-hover:scale-105">
              <img
                src={ASSETS.mckvieHackathonLogo}
                alt="MCKVIE Hackathon 2K27 logo"
                className="h-12 w-12 object-contain"
                loading="lazy"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-[#F7F2E9]">
                  MCKVIE <span className="text-[#F7A81B]">2K27</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                  <Cpu className="h-3 w-3" />
                  Next-Gen AI
                </span>
              </div>
              <span className="mt-1 block font-['JetBrains_Mono'] text-[11px] uppercase tracking-[0.14em] text-[#D99576]">
                Innovate • Build • Transform
              </span>
            </div>
          </Link>

          <p className="text-xs sm:text-[13px] leading-relaxed text-[#D9C5AD]/90 max-w-sm">
            East India&apos;s premier 36-hour Next-Gen AI &amp; emerging-tech collegiate hackathon, hosted by the Department of Computer Science &amp; Engineering at MCKV Institute of Engineering.
          </p>

          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D9C5AD]/20 bg-[#261E1A] text-[#D9C5AD] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F7A81B]/60 hover:bg-[#B76549] hover:text-[#F7F2E9]"
              aria-label="GitHub repository"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D9C5AD]/20 bg-[#261E1A] text-[#D9C5AD] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#1B75BC] hover:text-[#F7F2E9]"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D9C5AD]/20 bg-[#261E1A] text-[#D9C5AD] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F7A81B]/60 hover:bg-[#B76549] hover:text-[#F7F2E9]"
              aria-label="Twitter"
            >
              <Twitter className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="lg:col-span-2">
          <h3 className="mb-5 flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7A81B]">
            <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
            Navigation
          </h3>
          <ul className="space-y-3">
            {quickLinks.map((l) => (
              <li key={l.path}>
                <Link
                  to={l.path}
                  className="group inline-flex items-center gap-2 text-xs sm:text-[13px] text-[#D9C5AD] transition-colors hover:text-[#F7F2E9]"
                >
                  <span className="text-[#B76549] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F7A81B]">
                    ›
                  </span>
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* AI Tracks & Resources */}
        <div className="lg:col-span-2">
          <h3 className="mb-5 flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7A81B]">
            <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
            AI &amp; Docs
          </h3>
          <ul className="space-y-3 text-xs sm:text-[13px]">
            {aiResources.map((r) => (
              <li key={r.name}>
                <Link
                  to={r.path}
                  className="group inline-flex items-center gap-2 text-[#D9C5AD] transition-colors hover:text-[#F7F2E9]"
                >
                  <span className="text-[#B76549] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F7A81B]">
                    ›
                  </span>
                  {r.name}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-[#D9C5AD] transition-colors hover:text-[#38BDF8]"
              >
                <span className="text-[#B76549] group-hover:text-[#38BDF8]">›</span>
                GitHub Source <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>

        {/* Elevated Campus Node Glass Card */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-[#A96D58]/35 bg-[#241C18]/90 p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7A81B]">
                // Campus AI Node
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ONLINE
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B76549]/40 bg-[#B76549]/15 text-[#F7A81B]">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <span className="leading-relaxed text-[#D9C5AD]">{HACKATHON_CONFIG.venue}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#7DD3FC]">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <a
                  href={`mailto:${EMAIL}`}
                  className="break-all font-medium text-[#F7F2E9] transition-colors hover:text-[#F7A81B]"
                >
                  {EMAIL}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B76549]/40 bg-[#B76549]/15 text-[#F7A81B]">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <span className="text-[#D9C5AD]">+91 33 2654 9315 / 17</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to="/register"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B76549] via-[#D97A54] to-[#F7A81B] px-4 py-2.5 text-xs font-bold text-[#140F0D] shadow-[0_10px_24px_-8px_rgba(247,168,27,0.45)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                Register Team <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-[#D9C5AD]/25 bg-[#171210] px-4 py-2.5 text-xs font-semibold text-[#F7F2E9] transition-colors hover:border-[#F7A81B]/60 hover:text-[#F7A81B]"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry bottom bar */}
      <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#A99B8E]">
        <p>© 2027 MCKVIE HACKATHON • MCKV INSTITUTE OF ENGINEERING</p>
        <p className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
          <span>NEXT-GEN AI EDITION</span>
          <span className="text-[#B76549]">//</span>
          <span className="text-[#F7A81B]">BUILT FOR BUILDERS</span>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
