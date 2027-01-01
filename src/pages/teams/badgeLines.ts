import { CrewMember } from './crew';

export interface BadgeLine {
  /** Read on the left of the badge, then the punchline on the right. */
  setup: string;
  punch: string;
  runsOn: string;
  weakness: string;
}

/** Whether everybody's joke shows beside their badge. Off: only badges you touch talk. */
export const JOKES = false;

/** The jokes, by role, so a new person in the same role gets one too. Edit freely. */
const LINES: Record<string, BadgeLine> = {
  'Lead Student Organizer & Head of Tech': { setup: 'It works on my machine.', punch: 'So we’re shipping the machine.', runsOn: 'Four chats at once', weakness: '“Quick question”' },
  'Technical Operations Lead': { setup: 'Never deploys on a Friday.', punch: 'The hackathon is on a weekend.', runsOn: 'Green dashboards', weakness: 'One red dashboard' },
  'Head of Design & Branding': { setup: 'Moved the logo 2 pixels.', punch: 'Slept well for the first time.', runsOn: 'White space', weakness: '“Make it pop”' },
  'Sponsorship & Industry Relations': { setup: 'Just circling back', punch: 'on circling back.', runsOn: 'Firm handshakes', weakness: 'Unread emails' },
  'Frontend volunteer': { setup: 'Can centre a div.', punch: 'Has witnesses.', runsOn: 'Flexbox and faith', weakness: 'Old browsers' },
  'Backend volunteer': { setup: 'You’ll never see the work.', punch: 'Unless it breaks.', runsOn: 'Status 200', weakness: 'Status 500' },
  'Workshop coordinator': { setup: 'Any questions?', punch: 'Please. Anyone. Anything.', runsOn: 'Raised hands', weakness: 'Awkward silence' },
  'Network volunteer': { setup: 'Did you turn it off', punch: 'and, more importantly, on?', runsOn: 'Five bars', weakness: 'Thick walls' },
  'UX researcher': { setup: 'There are no wrong answers.', punch: 'Interesting that you clicked that.', runsOn: 'Sticky notes', weakness: '“I’d never use this”' },
  'Stage manager': { setup: 'You have two minutes left.', punch: 'You had two minutes left.', runsOn: 'A loud stopwatch', weakness: '“One last slide”' },
  'Community liaison': { setup: 'Knows everyone here.', punch: 'Now knows you too.', runsOn: 'Hellos', weakness: 'Forgetting one name' },
  'Photography volunteer': { setup: 'Act natural.', punch: 'No, not like that.', runsOn: 'Golden hour', weakness: 'Blinkers' },
  'Accessibility volunteer': { setup: 'Read your slide from row 20.', punch: 'Row 20 has notes.', runsOn: 'High contrast', weakness: 'Light grey on white' },
  'Hardware lab assistant': { setup: 'That smell is normal.', punch: 'That smoke is not.', runsOn: '5 volts', weakness: '12 volts' },
  'Social media editor': { setup: 'Wrote one caption.', punch: 'In only 41 drafts.', runsOn: 'Notifications', weakness: 'Typos, after posting' },
  'Mentor coordinator': { setup: 'I know a person', punch: 'who knows your bug.', runsOn: 'Good introductions', weakness: 'Calendar clashes' },
  Illustrator: { setup: 'It’s only a sticker.', punch: 'It has a backstory.', runsOn: 'Fresh markers', weakness: 'Drawing hands' },
  'Logistics volunteer': { setup: 'Has the spare cable.', punch: 'Has the spare spare cable.', runsOn: 'Checklists', weakness: 'Unlabelled boxes' },
  'Registration volunteer': { setup: 'Your name is on the list.', punch: 'Your spelling is not.', runsOn: 'Alphabetical order', weakness: 'Six people called Rahul' },
  'AV technician': { setup: 'Can everyone hear me?', punch: 'Can everyone hear me now?', runsOn: 'Fresh batteries', weakness: 'Feedback. The loud kind.' },
};

/** For roles not listed above. They take turns, so neighbours never share one. */
const SPARE: BadgeLine[] = [
  { setup: 'Officially on the team.', punch: 'Still looking for the Wi-Fi password.', runsOn: 'Free snacks', weakness: 'Early mornings' },
  { setup: 'Came for one meeting.', punch: 'That was months ago.', runsOn: 'Group chats', weakness: 'Muted group chats' },
  { setup: 'Has a plan.', punch: 'It’s called tomorrow.', runsOn: 'Deadlines', weakness: 'Extended deadlines' },
  { setup: 'Ask me anything.', punch: 'Except where the charger is.', runsOn: '12% battery', weakness: '11% battery' },
  { setup: 'Slept eight hours.', punch: 'This week.', runsOn: 'Canteen tea', weakness: 'A closed canteen' },
  { setup: 'Everything is under control.', punch: 'Please don’t check.', runsOn: 'Quiet confidence', weakness: 'Follow-up questions' },
];

export const lineFor = (member: CrewMember, i: number) => LINES[member.role?.trim() ?? ''] ?? SPARE[i % SPARE.length];

/** What a badge says when somebody pulls on it. */
export const GRABBED: [string, string][] = [
  ['Hey!', 'I’m attached to that.'],
  ['Careful.', 'The strap was the whole budget.'],
  ['This is not', 'how networking works.'],
  ['Pull harder.', 'See what HR says.'],
];
export const THROWN: [string, string][] = [
  ['Wheeee!', 'Again, again.'],
  ['And it’s out', 'of the park.'],
  ['Production-tested.', 'Barely.'],
];
/** The strap about to go, gone, the landing, and the repair. */
export const STORY: Record<'strain' | 'tear' | 'land' | 'mend', [string, string][]> = {
  strain: [['Easy now.', 'That strap has feelings.'], ['Nope, nope,', 'nope, nope.'], ['It’s a badge,', 'not a gym.']],
  tear: [['Oh.', 'You actually did it.'], ['Again?', 'Really?'], ['Rrrip.', 'There goes the deposit.']],
  land: [['Ouch.', 'Nobody saw that.'], ['Five-second rule!', 'Pick it up.'], ['Floor: 1', 'Badge: 0']],
  mend: [['Bit of tape.', 'Good as new.'], ['More tape.', 'Mostly tape now.'], ['Fixed it.', 'Please stop.']],
};
