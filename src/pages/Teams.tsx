import React, { useState } from 'react';
import { Linkedin, Github, Twitter, ShieldCheck, Mail } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/mockData';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { FlipTile } from '../components/FlipTile';

const categories = ['all', 'Core Team', 'Faculty Advisor', 'Judge', 'Mentor', 'Tech Lead'];
const EMAIL = 'nirnoychatterjee2004@gmail.com';

const initials = (name: string) =>
  name.replace(/^(Prof\.|Dr\.)\s*/i, '').split(/\s+/).slice(0, 2).map((n) => n[0]).join('').toUpperCase();

export const Teams: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');
  const filteredMembers = TEAM_MEMBERS.filter((m) => filter === 'all' || m.category === filter);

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

        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`chip capitalize transition-colors ${filter === cat ? '!bg-[#E5FF00] !text-[#080909] !border-[#E5FF00]' : ''}`}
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
                    <div className="w-24 h-24 rounded-xl border border-[#E5FF00]/25 bg-gradient-to-br from-[#E5FF00]/12 to-[#00E5FF]/5 flex items-center justify-center">
                      <span className="font-['Orbitron'] text-2xl font-medium text-[#E5FF00]">{initials(member.name)}</span>
                    </div>
                    <h3 className="font-['Orbitron'] text-xs font-medium text-[#F5F5F5] mt-5 leading-snug">{member.name}</h3>
                    <p className="text-[11px] font-medium text-[#E5FF00] mt-2">{member.role}</p>
                    <p className="text-xs text-[#A0A0A0] mt-1">{member.affiliation}</p>
                    <span className="mono-label mt-auto pt-4 border-t border-white/10 w-full">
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
                    <span className="mono-label text-[#E5FF00]">// {member.category}</span>
                    <h3 className="text-sm font-medium text-[#F5F5F5] mt-4">{member.name}</h3>
                    <p className="text-xs text-[#A0A0A0] mt-2">{member.role} · {member.affiliation}</p>
                    <div className="flex items-center gap-2 mt-auto pt-4 border-t border-white/10 w-full justify-center">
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
            <ShieldCheck className="w-8 h-8 text-[#E5FF00] mx-auto mb-3" />
            <h3 className="font-['Orbitron'] text-sm font-bold text-[#F5F5F5] mb-2">Want to join as a mentor or judge?</h3>
            <p className="text-xs text-[#A0A0A0] leading-relaxed mb-4">
              Senior engineers, tech leads and founders — help guide the next wave of builders at MCKVIE.
            </p>
            <a href={`mailto:${EMAIL}?subject=Mentor%20or%20Judge%20Interest%20-%20MCKVIE%20Hackathon%202K27`} className="btn btn--ghost">
              <Mail className="w-4 h-4 text-[#E5FF00]" /> Email the committee
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Teams;
