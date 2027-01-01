import { useEffect, useRef, useState, type RefObject } from 'react';
import { morph, settle } from './morph';
import { riding } from './rider';
import type { Stage } from './stage';
import { ABOUT, APPS, PROBLEMS } from './story';
import { DAYS, PINNED, SHAPED, START, TOUR, WORLDS } from './worlds';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// When each step of the About copy is on screen, as shares of its scroll
const BEATS = [
  [0, 0.08],
  [0.12, 0.24],
  [0.28, 0.375],
  [0.415, 0.53],
  [0.565, 0.695],
  [0.73, 0.88],
  [0.925, 2],
];
/** Steps whose model can be turned by dragging */
const TURNS = (step: number) => step > 0 && step < BEATS.length - 1;

/** Give an element the colours of a section's world */
export const dress = (i: number) => {
  const w = WORLDS[i];
  return {
    '--hull': w.hull,
    '--text': w.text,
    '--soft': w.soft,
    '--accent': w.accent,
    '--button': w.button ?? '#4a1486',
  };
};

export interface Controls {
  /** Scroll to a section, eased unless motion is reduced */
  go: (id: string) => void;
  /** Make the mascot nod */
  react: () => void;
  /** Make the mascot wave */
  wave: () => void;
  /** Scroll to one of the six problems, or to one of the six example apps */
  show: (what: 'problem' | 'app', i: number) => void;
  /** Put a sentence through the tokens scene */
  say: (text: string) => void;
  /** Turn the model in About by this many radians */
  turn: (x: number, y: number) => void;
}

/**
 * Runs the page: loads the 3D stage, ties the liquid edge to the real section
 * tops, eases the mouse wheel, and reveals copy as each section arrives.
 */
