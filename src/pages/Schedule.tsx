import React, { useState } from 'react';
import { ScheduleItem } from '../types';
import { ASSETS } from '../assets';
import { SectionHeading } from '../components/SectionHeading';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { downloadSchedulePdf } from '../utils/schedulePdf';
import './Schedule.css';

const categories = ['all', 'Ceremony', 'Hacking', 'Evaluation', 'Fun'];

/** Main Hackathon Day — 13 March. Scoped to the schedule page so other pages keep their own timeline. */
const MAIN_HACKATHON_DAY: ScheduleItem[] = [
  {
    id: 'md-1',
    time: '8:30 AM',
    title: 'Registration & Check-in',
    description: 'Complete registration and get ready for the event.',
    category: 'Ceremony',
  },
  {
    id: 'md-2',
    time: '9:00 AM',
    title: 'Hackathon Begins!',
    description: 'Teams begin working on their selected problem statements.',
    category: 'Hacking',
  },
  {
    id: 'md-3',
    time: '10:00 AM',
    title: 'Breakfast Break',
    description: 'Breakfast and networking with fellow participants.',
    category: 'Fun',
  },
  {
    id: 'md-4',
    time: '1:00 PM',
    title: 'Lunch Break',
    description: 'Enjoy lunch and take time to recharge.',
    category: 'Fun',
  },
  {
    id: 'md-5',
    time: '5:00 PM',
    title: 'Final Submission Deadline',
    description: 'Submit your projects through the online portal.',
    category: 'Evaluation',
  },
  {
    id: 'md-6',
    time: '5:30 PM',
    title: 'Project Presentations',
    description: 'Teams showcase their projects to the judges.',
    category: 'Evaluation',
  },
  {
    id: 'md-7',
    time: '6:00 PM',
    title: 'Evening Snack',
    description: 'Snack break alongside judge discussions.',
    category: 'Fun',
  },
  {
    id: 'md-8',
    time: '6:30 PM',
    title: 'Results & Closing Ceremony',
    description: 'Winner announcements, prize distribution, and closing ceremony.',
    category: 'Ceremony',
  },
];

export const Schedule: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredSchedule = MAIN_HACKATHON_DAY.filter(
    (item) => selectedCategory === 'all' || item.category === selectedCategory
  );

  return (
    <div className="schedule-section relative min-h-screen overflow-hidden pt-28 pb-20">
      <div className="container-x relative-z">
        <SectionHeading
          index="06"
          label="Event timeline"
          title={<>The <span>12 Hour Roadmap</span></>}
          description="From registration and check-in at 8:30 AM to the results & closing ceremony at 6:30 PM."
          center
        />

        <div className="schedule-download-wrap">
          <button
            type="button"
            onClick={() => downloadSchedulePdf(MAIN_HACKATHON_DAY)}
            className="schedule-download"
            aria-label="Download complete event schedule as a PDF"
          >
            <img
              src={ASSETS.downloadPdfBanner}
              alt="Download PDF - MCKVIE Hackathon 2K27 schedule"
              loading="eager"
            />
          </button>
        </div>

        {/* Filters */}
        <div className="schedule-filters">
          <span className="mono-label mr-1 flex items-center gap-1.5">Track:</span>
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

        {/* Timeline */}
        <ScheduleTimeline items={filteredSchedule} spanLabel="13 March" />

        {filteredSchedule.length === 0 && (
          <div className="text-center py-16 cyber-panel">
            <p className="mono-label mono-label--hot mb-2">No matches</p>
            <p className="text-sm text-[#475569]">No items found for this selection.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Schedule;
