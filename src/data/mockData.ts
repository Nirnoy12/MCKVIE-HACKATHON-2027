import { Track, Prize, ScheduleItem, HackathonEvent, TeamMember, GalleryItem, FAQItem } from '../types';

export const HACKATHON_CONFIG = {
  name: "MCKVIE HACKATHON 2027",
  tagline: "Innovate • Build • Transform",
  subheading: "East India's Premier 36-Hour National Level Student Hackathon at MCKV Institute of Engineering",
  dateRange: "March 12 - 14, 2027",
  startDateISO: "2027-03-12T09:00:00+05:30",
  venue: "MCKV Institute of Engineering, Liluah, Howrah, West Bengal - 711204",
  stats: [
    { label: "Hours of Hacking", value: "36" },
    { label: "Prize Pool", value: "₹2,50,000+" },
    { label: "Participants", value: "600+" },
    { label: "Mentors & Judges", value: "40+" },
    { label: "Innovation Tracks", value: "6" },
    { label: "Partner Companies", value: "25+" }
  ]
};

export const TRACKS: Track[] = [
  {
    id: "ai-ml",
    title: "AI, Agents & Intelligent Systems",
    icon: "Brain",
    description: "Leverage Generative AI, autonomous agents, neural networks, and computer vision to solve high-impact real-world problems.",
    tags: ["LLMs", "Autonomous Agents", "Computer Vision", "NLP"],
    color: "from-cyan-500 to-blue-600"
  },
  {
    id: "web3-fintech",
    title: "Web3, Decentralization & FinTech",
    icon: "Coins",
    description: "Build next-generation decentralized apps, smart contracts, micro-lending networks, and fraud-resistant financial systems.",
    tags: ["Smart Contracts", "DeFi", "Zero-Knowledge", "Digital Identity"],
    color: "from-purple-500 to-indigo-600"
  },
  {
    id: "health-biotech",
    title: "HealthTech & Bio-Informatics",
    icon: "Activity",
    description: "Design innovative software and telemetry systems for early diagnostics, patient monitoring, telemedicine, and mental wellness.",
    tags: ["Early Diagnosis", "Telehealth", "Medical IoT", "Assistive Tech"],
    color: "from-emerald-500 to-teal-600"
  },
  {
    id: "greentech-iot",
    title: "Smart Cities & GreenTech",
    icon: "Leaf",
    description: "Harness IoT sensors, edge computing, renewable optimization, and smart grid automation for urban sustainability.",
    tags: ["Clean Energy", "Waste Management", "Smart Mobility", "Carbon Tracking"],
    color: "from-green-500 to-emerald-700"
  },
  {
    id: "edtech-accessibility",
    title: "Next-Gen EdTech & Accessibility",
    icon: "GraduationCap",
    description: "Empower learners and differently-abled individuals through gamified adaptive learning, audio-haptic interfaces, and AR/VR classrooms.",
    tags: ["Adaptive Learning", "Screenless UI", "AR/VR Labs", "Vernacular AI"],
    color: "from-amber-500 to-orange-600"
  },
  {
    id: "open-innovation",
    title: "Open Innovation & Defense Tech",
    icon: "Sparkles",
    description: "Got an out-of-the-box breakthrough? Tackle unconventional problems in cybersecurity, disaster response, and emerging technologies.",
    tags: ["Cybersecurity", "Disaster Response", "Drones", "Zero-Day Defense"],
    color: "from-pink-500 to-rose-600"
  }
];

