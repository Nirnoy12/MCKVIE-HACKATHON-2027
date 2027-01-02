export interface Track {
  id: string;
  title: string;
  icon: string;
  description: string;
  tags: string[];
  color: string;
}

export interface Prize {
  id: string;
  title: string;
  amount: string;
  perks: string[];
  medal: 'gold' | 'silver' | 'bronze' | 'special';
  badge: string;
}

export interface ScheduleItem {
  id: string;
  day?: number;
  time?: string;
  title: string;
  description: string;
  category: 'Ceremony' | 'Hacking' | 'Mentorship' | 'Evaluation' | 'Workshop' | 'Fun';
  location?: string;
}

export interface HackathonEvent {
  id: string;
  title: string;
  category: 'Workshop' | 'Keynote' | 'Mini-Challenge' | 'Networking';
  speaker: string;
  role: string;
  date: string;
  time: string;
  venue: string;
  image: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  category: 'Core Team' | 'Faculty Advisor' | 'Mentor' | 'Judge' | 'Tech Lead';
  affiliation: string;
  image: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Hacking' | 'Mentorship' | 'Winners' | 'Fun';
  image: string;
  caption: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: 'Title Partner' | 'Platinum' | 'Gold' | 'Silver' | 'Community & Media';
  tagline: string;
  description: string;
  logo: string;
  website: string;
  bounty?: string;
}

export interface SponsorshipTier {
  name: string;
  price: string;
  badge: string;
  color: string;
  benefits: string[];
}
