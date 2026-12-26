import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { MotionValue, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

// Heavily damped: it glides between wheel notches and never overshoots.
const SPRING = { stiffness: 48, damping: 20, mass: 0.8, restDelta: 0.0005 };
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface ChapterContent {
  id: string;
  title: string;
  note: string;
  content: React.ReactNode;
}

/** Lets a deck of cards follow its chapter's arrival. Null on the calm version of the page. */
export const ChapterMotion = createContext<{ enter: MotionValue<number> } | null>(null);
export const useChapterMotion = () => useContext(ChapterMotion);

/** 0 when the marker is at the bottom of the window, 1 when it reaches the top. */
const useArrival = (marker: React.RefObject<HTMLElement>) => {
  const { scrollYProgress } = useScroll({ target: marker, offset: ['start end', 'start start'] });
  return useSpring(scrollYProgress, SPRING);
};

const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/**
 * Nothing at rest; eases up to the full angle, holds it steady while the section crosses the screen,
 * then eases level as it lands.
 */
export const swell = (v: number) => smooth(v / 0.3) * smooth((1 - v) / 0.35);

/**
 * The diagonal that cuts in ahead of every section. Only a transform changes,
 * so nothing is repainted while scrolling.
 */
export const Wedge: React.FC<{ enter?: MotionValue<number>; className?: string }> = ({ enter, className = '' }) => {
  const still = useMotionValue(0.7);
  const scaleY = useTransform(enter ?? still, (v) => (enter ? swell(v) : v));
  return <motion.div className={`wedge ${className}`} style={{ scaleY }} aria-hidden="true" />;
};

const Letter: React.FC<{ char: string; index: number; enter: MotionValue<number> }> = ({ char, index, enter }) => {
  const from = 0.08 + Math.min(index, 10) * 0.04;
  const y = useTransform(enter, [from, from + 0.45], ['115%', '0%']);
  const rotate = useTransform(enter, [from, from + 0.45], [7, 0]);
  return (
    <span className="chapter__mask" aria-hidden="true">
      <motion.span style={{ y, rotate }}>{char}</motion.span>
    </span>
  );
};

const GhostLetter: React.FC<{ char: string; index: number; enter: MotionValue<number> }> = ({ char, index, enter }) => {
  // Each letter rises a little after the one before it, and sinks again on the way back up.
  const from = 0.1 + Math.min(index, 10) * 0.045;
  const y = useTransform(enter, [from, from + 0.4], ['70%', '0%']);
  const opacity = useTransform(enter, [from, from + 0.4], [0, 1]);
  return (
    <motion.span style={{ y, opacity }}>
      <span className={`chapter__glyph chapter__glyph--${index % 3}`}>{char}</span>
    </motion.span>
  );
};

/**
 * The big name behind the cards: the far layer. It keeps sliding for as long as the chapter is on screen,
 * so scrolling never lands on a frozen picture.
 */
const Ghost: React.FC<{
  title: string;
  enter: MotionValue<number>;
  life: MotionValue<number>;
  direction: number;
  pointer: MotionValue<number>;
}> = ({ title, enter, life, direction, pointer }) => {
  const word = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = word.current!;
    const fit = () => {
      el.style.fontSize = '100px';
      // Fit the width, but never so tall that a short window has no room for it.
      const byWidth = (100 * el.parentElement!.clientWidth * 0.82) / el.offsetWidth;
      el.style.fontSize = `${Math.min(byWidth, window.innerHeight * 0.2)}px`;
    };
    fit();
    document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [title]);
  const x = useTransform(() => direction * (0.5 - life.get()) * window.innerWidth * 0.14 + pointer.get());

  return (
    <motion.div className="chapter__ghost" style={{ x }} aria-hidden="true">
      <div ref={word} className="chapter__word">
        {Array.from(title, (char, i) => (
          <GhostLetter key={i} char={char === ' ' ? '\u00a0' : char} index={i} enter={enter} />
        ))}
      </div>
    </motion.div>
  );
};

const Chapter: React.FC<
  ChapterContent & { index: number; marker: React.RefObject<HTMLDivElement>; next: React.RefObject<HTMLDivElement> }
