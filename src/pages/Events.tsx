import React, { useState } from 'react';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  ArrowRight, 
  Check, 
  ExternalLink,
  Filter,
  Bookmark
} from 'lucide-react';
import { EVENTS } from '../data/mockData';

export const Events: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [registeredEvents, setRegisteredEvents] = useState<Record<string, boolean>>({});

  const filterOptions = ['all', 'Workshop', 'Keynote', 'Mini-Challenge', 'Networking'];

  const filteredEvents = EVENTS.filter(
    (ev) => activeFilter === 'all' || ev.category === activeFilter
  );

  const toggleRegister = (id: string) => {
    setRegisteredEvents((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Workshops, Keynotes & Sub-Events</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
          Special Hackathon Events
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          Level up your stack before and during the hackathon. Attend masterclasses led by principal architects, participate in midnight coding jams, and connect with venture capitalists.
        </p>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => setActiveFilter(opt)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                activeFilter === opt
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {opt === 'all' ? 'All Events' : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredEvents.map((ev) => {
          const isRegistered = registeredEvents[ev.id];

          return (
            <div
              key={ev.id}
              className="rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-lg hover:shadow-cyan-500/10"
            >
              <div>
                {/* Image Cover */}
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  
                  {/* Category Pill */}
                  <div className="absolute top-4 left-4">
                    <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-slate-950/80 border border-cyan-500/40 text-cyan-300 backdrop-blur-md">
                      {ev.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-white mb-2.5 group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-400 mb-5 leading-relaxed line-clamp-3">
                    {ev.description}
                  </p>

                  {/* Speaker Details */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 mb-5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
                      {ev.speaker.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{ev.speaker}</div>
                      <div className="text-[11px] text-slate-400">{ev.role}</div>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-2 text-xs text-slate-300 border-t border-slate-800/60 pt-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{ev.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-blue-400" />
                      <span>{ev.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{ev.venue}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-6 pt-0">
                <button
                  onClick={() => toggleRegister(ev.id)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    isRegistered
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                  }`}
                >
                  {isRegistered ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>RSVP Confirmed</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Reserve Free Seat</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
