import * as THREE from 'three';
import { MOTIONS, applyBody, phase } from './proceduralMotions';
import { createActor, STATES } from './characterActivities';

// move: [pose, seconds, speech, eyes]
const MOVES: Record<string, [string, number, string?, string?]> = {
  code: ['coding', 9.5], tea: ['drinkingTea', 6], coffee: ['drinkingCoffee', 6], eat: ['eating', 6],
  call: ['calling', 6, 'Hello, team?'], phone: ['phoneCheck', 5], goggles: ['adjust', 2.5],
  look: ['look', 4], stretch: ['stretching', 3], flex: ['flexing', 3, 'Gym time!', '^'],
  read: ['reading', 7], dance: ['dancing', 5, 'My song!', '^'], celebrate: ['celebrating', 3, 'It works!', '^'],
  game: ['gaming', 6], funny: ['laugh', 3, 'That tickles!', '>'], wave: ['waving', 3, 'Hi there!', '^'],
  visitor: ['idle', 3, 'I see you!', 'O'], think: ['thinking', 6, 'Hmm…'], thumbs: ['thumbs', 3, '👍 Nice!', '^'],
  jump: ['celebrating', 1, 'Boing!'], spin: ['idle', 1.4, 'Wheee!'], flip: ['celebrating', 1.8, 'Watch this!'],
  debug: ['debugging', 3, 'Hmm… why?', 'O'], ponder: ['ponder', 3],
};
// seconds per stunt, then [height, forward flips, turns, side rolls]
const STUNT: Record<string, number> = { jump: 0.9, victoryJump: 1.3, flip: 1.4, frontflip: 1.4, sideflip: 1.4, cartwheel: 1.8, spin: 1.2, superhero: 1.6, breakdance: 3, moonwalk: 3.5, balance: 3.5, fall: 2.8, pushup: 4.5, hop: 1.8, spinJump: 1.4, forwardRoll: 1.5, backRoll: 1.5, handstand: 3, rapidSpin: 1.8, spinDance: 3 };
const AIR: Record<string, number[]> = { jump: [0.35, 0, 0, 0], victoryJump: [0.55, 0, 0, 0], flip: [0.75, -1, 0, 0], frontflip: [0.7, 1, 0, 0], sideflip: [0.7, 0, 0, 1], cartwheel: [0.15, 0, 0, -1], spin: [0.1, 0, 1, 0], superhero: [0.9, 0, 0, 0], breakdance: [0, 0, 4, 0], hop: [0.15, 0, 0, 0], spinJump: [0.55, 0, 1, 0], forwardRoll: [0, 1, 0, 0], backRoll: [0, -1, 0, 0], rapidSpin: [0.1, 0, 4, 0], spinDance: [0, 0, 3, 0] };

type V = [number, number, number];
type Hand = V | ((t: number) => V);
const S = (r?: Hand, l?: Hand, extra: object = {}) => ({ r, l, ...extra });
const wig = (x: number, y: number, z: number, ax: number, ay: number, f: number) =>
  (t: number): V => [x + ax * Math.sin(t * f), y + ay * Math.sin(t * f), z];
