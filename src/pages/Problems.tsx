import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Info,
  Layers,
  MoreHorizontal,
  Search,
  X,
} from 'lucide-react';

/** Realistic 3D-shaded physical/glassmorphic SVG emblems for each problem statement. */
const ProblemMark: React.FC<{ id: string; className?: string }> = ({ id, className = 'w-7 h-7' }) => {
  if (id === 'ps-1') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pm1-a" x1="4" y1="5" x2="15" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="pm1-b" x1="17" y1="17" x2="28" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <path d="M14 10h4.5a3 3 0 0 1 3 3v4" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9.5 15v4a3 3 0 0 0 3 3H17" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="4.5" y="6" width="10" height="9" rx="2.2" fill="url(#pm1-a)" stroke="#FFFFFF" strokeWidth="0.8" />
        <rect x="17.5" y="17" width="10" height="9" rx="2.2" fill="url(#pm1-b)" stroke="#BAE6FD" strokeWidth="0.8" />
        <path d="M7 9h5" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'ps-2') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pm2-g" x1="5" y1="5" x2="27" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <rect x="5" y="5" width="9.5" height="9.5" rx="2.2" fill="url(#pm2-g)" stroke="#FEF9C3" strokeWidth="0.8" />
        <rect x="17.5" y="5" width="9.5" height="9.5" rx="2.2" fill="url(#pm2-g)" stroke="#FEF9C3" strokeWidth="0.8" />
        <rect x="5" y="17.5" width="9.5" height="9.5" rx="2.2" fill="url(#pm2-g)" stroke="#FEF9C3" strokeWidth="0.8" />
        <circle cx="22.25" cy="22.25" r="4.8" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.2" />
        <path d="M20.4 22.25h3.7M22.25 20.4v3.7" stroke="#FCD34D" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'ps-3') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pm3-t" x1="5" y1="6" x2="27" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <path d="M10.5 9h7l5 7-5 7h-7" stroke="#14B8A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="9" r="3.4" fill="url(#pm3-t)" stroke="#FFFFFF" strokeWidth="0.9" />
        <circle cx="23" cy="16" r="3.8" fill="#0F172A" stroke="#5EEAD4" strokeWidth="1.2" />
        <circle cx="9" cy="23" r="3.4" fill="url(#pm3-t)" stroke="#FFFFFF" strokeWidth="0.9" />
      </svg>
    );
  }
  if (id === 'ps-4') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pm4-i" x1="6" y1="7" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A5B4FC" />
            <stop offset="100%" stopColor="#3730A3" />
          </linearGradient>
        </defs>
        <rect x="6" y="16" width="4.8" height="10" rx="1.4" fill="url(#pm4-i)" stroke="#E0E7FF" strokeWidth="0.7" />
        <rect x="13.6" y="7" width="4.8" height="19" rx="1.4" fill="url(#pm4-i)" stroke="#FFFFFF" strokeWidth="0.8" />
        <rect x="21.2" y="12" width="4.8" height="14" rx="1.4" fill="url(#pm4-i)" stroke="#E0E7FF" strokeWidth="0.7" />
        <path d="M4.5 26.5h23" stroke="#312E81" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'ps-5') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pm5-c" x1="5" y1="6" x2="27" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#BFDBFE" />
          </linearGradient>
        </defs>
        <rect x="5" y="7.5" width="22" height="19" rx="3" fill="url(#pm5-c)" stroke="#2563EB" strokeWidth="1" />
        <path d="M5 10.5A3 3 0 0 1 8 7.5h16a3 3 0 0 1 3 3V13H5v-2.5Z" fill="#1D4ED8" />
        <path d="M11 4.8v4.2M21 4.8v4.2" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <rect x="9.5" y="16.5" width="4.5" height="4" rx="1" fill="#2563EB" />
        <rect x="18" y="16.5" width="4.5" height="4" rx="1" fill="#93C5FD" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pm6-p" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <polygon points="16,4 27,10.2 27,21.8 16,28 5,21.8 5,10.2" fill="url(#pm6-p)" stroke="#B45309" strokeWidth="0.9" strokeLinejoin="round" />
      <polygon points="16,4 27,10.2 16,16 5,10.2" fill="#FFFFFF" fillOpacity="0.45" />
      <circle cx="16" cy="16" r="3.4" fill="#0F172A" stroke="#FEF08A" strokeWidth="1" />
    </svg>
  );
};

gsap.registerPlugin(ScrollTrigger);

interface RequirementGroup {
  heading: string;
  points: string[];
}

type CategoryId = 'all' | 'ai' | 'campus' | 'data' | 'open';

interface ProblemStatement {
  id: string;
  code: string;
  index: string;
  title: string;
  tag: string;
  category: Exclude<CategoryId, 'all'>;
  summary: string;
  description: string[];
  requirements: RequirementGroup[];
  bonusFeatures: string[];
  constraints: string[];
  exampleUseCases: string[];
  accent: {
    bar: string;
    surface: string;
    badge: string;
    codeText: string;
    dot: string;
    medallionBg: string;
    medallionRing: string;
    iconColor: string;
    hoverBorder: string;
    tick: string;
    btnHover: string;
  };
}

/**
 * PLACEHOLDER DATA — Replace these 6 entries once the official
 * MCKVIE Hackathon 2K27 problem statements are finalized.
 */
