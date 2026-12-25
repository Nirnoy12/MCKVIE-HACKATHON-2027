import React, { useState, useEffect, useMemo } from 'react';
import { Linkedin, Github, Twitter, ShieldCheck, Mail, X } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/mockData';
import { TeamMember } from '../types';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { FlipTile } from '../components/FlipTile';
import OrbitImages from '../components/OrbitImages';

const categories = ['all', 'Core Team', 'Faculty Advisor', 'Judge', 'Mentor', 'Tech Lead'];
const EMAIL = 'nirnoychatterjee2004@gmail.com';

const initials = (name: string) =>
  name.replace(/^(Prof\.|Dr\.)\s*/i, '').split(/\s+/).slice(0, 2).map((n) => n[0]).join('').toUpperCase();

/** Code-drawn colour avatar for each crew member — no external images. */
const memberAvatar = (member: TeamMember) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B76549"/><stop offset="1" stop-color="#A96D58"/></linearGradient></defs>
    <rect width="300" height="300" rx="40" fill="#F7F2E9"/>
    <rect x="12" y="12" width="276" height="276" rx="32" fill="none" stroke="url(#g)" stroke-width="4"/>
    <text x="150" y="178" text-anchor="middle" font-family="monospace" font-size="96" font-weight="700" fill="#B76549">${initials(member.name)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const Teams: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const orbitImages = useMemo(() => TEAM_MEMBERS.map(memberAvatar), []);
  const filteredMembers = TEAM_MEMBERS.filter((m) => filter === 'all' || m.category === filter);

  useEffect(() => {
    if (!selectedMember) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedMember(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedMember]);

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="container-x relative-z">
        <SectionHeading
          index="08"
          label="Personnel roster"
          title={<>The crew behind <span>2K27</span></>}
          description="Student leads, faculty advisors, mentors and executive judges running the build floor."
          center
        />

        {/* Crew orbit — grayscale until hover, tap for member bio */}
        <Reveal variant="late" className="mt-8">
          <div className="cyber-panel relative overflow-hidden p-2 sm:p-4">
            <OrbitImages
              images={orbitImages}
              altPrefix="Crew member"
              shape="ellipse"
              radiusX={340}
              radiusY={80}
              rotation={-8}
              duration={30}
              itemSize={90}
              depth={0.6}
              showPath
              pathColor="rgba(183,101,73,0.3)"
              centerContent={
                <div className="text-center max-w-[220px]">
                  <span className="mono-label text-[#B76549]">// crew orbit</span>
                  <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-medium text-[#514239] mt-2">The Crew</h2>
                  <p className="mono-label mt-2">Hover for colour · tap for bio</p>
                </div>
              }
              radius={160}
              itemRadius={14}
              shadow={0.3}
              hoverScale={1.08}
              hoverSpeed={0.3}
              pathDash={0}
              direction="normal"
              easing="linear"
              fill
              alignToPath={false}
              draggable
              clickToFront
              paused={false}
              intro
              onItemClick={(index: number) => setSelectedMember(TEAM_MEMBERS[index])}
            />
          </div>
        </Reveal>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`chip capitalize transition-colors ${filter === cat ? '!bg-[#B76549] !text-[#EDE2D1] !border-[#B76549]' : ''}`}
              aria-pressed={filter === cat}
            >
              {cat === 'all' ? 'All personnel' : cat}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {filteredMembers.map((member, i) => (
            <Reveal key={member.id} delay={(i % 3 + 1) as 1 | 2 | 3}>
              <FlipTile
                height={300}
                ariaLabel={`${member.name} — flip for social links`}
                front={
                  <div className="h-full flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-xl border border-[#B76549]/25 bg-gradient-to-br from-[#B76549]/12 to-[#E8D5B7]/5 flex items-center justify-center">
                      <span className="font-['Orbitron'] text-2xl font-medium text-[#B76549]">{initials(member.name)}</span>
                    </div>
                    <h3 className="font-['Orbitron'] text-xs font-medium text-[#514239] mt-5 leading-snug">{member.name}</h3>
                    <p className="text-[11px] font-medium text-[#B76549] mt-2">{member.role}</p>
                    <p className="text-xs text-[#827367] mt-1">{member.affiliation}</p>
                    <span className="mono-label mt-auto pt-4 border-t border-[#D9C5AD] w-full">
                      {member.category.replace('Faculty Advisor', 'Advisor').replace('Tech Lead', 'Lead')} · flip
                    </span>
                  </div>
                }
                back={
                  <div
                    className="h-full flex flex-col items-center text-center"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="mono-label text-[#B76549]">// {member.category}</span>
                    <h3 className="text-sm font-medium text-[#514239] mt-4">{member.name}</h3>
                    <p className="text-xs text-[#827367] mt-2">{member.role} · {member.affiliation}</p>
                    <div className="flex items-center gap-2 mt-auto pt-4 border-t border-[#D9C5AD] w-full justify-center">
                      {member.linkedin && (
                        <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label={`${member.name} on LinkedIn`}><Linkedin className="w-4 h-4" /></a>
                      )}
                      {member.github && (
                        <a href={member.github} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label={`${member.name} on GitHub`}><Github className="w-4 h-4" /></a>
                      )}
                      {member.twitter && (
                        <a href={member.twitter} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label={`${member.name} on Twitter`}><Twitter className="w-4 h-4" /></a>
                      )}
                    </div>
                  </div>
                }
              />
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="cyber-panel cyber-panel--flat mt-16 max-w-2xl mx-auto p-8 text-center">
            <ShieldCheck className="w-8 h-8 text-[#B76549] mx-auto mb-3" />
            <h3 className="font-['Orbitron'] text-sm font-bold text-[#514239] mb-2">Want to join as a mentor or judge?</h3>
            <p className="text-xs text-[#827367] leading-relaxed mb-4">
              Senior engineers, tech leads and founders — help guide the next wave of builders at MCKVIE.
            </p>
            <a href={`mailto:${EMAIL}?subject=Mentor%20or%20Judge%20Interest%20-%20MCKVIE%20Hackathon%202K27`} className="btn btn--ghost">
              <Mail className="w-4 h-4 text-[#B76549]" /> Email the committee
            </a>
          </div>
        </Reveal>

        {/* Tap/click description panel */}
        {selectedMember && (
          <div
            className="fixed inset-0 z-[70] bg-[#EDE2D1]/85 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedMember.name} details`}
            onClick={() => setSelectedMember(null)}
          >
            <div className="cyber-panel cyber-panel--flat w-full max-w-md p-8 text-center relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 p-2 rounded-lg border border-[#D9C5AD] text-[#B76549]"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-24 h-24 rounded-xl border border-[#B76549]/40 bg-gradient-to-br from-[#B76549]/15 to-[#A96D58]/10 flex items-center justify-center mx-auto">
                <span className="font-['Orbitron'] text-2xl font-medium text-[#B76549]">{initials(selectedMember.name)}</span>
              </div>
              <span className="mono-label text-[#B76549] block mt-5">{selectedMember.category}</span>
              <h3 className="font-['Orbitron'] text-lg font-medium text-[#514239] mt-2">{selectedMember.name}</h3>
              <p className="text-sm text-[#B76549] mt-2">{selectedMember.role}</p>
              <p className="text-sm text-[#827367] mt-3 leading-relaxed">{selectedMember.affiliation}</p>
              <div className="flex items-center justify-center gap-2 mt-6 pt-5 border-t border-[#D9C5AD]">
                {selectedMember.linkedin && (
                  <a href={selectedMember.linkedin} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="LinkedIn"><Linkedin className="w-4 h-4" /></a>
                )}
                {selectedMember.github && (
                  <a href={selectedMember.github} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="GitHub"><Github className="w-4 h-4" /></a>
                )}
                {selectedMember.twitter && (
                  <a href={selectedMember.twitter} target="_blank" rel="noopener noreferrer" className="social-btn" aria-label="Twitter"><Twitter className="w-4 h-4" /></a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Teams;