export const PRIZES: Prize[] = [
  {
    id: "1",
    title: "Grand Champion (1st Place)",
    amount: "₹1,00,000",
    medal: "gold",
    badge: "Overall Winner",
    perks: [
      "Direct Interview & Fast-Track Internships",
      "Cloud Credits worth $5,000",
      "Winner Trophy & Gold Certificates",
      "Incubation Mentorship & Seed Support"
    ]
  },
  {
    id: "2",
    title: "1st Runner-Up (2nd Place)",
    amount: "₹60,000",
    medal: "silver",
    badge: "2nd Position",
    perks: [
      "Technical Internship Opportunities",
      "Cloud Credits worth $2,500",
      "Runner-up Trophy & Silver Certificates",
      "Product Dev Mentorship"
    ]
  },
  {
    id: "3",
    title: "2nd Runner-Up (3rd Place)",
    amount: "₹35,000",
    medal: "bronze",
    badge: "3rd Position",
    perks: [
      "Top Tier Swag Kits & Goodies",
      "Cloud Credits worth $1,000",
      "Bronze Certificates & Mementos",
      "Exclusive Hackathon Merch"
    ]
  },
  {
    id: "special-girls",
    title: "Best All-Girls Team",
    amount: "₹25,000",
    medal: "special",
    badge: "Diversity in Tech",
    perks: [
      "Women in Tech Mentorship Fellowship",
      "Special Hardware & Software Vouchers",
      "Award Certificate & Swag Kits"
    ]
  },
  {
    id: "special-freshers",
    title: "Best Beginner / Freshers Team",
    amount: "₹15,000",
    medal: "special",
    badge: "Rising Stars",
    perks: [
      "Early-Stage Incubation Grant",
      "Special Recognition Medals",
      "Tech Books & Learning Passports"
    ]
  },
  {
    id: "track-prizes",
    title: "Best Track Innovations (x6)",
    amount: "₹15,000",
    medal: "special",
    badge: "Track Champions",
    perks: [
      "Dedicated Sponsor Prizes & Bounties",
      "Special Track Trophies",
      "Partner Company Swag Bags"
    ]
  }
];

export const SCHEDULE_DATA: ScheduleItem[] = [
  // Day 1
  {
    id: "s1",
    day: 1,
    time: "08:30 AM - 10:00 AM",
    title: "Participant Check-in & Breakfast",
    description: "Welcome to MCKVIE Campus! Registration confirmation, badge distribution, and breakfast welcome kit.",
    category: "Ceremony",
    location: "Main Auditorium Lobby"
  },
  {
    id: "s2",
    day: 1,
    time: "10:00 AM - 11:30 AM",
    title: "Grand Opening Ceremony & Keynote",
    description: "Inaugural address by College Leadership, introduction of judging panel, and reveal of surprise bonus prompts.",
    category: "Ceremony",
    location: "Dr. B. C. Roy Auditorium"
  },
  {
    id: "s3",
    day: 1,
    time: "12:00 PM Sharp",
    title: "HACKING COMMENCES! (Timer Starts)",
    description: "36-hour countdown begins! Teams set up in their allotted innovation pods and commence repository initialization.",
    category: "Hacking",
    location: "Central Computing Complex"
  },
  {
    id: "s4",
    day: 1,
    time: "01:30 PM - 02:30 PM",
    title: "Networking Lunch",
    description: "Nutritious lunch buffet served in the campus dining hall.",
    category: "Fun",
    location: "Campus Dining Arena"
  },
  {
    id: "s5",
    day: 1,
    time: "04:30 PM - 06:30 PM",
    title: "Mentorship Round 1: Architecture Review",
    description: "Industry veterans and tech architects visit teams for initial design, API validation, and technical roadmap guidance.",
    category: "Mentorship",
    location: "Innovation Pods"
  },
  {
    id: "s6",
    day: 1,
    time: "08:30 PM - 09:30 PM",
    title: "Dinner & Energy Refuel",
    description: "High-protein dinner, mocktails, and caffeine refills to keep the engines humming.",
    category: "Fun",
    location: "Campus Dining Arena"
  },
  {
    id: "s7",
    day: 1,
    time: "11:30 PM - 12:30 AM",
    title: "Midnight Gaming Challenge & Pizza Jam",
    description: "Quick arcade tournaments, FIFA 27 faceoff, and fresh midnight pizza slices.",
    category: "Fun",
    location: "Student Activity Center"
  },
  // Day 2
  {
    id: "s8",
    day: 2,
    time: "02:00 AM - 04:00 AM",
    title: "Midnight Debug Jam & Red Bull Station",
    description: "Bug-squashing sessions with student volunteers and mentors awake on floor.",
    category: "Hacking",
    location: "Innovation Pods"
  },
  {
    id: "s9",
    day: 2,
    time: "08:00 AM - 09:00 AM",
    title: "Morning Yoga & Continental Breakfast",
    description: "Revitalizing stretch session followed by hot breakfast, coffee, and fruits.",
    category: "Fun",
    location: "College Lawn & Dining Arena"
  },
  {
    id: "s10",
    day: 2,
    time: "11:00 AM - 01:00 PM",
    title: "Mid-Evaluation: Milestone Review (Round 2)",
    description: "Judges evaluate MVP status, core logic completeness, and test integrations. Elimination or feedback round.",
    category: "Evaluation",
    location: "Labs A & B"
  },
  {
    id: "s11",
    day: 2,
    time: "01:30 PM - 02:30 PM",
    title: "Power Lunch & Lightning Tech Talks",
    description: "Short 10-minute sponsor tech showcases on cloud credits, AI toolkits, and API integration.",
    category: "Workshop",
    location: "Auditorium Annex"
  },
  {
    id: "s12",
    day: 2,
    time: "05:00 PM - 06:30 PM",
    title: "Pitching & Presentation Masterclass",
    description: "Learn how to hook judges in 3 minutes flat, demo live, and handle tough Q&A.",
    category: "Workshop",
    location: "Seminar Hall 1"
  },
  {
    id: "s13",
    day: 2,
    time: "08:30 PM - 09:30 PM",
    title: "Dinner & Musical Jam Session",
    description: "Live acoustic performances by MCKVIE college band to recharge the participants.",
    category: "Fun",
    location: "Open Amphitheatre"
  },
  // Day 3
  {
    id: "s14",
    day: 3,
    time: "08:00 AM",
    title: "CODE FREEZE & Final Git Push",
    description: "All commits must be pushed to GitHub and Devfolio/Unstop forms finalized. No more commits permitted.",
    category: "Hacking",
    location: "Online Portal & Pods"
  },
  {
    id: "s15",
    day: 3,
    time: "09:30 AM - 12:30 PM",
    title: "Grand Project Expo & Final Jury Pitching",
    description: "Top qualifying teams present live product demonstrations to executive judges and industry CXOs.",
    category: "Evaluation",
    location: "Central Exhibition Hall"
  },
  {
    id: "s16",
    day: 3,
    time: "01:00 PM - 02:00 PM",
    title: "Valedictory Luncheon",
    description: "Celebratory feast with all participants, judges, sponsors, and faculty members.",
    category: "Fun",
    location: "Campus Banquet"
  },
  {
    id: "s17",
    day: 3,
    time: "02:30 PM - 04:30 PM",
    title: "Award Ceremony & Closing Gala",
    description: "Prize distribution, felicitation of winning teams, sponsor awards, and concluding remarks.",
    category: "Ceremony",
    location: "Dr. B. C. Roy Auditorium"
  }
];