const PROBLEM_STATEMENTS: ProblemStatement[] = [
  {
    id: 'ps-1',
    code: 'PS 1',
    index: '01',
    title: 'Placeholder Problem Statement Title One',
    tag: 'AI & Automation',
    category: 'ai',
    summary:
      'Placeholder summary describing a practical challenge to streamline a repetitive workflow using intelligent web tooling.',
    description: [
      'Placeholder content: Organizations and student communities frequently face fragmented manual workflows that slow down coordination and introduce avoidable inconsistencies.',
      'Your task is to design and build a working prototype that automates the core process end-to-end. Final official problem statement text will replace this placeholder once released.',
    ],
    requirements: [
      {
        heading: '1. User Input Options',
        points: [
          'Allow users to enter structured data through a clean form interface, or',
          'Support uploading a sample document/CSV file for quick processing.',
        ],
      },
      {
        heading: '2. Core Processing & Categorization',
        points: [
          'Validate incoming inputs and organize records into clear, filterable categories.',
          'Provide sensible default rules or templates out of the box.',
        ],
      },
      {
        heading: '3. Live Preview Mode',
        points: [
          'Display a real-time preview of the processed output before the user confirms or exports it.',
        ],
      },
      {
        heading: '4. Export & Sharing Options',
        points: [
          'Allow users to download the generated result in a standard portable format (e.g., PDF or JSON/CSV).',
          'Maintain clean formatting and consistency across exported outputs.',
        ],
      },
    ],
    bonusFeatures: [
      'Allow users to customize rules or templates for reuse.',
      'Persist previously created entries or history locally or in a database.',
      'Add role-based collaboration or shareable read-only links.',
    ],
    constraints: [
      'The application must be accessible via a modern web browser.',
      'Core functionality must work cleanly without requiring paid third-party APIs.',
      'Clean UX/UI is encouraged, with primary emphasis on reliability and correctness.',
    ],
    exampleUseCases: [
      'A student team uploads raw event notes and exports a standardized summary sheet.',
      'A coordinator reviews categorized entries and shares a formatted report with faculty.',
      'A user edits details in real time and downloads a ready-to-submit PDF.',
    ],
    accent: {
      bar: 'from-[#0F172A] via-[#2563EB] to-[#38BDF8]',
      surface: 'bg-[linear-gradient(155deg,#F2F7FF_0%,#FFFFFF_46%,#FFFFFF_100%)]',
      badge: 'border-[#2563EB]/25 bg-[#EFF6FF] text-[#1D4ED8]',
      codeText: 'text-[#2563EB]',
      dot: 'bg-[#2563EB]',
      medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 65%, #DBEAFE 100%)',
      medallionRing: 'ring-[#2563EB]/15',
      iconColor: 'text-[#2563EB]',
      hoverBorder: 'hover:border-[#2563EB]/45',
      tick: 'border-[#2563EB]/45',
      btnHover: 'hover:border-[#2563EB] hover:bg-[#2563EB]',
    },
  },
  {
    id: 'ps-2',
    code: 'PS 2',
    index: '02',
    title: 'Placeholder Problem Statement Title Two',
    tag: 'Campus Tech',
    category: 'campus',
    summary:
      'Placeholder summary for a smart campus portal helping students discover, track, and manage academic or club resources.',
    description: [
      'Placeholder content: Important campus announcements, opportunities, and resources are often scattered across emails, chat groups, and notice boards.',
      'Build a centralized platform where users can easily search, track deadlines, and stay organized. Official details will be updated here once finalized.',
    ],
    requirements: [
      {
        heading: '1. Search & Discovery',
        points: [
          'Provide fast keyword search across listings with clear status badges.',
          'Add filters by category, deadline, or eligibility criteria.',
        ],
      },
      {
        heading: '2. Personal Tracking Dashboard',
        points: [
          'Let users bookmark relevant items and track progress across simple states (Saved, Applied, Completed).',
        ],
      },
      {
        heading: '3. Reminders & Notifications',
        points: [
          'Highlight upcoming deadlines clearly on the dashboard with visual urgency cues.',
        ],
      },
      {
        heading: '4. Admin / Update Flow',
        points: [
          'Include a lightweight view to add, edit, or archive listings with instant UI updates.',
        ],
      },
    ],
    bonusFeatures: [
      'Smart recommendation badges based on user-selected interests.',
      'Calendar export (.ics) for upcoming deadlines.',
      'Dark/light accessibility options or keyboard shortcuts.',
    ],
    constraints: [
      'Must run smoothly on both desktop and mobile browsers.',
      'Use mock or open sample datasets if no live institutional API is provided.',
      'Focus on clear navigation and accurate state transitions.',
    ],
    exampleUseCases: [
      'A student filters active opportunities matching their department and saves deadlines.',
      'A club coordinator publishes a new listing and updates its status after review.',
      'A participant checks their weekly dashboard for upcoming submissions.',
    ],
    accent: {
      bar: 'from-[#92400E] via-[#D97706] to-[#F59E0B]',
      surface: 'bg-[linear-gradient(155deg,#FFFBF0_0%,#FFFFFF_46%,#FFFFFF_100%)]',
      badge: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
      codeText: 'text-[#D97706]',
      dot: 'bg-[#D97706]',
      medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 65%, #FEF3C7 100%)',
      medallionRing: 'ring-[#D97706]/15',
      iconColor: 'text-[#D97706]',
      hoverBorder: 'hover:border-[#D97706]/45',
      tick: 'border-[#D97706]/45',
      btnHover: 'hover:border-[#D97706] hover:bg-[#D97706]',
    },
  },
  {
    id: 'ps-3',
    code: 'PS 3',
    index: '03',
    title: 'Placeholder Problem Statement Title Three',
    tag: 'Portal & Systems',
    category: 'campus',
    summary:
      'Placeholder summary for a transparent issue-reporting and resolution portal tailored for institutions or communities.',
    description: [
      'Placeholder content: Reporting issues and tracking their resolution status is often opaque, leading to delayed follow-ups and duplicated submissions.',
      'Design a structured portal that lets users submit reports, track ticket progress, and helps moderators resolve items efficiently. Replace with final PS 3 text later.',
    ],
    requirements: [
      {
        heading: '1. Issue Submission Form',
        points: [
          'Capture title, category, priority, description, and optional attachment metadata.',
          'Generate a unique tracking ID upon successful submission.',
        ],
      },
      {
        heading: '2. Status Tracking Timeline',
        points: [
          'Display clear stages (Submitted, In Review, In Progress, Resolved) for every ticket.',
        ],
      },
      {
        heading: '3. Moderator / Review Panel',
        points: [
          'Provide filtering, status updates, and short resolution notes from a review dashboard.',
        ],
      },
      {
        heading: '4. Analytics Summary',
        points: [
          'Show basic metrics such as total open tickets, resolved count, and category breakdown.',
        ],
      },
    ],
    bonusFeatures: [
      'Duplicate-issue warning based on similar titles.',
      'Anonymous submission toggle with private tracking code.',
      'Exportable summary log for periodic review meetings.',
    ],
    constraints: [
      'Must be accessible via web browser without complex local setup.',
      'Ensure clean separation between submitter and reviewer actions.',
      'Data persistence can use local storage, SQLite, or a free-tier backend.',
    ],
    exampleUseCases: [
      'A student logs a lab equipment issue and tracks it until marked resolved.',
      'A moderator filters high-priority tickets and posts an update note.',
      'An administrator reviews the monthly category breakdown chart.',
    ],
    accent: {
      bar: 'from-[#115E59] via-[#0D9488] to-[#2DD4BF]',
      surface: 'bg-[linear-gradient(155deg,#F2FDFA_0%,#FFFFFF_46%,#FFFFFF_100%)]',
      badge: 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]',
      codeText: 'text-[#0D9488]',
      dot: 'bg-[#0D9488]',
      medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDFA 65%, #CCFBF1 100%)',
      medallionRing: 'ring-[#0D9488]/15',
      iconColor: 'text-[#0D9488]',
      hoverBorder: 'hover:border-[#0D9488]/45',
      tick: 'border-[#0D9488]/45',
      btnHover: 'hover:border-[#0D9488] hover:bg-[#0D9488]',
    },
  },
  {
    id: 'ps-4',
    code: 'PS 4',
    index: '04',
    title: 'Placeholder Problem Statement Title Four',
    tag: 'Data & Evaluation',
    category: 'data',
    summary:
      'Placeholder summary for an intelligent scoring, feedback, or appraisal dashboard that turns raw inputs into clear insights.',
    description: [
      'Placeholder content: Evaluating submissions or performance metrics across spreadsheets is slow, subjective, and hard to audit consistently.',
      'Create a structured web tool that calculates scores transparently, surfaces actionable insights, and generates concise reports. Official PS 4 details coming soon.',
    ],
    requirements: [
      {
        heading: '1. Weighted Criteria Configuration',
        points: [
          'Define customizable evaluation criteria with percentage weights that sum cleanly.',
        ],
      },
      {
        heading: '2. Structured Input & Scoring',
        points: [
          'Allow reviewers to submit scores and short comments per criterion.',
          'Validate input ranges and prevent accidental incomplete submissions.',
        ],
      },
      {
        heading: '3. Automated Summary & Ranking',
        points: [
          'Compute weighted totals automatically and show clean visual comparisons.',
        ],
      },
      {
        heading: '4. Report Generation',
        points: [
          'Present a printable or downloadable summary sheet for each evaluated record.',
        ],
      },
    ],
    bonusFeatures: [
      'Multi-reviewer score aggregation and variance indicators.',
      'Historical trend comparison across multiple cycles.',
      'CSV import/export for batch records.',
    ],
    constraints: [
      'Must work directly in the browser with responsive layout.',
      'All scoring formulas must be deterministic and transparently displayed.',
      'No paid external analytics services required.',
    ],
    exampleUseCases: [
      'A panel scores project entries using predefined rubric weights.',
      'A coordinator exports a normalized summary report after evaluation.',
      'A user inspects criterion-level feedback to spot improvement areas.',
    ],
    accent: {
      bar: 'from-[#312E81] via-[#4F46E5] to-[#818CF8]',
      surface: 'bg-[linear-gradient(155deg,#F3F4FF_0%,#FFFFFF_46%,#FFFFFF_100%)]',
      badge: 'border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA]',
      codeText: 'text-[#4F46E5]',
      dot: 'bg-[#4F46E5]',
      medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #EEF2FF 65%, #E0E7FF 100%)',
      medallionRing: 'ring-[#4F46E5]/15',
      iconColor: 'text-[#4F46E5]',
      hoverBorder: 'hover:border-[#4F46E5]/45',
      tick: 'border-[#4F46E5]/45',
      btnHover: 'hover:border-[#4F46E5] hover:bg-[#4F46E5]',
    },
  },
  {
    id: 'ps-5',
    code: 'PS 5',
    index: '05',
    title: 'Placeholder Problem Statement Title Five',
    tag: 'Events & Reports',
    category: 'data',
    summary:
      'Placeholder summary for a smart event planning, attendance tracking, and post-event report generator platform.',
    description: [
      'Placeholder content: Organizing technical workshops and college events involves juggling registrations, schedules, check-ins, and post-event documentation.',
      'Develop a unified workspace to manage an event lifecycle from announcement to final summary report. This text is a placeholder until the final PS is published.',
    ],
    requirements: [
      {
        heading: '1. Event Creation & Listing',
        points: [
          'Support creating events with title, date, venue, capacity, and organizer tags.',
        ],
      },
      {
        heading: '2. Registration & Check-in View',
        points: [
          'Track participant entries and toggle check-in status easily during the event.',
        ],
      },
      {
        heading: '3. Schedule & Resource Attachment',
        points: [
          'Display session timelines and links to slides, posters, or reference docs.',
        ],
      },
      {
        heading: '4. Post-Event Report Builder',
        points: [
          'Compile attendance counts, highlights, and key metrics into a clean exportable report.',
        ],
      },
    ],
    bonusFeatures: [
      'QR-code mock check-in flow for rapid entry.',
      'Feedback rating summary cards after event completion.',
      'Certificate preview template populated with participant names.',
    ],
    constraints: [
      'Accessible on desktop and mobile browsers for on-site coordinators.',
      'Keep workflows lightweight and fast to operate during live events.',
      'Avoid dependency on paid messaging or storage providers.',
    ],
    exampleUseCases: [
      'A student chapter schedules a workshop and tracks live check-ins.',
      'An organizer compiles a polished post-event PDF report in minutes.',
      'Attendees browse upcoming sessions and save event details.',
    ],
    accent: {
      bar: 'from-[#0F172A] via-[#2563EB] to-[#38BDF8]',
      surface: 'bg-[linear-gradient(155deg,#F2F7FF_0%,#FFFFFF_46%,#FFFFFF_100%)]',
      badge: 'border-[#2563EB]/25 bg-[#EFF6FF] text-[#1D4ED8]',
      codeText: 'text-[#2563EB]',
      dot: 'bg-[#2563EB]',
      medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 65%, #DBEAFE 100%)',
      medallionRing: 'ring-[#2563EB]/15',
      iconColor: 'text-[#2563EB]',
      hoverBorder: 'hover:border-[#2563EB]/45',
      tick: 'border-[#2563EB]/45',
      btnHover: 'hover:border-[#2563EB] hover:bg-[#2563EB]',
    },
  },
  {
    id: 'ps-6',
    code: 'PS 6',
    index: '06',
    title: 'Placeholder Problem Statement Title Six',
    tag: 'Open Innovation',
    category: 'open',
    summary:
      'Placeholder summary for an open-ended challenge inviting creative AI, web, or sustainability prototypes.',
    description: [
      'Placeholder content: Real-world bottlenecks often span multiple domains and reward unconventional, thoughtfully engineered solutions.',
      'This placeholder slot represents the sixth problem statement for MCKVIE Hackathon 2K27. Replace with the final approved brief and rubric before launch.',
    ],
    requirements: [
      {
        heading: '1. Clear Problem Framing',
        points: [
          'Define the target user group, core pain point, and measurable impact of your solution.',
        ],
      },
      {
        heading: '2. Working Interactive Prototype',
        points: [
          'Demonstrate the primary user journey end-to-end with realistic sample data.',
        ],
      },
      {
        heading: '3. Architecture & Technical Clarity',
        points: [
          'Document how the frontend, data flow, and any AI/automation layers fit together.',
        ],
      },
      {
        heading: '4. Demo & Pitch Readiness',
        points: [
          'Prepare a concise walkthrough covering problem, approach, key features, and next steps.',
        ],
      },
    ],
    bonusFeatures: [
      'Deployed live link accessible to judges from any device.',
      'Graceful error states, empty states, and responsive mobile support.',
      'Clear roadmap for scaling beyond the hackathon prototype.',
    ],
    constraints: [
      'All core code must be created during the hackathon window.',
      'Open-source libraries and sample datasets are permitted with proper attribution.',
      'Prioritize working functionality over static mockups.',
    ],
    exampleUseCases: [
      'A team builds an accessible assistive web app with sample user scenarios.',
      'A squad creates a lightweight local sustainability tracker for campus use.',
      'Developers ship an AI-assisted study or productivity companion prototype.',
    ],
    accent: {
      bar: 'from-[#92400E] via-[#D97706] to-[#F59E0B]',
      surface: 'bg-[linear-gradient(155deg,#FFFBF0_0%,#FFFFFF_46%,#FFFFFF_100%)]',
      badge: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
      codeText: 'text-[#D97706]',
      dot: 'bg-[#D97706]',
      medallionBg: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 65%, #FEF3C7 100%)',
      medallionRing: 'ring-[#D97706]/15',
      iconColor: 'text-[#D97706]',
      hoverBorder: 'hover:border-[#D97706]/45',
      tick: 'border-[#D97706]/45',
      btnHover: 'hover:border-[#D97706] hover:bg-[#D97706]',
    },
  },
];

