/** Words the visitor plays with in About. No 3D here, so the page can use it at once. */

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

/** The flights between the stops of About, as shares of its story */
const FLIGHTS = [[0.07, 0.135], [0.235, 0.295], [0.37, 0.43], [0.525, 0.58], [0.69, 0.745], [0.875, 0.94]];
/**
 * The camera covers far more ground in a flight than at a stop, so a flight gets more of
 * the scroll. The same turn of the wheel then moves the picture about as much everywhere.
 */
const STEPS = 1000;
const PACE = (() => {
  const soft = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const sums = [0];
  for (let i = 0; i < STEPS; i++) {
    const h = (i + 0.5) / STEPS;
    const flying = Math.max(...FLIGHTS.map(([a, b]) => soft(a - 0.008, a + 0.012, h) * (1 - soft(b - 0.012, b + 0.008, h))));
    // The six apps need room as well
    const apps = h > 0.745 && h < 0.875 ? 0.45 : 0;
    sums.push(sums[i] + 1 + 2.4 * flying + apps);
  }
  return sums.map((s) => s / sums[STEPS]);
})();
/** How far the story of About is, for the share of the section scrolled */
export const storyAt = (share: number) => {
  let [a, b] = [0, STEPS];
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (PACE[m] <= share) a = m;
    else b = m;
  }
  return Math.max(0, Math.min(1, (a + (share - PACE[a]) / (PACE[b] - PACE[a])) / STEPS));
};
/** The other way round: where to scroll for a moment of the story */
export const shareAt = (story: number) => {
  const x = Math.max(0, Math.min(1, story)) * STEPS;
  const i = Math.min(STEPS - 1, Math.floor(x));
  return PACE[i] + (PACE[i + 1] - PACE[i]) * (x - i);
};

export const APPS = ['Flood watch', 'Helpdesk agent', 'Ward monitor', 'Open ledger', 'Read with me', 'Link guard'];
/** Which app the wheel faces: scrolling walks through them, a drag adds to it */
export const wheelTurn = (h: number, drag: number) => Math.max(0, Math.min(1, (h - 0.74) / 0.135)) * 5 - drag * 0.955 + 12;