export const EVENTS: HackathonEvent[] = [
  {
    id: "ev1",
    title: "Building Autonomous Agents with LLMs & Function Calling",
    category: "Workshop",
    speaker: "Dr. Ananya Sengupta",
    role: "Principal AI Scientist, HyperScale AI",
    date: "March 10, 2027",
    time: "05:00 PM - 07:00 PM IST",
    venue: "Online (Google Meet & YouTube Live)",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    description: "A hands-on primer before the hackathon on architecting multi-agent systems, context memory, and production tool use."
  },
  {
    id: "ev2",
    title: "Zero-Knowledge Proofs & Future of Web3 Privacy",
    category: "Keynote",
    speaker: "Rohan Mukherjee",
    role: "Founding Engineer, Polygon Labs",
    date: "March 11, 2027",
    time: "06:30 PM - 08:00 PM IST",
    venue: "Online / Hybrid",
    image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80",
    description: "Discover how zk-SNARKs and Layer-2 rollups will redefine decentralized applications and financial privacy in 2027."
  },
  {
    id: "ev3",
    title: "Midnight Speed Debugging Challenge",
    category: "Mini-Challenge",
    speaker: "MCKVIE Coding Club",
    role: "Competitive Programming Wing",
    date: "March 13, 2027",
    time: "01:00 AM - 02:00 AM IST",
    venue: "Computer Lab 3, MCKVIE",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
    description: "Fix intentional memory leaks and syntax nightmares against the ticking clock. Instant cash bounties and mechanical keyboards for winners!"
  },
  {
    id: "ev4",
    title: "From Hackathon MVP to VC-Funded Startup",
    category: "Keynote",
    speaker: "Vikramaditya Bose",
    role: "Partner, Bengal Angel Fund & Serial Founder",
    date: "March 13, 2027",
    time: "03:30 PM - 04:30 PM IST",
    venue: "Seminar Hall 2, MCKVIE",
    image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80",
    description: "Tactical advice on how student builders can transition their hackathon prototypes into revenue-generating SaaS companies."
  },
  {
    id: "ev5",
    title: "Hardware Hackathon Corner & IoT Sandbox",
    category: "Workshop",
    speaker: "Prof. S. K. Das",
    role: "Head of Robotics & Embedded Systems, MCKVIE",
    date: "March 12, 2027",
    time: "02:00 PM - 05:00 PM IST",
    venue: "IoT & Drone Fabrication Lab",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    description: "Access Raspberry Pi 5 kits, ESP32 boards, LoRa transceivers, and 3D printers for teams tackling smart physical hardware tracks."
  },
  {
    id: "ev6",
    title: "Mentor Office Hours & Speed Feedback",
    category: "Networking",
    speaker: "Jury & Mentors Panel",
    role: "20+ Tech Leaders",
    date: "March 12 - 13, 2027",
    time: "Ongoing 24/7",
    venue: "Mentor Lounge & Pods",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    description: "Book 1-on-1 15-minute slots with architects from Google, Microsoft, Atlassian, and top startups for deep design critique."
  }
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "t1",
    name: "Prof. (Dr.) A. K. Sen",
    role: "Patron & Principal",
    category: "Faculty Advisor",
    affiliation: "MCKV Institute of Engineering",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com",
    github: "https://github.com"
  },
  {
    id: "t2",
    name: "Dr. Suparna Biswas",
    role: "Faculty Convener & Head, CSE",
    category: "Faculty Advisor",
    affiliation: "Dept. of Computer Science & Engg, MCKVIE",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com"
  },
  {
    id: "t3",
    name: "Nirnoy Chatterjee",
    role: "Lead Student Organizer & Head of Tech",
    category: "Core Team",
    affiliation: "MCKVIE Hackathon Board 2027",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com/in/nirnoychatterjee",
    github: "https://github.com/Nirnoy12",
    twitter: "https://twitter.com"
  },
  {
    id: "t4",
    name: "Arpan Ganguly",
    role: "Technical Operations Lead",
    category: "Tech Lead",
    affiliation: "Cloud & DevSecOps Lead, MCKVIE",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com",
    github: "https://github.com"
  },
  {
    id: "t5",
    name: "Sneha Roy Chowdhury",
    role: "Head of Design & Branding",
    category: "Core Team",
    affiliation: "UI/UX & Creative Director",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com",
    github: "https://github.com"
  },
  {
    id: "t6",
    name: "Debashis Banerjee",
    role: "Sponsorship & Industry Relations",
    category: "Core Team",
    affiliation: "Corporate Outreach Chair",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com"
  },
  {
    id: "t7",
    name: "Ritika Bhattacharya",
    role: "Senior Staff Engineer",
    category: "Judge",
    affiliation: "Google Cloud India",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com"
  },
  {
    id: "t8",
    name: "Souvik Mukherjee",
    role: "Director of Engineering",
    category: "Judge",
    affiliation: "Microsoft Core Infrastructure",
    image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com"
  },
  {
    id: "t9",
    name: "Tanmay Karmakar",
    role: "Fullstack Architect & Open Source Fellow",
    category: "Mentor",
    affiliation: "Red Hat Ecosystem",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com",
    github: "https://github.com"
  },
  {
    id: "t10",
    name: "Sayani Das",
    role: "AI Research Scientist",
    category: "Mentor",
    affiliation: "Tata Consultancy Services Research",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80",
    linkedin: "https://linkedin.com"
  }
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    title: "High Energy Hacking Floor",
    category: "Hacking",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    caption: "Teams collaborating deep into the night at MCKVIE Central Labs."
  },
  {
    id: "g2",
    title: "Mentorship in Full Swing",
    category: "Mentorship",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    caption: "Senior industry mentors reviewing system architecture and deployment graphs."
  },
  {
    id: "g3",
    title: "Grand Champions Felicitation",
    category: "Winners",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
    caption: "Winners of previous edition receiving cash prize cheques and golden trophies."
  },
  {
    id: "g4",
    title: "Midnight Arcade & Foosball Break",
    category: "Fun",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
    caption: "Hackers blowing off steam with arcade contests and acoustic jam sessions."
  },
  {
    id: "g5",
    title: "Hardware Prototyping & Soldering",
    category: "Hacking",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
    caption: "IoT track participants assembling telemetry micro-controllers and robotics gear."
  },
  {
    id: "g6",
    title: "Project Pitching to Executive Jury",
    category: "Winners",
    image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80",
    caption: "Finalist teams delivering 3-minute pitches to venture capitalists and tech leaders."
  },
  {
    id: "g7",
    title: "Opening Ceremony Packed Auditorium",
    category: "Hacking",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    caption: "Over 600 attendees during the keynote address at Dr. B. C. Roy Auditorium."
  },
  {
    id: "g8",
    title: "Celebration & Confetti Drop",
    category: "Winners",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    caption: "Closing gala confetti moment marking another legendary hackathon chapter."
  }
];