const CATEGORY_TABS: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All (6)' },
  { id: 'ai', label: 'AI & Automation' },
  { id: 'campus', label: 'Campus & Portal' },
  { id: 'data', label: 'Data & Events' },
  { id: 'open', label: 'Open Innovation' },
];

const MODAL_SECTIONS = [
  { id: 'ps-sec-brief', label: 'Brief' },
  { id: 'ps-sec-reqs', label: 'Requirements' },
  { id: 'ps-sec-bonus', label: 'Bonus' },
  { id: 'ps-sec-constraints', label: 'Constraints' },
  { id: 'ps-sec-cases', label: 'Use Cases' },
];

const IS_FINE_POINTER = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const handleCardSpot = (e: React.MouseEvent<HTMLElement>) => {
  if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const addRipple = (e: React.MouseEvent<HTMLElement>, tone: 'light' | 'dark' = 'dark') => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2.2;
  const span = document.createElement('span');
  Object.assign(span.style, {
    position: 'absolute',
    left: `${e.clientX - rect.left - size / 2}px`,
    top: `${e.clientY - rect.top - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '9999px',
    background: tone === 'light' ? 'rgba(37, 99, 235, 0.14)' : 'rgba(255, 255, 255, 0.34)',
    pointerEvents: 'none',
    transform: 'scale(0)',
    opacity: '1',
    zIndex: '0',
    transition: 'transform 0.72s cubic-bezier(0.16,1,0.3,1), opacity 0.72s ease-out',
  } as CSSStyleDeclaration);
  if (window.getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.overflow = 'hidden';
  el.appendChild(span);
  requestAnimationFrame(() => {
    span.style.transform = 'scale(1)';
    span.style.opacity = '0';
  });
  window.setTimeout(() => span.remove(), 760);
};

const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({
  children,
  strength = 10,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !IS_FINE_POINTER() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.48, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.48, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      x(((e.clientX - (r.left + r.width / 2)) / r.width) * strength);
      y(((e.clientY - (r.top + r.height / 2)) / r.height) * strength);
    };
    const onLeave = () => {
      x(0);
      y(0);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  );
};

/** Velocity Tilt — subtle 3D optical tilt for desktop hover pointers only. */
const TiltPanel: React.FC<{ children: React.ReactNode; className?: string; max?: number }> = ({
  children,
  className = '',
  max = 5,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !IS_FINE_POINTER() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(el, { transformPerspective: 850 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.55, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.55, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * max);
      ry(px * max);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {children}
    </div>
  );
};

/** Button to Progress + Loading Shimmer for redirect buttons. */
const ProgressLink: React.FC<{
  to: string;
  className?: string;
  tone?: 'light' | 'dark';
  children: React.ReactNode;
}> = ({ to, className = '', tone = 'light', children }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const fillRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (loading) return;
    addRipple(e, tone);
    setLoading(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !fillRef.current) {
      navigate(to);
      return;
    }
    if (lineRef.current) {
      gsap.fromTo(lineRef.current, { width: '0%' }, { width: '100%', duration: 0.68, ease: 'power2.inOut' });
    }
    gsap.fromTo(
      fillRef.current,
      { width: '0%' },
      { width: '100%', duration: 0.68, ease: 'power2.inOut', onComplete: () => navigate(to) }
    );
  };

  return (
    <button type="button" onClick={handleClick} className={`shimmer-btn toggle-squash relative overflow-hidden ${className}`}>
      <span
        ref={fillRef}
        className={`absolute inset-y-0 left-0 z-[1] ${tone === 'dark' ? 'bg-white/15' : 'bg-[#2563EB]/12'}`}
        style={{ width: 0 }}
        aria-hidden="true"
      />
      <span
        ref={lineRef}
        className={`absolute bottom-0 left-0 h-[2px] z-[2] ${tone === 'dark' ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'}`}
        style={{ width: 0 }}
        aria-hidden="true"
      />
      <span className="relative z-[3] inline-flex items-center justify-center gap-2">
        {loading ? (
          <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />
        ) : (
          children
        )}
      </span>
    </button>
  );
};

/** Left-to-right GPU clip-path ink reveal for the hero heading. */
const SweepHeading: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const inkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ink = inkRef.current;
    if (!ink || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tween = gsap.fromTo(
      ink,
      { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 1.0, ease: 'power2.out', clearProps: 'clipPath' }
    );
    return () => {
      tween.kill();
    };
  }, []);

  return (
    <span className={`relative inline-block ${className}`}>
      <span aria-hidden="true" className="text-[#CBD5E1]">
        {children}
      </span>
      <span ref={inkRef} className="absolute inset-0 text-[#0B0F19]">
        {children}
      </span>
    </span>
  );
};

