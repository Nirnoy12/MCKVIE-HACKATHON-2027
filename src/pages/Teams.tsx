import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { createPortal, flushSync } from 'react-dom';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import BlurText from '../components/reactbits/BlurText';
import { CrewDeck } from './teams/CrewDeck';
import { MemberModal } from './teams/MemberModal';
import { HeroLayer } from './teams/ScrollReveal';
import { Finale } from './teams/Finale';
import { MascotJourney, Mood } from './teams/MascotJourney';
import { useCinema } from './teams/useCinema';
import { webglAvailable } from './teams/webgl';
import './Teams.css';
import { CREW } from './teams/crew';

// Three.js only downloads on this page.
const HeroScene = lazy(() => import('./teams/HeroScene'));
const TeamIntro = lazy(() => import('./teams/TeamIntro'));

const desktopQuery = '(min-width: 1024px) and (min-height: 600px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const device = navigator as Navigator & {
  deviceMemory?: number;
  connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
};
const connection = device.connection;
const canAnimate = () =>
  window.matchMedia(desktopQuery).matches &&
  !connection?.saveData &&
  !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '') &&
  (device.deviceMemory === undefined || device.deviceMemory >= 4) &&
  (device.hardwareConcurrency === undefined || device.hardwareConcurrency >= 4) &&
  webglAvailable();

// A failed model or scene chunk should leave the directory usable.
class SceneBoundary extends React.Component<React.PropsWithChildren<{ onFail: () => void }>, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const CHAPTER_IDS = ['intelligence', 'organisers'];

/** The card's own box, ignoring the tilt or hover scale it may be wearing when measured. */
const boxOf = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  return new DOMRect(r.x + (r.width - w) / 2, r.y + (r.height - h) / 2, w, h);
};

export const Teams: React.FC = () => {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [capable, setWebgl] = useState(canAnimate);
  const webgl = capable && !failed;
  const cinema = useCinema() && webgl;
  const [intro, setIntro] = useState(webgl);
  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const update = () => {
      const enabled = canAnimate();
      setWebgl(enabled);
      if (!enabled) setIntro(false);
    };
    desktop.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      desktop.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, []);
  const home = useRef<HTMLDivElement>(null);
  const endSlot = useRef<HTMLDivElement>(null);
  const [finaleMarker] = useState(() => React.createRef<HTMLDivElement>());
  const mood = useRef<Mood>({ dock: 0, poke: 0 });
  // Start at the top, so a refresh part-way down still opens on the mascot.
  useLayoutEffect(() => {
    if (window.location.hash) return;
    const before = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      window.history.scrollRestoration = before;
    };
  }, []);
  const [heroReady, setHeroReady] = useState(false);
  const [introRunning, setIntroRunning] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ id: string; origin: { x: number; y: number } } | null>(null);
  // Stays set until the large view has landed, so the deck holds still and the small card stays hidden.
  const [liftedId, setLiftedId] = useState<string | null>(null);
  const [cardRect, setCardRect] = useState<DOMRect>();
  const cardEl = useRef<HTMLElement>();
  const openMember = CREW.find((m) => m.id === open?.id);
  const openCard = useCallback((id: string, el: HTMLElement, click?: React.MouseEvent) => {
    cardEl.current = el;
    setCardRect(boxOf(el));
    setLiftedId(id);
    const bounds = el.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0.05, Math.min(0.95, n));
    const origin = click?.detail ? {
      x: clamp((click.clientX - bounds.left) / bounds.width),
      y: clamp((click.clientY - bounds.top) / bounds.height),
    } : { x: 0.5, y: 0.5 };
    setOpen({ id, origin });
  }, []);
  const closeCard = useCallback(() => {
    // Measured again: the card has settled from its hover position since it was clicked.
    if (cardEl.current) setCardRect(boxOf(cardEl.current));
    setOpen(null);
  }, []);

  const onHeroReady = useCallback(() => setHeroReady(true), []);
  const startIntro = useCallback(() => setIntroRunning(true), []);
  const endIntro = useCallback(() => {
    stage.current?.removeAttribute('style');
    setIntro(false);
  }, []);

  // The page stays usable underneath: any press, key or scroll finishes the intro at once.
  const introActive = intro;
  useEffect(() => {
    if (!introActive) return;
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'resize'] as const;
    events.forEach((name) => window.addEventListener(name, endIntro, { passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, endIntro));
  }, [introActive, endIntro]);

  // Fallback: on a slow load or a stalled device the mascot simply fades in.
  useEffect(() => {
    if (!introActive) return;
    const limit = setTimeout(endIntro, introRunning ? 6000 : 4500);
    return () => clearTimeout(limit);
  }, [introActive, introRunning, endIntro]);

  // Show the small card and give it focus in one go, so the deck never starts restacking in between.
  // A microtask, because React ignores flushSync while it is still committing. It still runs before paint.
  const landCard = () =>
    queueMicrotask(() => {
      flushSync(() => setLiftedId(null));
      cardEl.current?.focus({ preventScroll: true });
    });

  const disableScene = () => {
    setFailed(true);
    endIntro();
  };

  const mascot = (
    <div ref={stage} className={intro ? 'hero-stage hero-stage--waiting' : 'hero-stage'}>
      <SceneBoundary onFail={disableScene}>
        <Suspense fallback={null}>
          <HeroScene still={!!reduce || !!liftedId} resting={intro} onReady={onHeroReady} mood={mood} />
        </Suspense>
      </SceneBoundary>
    </div>
  );

  return (
    <div className="team-page">
      {introActive &&
        createPortal(
          <div className="team-intro">
            <SceneBoundary onFail={disableScene}>
              <Suspense fallback={null}>
                <TeamIntro stage={stage} ready={heroReady} onStart={startIntro} onDone={endIntro} />
              </Suspense>
            </SceneBoundary>
            <button type="button" className="team-intro__skip" onClick={endIntro}>Skip intro</button>
          </div>,
          document.body,
        )}

      {createPortal(
        <AnimatePresence custom={cardRect} onExitComplete={landCard}>
          {open && openMember && cardRect && (
            <MemberModal key={open.id} member={openMember} origin={open.origin} card={cardRect} onClose={closeCard} />
          )}
        </AnimatePresence>,
        document.body,
      )}

      <div className="container-x">
        <header className="team-hero">
          <div className="team-hero__copy">
            <HeroLayer depth={1} still={!cinema}>
              <div role="heading" aria-level={1} className="team-title">
                <BlurText text="The crew behind" delay={90} />
                <BlurText text="2K27" animateBy="letters" delay={90} className="text-[#9a4f36]" />
              </div>
            </HeroLayer>
            <HeroLayer depth={0.5} still={!cinema}>
              <p className="team-lead max-w-md mt-5">The student organisers running the build floor.</p>
              <p className="team-scroll-cue"><ArrowDown aria-hidden="true" size={17} strokeWidth={1.7} />Scroll to meet the crew</p>
            </HeroLayer>
          </div>
          <div ref={home} className="team-hero__mascot">
            {webgl ? !cinema && mascot : (
              <img className="team-poster" src="/team/codewave.webp" alt="Hooded coder mascot with headphones" />
            )}
          </div>
        </header>
      </div>

      {webgl && cinema && (
        <MascotJourney home={home} end={endSlot} chapters={CHAPTER_IDS} mood={mood}>
          {mascot}
        </MascotJourney>
      )}

      <CrewDeck animated={webgl} members={CREW} openId={liftedId} onOpen={openCard} />

      <Finale cinema={cinema} marker={finaleMarker} slot={endSlot} />
    </div>
  );
};

export default Teams;
