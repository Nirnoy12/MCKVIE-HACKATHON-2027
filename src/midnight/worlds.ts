/**
 * Colour theme: Magma, the colour scale data scientists use for heatmaps.
 * Mostly black, with one moving light per scene. Two rooms are bright lavender,
 * Problems and Countdown, and the page is hottest at Register.
 * Pink (#FF8FBF) is for small highlights only. No yellow or orange outside the mascot
 * himself, and no surface is white.
 */
export interface World {
  /** hottest part of the light, its body, its falloff, the dark */
  bg: [string, string, string, string];
  beam: {
    /** Tilt in radians, positive leans right */
    lean: number;
    /** Half width where it leaves the lamp, and how much it opens */
    width: number;
    spread: number;
    power: number;
  };
  /** Glow on the mascot's outline, left and right */
  rim: [string, string];
  rimPower: number;
  /** Light on the mascot's front, 0 for a pure silhouette */
  front: number;
  /** Floating bars and markers */
  hull: string;
  text: string;
  soft: string;
  accent: string;
  /** Fill of buttons */
  button?: string;
  /** A bright room: dark words, dark motes, and light all over */
  light?: boolean;
}

const common = {
  text: '#F7F0F6',
  soft: '#B9A9C4',
  accent: '#FF8FBF',
  rim: ['#FF6BA8', '#B58CFF'] as [string, string],
  rimPower: 1.5,
};

export const MAGMA: World = {
  ...common,
  bg: ['#4A1D7E', '#2A1160', '#110735', '#000003'],
  beam: { lean: -0.16, width: 0.3, spread: 0.34, power: 1 },
  front: 0.62,
  hull: '#170725',
};
/** Cool violet: the idea forms */
export const VIOLET: World = {
  ...common,
  bg: ['#4C1F7A', '#24104F', '#0D0529', '#000003'],
  beam: { lean: 0.5, width: 0.2, spread: 0.4, power: 1 },
  front: 0.62,
  hull: '#130726',
};
/** The bright room: misty lavender with violet shade, for the problems and the countdown */
export const LAVENDER: World = {
  ...common,
  text: '#1A0B33',
  soft: '#35214F',
  accent: '#5A1FB8',
  button: '#A78FD6',
  rim: ['#FFFFFF', '#B78CFF'],
  rimPower: 0.9,
  bg: ['#E6DBF5', '#C9B7E8', '#A893CF', '#85739F'],
  beam: { lean: 0.12, width: 0.4, spread: 0.4, power: 1 },
  front: 0.95,
  hull: '#C3B1E2',
  light: true,
};
/** Quieter, behind the longest copy */
export const PLUM: World = {
  ...common,
  bg: ['#6E2470', '#34125E', '#110828', '#000003'],
  beam: { lean: 0.3, width: 0.15, spread: 0.28, power: 0.95 },
  front: 0.56,
  hull: '#130726',
};
/** The hottest scene, still dark enough for light text */
export const CORAL: World = {
  ...common,
  bg: ['#A32D6B', '#7A2468', '#300D54', '#000003'],
  beam: { lean: -0.16, width: 0.3, spread: 0.34, power: 0.82 },
  front: 0.62,
  hull: '#1B0726',
};

/** One entry per page section, in page order. */
export const WORLDS = [MAGMA, VIOLET, LAVENDER, PLUM, LAVENDER, CORAL];
/** Section with the flight through AI, chips and apps */
export const SHAPED = 1;
/** Section with the statement and the six problems */
export const PINNED = 2;
/** Shares of that section between which the six problems pass by */
export const TOUR = [0.2, 0.975];

/** When the hall opens, the same moment as on the current homepage */
export const START = Date.parse('2027-03-13T10:00:00+05:30');
/** Section with one day at a time */
export const DAYS = 3;
/** Section where his goggles count the seconds */
export const COUNTING = 4;