export const Problems: React.FC = () => {
  const [selected, setSelected] = useState<ProblemStatement | null>(null);
  const [category, setCategory] = useState<CategoryId>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);
  const [copiedSpec, setCopiedSpec] = useState(false);
  const [modalProgress, setModalProgress] = useState(0);

  const listRef = useRef<HTMLDivElement>(null);
  const spineProgressRef = useRef<HTMLDivElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const tabPillRef = useRef<HTMLSpanElement>(null);
  const modalScrollRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredStatements = PROBLEM_STATEMENTS.filter((ps) => {
    const matchesCategory = category === 'all' || ps.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      ps.code,
      ps.title,
      ps.tag,
      ps.summary,
      ...ps.description,
      ...ps.requirements.flatMap((r) => [r.heading, ...r.points]),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  // Focus expanding search input smoothly when opened.
  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 160);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

  // Close origin-aware card menu on outside pointer down.
  useEffect(() => {
    if (!openMenuId) return;
    const onOutside = () => setOpenMenuId(null);
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, [openMenuId]);

  const handleQuickCopy = async (ps: ProblemStatement) => {
    const text = `${ps.code} — ${ps.title} (${ps.tag})\n${ps.summary}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCardId(ps.id);
      window.setTimeout(() => setCopiedCardId(null), 1600);
    } catch {
      setCopiedCardId(null);
    }
    setOpenMenuId(null);
  };

  const selectedIdx = selected
    ? PROBLEM_STATEMENTS.findIndex((p) => p.id === selected.id)
    : -1;
  const prevPs = selectedIdx > 0 ? PROBLEM_STATEMENTS[selectedIdx - 1] : null;
  const nextPs =
    selectedIdx >= 0 && selectedIdx < PROBLEM_STATEMENTS.length - 1
      ? PROBLEM_STATEMENTS[selectedIdx + 1]
      : null;

  // Tab Pill Glide — smoothly slides the Obsidian pill under active filter tab.
  useLayoutEffect(() => {
    const bar = tabBarRef.current;
    const pill = tabPillRef.current;
    if (!bar || !pill) return;
    const syncPill = () => {
      const activeBtn = bar.querySelector<HTMLButtonElement>(`[data-cat="${category}"]`);
      if (!activeBtn) return;
      pill.style.width = `${activeBtn.offsetWidth}px`;
      pill.style.height = `${activeBtn.offsetHeight}px`;
      pill.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
    };
    syncPill();
    window.addEventListener('resize', syncPill);
    return () => window.removeEventListener('resize', syncPill);
  }, [category]);

  // Bidirectional Scroll-Down & Scroll-Up GPU reveal + live spine scrub (zero blur filters).
  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-ps-card]'));
    if (!cards.length) return;

    const ctx = gsap.context(() => {
      cards.forEach((card) => {
        const bar = card.querySelector<HTMLElement>('[data-ps-bar]');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            end: 'bottom 8%',
            toggleActions: 'play reverse play reverse',
          },
        });
        tl.fromTo(
          card,
          { y: 28, scale: 0.985, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power3.out' }
        );
        if (bar) {
          tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.68, ease: 'power2.out' }, '-=0.52');
        }
      });

      if (spineProgressRef.current) {
        gsap.fromTo(
          spineProgressRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: list,
              start: 'top 78%',
              end: 'bottom 55%',
              scrub: 0.5,
            },
          }
        );
      }
    }, list);
    return () => ctx.revert();
  }, [category, normalizedQuery]);

  // Lock body scroll, keyboard shortcuts (Esc / ← / →), and reset modal scroll progress.
  useEffect(() => {
    if (!selected) return;
    setModalProgress(0);
    setCopiedSpec(false);
    if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
      if (e.key === 'ArrowRight' && nextPs) setSelected(nextPs);
      if (e.key === 'ArrowLeft' && prevPs) setSelected(prevPs);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, prevPs, nextPs]);

  const handleModalScroll = () => {
    const el = modalScrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setModalProgress(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 100);
  };

  const jumpToModalSection = (id: string) => {
    const target = modalScrollRef.current?.querySelector<HTMLElement>(`#${id}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopySpec = async () => {
    if (!selected) return;
    const text = [
      `${selected.code} — ${selected.title} (${selected.tag})`,
      '',
      'Problem Statement:',
      ...selected.description,
      '',
      'Requirements & Features:',
      ...selected.requirements.flatMap((r) => [r.heading, ...r.points.map((p) => `  - ${p}`)]),
      '',
      'Bonus Features:',
      ...selected.bonusFeatures.map((b) => `- ${b}`),
      '',
      'Constraints:',
      ...selected.constraints.map((c) => `- ${c}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSpec(true);
      window.setTimeout(() => setCopiedSpec(false), 1800);
    } catch {
      setCopiedSpec(false);
    }
  };

  return (
    <div
      className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-[#F8F9FB] via-[#F1F3F7] to-[#F8F9FB] pt-24 sm:pt-28 pb-20 text-[#0B0F19]"
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
    >
      {/* Lightweight architectural grid + static radial wash (zero GPU blur cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] z-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 46% 52% at 12% 16%, rgba(37,99,235,0.08), transparent 70%), radial-gradient(ellipse 44% 50% at 88% 22%, rgba(217,119,6,0.07), transparent 72%), linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 80% at 50% 18%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 80% at 50% 18%, black 40%, transparent 100%)',
        }}
      />

      <style>{`
        .shimmer-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 22%, rgba(255,255,255,0.28) 50%, transparent 78%);
          transform: translateX(-120%);
          transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
          z-index: 1;
        }
        .shimmer-btn:hover::after { transform: translateX(120%); }
        .toggle-squash:active { transform: scaleX(1.04) scaleY(0.93); }
        @keyframes ps-rim-dash { to { stroke-dashoffset: -1100; } }
        .ps-rim-flow { animation: ps-rim-dash 10s linear infinite; }
        @keyframes ps-modal-in {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ps-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
        .ps-modal-panel { animation: ps-modal-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .ps-modal-backdrop { animation: ps-backdrop-in 0.22s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .ps-rim-flow { animation: none; }
        }
      `}</style>

      <div className="container-x relative z-10 max-w-6xl px-4 sm:px-6">
        {/* ================= FLAGSHIP HERO CONSOLE (mirrors Sponsors.tsx) ================= */}
        <header className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] border border-[#DCE1EA] bg-white p-5 sm:p-8 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_16px_38px_-14px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF]">
          <div className="grid gap-6 lg:grid-cols-[1.22fr_0.78fr] lg:gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E6EE] bg-white px-3.5 py-1.5 shadow-[0_2px_6px_rgba(15,23,42,0.06),0_10px_22px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_#FFFFFF]">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                <span className="font-['JetBrains_Mono'] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0F19]">
                  Problem Statements 2K27
                </span>
                <span className="text-[#CBD5E1]" aria-hidden="true">•</span>
                <span className="font-['JetBrains_Mono'] text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.08em] text-[#525C6D]">
                  GDGoC × CSE (AI &amp; ML)
                </span>
              </div>

              <h1
                className="mt-4 text-[clamp(2rem,4.5vw,3.4rem)] font-extrabold uppercase leading-[1.03] tracking-[-0.04em] text-[#0B0F19]"
                style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
              >
                <SweepHeading>Problem</SweepHeading>{' '}
                <span className="bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] bg-clip-text text-transparent">
                  Statements
                </span>
              </h1>

              <p className="mt-3 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#475569]">
                Choose your challenge! Each specification breaks down requirements, bonus features, constraints, and real-world use cases so your squad can ship with clarity.
              </p>

              {/* Draft placeholder notice */}
              <div className="mt-4 inline-flex max-w-xl items-center gap-2 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-[11.5px] sm:text-xs text-[#475569]">
                <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>
                  <strong className="font-semibold text-[#0F172A]">Draft Preview:</strong> 6 structured placeholders below. Final problem statements will replace these once confirmed.
                </span>
              </div>
            </div>

            {/* Right dark Obsidian telemetry console with subtle desktop Velocity Tilt */}
            <TiltPanel max={5}>
              <div
                onMouseMove={handleCardSpot}
                className="group relative overflow-hidden rounded-[22px] border border-[#1E293B] p-[1px] shadow-[0_16px_38px_-16px_rgba(15,23,42,0.5)]"
                style={{ background: 'linear-gradient(145deg, #1E293B 0%, #0D1524 48%, #162238 100%)' }}
              >
              <svg
                className="pointer-events-none absolute inset-0 hidden sm:block h-full w-full"
                viewBox="0 0 420 220"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect
                  x="1"
                  y="1"
                  width="418"
                  height="218"
                  rx="21"
                  fill="none"
                  stroke="rgba(56,189,248,0.45)"
                  strokeWidth="1.5"
                  strokeDasharray="110 990"
                  className="ps-rim-flow"
                />
              </svg>

              <div className="relative overflow-hidden rounded-[21px] bg-[linear-gradient(135deg,#0B1220_0%,#111C30_55%,#0F172A_100%)] p-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.14]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(148,163,184,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.28) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
                <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/65" />
                <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-r border-t border-[#F59E0B]/60" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-l border-b border-[#F59E0B]/50" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-r border-b border-[#38BDF8]/55" />

                <div className="relative flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                    Challenge Specs
                  </span>
                  <span className="font-['JetBrains_Mono'] text-[9.5px] uppercase tracking-[0.1em] text-[#64748B]">
                    Edition 2K27
                  </span>
                </div>

                <div className="relative grid grid-cols-2 gap-2.5">
                  {[
                    { code: '01', val: '06', lbl: 'Challenges', tone: 'text-[#38BDF8]' },
                    { code: '02', val: '₹24k+', lbl: 'Prize Pool', tone: 'text-[#FCD34D]' },
                    { code: '03', val: 'Mar 13', lbl: 'Event Date', tone: 'text-[#FCD34D]' },
                    { code: '04', val: '12 hrs', lbl: 'Build Floor', tone: 'text-[#38BDF8]' },
                  ].map((s) => (
                    <div
                      key={s.lbl}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
                    >
                      <span className={`font-['JetBrains_Mono'] text-[9.5px] font-bold tracking-[0.12em] ${s.tone}`}>
                        {s.code} //
                      </span>
                      <p className="mt-1.5 font-['Bricolage_Grotesque'] text-lg font-extrabold leading-none text-white tabular-nums">
                        {s.val}
                      </p>
                      <p className="mt-1 font-['JetBrains_Mono'] text-[9px] uppercase tracking-[0.1em] text-[#94A3B8]">
                        {s.lbl}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              </div>
            </TiltPanel>
          </div>
        </header>

        {/* ================= TAB PILL GLIDE + SEARCH EXPAND BAR ================= */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-2.5">
          <div
            ref={tabBarRef}
            role="tablist"
            aria-label="Filter problem statements"
            className="relative inline-flex flex-wrap justify-center items-center gap-0.5 rounded-2xl sm:rounded-full border border-[#DCE1EA] bg-white p-1 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF] max-w-full"
          >
            <span
              ref={tabPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 rounded-full bg-[#0F172A] shadow-[0_4px_12px_-3px_rgba(15,23,42,0.35)] transition-[transform,width,height] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: 0, height: 0 }}
            />
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-cat={tab.id}
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`toggle-squash relative z-10 rounded-full px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold transition-colors duration-250 ${
                    active ? 'text-white' : 'text-[#475569] hover:text-[#0B0F19]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Expand pill */}
          <div
            className={`relative flex items-center rounded-full border border-[#DCE1EA] bg-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF] transition-[width,border-color] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden h-[38px] ${
              searchOpen || query ? 'w-full sm:w-[240px] border-[#2563EB]/45' : 'w-[38px] hover:border-[#2563EB]/40'
            }`}
          >
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? 'Search problem statements' : 'Open search'}
              className="flex h-[36px] w-[36px] shrink-0 items-center justify-center text-[#475569] hover:text-[#2563EB] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onBlur={() => {
                if (!query.trim()) setSearchOpen(false);
              }}
              placeholder="Search PS, tag…"
              className={`min-w-0 flex-1 bg-transparent pr-2 text-xs font-medium text-[#0B0F19] placeholder:text-[#94A3B8] focus:outline-none transition-opacity duration-200 ${
                searchOpen || query ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0B0F19]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ================= STACKED PS CARDS WITH SCROLL-SCRUBBED TIMELINE SPINE ================= */}
        <div className="relative mt-8 sm:mt-10 md:pl-9">
          {/* Base rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute left-[11px] top-8 bottom-8 w-[3px] rounded-full bg-[#DCE1EA]"
          />
          {/* Live scroll-linked braided Cobalt-Amber progress fill */}
          <div
            ref={spineProgressRef}
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute left-[11px] top-8 bottom-8 w-[3px] rounded-full origin-top"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #2563EB 0px, #2563EB 8px, #D97706 8px, #D97706 16px)',
              transform: 'scaleY(0)',
            }}
          />

          <div ref={listRef} className="space-y-4 sm:space-y-5">
            {filteredStatements.length === 0 && (
              <div className="rounded-[22px] border border-dashed border-[#CBD5E1] bg-white p-10 text-center">
                <p className="font-['Bricolage_Grotesque'] text-lg font-bold text-[#0B0F19]">
                  No matching problem statements
                </p>
                <p className="mt-1 text-sm text-[#64748B]">
                  Try another keyword or clear the filter to browse all 6 statements.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setQuery('');
                    setSearchOpen(false);
                  }}
                  className="toggle-squash mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
            {filteredStatements.map((ps) => (
              <div key={ps.id} className="relative">
                {/* Timeline node dot */}
                <span
                  aria-hidden="true"
                  className={`hidden md:block absolute -left-9 top-10 h-3.5 w-3.5 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(15,23,42,0.28)] ${ps.accent.dot}`}
                  style={{ marginLeft: '5.5px' }}
                />

                <article
                  data-ps-card
                  onMouseMove={handleCardSpot}
                  className={`group relative rounded-[22px] border border-[#E2E6EE] ${ps.accent.surface} p-5 sm:p-6 md:p-7 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.05),0_12px_28px_-12px_rgba(15,23,42,0.11),inset_0_1px_0_#FFFFFF] transition-[border-color,box-shadow,transform] duration-[320ms] hover:-translate-y-1 ${ps.accent.hoverBorder} hover:shadow-[0_8px_18px_-6px_rgba(15,23,42,0.09),0_22px_44px_-14px_rgba(15,23,42,0.16)] ${openMenuId === ps.id ? 'z-30' : 'z-10'}`}
                >
                  {/* Clipped decorative layer so origin-aware popover is never clipped */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[21px]" aria-hidden="true">
                    <span
                      data-ps-bar
                      className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${ps.accent.bar} origin-left`}
                    />
                    <span className="select-none absolute -top-2 right-4 font-['Bricolage_Grotesque'] text-[4rem] sm:text-[5rem] font-extrabold leading-none text-[#0F172A]/[0.04]">
                      {ps.index}
                    </span>
                    <span className={`absolute bottom-2.5 left-2.5 h-2 w-2 border-l border-b opacity-55 ${ps.accent.tick}`} />
                    <span className={`absolute bottom-2.5 right-2.5 h-2 w-2 border-r border-b opacity-55 ${ps.accent.tick}`} />
                    <div
                      className="absolute inset-0 hidden sm:block opacity-0 transition-opacity duration-[320ms] group-hover:opacity-100"
                      style={{
                        background: 'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.85), rgba(37,99,235,0.04) 48%, transparent 74%)',
                      }}
                    />
                  </div>

                  <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.12em] ${ps.accent.badge}`}
                        >
                          {ps.code}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-[#E2E6EE] bg-white px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-medium uppercase tracking-[0.06em] text-[#475569]">
                          {ps.tag}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#CBD5E1] bg-white px-2 py-0.5 font-['JetBrains_Mono'] text-[9.5px] uppercase tracking-[0.08em] text-[#64748B]">
                          Placeholder
                        </span>
                      </div>

                      <h2
                        className="text-lg sm:text-xl md:text-[1.45rem] font-extrabold uppercase tracking-[-0.02em] text-[#0B0F19] leading-snug"
                        style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
                      >
                        <span className={ps.accent.codeText}>{ps.code}</span>{' '}
                        <span className="text-[#CBD5E1]" aria-hidden="true">—</span>{' '}
                        {ps.title}
                      </h2>

                      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
                        {ps.summary}
                      </p>
                    </div>

                    {/* Realistic 3D-shaded emblem badge */}
                    <div
                      className={`hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white ring-2 ${ps.accent.medallionRing} shadow-[0_6px_14px_-4px_rgba(15,23,42,0.18),inset_0_1px_0_#FFFFFF] transition-transform duration-300 group-hover:scale-105`}
                      style={{ background: ps.accent.medallionBg }}
                      aria-hidden="true"
                    >
                      <ProblemMark id={ps.id} className="h-7 w-7 drop-shadow-[0_2px_4px_rgba(15,23,42,0.16)]" />
                    </div>
                  </div>

                  {/* Bottom bar: Dive into details + Origin-Aware quick menu + compact spec pills */}
                  <div className="relative mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#E2E6EE]/80 pt-4">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Magnetic strength={10} className="flex-1 sm:flex-none">
                        <button
                          type="button"
                          onMouseDown={(e) => addRipple(e, 'dark')}
                          onClick={() => setSelected(ps)}
                          className={`shimmer-btn toggle-squash relative inline-flex w-full sm:w-auto items-center justify-center gap-2 overflow-hidden rounded-full border border-[#0F172A] bg-[#0F172A] px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(15,23,42,0.45)] transition-all duration-200 hover:-translate-y-0.5 ${ps.accent.btnHover}`}
                        >
                          <span className="relative z-10 inline-flex items-center gap-2">
                            Dive into details
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      </Magnetic>

                      {/* Origin-Aware quick-action menu */}
                      <div
                        className="relative shrink-0"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Quick actions for ${ps.code}`}
                          aria-expanded={openMenuId === ps.id}
                          onClick={() => setOpenMenuId((cur) => (cur === ps.id ? null : ps.id))}
                          className={`toggle-squash flex h-10 w-10 items-center justify-center rounded-full border bg-white transition-colors ${
                            openMenuId === ps.id
                              ? 'border-[#2563EB] text-[#2563EB]'
                              : 'border-[#DCE1EA] text-[#475569] hover:border-[#2563EB]/45 hover:text-[#2563EB]'
                          }`}
                        >
                          {copiedCardId === ps.id ? (
                            <Check className="h-4 w-4 text-[#0D9488]" />
                          ) : (
                            <MoreHorizontal className="h-4 w-4" />
                          )}
                        </button>

                        <div
                          className={`origin-bottom-right absolute bottom-full right-0 mb-2 w-44 rounded-xl border border-[#DCE1EA] bg-white p-1.5 shadow-[0_14px_32px_-10px_rgba(15,23,42,0.22)] z-30 transition-all duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            openMenuId === ps.id
                              ? 'opacity-100 scale-100 translate-y-0'
                              : 'opacity-0 scale-95 translate-y-1 pointer-events-none'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setSelected(ps);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] hover:text-[#2563EB] transition-colors"
                          >
                            <Layers className="h-3.5 w-3.5" /> Open Full Spec
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickCopy(ps)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] hover:text-[#2563EB] transition-colors"
                          >
                            <Copy className="h-3.5 w-3.5" /> Copy Summary
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg border border-[#E2E6EE] bg-white px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-medium text-[#475569]">
                        {ps.requirements.length} Requirements
                      </span>
                      <span className="rounded-lg border border-[#E2E6EE] bg-white px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-medium text-[#475569]">
                        {ps.bonusFeatures.length} Bonus
                      </span>
                      <span className="rounded-lg border border-[#E2E6EE] bg-white px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-medium text-[#475569]">
                        {ps.constraints.length} Constraints
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* ================= BOTTOM OBSIDIAN CTA BANNER ================= */}
        <div className="mt-12 sm:mt-14 relative overflow-hidden rounded-[24px] border border-[#1E293B] bg-[linear-gradient(135deg,#0B1220_0%,#111C30_58%,#0F172A_100%)] p-6 sm:p-8 shadow-[0_16px_38px_-16px_rgba(15,23,42,0.45)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.3) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/60" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-r border-b border-[#F59E0B]/60" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                Ready to Build?
              </p>
              <h2
                className="mt-1 text-xl sm:text-2xl font-extrabold text-white tracking-[-0.02em]"
                style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
              >
                Pick your problem statement &amp; lock in your squad.
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Magnetic strength={10} className="w-full sm:w-auto">
                <ProgressLink
                  to="/register"
                  tone="light"
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-bold text-[#0F172A] shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2563EB] hover:text-white"
                >
                  Register Squad <ArrowUpRight className="h-4 w-4" />
                </ProgressLink>
              </Magnetic>
              <Magnetic strength={10} className="w-full sm:w-auto">
                <ProgressLink
                  to="/schedule"
                  tone="dark"
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-full border border-white/20 bg-white/[0.06] px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#38BDF8]/50 hover:bg-white/[0.12]"
                >
                  View Schedule
                </ProgressLink>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>

      {/* ================= FLAGSHIP SPECIFICATION MODAL ================= */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ps-modal-title"
          className="ps-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/70 p-2.5 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="ps-modal-panel relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[#1E293B]/30 bg-white shadow-[0_28px_70px_-20px_rgba(15,23,42,0.6)]">
            {/* Dark Obsidian Header */}
            <div className="relative shrink-0 overflow-hidden bg-[linear-gradient(135deg,#0B1220_0%,#111C30_58%,#0F172A_100%)] px-5 py-4 sm:px-7 sm:py-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(148,163,184,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.28) 1px, transparent 1px)',
                  backgroundSize: '30px 30px',
                }}
              />
              <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/65" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-r border-b border-[#F59E0B]/60" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
                      {selected.code} // {selected.tag}
                    </span>
                    <span className="rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/15 px-2 py-0.5 font-['JetBrains_Mono'] text-[9px] font-bold uppercase tracking-[0.1em] text-[#FCD34D]">
                      Placeholder
                    </span>
                  </div>
                  <h2
                    id="ps-modal-title"
                    className="text-lg sm:text-2xl font-extrabold uppercase tracking-[-0.02em] text-white leading-tight"
                    style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
                  >
                    {selected.code} — {selected.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close problem statement details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:border-[#F59E0B]/50 hover:bg-[#F59E0B]/20 hover:text-[#FCD34D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick-jump section pills */}
              <div className="relative mt-4 flex flex-wrap gap-1.5">
                {MODAL_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToModalSection(sec.id)}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:bg-[#2563EB]/30 hover:text-white"
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Reading Progress Hairline */}
            <div className="h-[3px] w-full bg-[#E2E6EE] shrink-0">
              <div
                className="h-full bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#38BDF8] transition-[width] duration-150"
                style={{ width: `${modalProgress}%` }}
              />
            </div>

            {/* Modal Scrollable Body */}
            <div
              ref={modalScrollRef}
              onScroll={handleModalScroll}
              className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-6 [-webkit-overflow-scrolling:touch]"
            >
              {/* 1. Problem Statement */}
              <section id="ps-sec-brief" className="scroll-mt-4">
                <h3 className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-base sm:text-lg font-extrabold text-[#D97706]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFFBEB] border border-[#FDE68A] font-['JetBrains_Mono'] text-[11px] font-bold">
                    01
                  </span>
                  Problem Statement
                </h3>
                <div className="mt-3 space-y-2.5 rounded-xl border border-[#E2E6EE] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#334155]">
                  {selected.description.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </section>

              {/* 2. Requirements & Features */}
              <section id="ps-sec-reqs" className="scroll-mt-4 border-t border-[#E2E6EE] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-base sm:text-lg font-extrabold text-[#2563EB]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] font-['JetBrains_Mono'] text-[11px] font-bold">
                      02
                    </span>
                    Requirements &amp; Features
                  </h3>
                  <span className="rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-2.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                    Read Carefully
                  </span>
                </div>

                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  {selected.requirements.map((req) => (
                    <div
                      key={req.heading}
                      className="rounded-xl border border-[#E2E6EE] bg-white p-3.5 sm:p-4 shadow-[0_2px_6px_-2px_rgba(15,23,42,0.06)]"
                    >
                      <h4 className="text-[13.5px] font-bold text-[#0F172A]">{req.heading}</h4>
                      <ul className="mt-2 space-y-1.5 pl-4 text-[13px] text-[#334155] list-[circle]">
                        {req.points.map((pt, i) => (
                          <li key={i} className="leading-relaxed">
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. Bonus Features */}
              <section id="ps-sec-bonus" className="scroll-mt-4 border-t border-[#E2E6EE] pt-5">
                <h3 className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-base sm:text-lg font-extrabold text-[#0D9488]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0FDFA] border border-[#99F6E4] font-['JetBrains_Mono'] text-[11px] font-bold">
                    03
                  </span>
                  Bonus Features (Optional for Extra Points)
                </h3>
                <ul className="mt-3 space-y-2">
                  {selected.bonusFeatures.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-[#CCFBF1] bg-[#F0FDFA]/60 px-3.5 py-2.5 text-sm leading-relaxed text-[#1E293B]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 4. Constraints */}
              <section id="ps-sec-constraints" className="scroll-mt-4 border-t border-[#E2E6EE] pt-5">
                <h3 className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-base sm:text-lg font-extrabold text-[#D97706]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFFBEB] border border-[#FDE68A] font-['JetBrains_Mono'] text-[11px] font-bold">
                    04
                  </span>
                  Constraints
                </h3>
                <ul className="mt-3 space-y-2 rounded-xl border border-[#FDE68A]/70 bg-[#FFFDF7] p-4 pl-8 text-sm leading-relaxed text-[#334155] list-disc">
                  {selected.constraints.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>

              {/* 5. Example Use Cases */}
              <section id="ps-sec-cases" className="scroll-mt-4 border-t border-[#E2E6EE] pt-5">
                <h3 className="flex items-center gap-2 font-['Bricolage_Grotesque'] text-base sm:text-lg font-extrabold text-[#2563EB]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] font-['JetBrains_Mono'] text-[11px] font-bold">
                    05
                  </span>
                  Example Use Cases
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                  {selected.exampleUseCases.map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-[#E2E6EE] bg-[#F8FAFC] p-3 text-[13px] leading-relaxed text-[#334155]"
                    >
                      <span className="mb-1 block font-['JetBrains_Mono'] text-[10px] font-bold text-[#2563EB]">
                        Case 0{idx + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Modal Footer: Prev / Copy / Next */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2E6EE] bg-[#F8FAFC] px-4 py-3 sm:px-7">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!prevPs}
                  onClick={() => prevPs && setSelected(prevPs)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DCE1EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B0F19] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  {prevPs ? prevPs.code : 'Prev'}
                </button>
                <button
                  type="button"
                  disabled={!nextPs}
                  onClick={() => nextPs && setSelected(nextPs)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DCE1EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B0F19] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-40 disabled:pointer-events-none"
                >
                  {nextPs ? nextPs.code : 'Next'}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySpec}
                  className={`toggle-squash inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    copiedSpec
                      ? 'border-[#0D9488]/40 bg-[#F0FDFA] text-[#0D9488]'
                      : 'border-[#DCE1EA] bg-white text-[#0B0F19] hover:border-[#2563EB] hover:text-[#2563EB]'
                  }`}
                >
                  {copiedSpec ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedSpec ? 'Copied!' : 'Copy Spec'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                >
                  <ArrowLeft className="h-3 w-3 hidden sm:inline" />
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Problems;