export function useMidnight(root: RefObject<HTMLElement>, entered: boolean, picks: number[], onChoose: (option: number) => void, onLoad: RefObject<(share: number) => void>, onScene: (section: number) => void) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  /** The step of About being read, and the problem on show; -1 for none */
  const [step, setStep] = useState(-1);
  const [problem, setProblem] = useState(0);
  const controls = useRef<Controls>({ go: () => {}, react: () => {}, wave: () => {}, turn: () => {}, show: () => {}, say: () => {} });
  const enteredRef = useRef(entered);
  const wakeRef = useRef(() => {});
  const picksRef = useRef(picks);
  picksRef.current = picks;
  const chooseRef = useRef(onChoose);
  chooseRef.current = onChoose;
  const sceneRef = useRef(onScene);
  sceneRef.current = onScene;
  const watchRef = useRef(() => {});

  useEffect(() => {
    enteredRef.current = entered;
    if (entered) watchRef.current();
    wakeRef.current();
  }, [entered]);

  useEffect(() => {
    const el = root.current!;
    const host = el.querySelector<HTMLElement>('.mn-stage')!;
    const sections = [...el.querySelectorAll<HTMLElement>('.mn-section')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const html = document.documentElement;
    // The site stylesheet turns on native smooth scrolling, which fights the eased wheel.
    const oldBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';

    let stage: Stage | undefined;
    let gone = false;
    let raf = 0;
    let last = 0;
    let time = 0;
    let curtain = 1;
    let cheerAt = -100;
    let movedAt = -100;
    let flow = 0;
    let presented = -1;
    let topic = 0;
    let glide = 0;
    let drift = 0;
    let read = -1;
    let leap: { to: number } | null = null;
    let over = -1;
    let press: { x: number; y: number } | null = null;
    let shownDay = -1;
    let waveUntil = -1;
    let wave = 0;
    let greeted = false;
    let goodbye = false;
    let current = -1;
    let dirty = true;
    let tall = 1;
    /** The cursor is over something to read or press */
    let covered = false;
    let pace = 16;
    /** Frames drawn unseen, before the page is entered */
    let warm = 0;
    let frames = 0;
    let trial: { ratio: number; pace: number } | null = null;
    let settled = false;
    let goal: number | null = null;
    // The browser rounds scrollY, so the eased position is tracked here.
    let at = 0;
    const pointer = { x: 0, y: 0 };
    const aim = { x: 0, y: 0 };
    let stir = 0;
    // What the visitor turned the model by: the wish, and where it is on its way there
    const spin = { x: 0, y: 0 };
    const wish = { x: 0, y: 0 };
    let grab: { id: number; x: number; y: number; vx: number; vy: number } | null = null;
    let step = -1;

    const turnHint = el.querySelector<HTMLElement>('.mn-turn');
    const tag = el.querySelector<HTMLElement>('.mn-tag')!;
    const show = el.querySelector<HTMLElement>('.mn-show')!;
    const names = [...el.querySelectorAll<HTMLElement>('.mn-picks button')];
    const statement = el.querySelector<HTMLElement>('.mn-statement');
    const days = [...el.querySelectorAll<HTMLElement>('.mn-day')];
    const beats = [...el.querySelectorAll<HTMLElement>('.mn-beat')];
    // Floating controls take the colours of whatever is behind them right now.
    const floats = [
      ['.mn-bar', 0.06],
      ['.mn-sound', 0.95],
    ].map(([query, at]) => ({ node: el.querySelector<HTMLElement>(query as string)!, at: at as number, world: -1 }));
    const footer = el.querySelector<HTMLElement>('.mn-footer')!;
    let lastY = scrollY;
    let skew = 0;

    const canvas = document.createElement('canvas');
    host.append(canvas);

    // Where everything stands on the page. Measured when the layout changes, never while
    // scrolling: asking the browser for positions in every frame makes it lay out again.
    let page = 0;
    let base = 0;
    let places: { top: number; tall: number }[] = [];
    const measure = () => {
      const place = (n: HTMLElement) => ({ top: n.getBoundingClientRect().top + scrollY, tall: n.offsetHeight });
      places = sections.map(place);
      base = place(footer).top;
      page = html.scrollHeight;
    };
    const limit = () => page - innerHeight;
    // Copy that leans with the scroll, by section
    const leaning = sections.map((s) => [...s.querySelectorAll<HTMLElement>('.mn-copy')].filter(() => !s.matches('.mn-join')));
    let tilted: HTMLElement[] = [];
    let statementSeen = -1;
    let statementOn = false;
    /** When the problem panel last went away */
    let clearedAt = -100;
    let seatSeen = false;
    let seatUp = 0;
    let seatHeld = 0;

    const tick = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      const still = reduced.matches;
      const gap = now - last;
      const dt = Math.min(0.05, gap / 1000);
      last = now;
      if (!still) time += dt;

      // Far away: the curtain falls, the page moves behind it, and it rises again.
      if (leap) {
        curtain = Math.min(1, curtain + dt * 3);
        if (curtain >= 1) {
          at = clamp(leap.to, 0, limit());
          scrollTo(0, at);
          leap = null;
          el.removeAttribute('data-leap');
        }
      }
      if (goal !== null) {
        if (Math.abs(at - scrollY) > 2) at = scrollY;
        let stride = (goal - at) * (1 - Math.exp(-dt * 4.2));
        // In About a slow scroll is followed as it is, and a hard one levels off gently.
        if (current === SHAPED) {
          const most = tall * 1.3 * Math.max(dt, 1 / 240);
          stride = most * Math.tanh(stride / most);
        }
        const next = at + stride;
        if (Math.abs(goal - next) < 0.6) {
          scrollTo(0, goal);
          goal = null;
        } else {
          at = next;
          scrollTo(0, next);
        }
      }

      if (dirty) {
        measure();
        tall = host.clientHeight || 1;
        stage?.resize(host.clientWidth, tall);
        dirty = false;
        warm = 0;
      }
      const h = tall;
      const y = scrollY;
      let index = 0;
      const tops = places.map((p) => (p.top - y) / h);
      tops.forEach((top, i) => {
        if (top <= 0.0005) index = i;
      });
      const seam = index < sections.length - 1 ? clamp(tops[index + 1], 0, 2) : 2;
      const shown = seam < 0.5 ? index + 1 : index;
      if (shown !== current) {
        current = shown;
        sceneRef.current(shown);
      }

      const ease = 1 - Math.exp(-dt * 5);
      pointer.x += (aim.x - pointer.x) * ease;
      pointer.y += (aim.y - pointer.y) * ease;
      stir *= Math.exp(-dt * 1.4);
      // Wave once on arrival, once at the end, and whenever asked.
      if (stage && enteredRef.current && !still) {
        if (!greeted && curtain < 0.12) {
          greeted = true;
          cheerAt = time + 0.5;
          waveUntil = time + 2.6;
        }
        if (!goodbye && index === sections.length - 1) {
          goodbye = true;
          cheerAt = time;
          waveUntil = time + 2.8;
        }
      }
      // Only where there is room for a raised arm.
      const raise = time < waveUntil && (index === 0 || index === sections.length - 1) ? 1 : 0;
      wave += clamp(raise - wave, -dt * 1.9, dt * 1.9);
      if (enteredRef.current && stage && !leap)
        curtain = still ? 0 : curtain < 0.002 ? 0 : curtain * Math.exp(-dt * 2.6);

      const room = places[index].tall - h;
      const raw = room > 1 ? clamp((-tops[index] * h) / room) : 0;
      // The long scenes follow the scroll like something heavy, forwards and back.
      // A spring without bounce: it gathers speed and loses it softly, so nothing jerks.
      if (index !== read || still || Math.abs(raw - glide) > 0.3) {
        glide = raw;
        drift = 0;
      } else {
        const off = glide - raw;
        const push = (drift + 7 * off) * dt;
        const fade = Math.exp(-7 * dt);
        glide = raw + (off + push) * fade;
        drift = (drift - 7 * push) * fade;
      }
      read = index;
      const hold = index === SHAPED ? ABOUT.at(glide) : index === PINNED ? PROBLEMS.at(glide) : raw;
      const arrive = index === PINNED ? ramp(0.09, 0.19, hold) : index > PINNED ? 1 : 0;

      // Copy leans with the speed of the scroll and springs back.
      const speed = dt ? (y - lastY) / h / dt : 0;
      lastY = y;
      flow += (speed - flow) * (1 - Math.exp(-dt * 12));
      const lean = still ? 0 : clamp(speed * 2.4, -3.2, 3.2);
      skew += (lean - skew) * (1 - Math.exp(-dt * 7));
      if (Math.abs(skew) < 0.01) skew = 0;
      // Only the copy on screen is touched, so the rest of the page keeps its styles.
      const near = skew ? [...leaning[index], ...(seam < 1 ? leaning[index + 1] : [])].filter((n) => !n.matches('.mn-beat:not(.is-in)')) : [];
      for (const n of tilted) if (!near.includes(n)) n.style.transform = '';
      for (const n of near) n.style.transform = `skewY(${skew.toFixed(2)}deg)`;
      tilted = near;

      for (const f of floats) {
        const world = seam < f.at ? index + 1 : index;
        if (world === f.world) continue;
        f.world = world;
        for (const [k, v] of Object.entries(dress(world))) f.node.style.setProperty(k, v);
      }

      const foot = (base - y) / h;
      el.toggleAttribute('data-foot', foot < 0.75);

      const reach = index === SHAPED ? hold : index === SHAPED - 1 && seam < 0.7 ? 0 : index > SHAPED ? 1 : -1;
      const now3d = BEATS.findIndex(([a, b]) => reach >= a && reach < b);
      const turns = enteredRef.current && (index === SHAPED ? TURNS(now3d) : index === PINNED && arrive > 0.95 && seam > 0.8);
      if (now3d !== step) {
        // The next model starts from its own best side, by the shortest way round.
        step = now3d;
        setStep(step);
        grab = null;
        for (const s of [spin, wish]) s.x = Math.atan2(Math.sin(s.x), Math.cos(s.x));
        wish.x = wish.y = 0;
      }
      if (grab) {
        grab.vx *= Math.exp(-dt * 9);
        grab.vy *= Math.exp(-dt * 9);
      }
      const chase = still ? 1 : 1 - Math.exp(-dt * (turns ? 9 : 4));
      spin.x += (wish.x - spin.x) * chase;
      spin.y += (wish.y - spin.y) * chase;
      if (turns !== el.hasAttribute('data-turns')) {
        el.toggleAttribute('data-turns', turns);
        if (turnHint) turnHint.tabIndex = turns ? 0 : -1;
      }
      beats.forEach((beat, i) => {
        const was = beat.classList.contains('is-in');
        // Once About has passed, its last step is over too. Coming back up, it starts
        // when its place on the screen is in sight, not while it is still above the edge.
        const seen = index <= SHAPED && (was || (index < SHAPED ? seam < 0.55 : seam > 0.56));
        const on = enteredRef.current && seen && reach >= BEATS[i][0] && reach < BEATS[i][1];
        if (on === was) return;
        beat.classList.toggle('is-in', on);
        if (on) morph(beat, still);
        else settle(beat);
      });

      // One day at a time beside its number.
      const day = index < DAYS ? 0 : index > DAYS || hold > 0.5 ? 1 : 0;
      if (day !== shownDay) {
        shownDay = day;
        days.forEach((d, i) => d.toggleAttribute('data-on', i === day));
      }

      const here = index === PINNED;
      const on = here && arrive > 0.55 && hold < 0.995 && enteredRef.current;
      if (on !== show.hasAttribute('data-on')) {
        show.toggleAttribute('data-on', on);
        if (!on) clearedAt = time;
      }
      // The statement waits until the panel has gone, and plays from either side.
      const clear = on ? 0 : still ? 1 : ramp(0.16, 0.34, time - clearedAt);
      const said = (1 - (here ? ramp(0.07, 0.12, hold) : index > PINNED ? 1 : 0)) * clear;
      if (statement) {
        if (said !== statementSeen) statement.style.opacity = String((statementSeen = said));
        const inSight = here ? said : index === PINNED - 1 && seam < (statementOn ? 0.95 : 0.62) ? 1 : 0;
        const speaks = enteredRef.current && inSight > (statementOn ? 0.02 : 0.2);
        if (speaks !== statementOn) {
          statementOn = speaks;
          if (speaks) morph(statement, still);
          else settle(statement, true);
        }
      }
      // Scrolling walks through the six; pointing at a name shows it ahead of time.
      const walk = clamp(((hold - TOUR[0]) / (TOUR[1] - TOUR[0])) * 6 - 0.5, 0, 5);
      if (here || index < PINNED) topic = here ? walk : 0;
      const hinted = on ? names.findIndex((n) => n.matches(':hover, :focus-visible')) : -1;
      if (hinted >= 0) topic = hinted;
      const chosen = Math.round(topic);
      el.toggleAttribute('data-light', !!WORLDS[shown].light);
      if (chosen !== presented) {
        presented = chosen;
        setProblem(chosen);
      }

      const quiet = time - movedAt;
      // He presents the sculpture; in the last section he points at the cursor.
      let point: { x: number; y: number } | null = null;
      if (!still && enteredRef.current && wave < 0.05) {
        if (index === sections.length - 1 && quiet < 2.4 && !stage?.touches(aim.x, aim.y)) point = { x: aim.x, y: aim.y };
      }

      // A small tag by the cursor says what it can do here.
      const free = turns && quiet < 60 && (index === SHAPED || !!grab || !!stage?.holding(aim.x, aim.y)) && !covered;
      over = free && !grab && index === SHAPED && step === 3 ? stage?.option(aim.x, aim.y) ?? -1 : -1;
      const word = over >= 0 ? 'Choose this word' : free ? (grab ? '' : 'Drag to turn') : '';
      if ((word || null) !== tag.getAttribute('data-word')) {
        if (word) tag.setAttribute('data-word', word);
        else tag.removeAttribute('data-word');
        if (word) tag.textContent = word;
        el.toggleAttribute('data-choose', over >= 0);
      }
      if (word) tag.style.transform = `translate(${(((pointer.x + 1) / 2) * innerWidth + 18).toFixed(1)}px, ${(((pointer.y + 1) / 2) * innerHeight + 20).toFixed(1)}px)`;
      // Nothing of the scene shows once the footer fills the screen, nor behind the logo:
      // there it draws a few frames to be ready, and leaves the graphics card to the logo.
      if (stage && !enteredRef.current) warm++;
      if (foot > 0.02 && (enteredRef.current || warm < 4)) stage?.draw({
        index,
        seam,
        hold,
        arrive,
        time,
        pointer: still ? { x: 0, y: 0 } : pointer,
        curtain,
        // Left alone he watches what he holds; otherwise he follows the cursor.
        look: here && quiet > 2.4 ? { x: -0.24, y: 0.42 } : point && quiet > 2.4 ? point : aim,
        quiet: point || here ? Math.min(quiet, 1) : quiet,
        point,
        topic,
        picks: picksRef.current,
        count: Math.floor(Math.max(0, START - Date.now()) / 1000) % 60,
        cheer: time < cheerAt ? 99 : time - cheerAt,
        speed: still ? 0 : flow,
        still,
        stir: still ? 0 : stir,
        wave: wave * wave * (3 - 2 * wave),
        spin,
      });

      // The mascot on the footer's M, whenever he is in sight
      if (stage && seatSeen && seat && enteredRef.current) {
        const hello = !riding.held && seat.parentElement!.parentElement!.matches(':hover, :focus-visible');
        seatHeld += ((riding.held ? 1 : 0) - seatHeld) * (1 - Math.exp(-dt * 11));
        if (riding.landed) {
          riding.landed = false;
          cheerAt = time;
        }
        seatUp += ((hello && !still ? 1 : 0) - seatUp) * (1 - Math.exp(-dt * 7));
        const box = seat.getBoundingClientRect();
        const spot = { x: ((box.left + box.width / 2) / innerWidth) * 2 - 1, y: ((box.top + box.height * 0.4) / innerHeight) * 2 - 1 };
        stage.sit(seat, { time, look: aim, quiet, cheer: time - cheerAt, at: spot, wave: seatUp, held: seatHeld, still });
      }

      // Step the resolution down if this computer cannot keep up, and take the
      // step back when it did not help (some browsers cap the frame rate).
      if (stage && !still && enteredRef.current && !settled && gap < 200 && !el.querySelector(':scope > .mn-alive')) {
        pace += (gap - pace) * 0.05;
        if (++frames > 60) {
          frames = 0;
          if (trial && pace > trial.pace * 0.96) {
            stage.restore(trial.ratio);
            settled = true;
          } else if (pace > 18.5) {
            const ratio = stage.lighten();
            trial = ratio ? { ratio, pace } : null;
            settled = !ratio;
          } else trial = null;
        }
      }
      if (!still || goal !== null) wake();
    };
    const wake = () => {
      if (!raf && !gone && !document.hidden) raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    // He is drawn only while he can be seen.
    const seat = el.querySelector<HTMLCanvasElement>('.mn-seat canvas');
    const sitting = new IntersectionObserver(([e]) => {
      seatSeen = e.isIntersecting;
      wake();
    });
    if (seat) sitting.observe(seat);

    const resize = () => {
      dirty = true;
      wake();
    };
    const wheel = (e: WheelEvent) => {
      if (reduced.matches || e.ctrlKey || e.defaultPrevented || !enteredRef.current) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const step = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      // A hard flick still travels calmly: the wish never runs far ahead of the page.
      const reach = innerHeight * 1.1;
      goal = clamp(clamp((goal ?? scrollY) + step * 0.85, scrollY - reach, scrollY + reach), 0, limit());
      wake();
    };
    // Any other way of scrolling takes over from the eased wheel at once.
    const release = () => {
      goal = null;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      aim.x = (e.clientX / innerWidth) * 2 - 1;
      aim.y = (e.clientY / innerHeight) * 2 - 1;
      movedAt = time;
      stir = Math.min(1, stir + 0.12);
    };

    const cross = (e: PointerEvent) => {
      covered = e.target instanceof Element && !!e.target.closest('.mn-page :is(a, button, input, h2, h3, p, li)');
    };

    // Drag anywhere in About to turn the model; let go and it runs on a little.
    const tilt = (y: number) => clamp(y, -0.9, 0.9);
    const hold = (e: PointerEvent) => {
      if (e.button || e.pointerType === 'touch' || !el.hasAttribute('data-turns') || !(e.target instanceof Element)) return;
      if (!e.target.closest('.mn-shapes, .mn-pinned') || e.target.closest('a, input, button:not(.mn-turn)')) return;
      press = { x: e.clientX, y: e.clientY };
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0 };
      el.setAttribute('data-held', '');
    };
    const drag = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const [dx, dy] = [(e.clientX - grab.x) * 0.0065, (e.clientY - grab.y) * 0.005];
      grab.x = e.clientX;
      grab.y = e.clientY;
      grab.vx = grab.vx * 0.6 + dx * 0.4;
      grab.vy = grab.vy * 0.6 + dy * 0.4;
      wish.x += dx;
      wish.y = tilt(wish.y + dy);
      wake();
    };
    const drop = (e: Event) => {
      el.removeAttribute('data-held');
      if (!grab) return;
      // Hardly moved: that was a click, perhaps on a word.
      if (press && e instanceof PointerEvent && e.type === 'pointerup' && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6 && step === 3) {
        const word = stage?.option((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1) ?? -1;
        if (word >= 0) chooseRef.current(word);
      }
      press = null;
      wish.x += clamp(grab.vx * 14, -0.8, 0.8);
      wish.y = tilt(wish.y + clamp(grab.vy * 6, -0.3, 0.3));
      grab = null;
      wake();
    };

    // Touch the mascot anywhere on the page and he is delighted.
    const poke = (e: PointerEvent) => {
      if (!enteredRef.current || !(e.target instanceof Element) || !e.target.closest('.mn-section')) return;
      if (e.target.closest('a, input, button:not(.mn-hello)')) return;
      const [x, y] = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
      if (!stage?.touches(x, y)) return;
      if (e.pointerType === 'touch') Object.assign(aim, { x, y });
      movedAt = cheerAt = time;
      wake();
    };

    /** Glide to a place nearby; leap behind the curtain to one far away */
    const travel = (y: number) => {
      if (stage && Math.abs(y - scrollY) > innerHeight * 2.5) {
        goal = null;
        leap = { to: y };
        el.setAttribute('data-leap', '');
      } else goal = y;
    };
    controls.current = {
      go(id) {
        const target = document.getElementById(id);
        if (!target) return;
        // Problems opens on the first one, past the statement.
        const past = target === sections[PINNED] ? (target.offsetHeight - innerHeight) * PROBLEMS.share(0.24) : 0;
        const y = clamp(target.getBoundingClientRect().top + scrollY + past, 0, limit());
        if (reduced.matches) scrollTo(0, y);
        else travel(y);
        target.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
        wake();
      },
      show(what, i) {
        const s = sections[what === 'app' ? SHAPED : PINNED];
        const share = what === 'app' ? ABOUT.share(0.74 + (0.135 * i) / (APPS.length - 1)) : PROBLEMS.share(TOUR[0] + ((TOUR[1] - TOUR[0]) * (i + 0.5)) / 6);
        const y = s.offsetTop + (s.offsetHeight - innerHeight) * share;
        wish.x = wish.y = 0;
        if (reduced.matches) scrollTo(0, y);
        else goal = y;
        wake();
      },
      say(text) {
        stage?.say(text);
        wake();
      },
      react() {
        cheerAt = time;
        wake();
      },
      wave() {
        waveUntil = time + 2.4;
        movedAt = cheerAt = time;
        wake();
      },
      turn(x, y) {
        wish.x += x;
        wish.y = tilt(wish.y + y);
        wake();
      },
    };

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!enteredRef.current) return;
          // The copy comes in with its first lines; a headline plays once it is in sight
          // itself, from above or below. Off the screen, both get ready to play again.
          const title = e.target.matches('h1, h2');
          const was = e.target.classList.contains('is-in');
          if (!was && e.intersectionRatio >= (title ? 0.45 : 0.12)) {
            e.target.classList.add('is-in');
            if (title) morph(e.target, reduced.matches);
          } else if (was && !e.isIntersecting) {
            e.target.classList.remove('is-in');
            if (title) settle(e.target, true);
          }
        }),
      { threshold: [0, 0.12, 0.45] }
    );
    const watch = () => {
      // Observing again reports what is already on screen.
      reveal.disconnect();
      el.querySelectorAll('.mn-copy:not(.mn-beat, .mn-statement)').forEach((n) => {
        reveal.observe(n);
        const title = n.querySelector('h1, h2');
        if (title) reveal.observe(title);
      });
    };
    watchRef.current = watch;
    watch();

    // A data attribute, because React rewrites the class list when the page is entered.
    const lost = (e: Event) => {
      e.preventDefault();
      el.dataset.flat = 'true';
      delete el.dataset.title;
    };
    const restored = () => {
      delete el.dataset.flat;
      el.dataset.title = 'drawn';
      resize();
    };
    const size = new ResizeObserver(resize);
    size.observe(host);
    size.observe(el);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('keydown', release);
    window.addEventListener('pointerdown', release);
    window.addEventListener('pointerdown', poke);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', cross, { passive: true });
    window.addEventListener('pointerdown', hold);
    window.addEventListener('pointermove', drag, { passive: true });
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
    window.addEventListener('blur', drop);
    document.addEventListener('visibilitychange', wake);
    reduced.addEventListener('change', wake);

    // How much is really done: the code, every byte of the models, then each scene made ready.
    const load = (share: number) => {
      if (gone) return;
      onLoad.current?.(share);
      setProgress(share);
    };
    import('./stage')
      .then((m) => {
        load(0.06);
        return m.createStage(canvas, load);
      })
      .then((made) => {
        if (gone) {
          made.dispose();
          return;
        }
        stage = made;
        // The stage draws the headline behind the mascot; the real one stays for screen readers.
        el.dataset.title = 'drawn';
        resize();
      })
      .catch(() => {
        // No WebGL or the model failed: flat colours and a still picture instead.
        if (!gone) el.dataset.flat = 'true';
      })
      .finally(() => {
        if (gone) return;
        load(1);
        setReady(true);
      });
    wake();

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      html.style.scrollBehavior = oldBehavior;
      reveal.disconnect();
      size.disconnect();
      sitting.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('keydown', release);
      window.removeEventListener('pointerdown', release);
      window.removeEventListener('pointerdown', poke);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', cross);
      window.removeEventListener('pointerdown', hold);
      window.removeEventListener('pointermove', drag);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', drop);
      window.removeEventListener('blur', drop);
      document.removeEventListener('visibilitychange', wake);
      reduced.removeEventListener('change', wake);
      stage?.dispose();
      canvas.remove();
    };
  }, [root]);

  return { progress, ready, step, problem, controls };
}