const bite = (t: number): V => {
  const k = THREE.MathUtils.smoothstep(Math.sin(t * 2), 0, 0.8);
  return [-0.25 + 0.17 * k, 0.95 + 0.33 * k, 0.45];
};
const sit = { sit: true };
// Extra poses, added to the poses your actor already knows
Object.assign(STATES, {
  pocket: S([-0.28, 0.75, 0.2], undefined, { prop: 'phone', nod: 0.2 }),
  dial: S([-0.12, 1.05, 0.45], [0.05, 1.05, 0.45], { prop: 'phone', nod: 0.3 }),
  talk: S([-0.43, 1.48, 0.14], wig(0.4, 1.05, 0.35, 0.08, 0.12, 5), { prop: 'phone' }),
  selfie: S([-0.45, 1.55, 0.45], [0.4, 1.35, 0.2], { prop: 'phone', tilt: 0.2 }),
  burger: S(bite, [0.2, 0.92, 0.42], sit), noodles: S(bite, [0.15, 0.95, 0.45], sit),
  biscuit: S(bite, [0.2, 0.92, 0.42], sit), water: S(bite, [0.2, 0.92, 0.42], sit),
  trophy: S([-0.2, 1.18, 0.5], [0.2, 1.18, 0.5]), medal: S([-0.18, 1.2, 0.5]),
  certificate: S([-0.18, 1.1, 0.5], [0.18, 1.1, 0.5]), badge: S([-0.3, 1.3, 0.45]),
  bulb: S([-0.45, 1.6, 0.15], undefined, { nod: -0.25 }),
  hoodie: S([-0.1, 1.15, 0.4], [0.1, 1.15, 0.4], { nod: 0.25 }),
  clap: S(wig(-0.1, 1.12, 0.45, 0.07, 0, 14), wig(0.1, 1.12, 0.45, -0.07, 0, 14)),
  highfive: S([-0.5, 1.45, 0.35]), handshake: S(wig(-0.15, 0.95, 0.55, 0, 0.08, 9)),
  facepalm: S([-0.05, 1.45, 0.45], undefined, { nod: 0.25 }),
  scared: S([-0.15, 1.35, 0.42], [0.15, 1.35, 0.42], { lean: -0.2 }),
  excited: S(wig(-0.45, 1.3, 0.3, 0, 0.15, 10), wig(0.45, 1.3, 0.3, 0, 0.15, 10), { bounce: true }),
  confused: S(wig(-0.42, 1.55, 0.12, 0, 0.03, 12), [0.45, 1.05, 0.3], { tilt: 0.25 }),
  robot: S((t: number): V => [-0.5, Math.sin(t * 4) > 0 ? 1.45 : 0.9, 0.2], (t: number): V => [0.5, Math.sin(t * 4) > 0 ? 0.9 : 1.45, 0.2]),
  present: S(wig(-0.55, 1.15, 0.3, 0.05, 0.03, 3)),
  yawn: S([-0.5, 1.5, 0], [0.5, 1.5, 0], { nod: -0.3 }),
  superheroPose: S([-0.3, 0.8, 0.15], [0.3, 0.8, 0.15], { nod: -0.1 }),
  balance: S([-0.58, 1.2, 0], [0.58, 1.2, 0]),
  pushup: S([-0.25, 1.1, 0.55], [0.25, 1.1, 0.55], { nod: -0.3 }),
});
const keysAt = (x: number) => wig(x, 0.93, 0.45, 0, 0.03, 14);
Object.assign(STATES, {
  headphonesCoding: S(keysAt(-0.14), keysAt(0.14), { sit: true, prop: 'phones', nod: 0.12 }),
  multiMonitor: S(keysAt(-0.14), keysAt(0.14), sit),
  deadline: S(keysAt(-0.14), keysAt(0.14), { sit: true, lean: 0.2, nod: 0.15 }),
  hologram: S(wig(-0.3, 1.25, 0.5, 0.15, 0.08, 3), wig(0.3, 1.15, 0.5, -0.1, 0.1, 4)),
  takeBreak: S([-0.2, 0.95, 0.3], [0.2, 0.95, 0.3], { sit: true, lean: -0.2, nod: -0.1 }),
  snacks: S(bite, [0.2, 0.92, 0.42], sit),
  cupBothHands: S([-0.07, 1.12, 0.45], [0.07, 1.12, 0.45], { sit: true, prop: 'mug' }),
  happyCoffee: S([-0.1, 1.15, 0.45], [0.45, 1.5, 0], { prop: 'mug', bounce: true }),
  singleFlex: S([-0.42, 1.42, 0.05]), flexLook: S([-0.42, 1.42, 0.05], undefined, { tilt: -0.25 }),
  shoulderStretch: S([0.15, 1.2, 0.42], wig(0.45, 1.05, 0, 0, 0.2, 2)),
  workoutRest: S([-0.2, 0.92, 0.35], [0.2, 0.92, 0.35], { sit: true, lean: 0.3, nod: 0.2 }),
  scrollPhone: S(wig(-0.12, 1.05, 0.45, 0, 0.05, 6), undefined, { prop: 'phone', nod: 0.3 }),
  textMessage: S(wig(-0.06, 1.05, 0.45, 0.02, 0.02, 18), wig(0.06, 1.05, 0.45, -0.02, 0.02, 18), { prop: 'phone', nod: 0.3 }),
  notification: S([-0.12, 1.2, 0.45], [0.42, 1.25, 0.3], { prop: 'phone' }),
  phoneLaugh: S([-0.43, 1.48, 0.14], [0.1, 0.9, 0.34], { prop: 'phone', bounce: true, nod: -0.2 }),
  funnyDance: S(wig(-0.4, 1.2, 0.3, 0.2, 0.4, 9), wig(0.4, 1.2, 0.3, 0.2, -0.4, 9), { bounce: true }),
  victoryDance: S(wig(-0.5, 1.55, 0.1, 0.1, 0, 8), wig(0.5, 1.55, 0.1, 0.1, 0, 8), { bounce: true }),
  music: S([-0.42, 1.5, 0.12], [0.42, 1.5, 0.12], { prop: 'phones', tilt: 0.15, bounce: true }),
  cheer: S(wig(-0.45, 1.45, 0.2, 0, 0.2, 11), wig(0.45, 1.45, 0.2, 0, -0.2, 11), { bounce: true }),
  welcome: S(wig(-0.58, 1.1, 0.35, 0.06, 0, 4), wig(0.58, 1.1, 0.35, -0.06, 0, 4)),
  countdown: S([-0.3, 1.2, 0.5], undefined, { nod: 0.2 }),
  timeUp: S([-0.2, 1.35, 0.42], [0.2, 1.35, 0.42], { nod: -0.2 }),
  errorDrama: S([-0.4, 1.55, 0.2], [0.4, 1.55, 0.2], { lean: -0.2, nod: -0.25 }),
});
Object.assign(STATES, {
  mouse: S(wig(-0.33, 0.92, 0.42, 0.05, 0, 3), [0.14, 0.93, 0.45], sit),
  nightCoding: S(keysAt(-0.14), keysAt(0.14), { sit: true, prop: 'phones', nod: 0.2 }),
  answerCall: S([-0.25, 1.25, 0.4], undefined, { prop: 'phone' }),
  listening: S([-0.43, 1.48, 0.14], undefined, { prop: 'phone', tilt: 0.2 }),
});
// filled in only if your characterActivities.ts does not have them
STATES.sitIdle ??= S([-0.2, 0.92, 0.42], [0.2, 0.92, 0.42], sit);
STATES.look ??= S();
STATES.calling ??= S([-0.43, 1.48, 0.14], undefined, { prop: 'phone' });
STATES.phoneCheck ??= S([-0.1, 1.05, 0.45], undefined, { prop: 'phone', nod: 0.3 });
STATES.thumbs ??= S([-0.36, 1.08, 0.5]);
const daysLeft = Math.max(0, Math.ceil((Date.parse('2027-03-13T10:00:00+05:30') - Date.now()) / 864e5));
Object.assign(MOVES, {
  surprised: ['surprised', 3, 'Whoa!', 'O'], superheroPose: ['superheroPose', 3.5], funnyDance: ['funnyDance', 3.5],
  nightCoding: ['nightCoding', 4, '2 AM bug fixing…'],
  rapidSpin: ['celebrating', 2.5, 'Wheee!'], spinDance: ['funnyDance', 3.5],
  cheer: ['cheer', 3.5, 'Go hackers!', '^'], welcome: ['welcome', 3.5, 'Welcome, hackers!', '^'],
  deadline: ['deadline', 4, 'Deadline!!', 'O'], timeUp: ['timeUp', 3.5, 'Time’s up!', 'O'],
  errorDrama: ['errorDrama', 3.5, 'Nooo, an error!', '×'], countdown: ['countdown', 3.5, `${daysLeft} days to go!`],
  happyCoffee: ['happyCoffee', 3.5, 'Coffee!', '^'], notification: ['notification', 3, 'Ooh!', 'O'],
  music: ['music', 4, '♪ ♫', '^'], phoneLaugh: ['phoneLaugh', 3.5, 'Haha!', '>'],
  victoryJump: ['celebrating', 2, 'Yes!', '^'], frontflip: ['celebrating', 2.1], sideflip: ['stretching', 2.1],
  cartwheel: ['stretching', 2.5], superhero: ['superheroPose', 2.3], breakdance: ['balance', 3.7, 'Check this!'],
  moonwalk: ['idle', 4.2], balance: ['balance', 4.2], fall: ['surprised', 3.5, 'Oops!', 'O'],
  pushup: ['pushup', 5.2], hop: ['idle', 2.5], trophy: ['trophy', 3.5, 'We won!', '^'],
  talk: ['talk', 4, 'Yes, we’re on it!'],
});
Object.assign(MOVES, {
  flip: ['stuntArms', 1.9, 'Watch this!'], frontflip: ['stuntArms', 2.1], jump: ['stuntArms', 1.4, 'Boing!'],
  victoryJump: ['stuntArms', 2, 'Yes!', '^'], spinJump: ['stuntArms', 2.1], forwardRoll: ['stuntArms', 2.1],
  backRoll: ['stuntArms', 2.1], handstand: ['celebrating', 3.7],
});
for (const k of Object.keys(MOTIONS)) MOVES[k] = [k, 6];
const FACE: Record<string, string> = { confused: '?', debugging: '?', errorDrama: '×', sleeping: '–', excited: '★', thinking: '…', scared: '⊙', flexing: '^', frontPose: '^', laugh: '>', failedWorkout: '×' };
for (const k of Object.keys(STATES)) {
  if (!MOVES[k] && !Object.values(MOVES).some((m) => m[0] === k)) MOVES[k] = [k, 3.5];
}
const SEQ: Record<string, string[]> = {
  project: ['code', 'excited', 'victoryJump', 'celebrate'],
  idea: ['think', 'confused', 'bulb', 'jump', 'code'],
  callSeq: ['pocket', 'phone', 'dial', 'call', 'talk', 'excited', 'pocket'],
  wakeUp: ['sleeping', 'yawn', 'stretch'],
  workout: ['workingOut', 'pushup', 'singleFlex', 'flexLook', 'celebrate', 'workoutRest'],
  danceShow: ['hiphop', 'robot', 'disco', 'shuffle', 'popping', 'bollywood', 'spinDance', 'victoryDance'],
  winner: ['visitor', 'dance', 'spin', 'flip', 'trophy', 'celebrate'],
};
const AUTO = [...Object.keys(SEQ), ...Object.keys(MOVES).filter((k) => !['idle', 'sitIdle', 'pocket', 'dial', 'talk'].includes(k))];
const CARD = ['wave', 'goggles', 'wave', 'flex', 'ponder', 'phone', 'celebrate']; // one per timeline event
const LINES = ['Welcome!', 'Listen up…', 'Team up!', 'Let’s hack!', 'Ask a mentor!', 'Ship it!', 'We did it!'];
const FUN = ['funny', 'wave', 'visitor', 'thumbs', 'clap', 'surprised', 'facepalm'];
const TAP: Record<string, string[]> = {
  head: ['surprised'], face: ['visitor'], goggles: ['goggles'], hoodie: ['hoodie'], belly: ['funny'],
  hand: ['wave', 'highfive'], legs: ['jump'], laptop: ['code'], mug: ['tea', 'coffee'], book: ['read'],
  bell: ['flex', 'workingOut'], phones: ['dance'], pad: ['game'], phone: ['callSeq'], trophy: ['winner', 'trophy'],
};
const pickOne = (list: string[]) => list[Math.floor(Math.random() * list.length)];
const CODE = [
  ['def build_future():\n    skills = ["Python", "AI", "ML"]\n    return "Hello, Developer!"\n\nprint(build_future())', 'Hello, Developer!'],
  ['team = ["you", "me"]\nfor dev in team:\n    print("ship it,", dev)', 'ship it, you\nship it, me'],
  ['scores = [8, 9]\navg = sum(score) / 2\nprint(avg)', "NameError: 'score' is not defined"],
];

