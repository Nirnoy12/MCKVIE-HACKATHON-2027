import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MapPin, Volume2, VolumeX } from 'lucide-react';
import { SCHEDULE_DATA, TRACKS } from '../data/mockData';
import { Action, Countdown, SHORT } from './shared';
import { LogoShow } from './logo/LogoShow';
import { SiteFooter } from './SiteFooter';
import { createSwarm, STOPS } from './swarm';
import './phone.css';

/**
 * The page for phones and tablets. Its only 3D is a still of the mascot in the intro;
 * the rest moves with CSS on the graphics card, plus one small swarm in About.
 */

const BEATS = [
  { title: ['Ideas into', 'impact'], text: 'Student teams turn AI and emerging tech into working software for real-world problems.' },
  { title: ['Words turn', 'into tokens'], text: 'A model cuts a sentence into tokens, and each token becomes numbers.' },
  { title: ['AI and', 'machine learning'], text: 'The numbers run through a network that learns to see, read and decide.' },
  { title: ['Real-world', 'software'], text: 'What comes out is an app people can use. Yours could be next.' },
];

// One line drawing per problem, in the order of the list
const DRAWINGS = [
  'M60 46a14 14 0 1 0 0 28 14 14 0 0 0 0-28ZM50 50 32 32M70 50l20-16M52 71 38 92M71 69l20 15M26 20a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM96 20a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM34 91a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM97 80a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z',
  'M52 74 44 82a17 17 0 0 1-24-24l18-18a17 17 0 0 1 24 0M68 46l8-8a17 17 0 0 1 24 24L82 80a17 17 0 0 1-24 0M46 74l28-28',
  'M46 16h28v30h30v28H74v30H46V74H16V46h30ZM34 60h14l7-14 10 28 7-14h14',
  'M14 104h92M24 104V56h20v48M44 104V22h28v82M72 104V44h24v60M52 36h12M52 52h12M52 68h12M80 58h8M80 72h8M30 70h8M30 84h8',
  'M60 28 10 50l50 22 50-22ZM30 60v24c0 8 14 14 30 14s30-6 30-14V60M104 53v32M104 85l-5 12h10Z',
  'M60 12c14 9 28 13 42 14 2 38-12 66-42 82-30-16-44-44-42-82 14-1 28-5 42-14ZM42 60l13 13 24-26',
];

const Lines = ({ children }: { children: string[] }) => (
  <>
    {children.map((line) => (
      <span className="mp-line" key={line}>
        <span>{line}</span>{' '}
      </span>
    ))}
  </>
);

/** The wave a section rises on, over the one before */
const Edge = () => (
  <svg className="mp-edge" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 60V34C60 4 118 2 176 20s112 34 160 18c26-9 46-20 64-22v44Z" />
  </svg>
);

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className={'mp-section mp-' + id}>
      <Edge />
      {children}
    </section>
  );
}

