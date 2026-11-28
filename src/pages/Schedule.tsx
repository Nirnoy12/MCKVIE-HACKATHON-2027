import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Filter, 
  Download
} from 'lucide-react';
import { SCHEDULE_DATA } from '../data/mockData';

export const Schedule: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', 'Ceremony', 'Hacking', 'Mentorship', 'Evaluation', 'Workshop', 'Fun'];

  const filteredSchedule = SCHEDULE_DATA.filter((item) => {
    const matchesDay = selectedDay === 'all' || item.day === selectedDay;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesDay && matchesCategory;
  });

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'Ceremony':
        return 'bg-[#F7A81B]/15 text-[#F7A81B] border-[#F7A81B]/40';
      case 'Hacking':
        return 'bg-[#1B75BC]/15 text-[#1B75BC] border-[#1B75BC]/40';
      case 'Mentorship':
        return 'bg-[#1B75BC]/15 text-[#74B9FF] border-[#1B75BC]/40';
      case 'Evaluation':
        return 'bg-[#F7A81B]/20 text-[#F7A81B] border-[#F7A81B]/50 font-bold';
      case 'Workshop':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';
      case 'Fun':
        return 'bg-pink-500/15 text-pink-400 border-pink-500/40';
      default:
        return 'bg-[#141C2B] text-[#6E7785] border-[#6E7785]/30';
    }
  };

  const downloadScheduleText = () => {
    const content = SCHEDULE_DATA.map(
      (item) => `[Day ${item.day}] ${item.time} | ${item.title}\nCategory: ${item.category} | Venue: ${item.location}\n${item.description}\n`
    ).join('\n---\n\n');

    const element = document.createElement('a');
    const file = new Blob([`MCKVIE HACKATHON 2027 - OFFICIAL 36-HOUR SCHEDULE\nVenue: MCKV Institute of Engineering, Liluah\n\n${content}`], {
      type: 'text/plain',
    });
    element.href = URL.createObjectURL(file);
    element.download = 'MCKVIE_Hackathon_2027_Schedule.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs font-semibold mb-4">
          <Calendar className="w-3.5 h-3.5" />
          <span>36-Hour Hackathon Roadmap</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#F4F6F9] tracking-tight mb-4">
          Event Schedule & Timeline
        </h1>
        <p className="text-[#6E7785] text-sm sm:text-base leading-relaxed">
          From the opening keynote to the final code freeze and valedictory awards ceremony. Plan your milestones and stay ahead of jury rounds.
        </p>

        <div className="mt-6 flex justify-center">
          <button
            onClick={downloadScheduleText}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#141C2B] border border-[#6E7785]/30 hover:border-[#F7A81B] text-[#F4F6F9] transition-colors"
          >
            <Download className="w-4 h-4 text-[#F7A81B]" />
            <span>Download Schedule (.txt)</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-[#141C2B]">
        {/* Day Selector */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#141C2B] border border-[#6E7785]/25">
          {['all', 1, 2, 3].map((dayVal) => (
            <button
              key={dayVal}
              onClick={() => setSelectedDay(dayVal as number | 'all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedDay === dayVal
                  ? 'bg-[#F7A81B] text-[#0D0E12] shadow-md shadow-[#F7A81B]/20'
                  : 'text-[#6E7785] hover:text-[#F4F6F9]'
              }`}
            >
              {dayVal === 'all' ? 'All Days' : `Day ${dayVal} (Mar ${11 + Number(dayVal)})`}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[#6E7785] mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-[#1B75BC]" /> Filter:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1B75BC] text-[#F4F6F9] font-semibold'
                  : 'bg-[#141C2B] text-[#6E7785] hover:text-[#F4F6F9] border border-[#6E7785]/25'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      <div className="relative max-w-4xl mx-auto">
        {/* Continuous center/side line in Cyber Amber to Electric Blue */}
        <div className="absolute left-4 md:left-8 top-3 bottom-3 w-0.5 bg-gradient-to-b from-[#F7A81B] via-[#1B75BC] to-[#F7A81B] opacity-30" />

        <div className="space-y-6">
          {filteredSchedule.map((item) => (
            <div
              key={item.id}
              className="relative pl-12 md:pl-20 group transition-all duration-300"
            >
              {/* Timeline Indicator Dot */}
              <div className="absolute left-2.5 md:left-6.5 top-6 w-3.5 h-3.5 rounded-full bg-[#0D0E12] border-2 border-[#F7A81B] group-hover:scale-125 group-hover:border-[#F4F6F9] transition-transform shadow-lg shadow-[#F7A81B]/50" />

              {/* Event Card in Terminal Dark Navy */}
              <div className="p-6 rounded-2xl bg-[#141C2B]/70 border border-[#6E7785]/25 hover:border-[#F7A81B]/50 transition-all duration-300 backdrop-blur-sm group-hover:bg-[#141C2B]/95 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#F7A81B] bg-[#F7A81B]/10 border border-[#F7A81B]/40 px-2.5 py-1 rounded-md">
                      DAY {item.day}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-mono text-[#F4F6F9] bg-[#0D0E12] border border-[#6E7785]/25 px-2.5 py-1 rounded-md">
                      <Clock className="w-3.5 h-3.5 text-[#6E7785]" />
                      {item.time}
                    </span>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${getCategoryBadge(
                      item.category
                    )}`}
                  >
                    {item.category}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#F4F6F9] mb-2 group-hover:text-[#F7A81B] transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-[#6E7785] leading-relaxed mb-4">
                  {item.description}
                </p>

                <div className="flex items-center gap-2 text-xs text-[#6E7785] pt-3 border-t border-[#6E7785]/20">
                  <MapPin className="w-3.5 h-3.5 text-[#1B75BC]" />
                  <span>{item.location}</span>
                </div>
              </div>
            </div>
          ))}

          {filteredSchedule.length === 0 && (
            <div className="text-center py-16 bg-[#141C2B]/40 rounded-2xl border border-[#6E7785]/25">
              <p className="text-[#6E7785] text-sm">No items found for this selection.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
