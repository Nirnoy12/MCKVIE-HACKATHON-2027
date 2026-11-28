import React, { useState } from 'react';
import { Users, Linkedin, Github, Twitter, ShieldCheck } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/mockData';

export const Teams: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');

  const categories = ['all', 'Core Team', 'Faculty Advisor', 'Judge', 'Mentor', 'Tech Lead'];

  const filteredMembers = TEAM_MEMBERS.filter(
    (member) => filter === 'all' || member.category === filter
  );

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs font-semibold mb-4">
          <Users className="w-3.5 h-3.5" />
          <span>People Behind MCKVIE Hackathon 2027</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#F4F6F9] tracking-tight mb-4">
          Meet Our Team, Mentors & Judges
        </h1>
        <p className="text-[#6E7785] text-sm sm:text-base leading-relaxed">
          A dedicated crew of student leaders, distinguished faculty members, and visionary industry veterans working together to bring you East India's most exhilarating hackathon experience.
        </p>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                filter === cat
                  ? 'bg-[#F7A81B] text-[#0D0E12] font-bold shadow-lg shadow-[#F7A81B]/20'
                  : 'bg-[#141C2B] border border-[#6E7785]/25 text-[#6E7785] hover:text-[#F4F6F9] hover:border-[#F7A81B]/40'
              }`}
            >
              {cat === 'all' ? 'All Members' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="rounded-2xl bg-[#141C2B]/60 border border-[#6E7785]/25 hover:border-[#F7A81B]/50 p-5 flex flex-col items-center text-center group transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-[#F7A81B]/10"
          >
            {/* Avatar */}
            <div className="relative w-28 h-28 mb-4">
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#6E7785]/40 group-hover:border-[#F7A81B] transition-colors p-1 bg-[#0D0E12]">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="absolute bottom-0 right-1 text-[10px] font-mono font-bold bg-[#0D0E12] text-[#F7A81B] border border-[#F7A81B]/50 px-2 py-0.5 rounded-full shadow-md">
                {member.category.replace('Faculty Advisor', 'Advisor').replace('Tech Lead', 'Lead')}
              </span>
            </div>

            {/* Member Info */}
            <h3 className="text-base font-bold text-[#F4F6F9] group-hover:text-[#F7A81B] transition-colors">
              {member.name}
            </h3>
            <p className="text-xs font-semibold text-[#1B75BC] mt-1">{member.role}</p>
            <p className="text-[11px] text-[#6E7785] mt-1 mb-4">{member.affiliation}</p>

            {/* Social Links */}
            <div className="flex items-center gap-2 mt-auto pt-3 border-t border-[#6E7785]/20 w-full justify-center">
              {member.linkedin && (
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-[#0D0E12] hover:bg-[#F7A81B] hover:text-[#0D0E12] text-[#6E7785] flex items-center justify-center transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
              )}
              {member.github && (
                <a
                  href={member.github}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-[#0D0E12] hover:bg-[#F4F6F9] hover:text-[#0D0E12] text-[#6E7785] flex items-center justify-center transition-colors"
                  aria-label="GitHub"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
              )}
              {member.twitter && (
                <a
                  href={member.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-[#0D0E12] hover:bg-[#1B75BC] hover:text-[#F4F6F9] text-[#6E7785] flex items-center justify-center transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Advisory & Support Notice */}
      <div className="mt-16 p-8 rounded-2xl bg-[#141C2B]/50 border border-[#6E7785]/25 text-center max-w-2xl mx-auto">
        <ShieldCheck className="w-8 h-8 text-[#F7A81B] mx-auto mb-3" />
        <h4 className="text-base font-bold text-[#F4F6F9] mb-2">Want to Join as a Mentor or Judge?</h4>
        <p className="text-xs text-[#6E7785] mb-4 leading-relaxed">
          Are you a senior engineer, tech lead, or founder eager to guide upcoming talent at MCKVIE? Reach out to our organizing committee to get onboarded.
        </p>
        <a
          href="mailto:nirnoychatterjee2004@gmail.com"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#F7A81B] hover:underline"
        >
          <span>Email Committee: nirnoychatterjee2004@gmail.com</span>
        </a>
      </div>
    </div>
  );
};
