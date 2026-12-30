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
  { name: 'About', path: '/#why-join' },
  { name: 'Problems', path: '/problems' },
  { name: 'Schedule', path: '/schedule' },
  { name: 'Teams', path: '/teams' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Sponsors', path: '/sponsors' },
  { name: 'Contact', path: '/contact' },
];

const aiResources = [
  { name: 'Problem Tracks', path: '/problems' },
  { name: 'Workshops & Events', path: '/events' },
  { name: '36-Hour Timeline', path: '/schedule' },
  { name: 'Sponsorship Tiers', path: '/sponsors' },
];

export const Footer: React.FC = () => (
  <footer
    className="relative z-[35] overflow-hidden border-t border-[#DCE1EA] bg-gradient-to-b from-[#EDF0F5] via-[#E7EBF2] to-[#DFE4EE] text-[#0B0F19] shadow-[0_-10px_28px_-12px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
    style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
  >
    {/* Top dual-polarity precision prism line (Cobalt <-> Solar Amber) */}
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
      style={{
        background:
          'linear-gradient(90deg, transparent 0%, #2563EB 28%, #6366F1 50%, #F59E0B 72%, transparent 100%)',
      }}
      aria-hidden="true"
    />

    {/* Precision aero micro-grid */}
    <div
      className="pointer-events-none absolute inset-0 opacity-45"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
      aria-hidden="true"
    />

    {/* Soft alternating cobalt & warm solar-amber ambient orbs */}
    <div
      className="pointer-events-none absolute -top-24 left-[12%] h-72 w-72 rounded-full bg-[#2563EB]/7 blur-[95px]"
      aria-hidden="true"
    />
    <div
      className="pointer-events-none absolute -bottom-24 right-[12%] h-72 w-72 rounded-full bg-[#F59E0B]/8 blur-[95px]"
      aria-hidden="true"
    />

    <div className="container-x relative z-10 pt-16 pb-10">
      <div className="grid grid-cols-1 gap-10 pb-12 border-b border-[#DCE1EA] md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        {/* Brand & Next-Gen AI Lockup */}
        <div className="lg:col-span-4 space-y-5">
          <Link to="/" className="inline-flex items-center gap-3.5 group" aria-label="MCKVIE Hackathon 2K27 — home">
            <div className="rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-[#0F172A]/10 transition-transform duration-300 group-hover:scale-105">
              <img
                src={ASSETS.mckvieHackathonLogo}
                alt="MCKVIE Hackathon 2K27 logo"
                className="h-12 w-12 object-contain"
                loading="lazy"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="text-lg font-extrabold tracking-tight text-[#0B0F19]"
                  style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
                >
                  MCKVIE{' '}
                  <span className="text-[#2563EB]">
                    2K27
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE1EA] bg-white px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-wider text-[#0F172A] shadow-xs">
                  <Cpu className="h-3 w-3 text-[#2563EB]" />
                  Next-Gen AI
                </span>
              </div>
              <span className="mt-1 block font-['JetBrains_Mono'] text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#525C6D]">
                Innovate • Build • Transform
              </span>
            </div>
          </Link>

          <p className="text-xs sm:text-[13px] leading-relaxed text-[#475569] max-w-sm">
            East India&apos;s premier 36-hour Next-Gen AI &amp; emerging-tech collegiate hackathon, hosted by the Department of Computer Science &amp; Engineering at MCKV Institute of Engineering.
          </p>

          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#334155] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/50 hover:bg-[#2563EB] hover:text-white"
              aria-label="GitHub repository"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#334155] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:bg-[#0284C7] hover:text-white"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#334155] shadow-[0_6px_16px_-6px_rgba(15,23,42,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#06B6D4]/50 hover:bg-[#06B6D4] hover:text-white"
              aria-label="Twitter"
            >
              <Twitter className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="lg:col-span-2">
          <h3 className="mb-5 flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0F19]">
            <Terminal className="h-3.5 w-3.5 text-[#2563EB]" />
            Navigation
          </h3>
          <ul className="space-y-2.5">
            {quickLinks.map((l) => (
              <li key={l.path}>
                <Link
                  to={l.path}
                  className="group inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#525C6D] transition-colors hover:text-[#2563EB]"
                >
                  <span className="text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]">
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
          <h3 className="mb-5 flex items-center gap-2 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0F19]">
            <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
            AI &amp; Docs
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium">
            {aiResources.map((r) => (
              <li key={r.name}>
                <Link
                  to={r.path}
                  className="group inline-flex items-center gap-2 text-[#525C6D] transition-colors hover:text-[#2563EB]"
                >
                  <span className="text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]">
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
                className="group inline-flex items-center gap-1.5 text-[#525C6D] transition-colors hover:text-[#2563EB]"
              >
                <span className="text-[#94A3B8] group-hover:text-[#2563EB]">›</span>
                GitHub Source <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>

        {/* Elevated Ceramic Campus Node Card with 3-Layer Depth */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-white bg-white/96 p-5 shadow-[0_6px_14px_-4px_rgba(15,23,42,0.08),0_26px_54px_-16px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF] backdrop-blur-xl ring-1 ring-[#0F172A]/8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0F19]">
                // Campus AI Node
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                ONLINE
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-200/80 bg-[#EFF6FF] text-[#2563EB] shadow-xs">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <span className="leading-relaxed text-[#525C6D]">{HACKATHON_CONFIG.venue}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-200/80 bg-[#FFFBEB] text-[#D97706] shadow-xs">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <a
                  href={`mailto:${EMAIL}`}
                  className="break-all font-semibold text-[#0B0F19] transition-colors hover:text-[#2563EB]"
                >
                  {EMAIL}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-teal-200/80 bg-[#F0FDFA] text-[#0D9488] shadow-xs">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <span className="text-[#525C6D] font-medium">+91 33 2654 9315 / 17</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to="/register"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-8px_rgba(15,23,42,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2563EB]"
              >
                Register Team <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-[#DCE1EA] bg-[#F6F7F9] px-4 py-2.5 text-xs font-semibold text-[#0B0F19] transition-colors hover:border-[#2563EB]/50 hover:text-[#2563EB]"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry bottom bar */}
      <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 font-['JetBrains_Mono'] text-[10px] uppercase tracking-[0.14em] text-[#525C6D]">
        <p>© 2027 MCKVIE HACKATHON • MCKV INSTITUTE OF ENGINEERING</p>
        <p className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
          <span className="font-semibold text-[#0B0F19]">NEXT-GEN AI EDITION</span>
          <span className="text-[#94A3B8]">//</span>
          <span className="font-semibold text-[#2563EB]">BUILT FOR BUILDERS</span>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
