import React, { useState } from 'react';
import { EVENTS } from '../data/mockData';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { FlipTile } from '../components/FlipTile';
import { ASSETS } from '../assets';

const filterOptions = ['all', 'Workshop', 'Keynote', 'Mini-Challenge', 'Networking'];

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
          label="Workshops and sessions"
          title={<>Special <span>hackathon events</span></>}
          description="Join practical workshops, talks, and midnight sessions before and during the hackathon. Reserve a free seat below."
          center
        />

        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setActiveFilter(opt)}
              className={`chip capitalize transition-all ${activeFilter === opt ? '!bg-[#0F172A] !text-white !border-[#0F172A] shadow-sm' : ''}`}
              aria-pressed={activeFilter === opt}
            >
              {opt === 'all' ? 'All events' : opt}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
          {filteredEvents.map((ev, i) => {
            const isRegistered = registeredEvents[ev.id];
            return (
              <Reveal key={ev.id} variant="attraction" delay={i}>
                <FlipTile
                  height={420}
                  ariaLabel={`${ev.title} - flip for details and RSVP`}
                  front={
                    <div className="h-full flex flex-col -m-6">
                      <div className={`relative h-36 overflow-hidden grid-bg border-b border-[#E2E6EE] flex items-center justify-center shrink-0 ${i % 2 === 0 ? 'bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF]' : 'bg-gradient-to-br from-[#FAF9F6] to-[#FFFBEB]'}`}>
                        <span className={`font-['Bricolage_Grotesque'] text-4xl font-extrabold ${i % 2 === 0 ? 'text-[#2563EB]/25' : 'text-[#D97706]/25'}`}>0{i + 1}</span>
                        <span className={`absolute top-3 left-3 chip !text-[9px] ${i % 2 === 0 ? 'chip--hot' : 'chip--amber'}`}>{ev.category}</span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-['Bricolage_Grotesque'] text-sm font-bold text-[#0B0F19] mb-3 leading-snug">{ev.title}</h3>
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F6F7F9] border border-[#E2E6EE] mt-auto">
                          <div className={`w-8 h-8 rounded-lg bg-white border flex items-center justify-center font-['Bricolage_Grotesque'] text-xs font-extrabold shrink-0 ${i % 2 === 0 ? 'border-blue-200 text-[#2563EB]' : 'border-amber-200 text-[#D97706]'}`}>
                            {ev.speaker.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#0B0F19] truncate">{ev.speaker}</p>
                            <p className="text-[10px] text-[#475569] truncate">{ev.role}</p>
                          </div>
                        </div>
                        <span className={`mono-label mt-4 font-semibold ${i % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'}`}>Flip for details & RSVP</span>
                      </div>
                    </div>
                  }
                  back={
                    <div
                      className="h-full flex flex-col"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className={`mono-label font-bold mb-3 ${i % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'}`}>{ev.category} 0{i + 1}</span>
                      <h3 className="font-['Bricolage_Grotesque'] text-sm font-bold text-[#0B0F19] mb-3 leading-snug">{ev.title}</h3>
                      <p className="text-xs text-[#475569] leading-relaxed">{ev.description}</p>
                      <div className="space-y-2 mono-label mt-4 border-t border-[#E2E6EE] pt-4">
                        <div className="flex items-center gap-2">{ev.date}</div>
                        <div className="flex items-center gap-2">{ev.time}</div>
                        <div className="flex items-center gap-2">{ev.venue}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRegister(ev.id)}
                        className={`btn w-full mt-auto ${isRegistered ? 'btn--ghost !border-emerald-300 !bg-emerald-50 !text-emerald-700' : 'btn--hot'}`}
                        aria-pressed={isRegistered}
                      >
                        {isRegistered ? 'RSVP confirmed' : 'Reserve free seat'}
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
              <div className="mono-label mono-label--hot mb-3">Community and breaks</div>
              <h2 className="font-['Bricolage_Grotesque'] text-xl sm:text-2xl font-extrabold text-[#0F172A] mb-3">More than just code.</h2>
              <p className="lead text-sm max-w-2xl">
                Between coding sprints, drop in for acoustic jams, games, and short challenges. It is as much about meeting people as shipping code.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default Events;
