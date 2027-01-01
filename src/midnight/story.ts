/** Words the visitor plays with in About. No 3D here, so the page can use it at once. */

import { TOUR } from './worlds';

export const QUESTIONS = ['Which street floods first tonight?', 'Teach robots to read Bengali', 'Is this link safe to open?'];

export interface Token {
  text: string;
  id: string;
  /** Follows the one before without a space */
  joined: boolean;
}

/** A simple splitter in the spirit of real ones: word parts and signs become their own tokens */
export function tokenize(text: string): Token[] {
  const list: Token[] = [];
  const add = (part: string, joined: boolean) => {
    let n = 7;
    for (const c of part) n = (n * 31 + c.codePointAt(0)!) % 49999;
    list.push({ text: part, id: String(n + 1), joined });
  };
  for (const word of text.match(/[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{M}\p{N}]/gu) ?? []) {
    const signs = !/[\p{L}\p{N}]/u.test(word);
    const cut = word.length > 5 ? word.search(/(ing|tion|ness|ers|ly|s)$/) : -1;
    if (cut > 2) {
      add(word.slice(0, cut), false);
      add(word.slice(cut), true);
    } else if (word.length > 8) {
      const half = Math.ceil(word.length / 2);
      add(word.slice(0, half), false);
      add(word.slice(half), true);
    } else add(word, signs);
  }
  return list.slice(0, 11);
}

/** The sentence a visitor completes, one word at a time. Any path through it makes sense. */
export const PROMPT = ['We', 'will', 'build'];
export const OPTIONS = [
  ['apps', 'robots', 'maps', 'agents'],
  ['warning', 'helping', 'teaching', 'guiding'],
  ['farmers', 'drivers', 'patients', 'students'],
  ['offline', 'daily', 'instantly', 'freely'],
];
const ODDS = [
  [46, 27, 18, 9],
  [12, 52, 21, 15],
  [24, 9, 58, 9],
  [31, 14, 8, 47],
];
/** Made-up chances in percent, shifting with the word chosen before */
export const oddsFor = (picks: number[], step = picks.length) => ODDS[(step + (picks[step - 1] ?? 0)) % 4];
export const likeliest = (picks: number[]) => {
  const odds = oddsFor(picks);
  return odds.indexOf(Math.max(...odds));
};
export const sentence = (picks: number[]) => [...PROMPT, ...picks.map((p, i) => OPTIONS[i][p])].join(' ');

const STEPS = 1000;
const soft = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** 1 inside any of the stretches, with soft ends */
const within = (list: number[][], out: number, into: number) => (h: number) =>
  Math.max(...list.map(([a, b]) => soft(a - out, a + into, h) * (1 - soft(b - into, b + out, h))));
/** Spread the scroll over a section: a part with twice the weight gets twice the scroll */
const spread = (weight: (h: number) => number) => {
  const sums = [0];
  for (let i = 0; i < STEPS; i++) sums.push(sums[i] + weight((i + 0.5) / STEPS));
  const pace = sums.map((s) => s / sums[STEPS]);
  return {
    /** How far the section's story is, for the share of it scrolled */
    at: (share: number) => {
      let [a, b] = [0, STEPS];
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (pace[m] <= share) a = m;
        else b = m;
      }
      return Math.max(0, Math.min(1, (a + (share - pace[a]) / (pace[b] - pace[a])) / STEPS));
    },
    /** The other way round: where to scroll for a moment of the story */
    share: (story: number) => {
      const x = Math.max(0, Math.min(1, story)) * STEPS;
      const i = Math.min(STEPS - 1, Math.floor(x));
      return pace[i] + (pace[i + 1] - pace[i]) * (x - i);
    },
    size: sums[STEPS] / STEPS,
  };
};

/** The flights between the stops of About, as shares of its story */
const FLIGHTS = [[0.07, 0.135], [0.235, 0.295], [0.37, 0.43], [0.525, 0.58], [0.69, 0.745], [0.875, 0.94]];
const flying = within(FLIGHTS, 0.008, 0.012);
/**
 * How fast the camera goes in tenths of a flight, next to that flight's own top speed
 * (from PATH in journey.ts). Slow ends need less scroll, and the top speed stays as it is.
 */
const SPEED = [0.55, 0.74, 0.97, 1, 0.98, 0.88, 0.88, 0.88, 0.8, 0.58, 0.5];
const thrust = (h: number) => {
  const flight = FLIGHTS.find(([a, b]) => h >= a && h < b);
  if (!flight) return SPEED[0];
  const x = ((h - flight[0]) / (flight[1] - flight[0])) * 10;
  const i = Math.floor(x);
  return SPEED[i] + (SPEED[i + 1] - SPEED[i]) * (x - i);
};
/** Stretches where nothing follows the scroll: they get less of it, the rest moves as before */
const STILL = 0.68;
const resting = within([[0, 0.058], [0.31, 0.358], [0.445, 0.513], [0.958, 1.02]], 0.006, 0.006);
/**
 * The camera covers far more ground in a flight than at a stop, so a flight gets more of
 * the scroll. The same turn of the wheel then moves the picture about as much everywhere.
 * The section's height in midnight.css goes with the size of this.
 */
export const ABOUT = spread((h) => 1 + (3.4 * thrust(h) - 1) * flying(h) + (h > 0.745 && h < 0.875 ? 0.45 : 0) - STILL * resting(h));

/** In Problems: from one problem to the next is a step, and around each he just holds it */
const STEP = (TOUR[1] - TOUR[0]) / 6;
const holding = within(
  [0, 1, 2, 3, 4, 5].map((i) => [TOUR[0] + STEP * (i + (i ? 0.22 : 0.02)), TOUR[0] + STEP * (i + (i < 5 ? 0.78 : 1))]),
  0.004,
  0.006
);
export const PROBLEMS = spread((h) => 1 - STILL * holding(h));

export const APPS = ['Flood watch', 'Helpdesk agent', 'Ward monitor', 'Open ledger', 'Read with me', 'Link guard'];
/** Which app the wheel faces: scrolling walks through them, a drag adds to it */
export const wheelTurn = (h: number, drag: number) => Math.max(0, Math.min(1, (h - 0.74) / 0.135)) * 5 - drag * 0.955 + 12;
