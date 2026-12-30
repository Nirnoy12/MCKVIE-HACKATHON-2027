import React from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  Coins,
  Activity,
  Leaf,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  Cpu,
} from 'lucide-react';
import { TRACKS } from '../data/mockData';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain,
  Coins,
  Activity,
  Leaf,
  GraduationCap,
  Sparkles,
};

const TRACK_ACCENTS = [
  {
    bar: 'from-[#2563EB] to-[#3B82F6]',
    iconBox: 'border-blue-200/80 bg-[#EFF6FF] text-[#2563EB]',
    label: 'text-[#2563EB]',
    hoverBorder: 'hover:border-[#2563EB]/45',
  },
  {
    bar: 'from-[#D97706] to-[#F59E0B]',
    iconBox: 'border-amber-200/80 bg-[#FFFBEB] text-[#D97706]',
    label: 'text-[#D97706]',
    hoverBorder: 'hover:border-[#D97706]/45',
  },
  {
    bar: 'from-[#0D9488] to-[#14B8A6]',
    iconBox: 'border-teal-200/80 bg-[#F0FDFA] text-[#0D9488]',
    label: 'text-[#0D9488]',
    hoverBorder: 'hover:border-[#0D9488]/45',
  },
  {
    bar: 'from-[#4F46E5] to-[#6366F1]',
    iconBox: 'border-indigo-200/80 bg-[#EEF2FF] text-[#4F46E5]',
    label: 'text-[#4F46E5]',
    hoverBorder: 'hover:border-[#4F46E5]/45',
  },
];

export const Problems: React.FC = () => {
  return (
    <div
      className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#F8F9FB] via-[#EFF2F6] to-[#F8F9FB] pt-32 pb-24 text-[#0B0F19]"
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
    >
      {/* Subtle architectural grid & dual cobalt/amber refraction glows */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 left-[35%] h-96 w-[520px] -translate-x-1/2 rounded-full bg-[#2563EB]/8 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-20 left-[68%] h-80 w-[440px] -translate-x-1/2 rounded-full bg-[#F59E0B]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-x relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E2E6EE] bg-white px-4 py-1.5 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0F19] shadow-[0_2px_6px_rgba(15,23,42,0.06),0_10px_22px_-8px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF]">
            <Cpu className="h-3.5 w-3.5 text-[#2563EB]" />
            Problem Statements // 2K27
          </span>
          <h1
            className="mt-5 text-[clamp(2.2rem,4.5vw,3.6rem)] font-extrabold leading-[1.04] tracking-[-0.04em] text-[#0B0F19]"
            style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
          >
            6 Futuristic{' '}
            <span className="bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] bg-clip-text text-transparent">
              Innovation Tracks
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#475569]">
            Choose your mission domain for MCKVIE Hackathon 2K27. Build autonomous AI systems, decentralized protocols, smart sustainability hardware, or inclusive Next-Gen experiences.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((track, idx) => {
            const Icon = iconMap[track.icon] ?? Sparkles;
            const tone = TRACK_ACCENTS[idx % TRACK_ACCENTS.length];
            return (
              <article
                key={track.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white/96 p-6 shadow-[0_2px_5px_-1px_rgba(15,23,42,0.05),0_14px_32px_-10px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF,inset_0_-1px_0_rgba(15,23,42,0.04)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 ${tone.hoverBorder} hover:shadow-[0_6px_14px_-4px_rgba(15,23,42,0.08),0_26px_54px_-14px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF]`}
              >
                <span className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${tone.bar} opacity-85`} aria-hidden="true" />
                <div>
                  <div className="flex items-center justify-between mb-5 pt-1">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${tone.iconBox} shadow-xs transition-transform duration-300 group-hover:scale-110`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className={`font-['JetBrains_Mono'] text-[11px] font-bold uppercase tracking-[0.12em] ${tone.label}`}>
                      Track 0{idx + 1}
                    </span>
                  </div>
                  <h2
                    className="text-lg font-bold tracking-tight text-[#0B0F19] transition-colors"
                    style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
                  >
                    {track.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                    {track.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-4">
                  {track.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[#E2E6EE] bg-[#F8F9FB] px-2.5 py-1 font-['JetBrains_Mono'] text-[11px] font-medium text-[#475569]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_4px_10px_rgba(15,23,42,0.18),0_16px_34px_-10px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:-translate-y-0.5 hover:bg-[#2563EB]"
          >
            Register Your Squad <ArrowUpRight className="h-4 w-4 text-[#F59E0B]" />
          </Link>
          <Link
            to="/schedule"
            className="inline-flex items-center gap-2 rounded-full border border-[#DCE1EA] bg-white px-7 py-3.5 text-sm font-semibold text-[#0B0F19] shadow-[0_2px_6px_rgba(15,23,42,0.05),0_10px_22px_-10px_rgba(15,23,42,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#2563EB]/45 hover:text-[#2563EB]"
          >
            View 36h Schedule
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Problems;
