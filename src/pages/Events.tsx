import React, { useState } from 'react';
import { Sparkles, Calendar, Clock, MapPin, Check, Bookmark, Mic, Cpu, Zap, Users } from 'lucide-react';
import { EVENTS } from '../data/mockData';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { FlipTile } from '../components/FlipTile';
import { ASSETS } from '../assets';

const filterOptions = ['all', 'Workshop', 'Keynote', 'Mini-Challenge', 'Networking'];

const coverIcon = (category: string) => {
  if (category === 'Workshop') return Cpu;
  if (category === 'Keynote') return Mic;
  if (category === 'Mini-Challenge') return Zap;
  return Users;
};

export const Events: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [registeredEvents, setRegisteredEvents] = useState<Record<string, boolean>>({});

  const filteredEvents = EVENTS.filter((ev) => activeFilter === 'all' || ev.category === activeFilter);

  const toggleRegister = (id: string) => {
    setRegisteredEvents((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="container-x relative-z">
        <SectionHeading
          index="07"
          label="Side quests // workshops"
          title={<>Special <span>hackathon events</span></>}
          description="Level up before and during the hackathon — masterclasses, midnight jams and investor sessions. Reserve a free seat below."
          center
        />

        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setActiveFilter(opt)}
              className={`chip capitalize transition-colors ${activeFilter === opt ? '!bg-[#B76549] !text-[#EDE2D1] !border-[#B76549]' : ''}`}
              aria-pressed={activeFilter === opt}
            >
              {opt === 'all' ? 'All events' : opt}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
          {filteredEvents.map((ev, i) => {
            const Icon = coverIcon(ev.category);
            const isRegistered = registeredEvents[ev.id];
            return (
              <Reveal key={ev.id} variant="attraction" delay={i}>
                <FlipTile
                  height={420}
                  ariaLabel={`${ev.title} — flip for details and RSVP`}
                  front={
                    <div className="h-full flex flex-col -m-6">
                      <div className="relative h-36 overflow-hidden grid-bg border-b border-[#D9C5AD] flex items-center justify-center shrink-0">
                        <Icon className="w-14 h-14 text-[#B76549]/45" strokeWidth={1} />
                        <span className="absolute top-3 left-3 chip chip--hot !text-[9px]">{ev.category}</span>
                        <span className="absolute bottom-3 right-3 mono-label !text-[9px]">0{i + 1}</span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-['Orbitron'] text-sm font-medium text-[#514239] mb-3 leading-snug">{ev.title}</h3>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#EDE2D1]/70 border border-[#D9C5AD] mt-auto">
                          <div className="w-8 h-8 rounded-lg bg-[#B76549]/10 border border-[#B76549]/30 flex items-center justify-center text-[#B76549] font-['Orbitron'] text-xs font-medium shrink-0">
                            {ev.speaker.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#514239] truncate">{ev.speaker}</p>
                            <p className="text-[10px] text-[#827367] truncate">{ev.role}</p>
                          </div>
                        </div>
                        <span className="mono-label mt-4">Flip for details & RSVP</span>
                      </div>
                    </div>
                  }
                  back={
                    <div
                      className="h-full flex flex-col"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="mono-label text-[#B76549] mb-3">{ev.category} // 0{i + 1}</span>
                      <h3 className="text-sm font-medium text-[#514239] mb-3 leading-snug">{ev.title}</h3>
                      <p className="text-xs text-[#827367] leading-relaxed">{ev.description}</p>
                      <div className="space-y-2 mono-label mt-4 border-t border-[#D9C5AD] pt-4">
                        <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-[#B76549]" />{ev.date}</div>
                        <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-[#B76549]" />{ev.time}</div>
                        <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#B76549]" />{ev.venue}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRegister(ev.id)}
                        className={`btn w-full mt-auto ${isRegistered ? 'btn--ghost !border-[#E8D5B7]/40 !text-[#E8D5B7]' : 'btn--hot'}`}
                        aria-pressed={isRegistered}
                      >
                        {isRegistered ? <><Check className="w-4 h-4" /> RSVP confirmed</> : <><Bookmark className="w-4 h-4" /> Reserve free seat</>}
                      </button>
                    </div>
                  }
                />
              </Reveal>
            );
          })}
        </div>

        {/* Community banner */}
        <Reveal>
          <div className="cyber-panel hover-lift spotlight mt-16 grid md:grid-cols-[260px_1fr] gap-6 items-center p-6 md:p-8">
            <div className="holo-screen aspect-[1599/1280] max-h-64 mx-auto w-full">
              <img src={ASSETS.mascotMinionGuitarist} alt="Guitar-playing hacker mascot" loading="lazy" />
            </div>
            <div>
              <div className="mono-label mono-label--hot mb-3">// community & entertainment</div>
              <h2 className="font-['Orbitron'] text-xl sm:text-2xl font-bold text-[#514239] mb-3">More than just code.</h2>
              <p className="lead text-sm max-w-2xl">
                Acoustic jams, arcade breaks and midnight challenges keep the floor alive. The hackathon is a city — come for the build, stay for the people.
              </p>
              <Sparkles className="w-5 h-5 text-[#B76549] mt-4" />
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Events;
