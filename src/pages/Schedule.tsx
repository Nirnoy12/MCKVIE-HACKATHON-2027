import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Filter, 
  CheckCircle, 
  Terminal, 
  Award, 
  Coffee, 
  Cpu, 
  Sparkles,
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
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Hacking':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'Mentorship':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Evaluation':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Workshop':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Fun':
        return 'bg-pink-500/10 text-pink-400 border-pink-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-4">
          <Calendar className="w-3.5 h-3.5" />
          <span>36-Hour Hackathon Roadmap</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
          Event Schedule & Timeline
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          From the opening keynote to the final code freeze and valedictory awards ceremony. Plan your milestones and stay ahead of jury rounds.
        </p>

        <div className="mt-6 flex justify-center">
          <button
            onClick={downloadScheduleText}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:border-cyan-500 text-slate-300 hover:text-white transition-colors"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Download Schedule (.txt)</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-800">
        {/* Day Selector */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <button
            onClick={() => setSelectedDay('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDay === 'all'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Days
          </button>
          <button
            onClick={() => setSelectedDay(1)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDay === 1
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Day 1 (Mar 12)
          </button>
          <button
            onClick={() => setSelectedDay(2)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDay === 2
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Day 2 (Mar 13)
          </button>
          <button
            onClick={() => setSelectedDay(3)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedDay === 3
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Day 3 (Mar 14)
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-700 text-white font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      <div className="relative max-w-4xl mx-auto">
        {/* Continuous center/side line */}
        <div className="absolute left-4 md:left-8 top-3 bottom-3 w-0.5 bg-gradient-to-b from-cyan-500 via-blue-500 to-indigo-600 opacity-30" />

        <div className="space-y-6">
          {filteredSchedule.map((item) => (
            <div
              key={item.id}
              className="relative pl-12 md:pl-20 group transition-all duration-300"
            >
              {/* Timeline Indicator Dot */}
              <div className="absolute left-2.5 md:left-6.5 top-6 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-cyan-400 group-hover:scale-125 group-hover:border-white transition-transform shadow-lg shadow-cyan-500/50" />

              {/* Event Card */}
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-cyan-500/40 transition-all duration-300 backdrop-blur-sm group-hover:bg-slate-900/90 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-1 rounded-md">
                      DAY {item.day}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-mono text-slate-300 bg-slate-800 px-2.5 py-1 rounded-md">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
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

                <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  {item.description}
                </p>

                <div className="flex items-center gap-2 text-xs text-slate-400 pt-3 border-t border-slate-800/60">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{item.location}</span>
                </div>
              </div>
            </div>
          ))}

          {filteredSchedule.length === 0 && (
            <div className="text-center py-16 bg-slate-900/30 rounded-2xl border border-slate-800">
              <p className="text-slate-400 text-sm">No items found for this selection.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