export function createPet(
  host: HTMLElement, anchor: HTMLElement, camera: THREE.Camera, desk: THREE.Group,
  getActor: () => ReturnType<typeof createActor> | null,
  musicUrl: string,
) {
  // Clickable things on the desk (no colour means an invisible hit box)
  const zones = ([
    ['laptop', 0, 0.78, 0.65, 0.56, 0.3, 0.34], ['mug', 0.44, 0.72, 0.7, 0.18, 0.18, 0.18],
    ['book', -0.55, 0.72, 0.62, 0.3, 0.17, 0.22], ['bell', -0.72, 0.68, 0.42, 0.2, 0.09, 0.09, 0x33302e],
    ['phones', -0.44, 0.67, 0.42, 0.16, 0.07, 0.14, 0xb76549], ['pad', 0.45, 0.67, 0.42, 0.2, 0.05, 0.11, 0x2b2b2e],
    ['phone', 0.36, 0.72, 0.85, 0.09, 0.16, 0.025, 0x22242a], ['trophy', -0.76, 0.74, 0.8, 0.11, 0.2, 0.11, 0xd4a537],
  ] as [string, number, number, number, number, number, number, number?][]).map(([n, x, y, z, w, h, d, color]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: color ?? 0 }));
    m.visible = color !== undefined;
    m.name = n;
    m.position.set(x, y, z);
    desk.add(m);
    return m;
  });

  const el = (tag: string, css: string, parent: HTMLElement) => {
    const node = document.createElement(tag);
    node.style.cssText = css;
    parent.appendChild(node);
    return node;
  };
  const ide = el('div', 'position:absolute;width:min(224px,calc(100% - 24px));display:none;border-radius:10px;overflow:hidden;background:#1e1b22;color:#d8f3dc;font:10.5px/1.5 ui-monospace,monospace;box-shadow:0 14px 30px -14px #000a;z-index:2', host);
  el('div', 'padding:4px 10px;background:#302b36;color:#bbb', ide).textContent = '● ● ●  main.py';
  const pre = el('pre', 'margin:0;padding:8px 10px;min-height:116px;white-space:pre-wrap;font:inherit', ide);
  const bubble = el('div', 'position:absolute;display:none;transform:translateX(-50%);max-width:calc(100% - 24px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:6px 12px;border-radius:14px;background:#F7F2E9;color:#514239;font-weight:600;font-size:13px;box-shadow:0 8px 20px -10px #0006', host);
  const toggle = el('button', 'position:fixed;right:16px;bottom:16px;z-index:60;padding:8px 14px;border-radius:99px;background:#F7F2E9;color:#514239;font-size:13px;cursor:pointer;pointer-events:auto;box-shadow:0 8px 20px -10px #0008', document.body);
  toggle.textContent = '♪ Play music';
  const music = new Audio(musicUrl);
  music.loop = true;
  music.volume = 0.5;

  let audio: AudioContext | null = null;
  let soundOn = false;
  toggle.onclick = () => {
    soundOn = !soundOn;
    audio ??= new AudioContext();
    toggle.textContent = soundOn ? '♪ Pause music' : '♪ Play music';
    if (!soundOn) { music.pause(); return; }
    music.play().catch(() => { soundOn = false; toggle.textContent = '♪ music.mp3 not found'; });
    user('dance');
  };

  // Activity menu: play anything on demand
  const MENU: [string, string][] = [
    ['Coding & developer', 'coding typing mouse debugging thinking confused adjust headphonesCoding multiMonitor writing hologram nightCoding takeBreak celebrating project idea'],
    ['Eating & drinking', 'drinkingTea drinkingCoffee cupBothHands happyCoffee eating burger noodles biscuit water snacks'],
    ['Phone & communication', 'pocket phoneCheck dial answerCall calling listening talk phoneLaugh notification scrollPhone textMessage selfie callSeq'],
    ['Fitness & acrobatics', 'singleFlex flexing flexLook workingOut pushup stretching shoulderStretch superheroPose workoutRest workout flip frontflip sideflip cartwheel spin rapidSpin jump victoryJump spinJump forwardRoll backRoll handstand hop balance superhero fall squats lunges jumpingJacks boxing shadowBoxing shoulderPress frontPose sideChest tricepsPose failedWorkout'],
    ['Dance, fun & hackathon', 'dancing robot funnyDance breakdance moonwalk spinDance victoryDance danceShow hiphop disco shuffle popping bollywood sideStep bodyWave headBob freestyle music gaming laugh clap waving thumbs surprised yawn sleeping wakeUp trophy medal certificate badge cheer welcome highfive handshake deadline countdown timeUp present bulb errorDrama winner'],
  ];
  const panel = el('div', 'position:fixed;left:16px;bottom:62px;z-index:60;width:330px;max-width:90vw;max-height:60vh;overflow:auto;overscroll-behavior:contain;display:none;pointer-events:auto;padding:12px;border-radius:14px;background:#FAF6EE;color:#2B211B;font-size:12px;box-shadow:0 14px 34px -14px #0009', document.body);
  MENU.forEach(([title, list]) => {
    el('div', 'margin:8px 0 4px;font-weight:700', panel).textContent = title;
    list.split(' ').forEach((k) => {
      const button = el('button', 'margin:2px;padding:4px 9px;border:1px solid #C9AE96;border-radius:99px;cursor:pointer;text-transform:capitalize', panel);
      const label = k.replace('Seq', ' sequence').replace(/([A-Z])/g, ' $1');
      button.textContent = label;
      button.dataset.key = k;
      button.onclick = () => { window.scrollTo({ top: 0 }); ask(k); say(label); };
    });
  });
  const opener = el('button', 'position:fixed;left:16px;bottom:16px;z-index:60;padding:8px 14px;border-radius:99px;background:#F7F2E9;color:#514239;font-size:13px;cursor:pointer;pointer-events:auto;box-shadow:0 8px 20px -10px #0008', document.body);
  opener.textContent = '☰ Activities';
  opener.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; };
  const squeak = () => {
    if (!audio || !soundOn) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    osc.frequency.setValueAtTime(300 + Math.random() * 300, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.18);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(now + 0.23);
  };

  let time = 0, name = 'sitIdle', until = 0, face = '', faceUntil = 0, sayUntil = 0;
  let nextAt = 2, userUntil = 0, pending = '';
  let deckIdx = 0;
  let current = '';
  let stunt = '', stuntAt = 0, turn = 0, spin = 0;
  let queue: string[] = [];
  let legs = { crouch: 0, tuck: 0, stride: 0, lift: 0 };
  let downX = 0, downAt = 0, px = 0, py = 0, clicks = 0, lastTap = 0, held = false;
  let dragX: number | null = null;
  let cards = 0, atHero = true, chars = 0, done = 0, snippet = 0;

  const say = (text: string) => { bubble.textContent = text; sayUntil = time + 2.2; };
  // A jump, spin or flip that is already in the air must land first
  const airborne = () => stunt !== '' && time >= stuntAt && time < stuntAt + STUNT[stunt];
  const play = (key: string, secs?: number) => {
    if (airborne()) return;
    if (SEQ[key]) { if (key === 'project') snippet = 0; queue = SEQ[key].slice(1); key = SEQ[key][0]; }
    const move = MOVES[key];
    if (!move) return;
    const [pose, duration, line, eyes] = move;
    stuntAt = time + (STATES[name]?.sit ? 0.5 : 0.3); // stand up and wind up
    stunt = key in STUNT ? key : '';
    name = pose;
    current = key;
    until = time + (secs ?? duration);
    nextAt = until + 2;
    if (line) say(line);
    if (eyes) { face = eyes; faceUntil = time + 1.8; }
    if (key === 'code') chars = done = 0;
  };
  // Visitor requests outrank the scheduler and the timeline reactions
  const user = (key: string) => {
    if (airborne()) { pending = key; return; }
    queue = [];
    play(key);
    userUntil = until;
    squeak();
  };
  // every activity plays one by one in order, with a 2 s gap between them
  const pick = () => {
    const key = AUTO[deckIdx % AUTO.length];
    deckIdx = (deckIdx + 1) % AUTO.length;
    return key;
  };

  const ray = new THREE.Raycaster();

  const tap = (e: PointerEvent) => {
    const actor = getActor();
    if (!actor) return;
    clicks = performance.now() - lastTap < 400 ? clicks + 1 : 1;
    lastTap = performance.now();
    if (clicks > 1) return user(clicks === 2 ? 'flip' : 'dance');
    const r = host.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const hit = ray.intersectObjects([...actor.targets, ...zones], false).find((h) => {
      for (let o = h.object.parent; o; o = o.parent) if (!o.visible) return false;
      return true;
    });
    let part = hit?.object.name ?? '';
    if (hit) {
      const q = actor.group.worldToLocal(hit.point.clone());
      if ((part === 'face' || part === 'head') && q.y > 1.44 && q.y < 1.66 && q.z > 0.25) part = 'goggles';
      if (part === 'belly' && q.y > 0.95) part = 'hoodie';
    }
    user(pickOne(TAP[part] ?? FUN));
  };

  const down = (e: PointerEvent) => { dragX = downX = px = e.clientX; downAt = performance.now(); held = false; };
  const move = (e: PointerEvent) => {
    px = e.clientX;
    py = e.clientY;
    if (dragX === null) return;
    spin += (e.clientX - dragX) * 0.012; // swipe to turn
    dragX = e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (dragX !== null && !held && Math.abs(e.clientX - downX) < 10 && performance.now() - downAt < 500) tap(e);
    dragX = null;
  };
  const cancel = () => { dragX = null; };
  const ask = (wanted: string) => user(MOVES[wanted] || SEQ[wanted] ? wanted : Object.keys(MOVES).find((k) => MOVES[k][0] === wanted) ?? '');
  const request = (e: Event) => ask((e as CustomEvent<string>).detail);
  const originalTouchAction = anchor.style.touchAction;
  anchor.style.touchAction = 'pan-y';
  anchor.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('character:play', request);

  const update = (t: number, dt: number, p: number) => {
    time = t;
    // Stay in step with whichever timeline cards are actually visible
    const shown = Array.from(host.parentElement?.querySelectorAll<HTMLElement>('.timeline-card') ?? [])
      .filter((c) => Number(c.style.opacity) > 0.6).length;
    if (shown > cards && t >= userUntil) {
      play(CARD[shown - 1] ?? 'wave', shown === CARD.length ? 3 : 2);
      say(LINES[shown - 1] ?? '');
    }
    cards = shown;
    atHero = p < 0.1;
    if (stunt && t >= stuntAt + STUNT[stunt]) {
      stunt = '';
      if (pending) { user(pending); pending = ''; }
    }
    if (!stunt && t >= until && queue.length) play(queue.shift()!);
    if (!stunt && t >= until) name = atHero ? 'sitIdle' : 'idle';
    if (!stunt && dragX === null && t >= Math.max(nextAt, until, userUntil) && host.style.visibility !== 'hidden') play(pick());
    // Long press: a random stunt
    if (dragX !== null && !held && performance.now() - downAt > 500 && Math.abs(px - downX) < 10) {
      held = true;
      user(pickOne(Object.keys(STUNT)));
    }

    const hr = host.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();
    const coding = ['coding', 'typing', 'headphonesCoding', 'multiMonitor', 'deadline'].includes(name);
    ide.style.display = coding ? 'block' : 'none';
    if (coding) {
      const [code, output] = CODE[snippet];
      chars = Math.min(code.length, chars + dt * 24);
      const finished = chars >= code.length;
      done = finished ? done + dt : 0;
      pre.textContent = code.slice(0, Math.floor(chars)) + (t % 1 < 0.5 ? '▌' : ' ')
        + (finished ? `\n\n$ python main.py\n${output}` : '');
      if (done > 2) {
        const failed = output.includes('Error');
        play(failed ? 'debug' : 'celebrate');
        snippet = (snippet + 1) % CODE.length;
        chars = done = 0;
      }
      const mobile = hr.width < 768;
      const ideW = Math.min(224, hr.width - 24);
      ide.style.left = `${Math.max(12, mobile ? hr.width - ideW - 12 : Math.min(ar.right - hr.left - 100, hr.width - ideW - 12))}px`;
      ide.style.top = `${Math.max(12, mobile ? ar.top - hr.top - 12 : ar.top - hr.top + ar.height * 0.26)}px`;
    }
    bubble.style.display = t < sayUntil ? 'block' : 'none';
    bubble.style.left = `${THREE.MathUtils.clamp(ar.left - hr.left + ar.width / 2, 80, Math.max(80, hr.width - 80))}px`;
    bubble.style.top = `${Math.max(12, ar.top - hr.top - 14)}px`;

    const k = stunt && t >= stuntAt ? Math.min(1, (t - stuntAt) / STUNT[stunt]) : 0;
    const { clamp, damp } = THREE.MathUtils;
    const on = k > 0 && k < 1;
    const is = (s: string) => on && stunt === s;
    const wave = (a: number) => Math.sin(Math.PI * a);
    // crouch, take off, travel, land
    const u = clamp((k - 0.2) / 0.6, 0, 1);
    const ease = u * u * (3 - 2 * u);
    const [height, flips, turns, rolls] = AIR[stunt] ?? [0, 0, 0, 0];
    const crouch = !on ? 0 : k < 0.2 ? wave(k / 0.2) : k > 0.8 ? wave((k - 0.8) / 0.2) : 0;
    legs = {
      crouch: is('breakdance') ? 1 : crouch,
      tuck: flips || rolls > 0 ? wave(u) : 0,
      stride: is('moonwalk') ? Math.sin(t * 9) * 0.45 : 0,
      lift: is('balance') ? Math.min(1, k * 4, (1 - k) * 4) : 0,
    };
    const fall = is('fall') ? clamp(Math.min(k * 4, (0.9 - k) * 4), 0, 1) : 0;
    const stand = is('handstand') ? clamp(Math.min(k * 4, (1 - k) * 4), 0, 1) : 0;
    phase.k = k;
    const push = is('pushup') ? Math.min(1, k * 5, (1 - k) * 5) : 0;
    turn = damp(turn, flips || stand || push || is('moonwalk') ? 1 : 0, 10, dt);
    if (dragX === null) spin = damp(spin, 0, 1.5, dt);
    // eyes and head follow a pointer that rests on the character
    const over = px > ar.left && px < ar.right && py > ar.top && py < ar.bottom;
    const follow = over ? clamp((px - ar.left - ar.width / 2) / 350, -0.6, 0.6)
      : clamp((px / window.innerWidth) * 2 - 1, -1, 1) * 0.12;
    const blink = t % 3.7 < 0.13 ? '–' : '';
    return {
      name,
      key: t < until ? current : name,
      turn,
      pivot: fall || push ? 0 : 1,
      spin: spin + ease * turns * Math.PI * 2,
      flip: flips * ease * Math.PI * 2 + push * 1.1 + stand * Math.PI,
      roll: rolls * ease * Math.PI * 2 + fall * 1.45,
      dx: is('moonwalk') ? Math.sin(k * Math.PI * 2) * 0.5 : is('cartwheel') ? -wave(u) * 0.5 : 0,
      jump: (stunt === 'hop' ? Math.abs(Math.sin(u * Math.PI * 3)) : wave(u)) * height
        + push * Math.abs(Math.sin(t * 4)) * 0.07,
      look: {
        yaw: name === 'look' || name === 'multiMonitor' ? Math.sin(t * 1.3) * 0.5 : name === 'flexLook' ? -0.6 : follow,
        pitch: over ? clamp((py - ar.top - ar.height * 0.25) / 500, -0.3, 0.35) : 0,
        eyes: t < faceUntil && face ? face : FACE[name] ?? blink,
        mouth: name === 'yawn' ? 1.8 : t < sayUntil ? 0.2 + Math.abs(Math.sin(t * 14)) * 0.6 : 0,
      },
    };
  };

  // Held items, named after the pose that uses them
  const item = (g: THREE.BufferGeometry, color: number, emissive = 0) =>
    new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, emissive }));
  const cyl = (a: number, b: number, h: number) => new THREE.CylinderGeometry(a, b, h, 20);
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const items: Record<string, THREE.Mesh> = {
    trophy: item(cyl(0.13, 0.04, 0.24), 0xd4a537), medal: item(cyl(0.09, 0.09, 0.025), 0xd4a537),
    certificate: item(box(0.34, 0.24, 0.01), 0xfaf6ee), badge: item(box(0.14, 0.17, 0.02), 0x1f7a8c),
    bulb: item(new THREE.SphereGeometry(0.13), 0xfff3b0, 0xffc933), burger: item(cyl(0.09, 0.09, 0.1), 0xc9813f),
    noodles: item(cyl(0.11, 0.06, 0.09), 0xb76549), biscuit: item(cyl(0.07, 0.07, 0.025), 0xd9a86c),
    water: item(cyl(0.05, 0.05, 0.22), 0x8fc7e8),
  };
  Object.assign(items, {
    countdown: item(box(0.22, 0.14, 0.04), 0xc0392b, 0x400000), timeUp: item(box(0.22, 0.14, 0.04), 0xff3b30, 0x801000),
    snacks: item(cyl(0.12, 0.07, 0.09), 0xf2d16b), hologram: item(box(0.5, 0.36, 0.005), 0x7ee8ff, 0x1f7a8c),
    multiMonitor: item(box(0.46, 0.32, 0.03), 0x2b2730, 0x123b45), present: item(box(0.6, 0.42, 0.02), 0xfaf6ee),
  });
  Object.assign(items.hologram.material, { transparent: true, opacity: 0.4 });
  // items that stand in place instead of sitting in the hand
  const FIXED: Record<string, [number, number, number]> = {
    bulb: [0, 2.25, 0], hologram: [0.65, 1.35, 0.35], multiMonitor: [0.55, 0.9, 0.78], present: [-0.85, 1.3, 0],
  };
  items.medal.rotation.x = Math.PI / 2;
  const carried = new THREE.Group();
  Object.values(items).forEach((m) => carried.add(m));

  // Call after actor.update: bends the legs for stunts and puts items in the hand
  const pose = (shown: string) => {
    const actor = getActor();
    if (!actor) return;
    if (carried.parent !== actor.group) actor.group.add(carried);
    let bones: THREE.Bone[] = [];
    actor.group.traverse((o) => {
      const skin = o as THREE.SkinnedMesh;
      if (skin.isSkinnedMesh) bones = skin.skeleton.bones;
    });
    if (bones.length >= 11) applyBody(bones, shown, time, legs);
    Object.entries(items).forEach(([key, m]) => { m.visible = key === shown; });
    const m = items[shown];
    if (!m) return;
    if (FIXED[shown]) m.position.set(...FIXED[shown]);
    else actor.group.worldToLocal(actor.palms[1].getWorldPosition(m.position)).y += 0.07;
  };

  const dispose = () => {
    anchor.style.touchAction = originalTouchAction;
    anchor.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
    window.removeEventListener('character:play', request);
    music.pause();
    [ide, bubble, toggle, panel, opener].forEach((n) => n.remove());
    void audio?.close();
  };

  return { update, pose, dispose };
}
