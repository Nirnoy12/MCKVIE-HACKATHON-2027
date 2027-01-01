import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as KeyEvent, type MouseEvent, type ReactNode } from 'react';
import { MapPin, Rotate3d, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SCHEDULE_DATA, TRACKS } from '../data/mockData';
import { Counter } from './counter/Counter';
import { LogoShow } from './logo/LogoShow';
import { PageLine } from './PageLine';
import { SiteFooter } from './SiteFooter';
import { createSound } from './sound';
import { APPS, likeliest, OPTIONS, QUESTIONS, sentence } from './story';
import { dress, useMidnight } from './useMidnight';
import { Action, Countdown, SHORT } from './shared';
import { DAYS, PINNED, SHAPED } from './worlds';

// About, one step per stop of the flight
const BEATS = [
  {
    title: ['Ideas into', 'impact'],
    text: 'Student teams bring AI, machine learning and emerging technologies into working software for real-world problems.',
  },
  {
    title: ['Words turn', 'into tokens'],
    text: 'A model cuts a sentence into tokens. Each token becomes a number, then a long list of values.',
    invite: 'Try a sentence of your own.',
  },
  {
    title: ['AI and', 'machine learning'],
    text: 'Those values run through a network, layer by layer. Train your own, or teach one you already have to see, read and decide.',
  },
  {
    title: ['Inference writes', 'the answer'],
    text: 'The model weighs every option for the next word. Left alone, it takes the likeliest. You can choose the words yourself.',
  },
  {
    title: ['Emerging', 'technologies'],
    text: 'An AI chip packs compute cores and stacked memory side by side. Build for chips, sensors and platforms like this one.',
  },
  {
    title: ['Real-world', 'software'],
    text: 'Six examples of what a team could make. Yours could be next.',
    invite: 'Pick one to see it work.',
  },
  { title: ['Now it needs', 'your team'], text: 'Pick a problem, choose your tools and build it with us.' },
];

// React 18's types do not know the inert attribute yet.
const inert = (on: boolean) => (on ? { inert: '' } : {});

