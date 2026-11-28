import React, { useState } from 'react';
import { Users, Linkedin, Github, Twitter, Award, Sparkles, ShieldCheck } from 'lucide-react';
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-4">
          <Users className="w-3.5 h-3.5" />
          <span>People Behind MCKVIE Hackathon 2027</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
          Meet Our Team, Mentors & Judges
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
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
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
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
            className="rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500/40 p-5 flex flex-col items-center text-center group transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-cyan-500/10"
          >
            {/* Avatar */}
            <div className="relative w-28 h-28 mb-4">
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-cyan-500/30 group-hover:border-cyan-400 transition-colors p-1 bg-slate-950">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="absolute bottom-0 right-1 text-[10px] font-mono font-bold bg-cyan-950 text-cyan-400 border border-cyan-500/50 px-2 py-0.5 rounded-full shadow-md">
                {member.category.replace('Faculty Advisor', 'Advisor').replace('Tech Lead', 'Lead')}
              </span>
            </div>

            {/* Member Info */}
            <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">
              {member.name}
            </h3>
            <p className="text-xs font-medium text-cyan-400/90 mt-1">{member.role}</p>
            <p className="text-[11px] text-slate-400 mt-1 mb-4">{member.affiliation}</p>

            {/* Social Links */}
            <div className="flex items-center gap-2 mt-auto pt-3 border-t border-slate-800/80 w-full justify-center">
              {member.linkedin && (
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-cyan-500 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-colors"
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
                  className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-white hover:text-slate-950 text-slate-300 flex items-center justify-center transition-colors"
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
                  className="w-7 h-7 rounded-lg bg-slate-800/80 hover:bg-sky-400 hover:text-slate-950 text-slate-300 flex items-center justify-center transition-colors"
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
      <div className="mt-16 p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center max-w-2xl mx-auto">
        <ShieldCheck className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
        <h4 className="text-base font-bold text-white mb-2">Want to Join as a Mentor or Judge?</h4>
        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          Are you a senior engineer, tech lead, or founder eager to guide upcoming talent at MCKVIE? Reach out to our organizing committee to get onboarded.
        </p>
        <a
          href="mailto:nirnoychatterjee2004@gmail.com"
          className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400 hover:underline"
        >
          <span>Email Committee: nirnoychatterjee2004@gmail.com</span>
        </a>
      </div>
    </div>
  );
};
