import React, { useState } from 'react';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  MapPin, 
  Check, 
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B75BC]/15 border border-[#1B75BC]/40 text-[#1B75BC] text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Workshops, Keynotes & Sub-Events</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#F4F6F9] tracking-tight mb-4">
          Special Hackathon Events
        </h1>
        <p className="text-[#6E7785] text-sm sm:text-base leading-relaxed">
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
                  ? 'bg-[#F7A81B] text-[#0D0E12] font-bold shadow-lg shadow-[#F7A81B]/20'
                  : 'bg-[#141C2B] border border-[#6E7785]/30 text-[#6E7785] hover:text-[#F4F6F9] hover:border-[#F7A81B]/40'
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
              className="rounded-2xl bg-[#141C2B]/70 border border-[#6E7785]/25 hover:border-[#F7A81B]/50 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-lg hover:shadow-[#F7A81B]/10"
            >
              <div>
                {/* Image Cover */}
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141C2B] via-[#141C2B]/40 to-transparent" />
                  
                  {/* Category Pill */}
                  <div className="absolute top-4 left-4">
                    <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-[#0D0E12]/90 border border-[#F7A81B]/50 text-[#F7A81B] backdrop-blur-md">
                      {ev.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#F4F6F9] mb-2.5 group-hover:text-[#F7A81B] transition-colors line-clamp-2">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-[#6E7785] mb-5 leading-relaxed line-clamp-3">
                    {ev.description}
                  </p>

                  {/* Speaker Details */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0D0E12] border border-[#6E7785]/25 mb-5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#F7A81B] to-[#1B75BC] flex items-center justify-center text-[#0D0E12] text-xs font-bold">
                      {ev.speaker.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#F4F6F9]">{ev.speaker}</div>
                      <div className="text-[11px] text-[#6E7785]">{ev.role}</div>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-2 text-xs text-[#F4F6F9] border-t border-[#6E7785]/20 pt-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#F7A81B]" />
                      <span>{ev.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#1B75BC]" />
                      <span>{ev.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#F7A81B]" />
                      <span className="text-[#6E7785]">{ev.venue}</span>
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
                      ? 'bg-[#1B75BC]/20 text-[#74B9FF] border border-[#1B75BC]/50'
                      : 'bg-[#F7A81B] hover:bg-[#E09614] text-[#0D0E12] shadow-md shadow-[#F7A81B]/20'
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
