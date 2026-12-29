import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Filter, Download, Radio } from 'lucide-react';
import { SCHEDULE_DATA } from '../data/mockData';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';

const categories = ['all', 'Ceremony', 'Hacking', 'Mentorship', 'Evaluation', 'Workshop', 'Fun'];

const categoryClass = (category: string) => {
  switch (category) {
    case 'Ceremony': return 'chip chip--amber';
    case 'Hacking': return 'chip chip--hot';
    case 'Mentorship': return 'chip chip--cyan';
    case 'Evaluation': return 'chip chip--magenta';
    case 'Workshop': return 'chip chip--hot';
    case 'Fun': return 'chip chip--purple';
    default: return 'chip';
  }
};

export const Schedule: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredSchedule = SCHEDULE_DATA.filter((item) => {
    const matchesDay = selectedDay === 'all' || item.day === selectedDay;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesDay && matchesCategory;
  });

  const downloadScheduleText = () => {
    const content = SCHEDULE_DATA.map(
      (item) => `[Day ${item.day}] ${item.time ? `${item.time} | ` : ''}${item.title}\nCategory: ${item.category}${item.location ? ` | Venue: ${item.location}` : ''}\n${item.description}\n`
    ).join('\n---\n\n');
    const element = document.createElement('a');
    const file = new Blob([`MCKVIE HACKATHON 2K27 - OFFICIAL 36-HOUR SCHEDULE\nVenue: MCKV Institute of Engineering, Liluah\n\n${content}`], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'MCKVIE_Hackathon_2027_Schedule.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(element.href);
  };

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="container-x relative-z">
        <SectionHeading
          index="06"
          label="Event timeline"
          title={<>The <span>36-hour roadmap</span></>}
          description="From opening keynote to final code freeze. Filter by day or category, then export the full schedule as plain text."
          center
        />

        <div className="flex justify-center mt-6">
          <button type="button" onClick={downloadScheduleText} className="btn btn--ghost">
            <Download className="w-4 h-4 text-[#2563EB]" /> Download schedule (.txt)
          </button>
        </div>

        {/* Night ops strip */}
        <div className="mt-10 cyber-panel cyber-panel--flat flex flex-col sm:flex-row items-center gap-5 p-5 max-w-4xl mx-auto">
          <div className="holo-screen h-24 w-28 sm:h-20 sm:w-28 shrink-0">
            <img src={ASSETS.mascotMinionSleeping} alt="Sleeping hacker mascot at the keyboard" loading="lazy" />
          </div>
          <div>
            <p className="mono-label text-[#D97706] font-semibold mb-1">// night ops protocol</p>
            <p className="text-sm text-[#0B0F19]">The build floor never sleeps. Caffeine stations and debug jams run through the night shift.</p>
          </div>
          <Radio className="w-5 h-5 text-[#D97706] shrink-0 hidden sm:block" />
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-5 mt-10 mb-12">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mono-label mr-1 flex items-center gap-1.5"><Calendar className="w-3 h-3 text-[#2563EB]" /> Day:</span>
            {(['all', 0, 1] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`chip transition-all ${selectedDay === day ? '!bg-[#0F172A] !text-white !border-[#0F172A] shadow-[0_6px_16px_-4px_rgba(15,23,42,0.35)]' : 'hover:!border-[#0F172A]/40'}`}
                aria-pressed={selectedDay === day}
              >
                {day === 'all' ? 'All days' : day === 1 ? 'Day 1 · Mar 13' : 'Day 0 · Pre-Hackathon'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mono-label mr-1 flex items-center gap-1.5"><Filter className="w-3 h-3 text-[#D97706]" /> Track:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`chip capitalize transition-colors ${selectedCategory === cat ? '!border-[#2563EB]/45 !text-[#1D4ED8] !bg-[#EFF6FF]' : ''}`}
                aria-pressed={selectedCategory === cat}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="relative max-w-4xl mx-auto pl-8 sm:pl-12">
          <div className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-[#2563EB] via-[#6366F1] to-[#D97706] opacity-55" aria-hidden="true" />

          <div className="space-y-5">
            {filteredSchedule.map((item, i) => {
              const isEven = i % 2 === 0;
              return (
                <Reveal key={item.id} delay={(i % 3 + 1) as 1 | 2 | 3}>
                  <article className="cyber-panel cyber-panel--flat p-5 sm:p-6">
                    <span
                      className={`absolute -left-[30px] sm:-left-[38px] top-8 w-3.5 h-3.5 rounded-full bg-white border-2 ${
                        isEven
                          ? 'border-[#2563EB] shadow-[0_0_0_4px_rgba(37,99,235,0.14)]'
                          : 'border-[#D97706] shadow-[0_0_0_4px_rgba(217,119,6,0.16)]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`mono-label font-bold ${isEven ? 'text-[#2563EB]' : 'text-[#D97706]'}`}>DAY {item.day}</span>
                        {item.time && <span className="chip !text-[9px]"><Clock className="w-3 h-3 text-[#475569]" /> {item.time}</span>}
                      </div>
                      <span className={categoryClass(item.category)}>{item.category}</span>
                    </div>
                    <h3 className="font-['Bricolage_Grotesque'] text-base sm:text-lg font-extrabold text-[#0B0F19] mb-2">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-4">{item.description}</p>
                    {item.location && (
                      <div className="flex items-center gap-2 pt-3 border-t border-[#E2E6EE] mono-label">
                        <MapPin className={`w-3 h-3 ${isEven ? 'text-[#2563EB]' : 'text-[#D97706]'}`} /> {item.location}
                      </div>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>

          {filteredSchedule.length === 0 && (
            <div className="text-center py-16 cyber-panel">
              <p className="mono-label mono-label--hot mb-2">// no matching signals</p>
              <p className="text-sm text-[#475569]">No items found for this selection.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Schedule;