export const FAQS: FAQItem[] = [
  {
    category: "General",
    question: "Who can participate in MCKVIE HACKATHON 2027?",
    answer: "The hackathon is open to all enrolled undergraduate, postgraduate, and diploma students from recognized colleges and universities across India. Teams of 2 to 4 members are allowed."
  },
  {
    category: "General",
    question: "Is there any registration fee?",
    answer: "No! Registration for MCKVIE HACKATHON 2027 is 100% FREE. Selected teams also receive free food, beverages, high-speed Wi-Fi, electricity pods, resting lounges, and exclusive swag."
  },
  {
    category: "Participation",
    question: "Can I participate virtually / online?",
    answer: "The pre-hackathon workshops and initial idea shortlisting happen online. However, the final 36-hour hackathon (March 12-14, 2027) will take place in-person at the MCKV Institute of Engineering campus in Liluah, Howrah."
  },
  {
    category: "Participation",
    question: "What should I bring with me?",
    answer: "Your student ID card, laptops, chargers, extension cords, any specialized hardware (if competing in IoT/Robotics), personal toiletries, and boundless creative energy."
  },
  {
    category: "Logistics",
    question: "How do I reach MCKV Institute of Engineering?",
    answer: "The college is situated at 243 G.T. Road (North), Liluah, Howrah. It is only 10 minutes away from Liluah Railway Station and 25 minutes from Howrah Junction. Taxis, app-cabs (Uber/Ola), and local buses connect directly."
  },
  {
    category: "Rules",
    question: "Can we work on an existing project?",
    answer: "No. All code and prototypes submitted must be developed entirely during the 36 hours of the hackathon. Utilizing open-source libraries, APIs, and public frameworks is permitted and encouraged."
  }
];