> = ({ id, title, note, content, index, marker, next }) => {
  const section = useRef<HTMLElement>(null);
  const enter = useArrival(marker);
  const cover = useArrival(next);
  // From first sight until well after it has pinned.
  const { scrollYProgress: arriving } = useScroll({ target: marker, offset: ['start end', 'start -120%'] });
  const life = useSpring(arriving, SPRING);

  // Stick once the bottom is in view, so a chapter taller than the window can still be read in full.
  const [top, setTop] = useState(0);
  useEffect(() => {
    const el = section.current!;
    const measure = () => setTop(Math.min(0, window.innerHeight - el.offsetHeight));
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // The leaving chapter falls back into the page: smaller, tipped away, dimmed.
  const scale = useTransform(cover, [0, 1], [1, 0.95]);
  const tilt = useTransform(cover, [0, 1], [0, 4]);
  const lift = useTransform(cover, [0, 1], [0, -48]);
  const veil = useTransform(cover, [0, 1], [0, 0.32]);
  const bladeNear = useTransform(enter, (v) => -7 * swell(v));
  const bladeFar = useTransform(enter, (v) => -18 * swell(v));
  const bodyY = useTransform(enter, [0, 1], [56, 0]);
  const noteOpacity = useTransform(enter, [0.4, 0.75], [0, 1]);
  const noteX = useTransform(enter, [0.4, 0.75], [-28, 0]);
  const rule = useTransform(enter, [0.3, 0.9], [0, 1]);

  const pointer = useMotionValue(0);
  const drift = useSpring(pointer, { stiffness: 60, damping: 20 });
  const tone = (index + 1) % 2;

  return (
    <section
      ref={section}
      className={`chapter chapter--tone${tone}`}
      style={{ top }}
      aria-labelledby={`${id}-title`}
      onPointerMove={(e) => e.pointerType === 'mouse' && pointer.set((e.clientX / window.innerWidth - 0.5) * 48)}
      onFocus={(e) => {
        // A covered chapter is still "in view" to the browser, so bring it back for keyboard users.
        const covered = next.current && next.current.getBoundingClientRect().top < window.innerHeight * 0.6;
        if (covered && e.target.matches(':focus-visible')) marker.current?.scrollIntoView();
      }}
    >
      <motion.div className="chapter__blade chapter__blade--far" style={{ y: bladeFar }} aria-hidden="true">
        <Wedge enter={enter} />
      </motion.div>
      <motion.div className="chapter__blade chapter__blade--near" style={{ y: bladeNear }} aria-hidden="true">
        <Wedge enter={enter} />
      </motion.div>
      <Wedge enter={enter} className="wedge--surface" />
      <div className="chapter__surface">
        <Ghost title={title} enter={enter} life={life} direction={index % 2 ? -1 : 1} pointer={drift} />
        <motion.div className="chapter__inner" style={{ scale, y: lift, rotateX: tilt, transformPerspective: 1400 }}>
          <div className="container-x">
            <h2 id={`${id}-title`} className="chapter__title" aria-label={title}>
              {Array.from(title, (char, i) => (
                <Letter key={i} char={char === ' ' ? '\u00a0' : char} index={i} enter={enter} />
              ))}
            </h2>
            <motion.div className="chapter__rule" style={{ scaleX: rule }} aria-hidden="true" />
            <motion.p className="team-lead chapter__note" style={{ opacity: noteOpacity, x: noteX }}>{note}</motion.p>
            <motion.div style={{ y: bodyY }}>
              <ChapterMotion.Provider value={{ enter }}>{content}</ChapterMotion.Provider>
            </motion.div>
          </div>
        </motion.div>
        <motion.div className="chapter__veil" style={{ opacity: veil }} aria-hidden="true" />
      </div>
    </section>
  );
};

/** The same page without pinning: each group rises once as you reach it. */
const CalmChapter: React.FC<ChapterContent & { index: number }> = ({ title, note, content, index }) => {
  const reduce = useReducedMotion();
  return (
    <section className={`chapter chapter--calm chapter--tone${(index + 1) % 2}`}>
      <Wedge className="wedge--surface" />
      <div className="container-x">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <h2 className="chapter__title">{title}</h2>
          <div className="chapter__rule" aria-hidden="true" />
          <p className="team-lead chapter__note">{note}</p>
        </motion.div>
        {content}
      </div>
    </section>
  );
};

/** Full-screen chapters that cut across one another as you scroll, and peel back on the way up. */
export const Chapters: React.FC<{
  chapters: ChapterContent[];
  cinema: boolean;
  /** The marker of whatever follows the last chapter, so that one can fall back too. */
  after: React.RefObject<HTMLDivElement>;
}> = ({ chapters, cinema, after }) => {
  // Markers sit in normal flow. Sticky sections cannot be measured or linked to reliably.
  const [markers] = useState(() => chapters.map(() => React.createRef<HTMLDivElement>()));

  return (
    <>
      {chapters.map((chapter, i) => (
        <React.Fragment key={chapter.id}>
          <div id={chapter.id} ref={markers[i]} />
          {cinema ? (
            <>
              <Chapter {...chapter} index={i} marker={markers[i]} next={markers[i + 1] ?? after} />
              {/* A short beat to read and hover before the next one cuts in. */}
              <div className="chapter-hold" />
            </>
          ) : (
            <CalmChapter {...chapter} index={i} />
          )}
        </React.Fragment>
      ))}
    </>
  );
};
