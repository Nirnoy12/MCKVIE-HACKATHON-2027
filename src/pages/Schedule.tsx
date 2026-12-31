import React, { useState } from 'react';
import { Calendar, Filter, Download, Radio } from 'lucide-react';
import { SCHEDULE_DATA } from '../data/mockData';
import { SectionHeading } from '../components/SectionHeading';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { ASSETS } from '../assets';

const categories = ['all', 'Ceremony', 'Hacking', 'Mentorship', 'Evaluation', 'Workshop', 'Fun'];
const DAY_LABELS: Record<number, string> = {
  0: 'Day 0 · Pre-Hackathon',
  1: 'Day 1 · Mar 13',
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
                {day === 'all' ? 'All days' : DAY_LABELS[day]}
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
        <ScheduleTimeline items={filteredSchedule} dayLabels={DAY_LABELS} />

        {filteredSchedule.length === 0 && (
          <div className="text-center py-16 cyber-panel">
            <p className="mono-label mono-label--hot mb-2">// no matching signals</p>
            <p className="text-sm text-[#475569]">No items found for this selection.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;