export const SPONSORS = [
  { name: "Google Cloud", tier: "Title Partner", logo: "https://upload.wikimedia.org/wikipedia/commons/5/51/Google_Cloud_logo.svg" },
  { name: "GitHub", tier: "Developer Partner", logo: "https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg" },
  { name: "Microsoft Azure", tier: "Cloud Sponsor", logo: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Microsoft_Azure.svg" },
  { name: "Polygon", tier: "Web3 Track Partner", logo: "https://upload.wikimedia.org/wikipedia/commons/8/82/Polygon_blockchain_logo.png" },
  { name: "Postman", tier: "API Partner", logo: "https://www.vectorlogo.zone/logos/getpostman/getpostman-icon.svg" },
  { name: "Devfolio", tier: "Platform Partner", logo: "https://assets.devfolio.co/press/devfolio-logo.png" }
];


export const DETAILED_SPONSORS: import('../types').Sponsor[] = [
  {
    id: "sp-1",
    name: "Google Cloud",
    tier: "Title Partner",
    tagline: "Empowering developers to build intelligent, scalable applications",
    description: "Providing $100,000+ in cloud computing infrastructure credits, Vertex AI APIs, and direct developer support for all finalists.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/5/51/Google_Cloud_logo.svg",
    website: "https://cloud.google.com",
    bounty: "₹50,000 Vertex AI Innovation Bounty"
  },
  {
    id: "sp-2",
    name: "GitHub",
    tier: "Platinum",
    tagline: "The world's leading AI-powered developer platform",
    description: "Offering Copilot access, GitHub Student Developer Packs, and custom prize tracks for the best open-source contributions.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg",
    website: "https://github.com",
    bounty: "₹30,000 Best Open Source Project Bounty"
  },
  {
    id: "sp-3",
    name: "Microsoft Azure",
    tier: "Platinum",
    tagline: "Invent with purpose on an open, enterprise cloud",
    description: "Azure OpenAI credits, serverless compute allocations, and fast-track interviews for highest-scoring engineers.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Microsoft_Azure.svg",
    website: "https://azure.microsoft.com",
    bounty: "₹30,000 Best Azure Architecture Award"
  },
  {
    id: "sp-4",
    name: "Polygon Labs",
    tier: "Gold",
    tagline: "Fundamental infrastructure for the next web",
    description: "Sponsoring the decentralized application and Web3 tracks with dedicated bounty tracks and technical mentorship.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/8/82/Polygon_blockchain_logo.png",
    website: "https://polygon.technology",
    bounty: "₹25,000 Polygon L2 DApp Challenge"
  },
  {
    id: "sp-5",
    name: "Postman",
    tier: "Gold",
    tagline: "The modern platform for API design and development",
    description: "Free Postman enterprise student workspace licenses, official certification vouchers, and API development kits.",
    logo: "https://www.vectorlogo.zone/logos/getpostman/getpostman-icon.svg",
    website: "https://www.postman.com",
    bounty: "₹20,000 Best API-First Solution"
  },
  {
    id: "sp-6",
    name: "Devfolio",
    tier: "Silver",
    tagline: "India's premier community of makers and builders",
    description: "Official hackathon management and submission partner, providing seamless participant onboarding and live judging tools.",
    logo: "https://assets.devfolio.co/press/devfolio-logo.png",
    website: "https://devfolio.co"
  },
  {
    id: "sp-7",
    name: "JetBrains",
    tier: "Silver",
    tagline: "Essential tools for software developers and teams",
    description: "Complimentary 1-year all-product IDE licenses for all winning and runner-up participants.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/1/1a/JetBrains_Logo_2016.svg",
    website: "https://www.jetbrains.com"
  },
  {
    id: "sp-8",
    name: "Resend",
    tier: "Community & Media",
    tagline: "Email for developers",
    description: "Providing high-throughput transactional email credits and SDKs for participant notification pipelines.",
    logo: "https://raw.githubusercontent.com/resend/resend-node/main/.github/resend.png",
    website: "https://resend.com"
  }
];

export const SPONSORSHIP_TIERS: import('../types').SponsorshipTier[] = [
  {
    name: "Title Partner",
    price: "₹3,00,000",
    badge: "Exclusive (1 Slot)",
    color: "from-cyan-500 to-blue-600",
    benefits: [
      "'Presented by' naming rights on all banners and media",
      "Keynote speaking slot at Grand Opening Ceremony",
      "Dedicated high-traffic Innovation Booth on floor",
      "Full participant resume database access",
      "Custom branded track & dedicated ₹50,000 bounty",
      "Judge seat on Grand Finale executive jury",
      "Prime logo branding on all hacker swag & badges"
    ]
  },
  {
    name: "Platinum Partner",
    price: "₹1,75,000",
    badge: "Popular (3 Slots)",
    color: "from-purple-500 to-indigo-600",
    benefits: [
      "Prominent logo on stage backdrop & live stream",
      "45-minute tech workshop slot in main auditorium",
      "Access to opt-in candidate resumes for recruitment",
      "Branded sponsor prize category (₹30,000 bounty)",
      "Dedicated tech mentor booth on hacking floor",
      "Logo branding on hacker t-shirts & lanyards"
    ]
  },
  {
    name: "Gold Partner",
    price: "₹1,00,000",
    badge: "5 Slots",
    color: "from-amber-500 to-yellow-600",
    benefits: [
      "Logo feature across website, banners & handbook",
      "20-minute lightning tech talk / API demo",
      "Branded track prize opportunity (₹20,000 bounty)",
      "Recruitment collateral in physical swag kits",
      "Mentor participation on floor & discord channel"
    ]
  },
  {
    name: "Silver Partner",
    price: "₹50,000",
    badge: "Open Slots",
    color: "from-slate-400 to-slate-600",
    benefits: [
      "Logo on website footer and partner roll",
      "Social media shoutouts across LinkedIn & Twitter",
      "Swag drops / product vouchers for participants",
      "Virtual booth in our Discord community"
    ]
  }
];