export default function Phone() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [sound, setSound] = useState(false);
  const [beat, setBeat] = useState(0);
  const [problem, setProblem] = useState(0);
  // The logo opens the page once a visit; a touch skips it.
  const [opening, setOpening] = useState<'on' | 'waking' | 'skip' | 'leaving' | 'done'>(() => (sessionStorage.getItem('mckvie-seen') || location.hash ? 'done' : 'on'));
  const wake = () => setOpening((o) => (o === 'on' ? 'waking' : o));
  useEffect(() => {
    if (opening !== 'leaving') return;
    sessionStorage.setItem('mckvie-seen', '1');
    const id = setTimeout(() => setOpening('done'), 2400);
    return () => clearTimeout(id);
  }, [opening]);

  useEffect(() => () => audio.current?.pause(), []);
  const play = (on: boolean) => {
    if (on && !audio.current) {
      audio.current = new Audio('/music.mp3');
      audio.current.loop = true;
      audio.current.volume = 0.35;
    }
    if (on) audio.current!.play().catch(() => setSound(false));
    else audio.current?.pause();
    setSound(on);
  };

  // Things come in once, when they are first seen.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          seen.unobserve(e.target);
        }),
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }
    );
    root.current!.querySelectorAll('.mp-in').forEach((n) => seen.observe(n));
    const cards = new IntersectionObserver(
      (list) => list.forEach((e) => e.isIntersecting && setProblem([...track.current!.children].indexOf(e.target))),
      { root: track.current, threshold: 0.6 }
    );
    [...track.current!.children].forEach((n) => cards.observe(n));
    // The floating controls make way for the footer.
    const foot = new IntersectionObserver(([e]) => root.current?.toggleAttribute('data-foot', e.isIntersecting), { rootMargin: '0px 0px -30% 0px' });
    foot.observe(root.current!.querySelector('.mn-footer')!);
    return () => {
      seen.disconnect();
      cards.disconnect();
      foot.disconnect();
    };
  }, []);

  // About follows the scroll. Its place is measured on resize, never while scrolling.
  useEffect(() => {
    const section = root.current!.querySelector<HTMLElement>('.mp-about')!;
    let [top, room] = [0, 1];
    const where = () => {
      const h = Math.max(0, Math.min(1, (scrollY - top) / room)) * STOPS - 0.5;
      const from = Math.floor(h);
      // Rests on every shape, and changes in the middle third.
      const part = Math.max(0, Math.min(1, (h - from - 0.25) / 0.5));
      return Math.max(0, Math.min(STOPS - 1, from + part));
    };
    const measure = () => {
      top = section.getBoundingClientRect().top + scrollY;
      room = Math.max(1, section.offsetHeight - innerHeight);
    };
    measure();
    const swarm = createSwarm(canvas.current!, where, matchMedia('(prefers-reduced-motion: reduce)').matches);
    const scroll = () => {
      setBeat(Math.round(where()));
      swarm.wake();
    };
    const size = new ResizeObserver(() => {
      measure();
      scroll();
    });
    size.observe(root.current!);
    addEventListener('scroll', scroll, { passive: true });
    return () => {
      removeEventListener('scroll', scroll);
      size.disconnect();
      swarm.dispose();
    };
  }, []);

  const show = (i: number) => {
    const list = track.current!;
    list.scrollTo({ left: (list.children[i] as HTMLElement).offsetLeft - list.offsetLeft, behavior: 'smooth' });
  };

  return (
    <main className="mn mn-entered mp" ref={root}>
      {opening !== 'done' && (
        <div className="mp-opening" data-leaving={opening === 'leaving' || undefined} onPointerDown={() => setOpening((o) => (o === 'on' ? 'skip' : o))}>
          <LogoShow waking={opening === 'skip' ? 'skip' : opening !== 'on'} onFormed={() => setTimeout(wake, 450)} onOpen={() => setOpening('leaving')} />
        </div>
      )}
      <header className="mn-bar">
        <a href="#intro" className="mn-brand">
          <img src="/logo/logo-small.webp" width="44" height="44" alt="" />
          <img src="/logo/college.webp" className="mn-college" width="47" height="40" alt="MCKV Institute of Engineering" />
          MCKVIE
        </a>
        <a href="/register" className="mn-bar-link">
          Register
        </a>
      </header>
      <button type="button" className="mn-sound" aria-pressed={sound} aria-label={sound ? 'Turn music off' : 'Turn music on'} onClick={() => play(!sound)}>
        {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>

      <section id="intro" className="mp-intro">
        <h1>
          <span className="mn-plain">MCKVIE Hackathon 2K27</span>
          <span className="mp-title" aria-hidden="true">
            <span className="mp-small">
              <span>MCKVIE</span>
              <span>2K27</span>
            </span>
            <span className="mp-big">
              <svg viewBox="0 0 400 100" preserveAspectRatio="none">
                <text x="0" y="100" textLength="400" lengthAdjust="spacingAndGlyphs">
                  HACKATHON
                </text>
              </svg>
            </span>
          </span>
        </h1>
        <div className="mp-mascot">
          <img src="/mascot-still.webp" width="960" height="960" alt="The hackathon mascot in a hoodie, headphones and code goggles" {...{ fetchpriority: 'high' }} />
        </div>
      </section>

      <Section id="about">
        <div className="mp-pin">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="mp-beats">
            {BEATS.map((b, i) => {
              const Title = i ? 'h3' : 'h2';
              return (
                <div className="mp-beat" key={b.text} data-on={beat === i || undefined} data-past={beat > i || undefined}>
                  <Title>
                    {b.title[0]}
                    <br />
                    {b.title[1]}
                  </Title>
                  <p>{b.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Section>

      <Section id="problems">
        <h2 className="mp-in">
          <Lines>{['You bring', 'the team.', 'We bring', 'the problems.']}</Lines>
        </h2>
        <ol className="mp-track" ref={track}>
          {TRACKS.map((t, i) => (
            <li key={t.id} data-on={problem === i || undefined}>
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <path pathLength="1" d={DRAWINGS[i]} />
              </svg>
              <h3>{t.title}</h3>
              <p>{t.description}</p>
            </li>
          ))}
        </ol>
        <div className="mp-dots">
          {TRACKS.map((t, i) => (
            <button type="button" key={t.id} aria-label={t.title} aria-current={problem === i || undefined} onClick={() => show(i)} />
          ))}
        </div>
        <Action href="/problems">Read the briefs</Action>
      </Section>

      <Section id="schedule">
        <h2 className="mp-in">
          <Lines>{['From brief', 'to result']}</Lines>
        </h2>
        {[0, 1].map((day) => (
          <div className="mp-day mp-in" key={day}>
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
        <address className="mn-place mp-in mp-rise">
          <MapPin size={20} aria-hidden="true" />
          <span>
            MCKV Institute of Engineering
            <br />
            Liluah, Howrah, West Bengal 711204
          </span>
        </address>
        <Action href="/schedule">Open the schedule</Action>
      </Section>

      <Section id="countdown">
        <h2 className="mp-in">
          <Lines>{['The hall', 'opens in']}</Lines>
        </h2>
        <div className="mp-in mp-rise">
          <Countdown />
        </div>
      </Section>

      <Section id="join">
        <h2 className="mp-in">
          <Lines>{['Bring your team.', 'Build it here.']}</Lines>
        </h2>
        <div className="mp-in mp-rise">
          <p>Come as a team of up to four, or sign up solo and find one. You choose your problem after the unveiling.</p>
          <Action href="/register">Register your team</Action>
        </div>
      </Section>
      <SiteFooter />
    </main>
  );
}
