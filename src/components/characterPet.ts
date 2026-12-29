import * as THREE from 'three';
import { createActor, STATES } from './characterActivities';

const SEATED = ['coding', 'coding', 'drinkingTea', 'thinking', 'debugging', 'reading', 'stretching', 'adjust', 'yawn'];
const STANDING = ['idle', 'idle', 'adjust', 'ponder', 'waving', 'stretching', 'yawn', 'flexing'];
// One short reaction per timeline event, in order
const CARD = ['waving', 'ponder', 'waving', 'flexing', 'ponder', 'surprised', 'celebrating'];
const LINES = ['Welcome!', 'Listen up…', 'Team up!', 'Let’s hack!', 'Ask a mentor!', 'Ship it!', 'We did it!'];
// part: [activity, eyes, speech]
const TAP: Record<string, [string, string, string]> = {
  head: ['surprised', 'O', 'Whoa, my head!'], face: ['idle', '^', 'Hehe, hi!'],
  belly: ['laugh', '>', 'That tickles!'], hand: ['waving', '^', 'High five!'], legs: ['idle', 'O', 'Boing!'],
  laptop: ['coding', '', 'Let’s code.'], mug: ['drinkingTea', '^', 'Tea break.'], book: ['studying', '', 'Study time.'],
  bell: ['flexing', '^', 'Gym time!'], phones: ['dancing', '^', 'My song!'], pad: ['gaming', 'O', 'One match.'],
};
const CODE = [
  ['def build_future():\n    skills = ["Python", "AI", "ML"]\n    return "Hello, Developer!"\n\nprint(build_future())', 'Hello, Developer!'],
  ['team = ["you", "me"]\nfor dev in team:\n    print("ship it,", dev)', 'ship it, you\nship it, me'],
  ['scores = [8, 9]\navg = sum(score) / 2\nprint(avg)', "NameError: 'score' is not defined"],
];

