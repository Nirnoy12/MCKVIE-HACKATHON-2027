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
  const ide = el('div', 'position:absolute;width:min(224px,calc(100% - 24px));display:none;border-radius:10px;overflow:hidden;background:#1e1b22;color:#d8f3dc;font:10.5px/1.5 ui-monospace,monospace;box-shadow:0 14px 30px -14px #000a;z-index:2', host);
  el('div', 'padding:4px 10px;background:#302b36;color:#bbb', ide).textContent = '● ● ●  main.py';
  const pre = el('pre', 'margin:0;padding:8px 10px;min-height:116px;white-space:pre-wrap;font:inherit', ide);
  const bubble = el('div', 'position:absolute;display:none;transform:translateX(-50%);max-width:calc(100% - 24px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:6px 12px;border-radius:14px;background:#F7F2E9;color:#514239;font-weight:600;font-size:13px;box-shadow:0 8px 20px -10px #0006', host);
  const toggle = el('button', 'position:absolute;right:4px;bottom:4px;min-height:32px;padding:6px 12px;border-radius:99px;border:1px solid rgba(169,109,88,0.28);background:#F7F2E9;color:#514239;font-size:12px;font-weight:500;box-shadow:0 4px 12px -4px rgba(81,66,57,0.2);cursor:pointer;touch-action:manipulation', anchor);
  toggle.textContent = 'Sound on';

  let audio: AudioContext | null = null;
  let soundOn = true;
  toggle.onpointerdown = (e) => e.stopPropagation();
  toggle.onclick = () => {
    soundOn = !soundOn;
    if (soundOn) {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') void audio.resume();
    }
    toggle.textContent = soundOn ? 'Sound on' : 'Sound off';
  };
  const squeak = () => {
    if (!soundOn) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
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
  let jumpAt = -9, shakeAt = -9, spin = 0, downX = 0, downAt = 0, lastTapAt = 0, lastTapX = 0, px = 0, py = 0;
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
  const dance = () => { play('dancing', 5); say('Watch this!'); };
  const up = (e: PointerEvent) => {
    if (dragX !== null && Math.abs(e.clientX - downX) < 10 && performance.now() - downAt < 300) {
      const nowMs = performance.now();
      if (e.pointerType !== 'mouse' && nowMs - lastTapAt < 320 && Math.abs(e.clientX - lastTapX) < 24) {
        lastTapAt = 0;
        dance();
      } else {
        lastTapAt = nowMs;
        lastTapX = e.clientX;
        tap(e);
      }
    }
    dragX = null;
  };
  const cancel = () => { dragX = null; };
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
    const inChoreo = p > 0.015 && p < 0.94;
    if (inChoreo) {
      ide.style.display = 'none';
      sayUntil = -1;
      cards = 0;
    }

    // Stay in step with whichever timeline cards are actually visible once timeline has landed
    const shown = p >= 0.88
      ? Array.from(host.parentElement?.querySelectorAll<HTMLElement>('.timeline-card') ?? [])
          .filter((c) => Number(c.style.opacity) > 0.6).length
      : 0;
    if (shown > cards) {
      play(CARD[shown - 1] ?? 'waving', shown === CARD.length ? 3 : 2);
      say(LINES[shown - 1] ?? '');
    }
    cards = shown;
    if (atHero !== p < 0.04) {
      atHero = p < 0.04;
      if (atHero) {
        name = 'coding';
        until = t + 4;
      } else if (STATES[name]?.sit) {
        until = 0;
      }
    }
    if (!inChoreo && t > until) {
      const pool = (atHero ? SEATED : STANDING).filter((s) => s !== name);
      play(pool[Math.floor(Math.random() * pool.length)], 4 + Math.random() * 3);
    }

    const hr = host.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();
    const coding = !inChoreo && (name === 'coding' || name === 'typing');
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
      const mobile = hr.width < 768;
      const ideW = Math.min(224, hr.width - 24);
      ide.style.left = `${Math.max(12, mobile ? hr.width - ideW - 12 : Math.min(ar.right - hr.left - 100, hr.width - ideW - 12))}px`;
      ide.style.top = `${Math.max(12, mobile ? ar.top - hr.top - 12 : ar.top - hr.top + ar.height * 0.26)}px`;
    }
    bubble.style.display = t < sayUntil ? 'block' : 'none';
    bubble.style.left = `${THREE.MathUtils.clamp(ar.left - hr.left + ar.width / 2, 80, Math.max(80, hr.width - 80))}px`;
    bubble.style.top = `${Math.max(12, ar.top - hr.top - 14)}px`;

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
