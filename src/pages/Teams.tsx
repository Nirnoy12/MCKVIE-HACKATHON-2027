import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import BlurText from '../components/reactbits/BlurText';
import { Chapters } from './teams/Chapters';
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

const CHAPTER_IDS = ['organisers'];

/** The card's own box, ignoring the tilt or hover scale it may be wearing when measured. */
const boxOf = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  return new DOMRect(r.x + (r.width - w) / 2, r.y + (r.height - h) / 2, w, h);
};

export const Teams: React.FC = () => {
  const reduce = useReducedMotion();
  const cinema = useCinema();
  const home = useRef<HTMLDivElement>(null);
  const endSlot = useRef<HTMLDivElement>(null);
  const [finaleMarker] = useState(() => React.createRef<HTMLDivElement>());
  const mood = useRef<Mood>({ dock: 0, poke: 0 });
  const [webgl] = useState(webglAvailable);
  // Plays every time the page is opened or refreshed. Phones and small tablets just fade the mascot in.
  const [intro, setIntro] = useState(
    () =>
      window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)').matches &&
      !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData &&
      webglAvailable(),
  );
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
  // The site has its own first-visit intro. Start ours once that has left the page.
  const [siteIntroGone, setSiteIntroGone] = useState(false);
  useEffect(() => {
    const check = () => !document.querySelector('.intro-screen') && setSiteIntroGone(true);
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    check();
    return () => observer.disconnect();
  }, []);
  const [open, setOpen] = useState<{ id: string } | null>(null);
  // Stays set until the large view has landed, so the deck holds still and the small card stays hidden.
  const [liftedId, setLiftedId] = useState<string | null>(null);
  const [cardRect, setCardRect] = useState<DOMRect>();
  const cardEl = useRef<HTMLElement>();
  const openMember = CREW.find((m) => m.id === open?.id);
  const openCard = useCallback((id: string, el: HTMLElement) => {
    cardEl.current = el;
    setCardRect(boxOf(el));
    setLiftedId(id);
    setOpen({ id });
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
  const introActive = intro && siteIntroGone;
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

  const mascot = (
    <div ref={stage} className={intro ? 'hero-stage hero-stage--waiting' : 'hero-stage'}>
      <Suspense fallback={null}>
        <HeroScene still={!!reduce} resting={intro} onReady={onHeroReady} mood={mood} />
      </Suspense>
    </div>
  );

  return (
    <div className="team-page">
      {introActive &&
        createPortal(
          <div className="team-intro">
            <Suspense fallback={null}>
              <TeamIntro stage={stage} ready={heroReady} onStart={startIntro} onDone={endIntro} />
            </Suspense>
            <button type="button" className="team-intro__skip" onClick={endIntro}>Skip intro</button>
          </div>,
          document.body,
        )}

      {createPortal(
        <AnimatePresence custom={cardRect} onExitComplete={landCard}>
          {open && openMember && cardRect && (
            <MemberModal key={open.id} member={openMember} card={cardRect} onClose={closeCard} />
          )}
        </AnimatePresence>,
        document.body,
      )}

      <div className="container-x">
        <header className="team-hero">
          <div className="team-hero__copy">
            <HeroLayer depth={1} still={!cinema}>
              <div role="heading" aria-level={1} className="team-title">
                {siteIntroGone && (
                  <>
                    <BlurText text="The crew behind" delay={90} />
                    <BlurText text="2K27" animateBy="letters" delay={90} className="text-[#9a4f36]" />
                  </>
                )}
              </div>
            </HeroLayer>
            <HeroLayer depth={0.5} still={!cinema}>
              <p className="team-lead max-w-md mt-5">The student organisers running the build floor.</p>
            </HeroLayer>
          </div>
          {webgl && (
            <div ref={home} className="team-hero__mascot">
              {!cinema && mascot}
            </div>
          )}
        </header>
      </div>

      {webgl && cinema && (
        <MascotJourney home={home} end={endSlot} chapters={CHAPTER_IDS} mood={mood}>
          {mascot}
        </MascotJourney>
      )}

      <Chapters
        cinema={cinema}
        after={finaleMarker}
        chapters={[
          {
            id: CHAPTER_IDS[0],
            title: 'Core team',
            note: 'The students building the event.',
            content: <CrewDeck members={CREW} openId={liftedId} onOpen={openCard} />,
          },
        ]}
      />

      <Finale cinema={cinema} marker={finaleMarker} slot={endSlot} />
    </div>
  );
};

export default Teams;