/** A heading whose letters can morph into place. Screen readers get the plain text. */
function Morph({ children }: { children: string[] }) {
  return (
    <>
      <span className="mn-plain">{children.join(' ')}</span>
      <span className="mn-morph" aria-hidden="true">
        {children.map((line) => (
          <span className="mn-row" key={line}>
            {line.split(' ').map((word, i) => (
              <span key={i}>
                {i > 0 && ' '}
                <span className="mn-word">
                  {[...word].map((c, k) => (
                    <span className="mn-c" key={k}>
                      {c}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}

function Section({
  id,
  world,
  className = '',
  children,
}: {
  id: string;
  world: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={'mn-section ' + className} style={dress(world) as CSSProperties}>
      <div className="mn-hold">
        <div className="mn-copy">{children}</div>
      </div>
    </section>
  );
}

/** Two layers of words that melt into each other when the text changes */
function Melt({ children }: { children: string }) {
  const [pair, setPair] = useState({ now: children, old: '', n: 0 });
  if (pair.now !== children) setPair({ now: children, old: pair.now, n: pair.n + 1 });
  return (
    <span className="mn-melt">
      {pair.old && (
        <span className="mn-melt-out" key={'o' + pair.n} aria-hidden="true">
          {pair.old}
        </span>
      )}
      <span className={pair.n ? 'mn-melt-in' : undefined} key={'i' + pair.n}>
        {pair.now}
      </span>
    </span>
  );
}

/** Tokens: a few sentences to pick from, and a place for the visitor's own */
function Say({ onSay }: { onSay: (text: string) => void }) {
  const [text, setText] = useState('');
  const [said, setSaid] = useState(QUESTIONS[0]);
  const say = (t: string) => {
    if (!t.trim()) return;
    setSaid(t);
    onSay(t);
  };
  return (
    <div className="mn-play">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          say(text);
        }}
      >
        <input value={text} maxLength={48} onChange={(e) => setText(e.target.value)} placeholder="Type a sentence" aria-label="A sentence to cut into tokens" />
        <button type="submit" disabled={!text.trim()}>
          Cut it
        </button>
      </form>
      <ul>
        {QUESTIONS.map((q) => (
          <li key={q}>
            <button type="button" aria-pressed={said === q} onClick={() => say(q)}>
              {q}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Inference: the same choice as in the scene, as buttons */
function Words({ picks, onChoose, onReset }: { picks: number[]; onChoose: (i: number) => void; onReset: () => void }) {
  const next = OPTIONS[picks.length];
  return (
    <div className="mn-play mn-write">
      <p className="mn-said">
        {sentence(picks)}
        {next ? <i aria-hidden="true" /> : '.'}
      </p>
      <ul className="mn-options">
        {next?.map((word, i) => (
          <li key={word}>
            <button type="button" onClick={() => onChoose(i)}>
              {word}
            </button>
          </li>
        ))}
        {!next && (
          <li>
            <button type="button" onClick={onReset}>
              <RotateCcw size={16} aria-hidden="true" />
              Write another
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

/** The full page, with its 3D scenes. Phones get Phone.tsx instead. */
export default function Desktop() {
  const root = useRef<HTMLElement>(null);
  const audio = useRef<ReturnType<typeof createSound> | null>(null);
  const [waking, setWaking] = useState(false);
  const [entered, setEntered] = useState(false);
  const [sound, setSound] = useState(false);
  const [picks, setPicks] = useState<number[]>([]);
  const [mine, setMine] = useState(false);
  const choose = (i: number) => {
    setMine(true);
    setPicks((p) => (p.length < OPTIONS.length ? [...p, i] : p));
  };
  const again = () => {
    setMine(false);
    setPicks([]);
  };
  const report = useRef<(share: number) => void>(() => {});
  // The music changes its mix with the section.
  const scene = useRef(0);
  const arrive = (section: number) => {
    scene.current = section;
    audio.current?.enter(section);
  };
  const { progress, ready, step, problem, controls } = useMidnight(root, entered, picks, choose, report, arrive);
  // The way in opens once the number stands at 100. Should it be held up, the page does not wait for it.
  const [full, setFull] = useState(false);
  const [counted, setCounted] = useState(false);
  useEffect(() => {
    if (!ready || full) return;
    const id = setTimeout(() => setFull(true), 2500);
    return () => clearTimeout(id);
  }, [ready, full]);
  const go = ready && full;

  // Left alone, the model writes by itself. Once the visitor chooses, it waits for them.
  useEffect(() => {
    if (step !== 3 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const done = picks.length === OPTIONS.length;
    const id = setTimeout(
      () => {
        if (done) {
          setMine(false);
          setPicks([]);
        } else setPicks([...picks, likeliest(picks)]);
      },
      done ? (mine ? 9000 : 5000) : mine ? 14000 : 3600
    );
    return () => clearTimeout(id);
  }, [step, picks, mine]);

  useEffect(
    () => () => {
      audio.current?.dispose();
      audio.current = null;
    },
    []
  );

  // Hold the page still behind the entry screen.
  useEffect(() => {
    if (entered) return;
    const html = document.documentElement;
    const old = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = old;
    };
  }, [entered]);

  const play = (on: boolean) => {
    if (!audio.current) {
      audio.current = createSound();
      audio.current.enter(scene.current);
    }
    if (on) audio.current.play().catch(() => setSound(false));
    else audio.current.stop();
    setSound(on);
  };
  const enter = (withSound: boolean) => {
    if (withSound) play(true);
    setWaking(true);
  };
  const open = () => {
    if (entered) return;
    setEntered(true);
    // Linked straight to a section
    const id = location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
    root.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  };
  const turn = (e: KeyEvent) => {
    const by = { ArrowLeft: [-0.35, 0], ArrowRight: [0.35, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
    if (!by) return;
    e.preventDefault();
    controls.current.turn(by[0], by[1]);
  };
  const jump = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    history.replaceState(null, '', '#' + id);
    controls.current.go(id);
  };

  return (
    <main className={'mn' + (entered ? ' mn-entered' : '')} ref={root}>
      <div className="mn-stage" aria-hidden="true">
        <img src="/assets/character-solid.png" alt="" />
      </div>

      <div className="mn-gate" data-waking={waking || undefined} {...inert(waking)}>
        <LogoShow waking={waking} onOpen={open} />
        <p className="mn-plain">MCKVIE Hackathon 2K27</p>
        <div className="mn-gate-buttons" data-wait={!go || undefined}>
          <button type="button" className="mn-button" disabled={!go} onClick={() => enter(true)}>
            Enter with sound
          </button>
          <button type="button" className="mn-quiet" disabled={!go} onClick={() => enter(false)}>
            Enter without sound
          </button>
        </div>
        {!entered && !counted && <Counter report={report} share={progress} onFull={() => setFull(true)} onLeft={() => setCounted(true)} />}
      </div>

      <div className="mn-page" {...inert(!entered)}>
        <header className="mn-bar">
          <a href="#intro" className="mn-brand" onClick={jump('intro')}>
            <img src="/logo/logo-small.webp" width="48" height="48" alt="" />
            <img src="/logo/college.webp" className="mn-college" width="52" height="44" alt="MCKV Institute of Engineering" />
            MCKVIE
          </a>
          <a href="/register" className="mn-bar-link">
            Register<span>&nbsp;your team</span>
          </a>
        </header>

        <button
          type="button"
          className="mn-sound"
          aria-pressed={sound}
          aria-label={sound ? 'Turn music off' : 'Turn music on'}
          onClick={() => play(!sound)}
        >
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <PageLine
          go={(id) => {
            history.replaceState(null, '', '#' + id);
            controls.current.go(id);
          }}
        />

        <Section id="intro" world={0} className="mn-intro">
          <button
            type="button"
            className="mn-hello"
            aria-label="Say hello to the mascot"
            onClick={() => controls.current.wave()}
          />
          <h1 tabIndex={-1}>
            <Morph>{['MCKVIE Hackathon', '2K27']}</Morph>
          </h1>
        </Section>

        <section id="about" className="mn-section mn-shapes" style={dress(SHAPED) as CSSProperties}>
          <div className="mn-hold">
            {BEATS.map((beat, i) => (
              <div className="mn-copy mn-beat" key={beat.text}>
                {i === 0 ? (
                  <h2 tabIndex={-1}>
                    <Morph>{beat.title}</Morph>
                  </h2>
                ) : (
                  <h3>
                    <Morph>{beat.title}</Morph>
                  </h3>
                )}
                <p>
                  {beat.text}
                  {beat.invite && <span className="mn-invite"> {beat.invite}</span>}
                </p>
                {i === 1 && <Say onSay={(t) => controls.current.say(t)} />}
                {i === 3 && <Words picks={picks} onChoose={choose} onReset={again} />}
                {i === 5 && (
                  <ul className="mn-play mn-apps">
                    {APPS.map((name, k) => (
                      <li key={name}>
                        <button type="button" onClick={() => controls.current.show('app', k)}>
                          {name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {i === BEATS.length - 1 && <Action href="/events">See the events</Action>}
              </div>
            ))}
            <button type="button" className="mn-turn" tabIndex={-1} aria-label="Turn the model with the arrow keys" onKeyDown={turn}>
              <Rotate3d size={20} aria-hidden="true" />
              Turn with the arrow keys
            </button>
          </div>
        </section>

        <section id="problems" className="mn-section mn-pinned" style={dress(PINNED) as CSSProperties}>
          <div className="mn-hold">
            <div className="mn-copy mn-statement">
              <h2 tabIndex={-1}>
                <Morph>{['You bring the team', 'and the idea.', 'We bring the problems.']}</Morph>
              </h2>
            </div>
            <div className="mn-show">
              <h3>
                <Melt>{TRACKS[problem].title}</Melt>
              </h3>
              <p key={problem}>{TRACKS[problem].description}</p>
              <Action href="/problems">Read the brief</Action>
              <ol className="mn-picks">
                {TRACKS.map((t, i) => (
                  <li key={t.id}>
                    <button type="button" aria-label={t.title} aria-current={problem === i || undefined} onClick={() => controls.current.show('problem', i)} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="schedule" className="mn-section mn-tall" style={dress(DAYS) as CSSProperties}>
          <div className="mn-hold">
            <div className="mn-copy">
              <h2 tabIndex={-1}>
                <Morph>{['From brief', 'to result']}</Morph>
              </h2>
              <div className="mn-days">
                {[0, 1].map((day) => (
                  <div className="mn-day" key={day}>
                    <h3>Day {day}</h3>
                    <ol>
                      {SCHEDULE_DATA.filter((s) => s.day === day).map((s) => (
                        <li key={s.id}>
                          <b>{s.title}</b>
                          <p>{SHORT[s.id] ?? s.description}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
              <address className="mn-place">
                <MapPin size={20} aria-hidden="true" />
                <span>
                  MCKV Institute of Engineering
                  <br />
                  Liluah, Howrah, West Bengal 711204
                </span>
              </address>
              <Action href="/schedule">Open the schedule</Action>
            </div>
          </div>
        </section>

        <Section id="countdown" world={4} className="mn-centre">
          <h2 tabIndex={-1}>
            <Morph>{['The hall', 'opens in']}</Morph>
          </h2>
          <Countdown />
        </Section>

        <Section id="join" world={5} className="mn-join">
          <h2 tabIndex={-1}>
            <Morph>{['Bring your team.', 'Build it here.']}</Morph>
          </h2>
          <p>Come as a team of up to four, or sign up solo and find one. You choose your problem after the unveiling.</p>
          <Action href="/register">Register your team</Action>
        </Section>
        <SiteFooter
          live
          onTop={() => {
            history.replaceState(null, '', '#intro');
            controls.current.go('intro');
          }}
        />
        <div className="mn-tag" aria-hidden="true" />
      </div>
    </main>
  );
}