export function createPet(
  host: HTMLElement, anchor: HTMLElement, camera: THREE.Camera, desk: THREE.Group,
  getActor: () => ReturnType<typeof createActor> | null,
) {
  // Clickable things on the desk (no colour means an invisible hit box)
  const zones = ([
    ['laptop', 0, 0.78, 0.65, 0.56, 0.3, 0.34], ['mug', 0.44, 0.72, 0.7, 0.18, 0.18, 0.18],
    ['book', -0.55, 0.72, 0.62, 0.3, 0.17, 0.22], ['bell', -0.72, 0.68, 0.42, 0.2, 0.09, 0.09, 0x33302e],
    ['phones', -0.44, 0.67, 0.42, 0.16, 0.07, 0.14, 0xb76549], ['pad', 0.45, 0.67, 0.42, 0.2, 0.05, 0.11, 0x2b2b2e],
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
  const ide = el('div', 'position:absolute;width:232px;display:none;border-radius:10px;overflow:hidden;background:#1e1b22;color:#d8f3dc;font:11px/1.55 ui-monospace,monospace;box-shadow:0 14px 30px -14px #000a', host);
  el('div', 'padding:4px 10px;background:#302b36;color:#bbb', ide).textContent = '● ● ●  main.py';
  const pre = el('pre', 'margin:0;padding:8px 10px;min-height:130px;white-space:pre-wrap;font:inherit', ide);
  const bubble = el('div', 'position:absolute;display:none;transform:translateX(-50%);white-space:nowrap;padding:6px 12px;border-radius:14px;background:#F7F2E9;color:#514239;font-weight:600;font-size:13px;box-shadow:0 8px 20px -10px #0006', host);
  const toggle = el('button', 'position:absolute;right:0;bottom:0;padding:4px 10px;border-radius:99px;background:#F7F2E9;font-size:12px;cursor:pointer', anchor);
  toggle.textContent = 'Sound off';

  let audio: AudioContext | null = null;
  let soundOn = false;
  toggle.onpointerdown = (e) => e.stopPropagation();
  toggle.onclick = () => {
    soundOn = !soundOn;
    audio ??= new AudioContext();
    toggle.textContent = soundOn ? 'Sound on' : 'Sound off';
  };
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

  let time = 0, name = 'coding', until = 9, face = '', faceUntil = 0, sayUntil = 0;
  let jumpAt = -9, shakeAt = -9, spin = 0, downX = 0, downAt = 0, px = 0, py = 0;
  let dragX: number | null = null;
  let cards = 0, atHero = true, chars = 0, done = 0, snippet = 0;

  const play = (state: string, secs = 4) => { name = state; until = time + secs; };
  const say = (text: string) => { bubble.textContent = text; sayUntil = time + 2.2; };
  const ray = new THREE.Raycaster();

  const tap = (e: PointerEvent) => {
    const actor = getActor();
    if (!actor) return;
    const r = host.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const hit = ray.intersectObjects([...actor.targets, ...zones], false).find((h) => {
      for (let o = h.object.parent; o; o = o.parent) if (!o.visible) return false;
      return true;
    });
    const keys = Object.keys(TAP);
    const part = hit?.object.name || keys[Math.floor(Math.random() * keys.length)];
    const [state, eyes, line] = TAP[part];
    play(state, state === 'coding' ? 9 : 3.5);
    say(line);
    face = eyes;
    faceUntil = time + 1.8;
    if (part === 'head') shakeAt = time;
    if (part === 'legs') jumpAt = time;
    squeak();
  };

  const down = (e: PointerEvent) => { dragX = downX = e.clientX; downAt = performance.now(); px = e.clientX; py = e.clientY; };
  const move = (e: PointerEvent) => {
    px = e.clientX;
    py = e.clientY;
    if (dragX === null) return;
    spin += (e.clientX - dragX) * 0.012; // swipe to turn
    dragX = e.clientX;
  };
  const up = (e: PointerEvent) => {
    if (dragX !== null && Math.abs(e.clientX - downX) < 8 && performance.now() - downAt < 300) tap(e);
    dragX = null;
  };
  const cancel = () => { dragX = null; };
  const dance = () => { play('dancing', 5); say('Watch this!'); };
  const request = (e: Event) => play((e as CustomEvent<string>).detail, 8);
  const originalTouchAction = anchor.style.touchAction;
  anchor.style.touchAction = 'pan-y';
  anchor.addEventListener('pointerdown', down);
  anchor.addEventListener('dblclick', dance);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('character:play', request);

  const update = (t: number, dt: number, p: number) => {
    time = t;
    // Stay in step with whichever timeline cards are actually visible
    const shown = Array.from(host.parentElement?.querySelectorAll<HTMLElement>('.timeline-card') ?? [])
      .filter((c) => Number(c.style.opacity) > 0.6).length;
    if (shown > cards) {
      play(CARD[shown - 1] ?? 'waving', shown === CARD.length ? 3 : 2);
      say(LINES[shown - 1] ?? '');
    }
    cards = shown;
    if (atHero !== p < 0.1) {
      atHero = p < 0.1;
      if (STATES[name]?.sit) until = 0;
    }
    if (t > until) {
      const pool = (atHero ? SEATED : STANDING).filter((s) => s !== name);
      play(pool[Math.floor(Math.random() * pool.length)], 4 + Math.random() * 3);
    }

    const hr = host.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();
    const coding = name === 'coding' || name === 'typing';
    ide.style.display = coding ? 'block' : 'none';
    if (coding) {
      until = Math.max(until, t + 1); // finish the snippet before moving on
      const [code, output] = CODE[snippet];
      chars = Math.min(code.length, chars + dt * 24);
      const finished = chars >= code.length;
      done = finished ? done + dt : 0;
      pre.textContent = code.slice(0, Math.floor(chars)) + (t % 1 < 0.5 ? '▌' : ' ')
        + (finished ? `\n\n$ python main.py\n${output}` : '');
      if (done > 2) {
        const failed = output.includes('Error');
        play(failed ? 'debugging' : 'celebrating', failed ? 3.5 : 2.2);
        say(failed ? 'Hmm… why?' : 'It works!');
        snippet = (snippet + 1) % CODE.length;
        chars = done = 0;
      }
      ide.style.left = `${Math.min(ar.right - hr.left - 100, hr.width - 240)}px`;
      ide.style.top = `${ar.top - hr.top + ar.height * 0.26}px`;
    }
    bubble.style.display = t < sayUntil ? 'block' : 'none';
    bubble.style.left = `${ar.left - hr.left + ar.width / 2}px`;
    bubble.style.top = `${ar.top - hr.top - 14}px`;

    const holding = dragX !== null && performance.now() - downAt > 300;
    const clamp = THREE.MathUtils.clamp;
    let yaw = name === 'idle' ? Math.sin(t * 1.3) * 0.45 : clamp((px / window.innerWidth) * 2 - 1, -1, 1) * 0.12;
    let pitch = 0;
    if (holding) {
      yaw = clamp((px - ar.left - ar.width / 2) / 350, -0.7, 0.7);
      pitch = clamp((py - ar.top - ar.height * 0.25) / 500, -0.3, 0.35);
    }
    if (t - shakeAt < 0.8) yaw += Math.sin(t * 30) * 0.35;
    if (dragX === null) spin = THREE.MathUtils.damp(spin, 0, 1.5, dt);

    const blink = t % 3.7 < 0.13 ? '–' : '';
    return {
      name,
      spin,
      jump: t - jumpAt < 0.5 ? Math.sin(((t - jumpAt) / 0.5) * Math.PI) * 0.25 : 0,
      look: {
        yaw,
        pitch,
        eyes: t < faceUntil && face ? face : name === 'yawn' ? '–' : blink,
        mouth: name === 'yawn' ? 1.6 : t < sayUntil ? 0.2 + Math.abs(Math.sin(t * 14)) * 0.6 : 0,
      },
    };
  };

  const dispose = () => {
    anchor.style.touchAction = originalTouchAction;
    anchor.removeEventListener('pointerdown', down);
    anchor.removeEventListener('dblclick', dance);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
    window.removeEventListener('character:play', request);
    [ide, bubble, toggle].forEach((n) => n.remove());
    void audio?.close();
  };

  return { update, dispose };
}
