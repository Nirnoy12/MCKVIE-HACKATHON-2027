import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  BadgeCheck,
  CloudUpload,
  Megaphone,
  MessagesSquare,
  Users,
  UsersRound,
  Trophy,
  Globe,
  Code2,
  Clock,
  Zap,
} from 'lucide-react';
import { HeroBackground } from '../components/HeroBackground';
import { Character3D, ScrollStageState } from '../components/Character3D';
import { WhyJoinSection } from '../components/WhyJoinSection';
import { HomeFinalCta } from '../components/HomeFinalCta';

gsap.registerPlugin(ScrollTrigger);

const TARGET_DATE_MS = new Date('2027-03-13T10:00:00+05:30').getTime();

interface TimeLeft {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_DATE_MS - Date.now());
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff / 3_600_000) % 24);
  const m = Math.floor((diff / 60_000) % 60);
  const s = Math.floor((diff / 1_000) % 60);
  return {
    days: String(d).padStart(2, '0'),
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  };
}

const FlipClockDigit: React.FC<{ digit: string }> = ({ digit }) => (
  <span className="home-countdown__flip-digit" aria-hidden="true">
    {digit}
  </span>
);

const STATS = [
  { icon: Users, value: '300+', label: 'Participants' },
  { icon: Trophy, value: '₹24k+', label: 'Prize Pool' },
  { icon: Globe, value: '100+', label: 'Outside College Teams' },
  { icon: Code2, value: '12', label: 'Problem Statements' },
  { icon: Clock, value: '12', label: 'Coding Hours' },
];

const TIMELINE_EVENTS = [
  {
    time: '09:00 AM',
    title: 'Registration & Welcome',
    description: 'Badge pickup, breakfast, and networking',
    icon: BadgeCheck,
  },
  {
    time: '10:00 AM',
    title: 'Opening Ceremony',
    description: 'Keynote speech, rules, and problem statements',
    icon: Megaphone,
  },
  {
    time: '11:15 AM',
    title: 'Team Formation',
    description: 'Idea pitching and team matchmaking',
    icon: UsersRound,
  },
  {
    time: '12:30 PM',
    title: 'Hackathon Kickoff',
    description: 'Hacking begins & lunch served',
    icon: Zap,
  },
  {
    time: '02:30 PM',
    title: 'Mentor Check-In',
    description: 'One-on-one technical feedback & workshops',
    icon: MessagesSquare,
  },
  {
    time: '06:00 PM',
    title: 'Project Submissions',
    description: 'Code freeze, project uploads & dinner',
    icon: CloudUpload,
  },
  {
    time: '07:30 PM',
    title: 'Demos & Awards',
    description: 'Team presentations, judging, and closing ceremony',
    icon: Trophy,
  },
];

export const Home: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const charAnchorRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const desktopTimelineRef = useRef<HTMLDivElement>(null);
  const timelineHeadingRef = useRef<HTMLDivElement>(null);
  const timelineLineRef = useRef<HTMLDivElement>(null);
  const whyJoinStageRef = useRef<HTMLElement>(null);
  const card0Ref = useRef<HTMLElement>(null);
  const card1Ref = useRef<HTMLElement>(null);
  const finalCardRef = useRef<HTMLDivElement>(null);
  const registerBtnRef = useRef<HTMLAnchorElement>(null);

  const scrollStateRef = useRef<ScrollStageState>({
    heroP: 0,
    seamP: 0,
    whyJoinP: 0,
    ctaApproachP: 0,
    ctaP: 0,
    ctaExitP: 0,
  });

  const handleSeamProgress = useCallback((p: number) => {
    scrollStateRef.current.seamP = p;
  }, []);
  const handleWhyJoinProgress = useCallback((p: number) => {
    scrollStateRef.current.whyJoinP = p;
  }, []);
  const handleCtaApproachProgress = useCallback((p: number) => {
    scrollStateRef.current.ctaApproachP = p;
  }, []);
  const handleCtaPinProgress = useCallback((p: number) => {
    scrollStateRef.current.ctaP = p;
  }, []);
  const handleCtaExitProgress = useCallback((p: number) => {
    scrollStateRef.current.ctaExitP = p;
  }, []);

  // Two-layer wrappers for the stats card: cursor parallax and idle float.
  const statsParallaxRef = useRef<HTMLDivElement>(null);
  const statsFloatRef = useRef<HTMLDivElement>(null);

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());
  const location = useLocation();

  // Smoothly scroll to #why-join when navigating to "About"
  useEffect(() => {
    if (location.hash === '#why-join' && whyJoinStageRef.current) {
      const id = window.setTimeout(() => {
        whyJoinStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [location.hash]);

  // Live countdown ticker
  useEffect(() => {
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // GSAP entrance stagger + independent multi-directional cursor parallax + floating idle loops
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        // Subtle, refined entrance animation
        gsap.from('.hero-reveal', {
          y: 22,
          opacity: 0,
          duration: 0.78,
          stagger: 0.075,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        // Independent subtle floating animation for the stats card.
        if (statsFloatRef.current) {
          gsap.to(statsFloatRef.current, {
            y: -5.5,
            duration: 4.8,
            delay: 0.55,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        }
      }
    }, hero);

    if (prefersReduced) {
      return () => ctx.revert();
    }

    // Stats card — slightly deeper/lagged plane: longer inertia, distinct distance & softer angle
    const sX = statsParallaxRef.current
      ? gsap.quickTo(statsParallaxRef.current, 'x', { duration: 1.18, ease: 'power3.out' })
      : null;
    const sY = statsParallaxRef.current
      ? gsap.quickTo(statsParallaxRef.current, 'y', { duration: 1.18, ease: 'power3.out' })
      : null;
    const sRx = statsParallaxRef.current
      ? gsap.quickTo(statsParallaxRef.current, 'rotationX', { duration: 1.25, ease: 'power3.out' })
      : null;
    const sRy = statsParallaxRef.current
      ? gsap.quickTo(statsParallaxRef.current, 'rotationY', { duration: 1.25, ease: 'power3.out' })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1));

      // Stats card moves farther horizontally with gentle lag/delay & slightly distinct vertical ratio
      sX?.(nx * 19 + ny * 2.5);
      sY?.(ny * 12);
      sRy?.(nx * 2.8);
      sRx?.(-ny * 2.1);
    };

    const onPointerLeave = () => {
      sX?.(0);
      sY?.(0);
      sRx?.(0);
      sRy?.(0);
    };

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave);

    return () => {
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      ctx.revert();
    };
  }, []);

  useLayoutEffect(() => {
    const stage = heroRef.current;
    if (!stage) return;

    const media = gsap.matchMedia();
    media.add('(min-width: 768px)', () => {
        const heroCopy = heroCopyRef.current;
        const statsCard = statsParallaxRef.current;
        const timeline = desktopTimelineRef.current;
        const heading = timelineHeadingRef.current;
        const line = timelineLineRef.current;
        if (!heroCopy || !timeline || !heading || !line) return;

        const getPushDistance = () => {
          const grid = heroCopy.parentElement;
          const rightEdge = statsCard
            ? (grid ? grid.getBoundingClientRect().left + statsCard.offsetWidth : statsCard.getBoundingClientRect().right)
            : (grid ? grid.getBoundingClientRect().left + heroCopy.offsetWidth : heroCopy.getBoundingClientRect().right);
          return -(rightEdge + 110);
        };

        const getTimelineStartY = () => -(Math.max(timeline.offsetHeight, window.innerHeight * 0.85) + 40);

        const scrollTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: '+=6800',
            scrub: 1.15,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            refreshPriority: 3,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scrollStateRef.current.heroP = self.progress;
            },
            onRefresh: (self) => {
              scrollStateRef.current.heroP = self.progress;
            },
          },
        });

        // Anchor timeline length strictly to [0, 1]
        scrollTimeline.set({}, {}, 1);

        // Phase 2 (0.24 -> 0.42): Character draws & ignites double-bladed saber (0.15 -> 0.24),
        // places it between himself and the text, and pushes the text out to the left (0.24 -> 0.42).
        scrollTimeline.fromTo(
          heroCopy,
          { x: 0, autoAlpha: 1 },
          { x: getPushDistance, duration: 0.18, ease: 'none' },
          0.24
        );
        scrollTimeline.to(
          heroCopy,
          { autoAlpha: 0, duration: 0.03, ease: 'none' },
          0.40
        );

        // Phase 3 & 4: Timeline cards are attached to the braided rope spine.
        // Pull #1 (0.62 -> 0.70) brings the timeline halfway down (50%),
        // Re-grip (0.70 -> 0.76) holds it steady at 50%,
        // Pull #2 (0.76 -> 0.85) brings the remaining half down cleanly into place (100%).
        scrollTimeline.set(timeline, { y: getTimelineStartY, autoAlpha: 0 }, 0);
        scrollTimeline.set(heading, { autoAlpha: 1, y: 0 }, 0);
        scrollTimeline.set(line, { scaleY: 1 }, 0);
        scrollTimeline.set(
          Array.from(timeline.querySelectorAll('.timeline-branch')),
          { autoAlpha: 1, scaleX: 1 },
          0
        );
        scrollTimeline.set(
          Array.from(timeline.querySelectorAll('.timeline-icon')),
          { autoAlpha: 1, scale: 1 },
          0
        );
        scrollTimeline.set(
          Array.from(timeline.querySelectorAll('.timeline-card')),
          { autoAlpha: 1, y: 0 },
          0
        );

        scrollTimeline.to(timeline, { autoAlpha: 1, duration: 0.01, ease: 'none' }, 0.615);
        // Pull #1 -> half the timeline comes down
        scrollTimeline.to(
          timeline,
          { y: () => getTimelineStartY() * 0.50, duration: 0.08, ease: 'power1.inOut' },
          0.62
        );
        // Re-grip -> holds steady at 50%
        scrollTimeline.to(
          timeline,
          { y: () => getTimelineStartY() * 0.50, duration: 0.06, ease: 'none' },
          0.70
        );
        // Pull #2 -> remaining half of timeline lands at y = 0
        scrollTimeline.to(
          timeline,
          { y: 0, duration: 0.09, ease: 'power2.out' },
          0.76
        );

        return () => {
          scrollStateRef.current.heroP = 0;
        };
    });

    return () => {
      media.revert();
      scrollStateRef.current.heroP = 0;
    };
  }, []);

  // Ensure all section ScrollTriggers recalculate after child pins mount
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);

  // Card hover subtle cursor spotlight tracker
  const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div className="w-full">
    {/* Persistent viewport-spanning 3D character choreography across all Home sections */}
    <Character3D
      anchorRef={charAnchorRef}
      pushTargetRef={statsParallaxRef}
      textBoundsRef={heroCopyRef}
      timelineRef={desktopTimelineRef}
      whyJoinStageRef={whyJoinStageRef}
      card0Ref={card0Ref}
      card1Ref={card1Ref}
      finalCardRef={finalCardRef}
      registerBtnRef={registerBtnRef}
      scrollStateRef={scrollStateRef}
    />

    <section
      ref={heroRef}
      className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#F6F7F9] text-[#0B0F19] md:h-screen md:min-h-0"
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
      aria-label="MCKVIE Hackathon 2K27 Hero"
    >
      {/* LAYER 0: Light futuristic atmospheric background & precision HUD circuit lines */}
      <HeroBackground />

      {/* Main Fullscreen Hero Content */}
      <div className="relative z-[20] mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-6 pt-28 sm:px-8 xl:px-12">
        {/* Hero Split Layout */}
        <div className="grid flex-1 grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-4">
          {/* LEFT COLUMN: Typography, Countdown HUD, CTAs, Stats Parallax Card */}
          <div
            ref={heroCopyRef}
            className="flex flex-col items-start justify-center md:col-span-7"
          >
            {/* Futuristic Eyebrow Pill */}
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-[#E2E6EE] bg-white/95 px-3.5 py-1.5 shadow-[0_2px_6px_rgba(15,23,42,0.06),0_10px_24px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_#FFFFFF] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" aria-hidden="true" />
              <span className="font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0F19]">
                Next-Gen AI Edition
              </span>
              <span className="text-[#CBD5E1]" aria-hidden="true">•</span>
              <span className="font-['JetBrains_Mono'] text-[11px] font-medium uppercase tracking-[0.08em] text-[#525C6D]">
                Mar 12–14, 2027
              </span>
            </div>

            {/* Main Hero Headline */}
            <h1
              className="hero-reveal mt-4 text-[clamp(2.85rem,5.3vw,4.85rem)] font-extrabold leading-[0.94] tracking-[-0.045em] text-[#0B0F19]"
              style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
            >
              <span className="block">MCKVIE</span>
              <span className="mt-1 block">
                HACKATHON{' '}
                <span className="bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] bg-clip-text text-transparent">
                  2K27
                </span>
              </span>
            </h1>

            {/* Description */}
            <p className="hero-reveal mt-4 max-w-[540px] text-[15px] leading-[1.68] text-[#525C6D] sm:text-[16.5px]">
              Where bold ideas ignite, autonomous systems ship, and{' '}
              <span className="font-semibold text-[#0B0F19]">Next-Gen AI</span> turns vision into reality — welcome to MCKVIE Hackathon 2K27.
            </p>

            {/* Circular countdown dial */}
            <div className="hero-reveal mt-2 w-full max-w-[468px]">
              <div className="home-countdown relative w-full">
                <svg
                  className="home-countdown__circuit"
                  viewBox="0 0 480 220"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <g className="home-countdown__circuits">
                    <path d="M0 82h74l12 12h38m-124 44h70l13-13h42M480 82h-74l-12 12h-38m124 44h-70l-13-13h-42" />
                    <path d="M0 102h93m294 0h93M26 70h58m282 0h58M26 150h58m282 0h58" />
                  </g>
                  <path className="home-countdown__signal" d="M0 106h75l14-14h28m246 0h28l14 14h75" />
                </svg>

                <svg
                  className="home-countdown__frame"
                  viewBox="0 0 480 220"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect className="home-countdown__frame-track" x="8" y="8" width="464" height="204" rx="28" />
                  <rect className="home-countdown__frame-flow" x="8" y="8" width="464" height="204" rx="28" />
                  <rect className="home-countdown__frame-flow home-countdown__frame-flow--warm" x="15" y="15" width="450" height="190" rx="22" />
                  <path className="home-countdown__frame-ticks" d="M36 8h32m344 0h32M472 40v22m0 96v22M36 212h32m344 0h32M8 40v22m0 96v22" />
                </svg>

                <svg
                  className="home-countdown__dial"
                  viewBox="0 0 480 220"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="home-countdown-bezel-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#344352" />
                      <stop offset="50%" stopColor="#18232f" />
                      <stop offset="100%" stopColor="#080e16" />
                    </linearGradient>
                    <linearGradient id="home-countdown-face-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#202c39" />
                      <stop offset="100%" stopColor="#0d1620" />
                    </linearGradient>
                  </defs>
                  <rect className="home-countdown__bezel" x="18" y="18" width="444" height="184" rx="24" />
                  <rect className="home-countdown__face" x="26" y="26" width="428" height="168" rx="19" />
                  <rect className="home-countdown__segment-track" x="38" y="38" width="404" height="144" rx="14" />
                  {Array.from({ length: 60 }, (_, index) => {
                    const side = Math.floor(index / 15);
                    const position = (index % 15) + 0.5;
                    const horizontalOffset = position * (392 / 15);
                    const verticalOffset = position * (120 / 15);
                    const points = [
                      [44 + horizontalOffset, 40, 44 + horizontalOffset, 48],
                      [440, 50 + verticalOffset, 432, 50 + verticalOffset],
                      [436 - horizontalOffset, 180, 436 - horizontalOffset, 172],
                      [40, 170 - verticalOffset, 48, 170 - verticalOffset],
                    ][side];
                    return (
                      <line
                        key={index}
                        className={`home-countdown__segment${index < Number(timeLeft.seconds) ? ' home-countdown__segment--active' : ''}`}
                        x1={points[0]}
                        y1={points[1]}
                        x2={points[2]}
                        y2={points[3]}
                        strokeWidth={index % 5 === 0 ? 2.4 : 1.8}
                      />
                    );
                  })}
                  <rect className="home-countdown__inner-ring" x="56" y="50" width="368" height="120" rx="12" />
                  <g className="home-countdown__inner-flow">
                    <rect className="home-countdown__inner-track" x="60" y="54" width="360" height="112" rx="10" />
                  </g>
                  <circle className="home-countdown__orbit-node" cx="60" cy="64" r="2.5" />
                </svg>

                <div className="home-countdown__content relative z-[3]">
                  <p className="home-countdown__eyebrow">Remaining time</p>
                  <div
                    className="home-countdown__readout"
                    role="timer"
                    aria-label={`${Number(timeLeft.days)} days, ${Number(timeLeft.hours)} hours, ${Number(timeLeft.minutes)} minutes, ${Number(timeLeft.seconds)} seconds until MCKVIE Hackathon 2K27`}
                  >
                    {[
                      { val: timeLeft.days, label: 'Days', max: 100 },
                      { val: timeLeft.hours, label: 'Hours', max: 24 },
                      { val: timeLeft.minutes, label: 'Minutes', max: 60 },
                      { val: timeLeft.seconds, label: 'Seconds', max: 60 },
                    ].map((unit) => {
                      const radius = 22;
                      const circumference = 2 * Math.PI * radius;
                      const progress = Math.min(Number(unit.val) / unit.max, 1);
                      return (
                        <div key={unit.label} className="home-countdown__unit">
                          <svg className="home-countdown__unit-ring" viewBox="0 0 56 56" aria-hidden="true">
                            <circle className="home-countdown__ring-track" cx="28" cy="28" r={radius} />
                            <circle
                              className="home-countdown__ring-progress"
                              cx="28"
                              cy="28"
                              r={radius}
                              strokeDasharray={circumference}
                              strokeDashoffset={circumference * (1 - progress)}
                            />
                          </svg>
                          <span className="home-countdown__unit-label">{unit.label}</span>
                          <span className="home-countdown__digits" aria-hidden="true">
                            {unit.val.split('').map((digit, digitIndex) => (
                              <FlipClockDigit key={`${digitIndex}-${digit}`} digit={digit} />
                            ))}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="hero-reveal mt-3 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex h-[50px] min-w-[192px] items-center justify-center gap-2 rounded-full bg-[#0F172A] px-7 text-[14px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(15,23,42,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2563EB] hover:shadow-[0_18px_36px_-12px_rgba(37,99,235,0.5)]"
              >
                Register Now
                <ArrowUpRight className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              </Link>
              <Link
                to="/problems"
                className="inline-flex h-[50px] min-w-[194px] items-center justify-center rounded-full border border-[#DCE1EA] bg-white/95 px-7 text-[14px] font-semibold text-[#0B0F19] shadow-[0_10px_24px_-16px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/45 hover:bg-white hover:text-[#2563EB]"
              >
                View Problems
              </Link>
            </div>

            {/* INTERACTIVE CARD 2: Stats Card */}
            <div
              className="hero-reveal mt-4 w-full max-w-[710px]"
              style={{ perspective: '950px' }}
            >
              <div
                ref={statsParallaxRef}
                className="will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  ref={statsFloatRef}
                  onMouseMove={handleCardSpot}
                  className="group relative overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white/95 px-4 py-4 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.06),0_14px_30px_-10px_rgba(15,23,42,0.12),inset_0_1px_0_#FFFFFF] backdrop-blur-2xl transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#D97706]/45 hover:bg-white hover:shadow-[0_6px_16px_-4px_rgba(15,23,42,0.08),0_24px_48px_-14px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF] sm:px-5 sm:py-4"
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.85), rgba(217,119,6,0.06) 48%, transparent 74%)',
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative grid grid-cols-5 divide-x divide-[#E2E8F0]">
                    {STATS.map((stat, idx) => (
                      <div
                        key={stat.label}
                        className="flex min-w-0 flex-col items-center justify-start px-1.5 text-center transition-transform duration-300 hover:-translate-y-0.5 sm:px-2"
                      >
                        <stat.icon
                          className={`h-4 w-4 stroke-[1.9] ${
                            idx % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'
                          }`}
                        />
                        <span
                          className="mt-2 text-[17px] font-bold leading-tight tabular-nums tracking-[-0.03em] text-[#0F172A] sm:text-[21px]"
                          style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
                        >
                          {stat.value}
                        </span>
                        <span className="mt-1 min-h-7 font-['JetBrains_Mono'] text-[9px] font-medium uppercase leading-[1.35] tracking-[0.05em] text-[#475569] sm:text-[9.5px]">
                          {stat.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Screen-space slot for the full-body character */}
          <div className="relative flex min-h-[380px] flex-col items-center justify-end md:col-span-5 md:min-h-0">
            {/* Anchor box defining the character position, scale, and grab region */}
            <div
              ref={charAnchorRef}
              className="relative mb-[48px] h-[340px] w-[260px] cursor-grab active:cursor-grabbing sm:h-[420px] sm:w-[320px] md:mb-[52px] md:h-[min(66vh,520px)] md:w-[min(32vw,390px)]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div
        ref={desktopTimelineRef}
        className="pointer-events-none absolute bottom-5 left-5 top-[88px] z-[25] hidden w-[56%] max-w-[800px] md:block"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        {/* Top rope eyelet & unbroken central cyber-cable connecting all cards to the overhead hoist */}
        <div
          className="pointer-events-none absolute -top-3 bottom-0 left-1/2 z-[0] flex -translate-x-1/2 flex-col items-center"
          aria-hidden="true"
        >
          <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#2563EB] bg-white shadow-[0_2px_8px_rgba(37,99,235,0.4)]" />
          <span
            className="h-full w-[4px] rounded-full opacity-85"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, #38BDF8 0px, #38BDF8 4px, #2563EB 4px, #2563EB 8px)',
            }}
          />
        </div>

        <div
          ref={timelineHeadingRef}
          className="relative z-[2] pl-10"
          style={{ marginBottom: 'clamp(42px, calc(15vh - 64px), 68px)' }}
        >
          <h2
            className="inline-block rounded-lg bg-[#F6F7F9]/90 pr-3 text-[clamp(2rem,4vw,3.15rem)] font-extrabold leading-none tracking-[-0.035em] text-[#0B0F19] backdrop-blur-xs"
            style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
          >
            EVENT{' '}
            <span className="bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] bg-clip-text text-transparent">
              TIMELINE
            </span>
          </h2>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#E2E6EE] bg-white/95 px-3.5 py-1 font-['JetBrains_Mono'] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525C6D] shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
            CODE &amp; CREATE HACKATHON • SCHEDULE
          </p>
        </div>

        <div className="relative z-[1]">
          {/* Braided central cable spine that all timeline cards hang from */}
          <div
            ref={timelineLineRef}
            className="absolute -top-6 bottom-0 w-[5px] rounded-full shadow-[0_2px_10px_rgba(15,23,42,0.2)]"
            style={{
              left: 'calc(50% - 2.5px)',
              transformOrigin: 'top center',
              backgroundImage:
                'repeating-linear-gradient(135deg, #2563EB 0px, #2563EB 4px, #D97706 4px, #D97706 8px)',
            }}
          />
          <div className="flex flex-col" style={{ gap: 'min(0.9vh, 8px)' }}>
            {TIMELINE_EVENTS.map((event, index) => {
              const leftSide = index % 2 === 0;
              const EventIcon = event.icon;
              return (
                <div
                  key={event.time}
                  className="relative grid grid-cols-[minmax(0,1fr)_180px_minmax(0,1fr)] items-center"
                  style={{ height: 'min(8.5vh, 78px)' }}
                >
                  <article
                    className={`timeline-card relative z-[2] min-h-[88px] w-full max-w-[260px] rounded-xl border border-[#E2E6EE] bg-white/96 px-3.5 py-2.5 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.06),0_14px_30px_-10px_rgba(15,23,42,0.14),inset_0_1px_0_#FFFFFF] backdrop-blur-xl ${
                      leftSide
                        ? 'col-start-1 ml-auto pr-7 text-right'
                        : 'col-start-3 mr-auto pl-7 text-left'
                    }`}
                  >
                    <p
                      className={`font-['JetBrains_Mono'] text-[11px] font-bold leading-tight tracking-[0.06em] sm:text-[12px] ${
                        index % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'
                      }`}
                    >
                      {event.time}
                    </p>
                    <h3
                      className="mt-0.5 text-[15px] font-bold leading-tight text-[#0B0F19] sm:text-[16.5px]"
                      style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
                    >
                      {event.title}
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-[1.3] text-[#475569] sm:text-[12.5px]">
                      {event.description}
                    </p>
                  </article>
                  <div className="relative col-start-2 row-start-1 flex h-full items-center">
                    <span
                      className={`absolute z-[2] h-3.5 w-3.5 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(15,23,42,0.28)] ${
                        index % 2 === 0 ? 'bg-[#2563EB]' : 'bg-[#D97706]'
                      }`}
                      style={{ left: 'calc(50% - 7px)' }}
                    />
                    <svg
                      className={`timeline-branch absolute inset-y-0 my-auto h-12 w-[90px] ${
                        leftSide ? 'left-0' : 'left-1/2'
                      }`}
                      viewBox="0 0 90 48"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d={
                          leftSide
                            ? 'M90 24H0 M62 24V9H30'
                            : 'M0 24H90 M28 24V9H60'
                        }
                        stroke={index % 2 === 0 ? '#2563EB' : '#D97706'}
                        strokeOpacity="0.82"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx={leftSide ? '30' : '60'}
                        cy="9"
                        r="2.5"
                        fill={index % 2 === 0 ? '#2563EB' : '#D97706'}
                      />
                    </svg>
                    <div
                      className={`timeline-icon absolute top-1/2 z-[3] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E6EE] text-[#0B0F19] shadow-[0_4px_12px_-3px_rgba(15,23,42,0.16),0_12px_24px_-8px_rgba(15,23,42,0.16),inset_0_1px_0_#FFFFFF] ${
                        leftSide
                          ? 'left-0 -translate-x-1/2'
                          : 'right-0 translate-x-1/2'
                      }`}
                      style={{
                        background:
                          index % 2 === 0
                            ? 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 65%, #DBEAFE 100%)'
                            : 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 65%, #FEF3C7 100%)',
                      }}
                    >
                      <EventIcon
                        className={`h-4.5 w-4.5 stroke-[1.9] ${
                          index % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
    <section
      className="relative bg-[#F6F7F9] px-5 py-16 text-[#0B0F19] md:hidden"
      aria-label="Event timeline"
    >
      <div className="mx-auto max-w-xl">
        <p className="font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
          CODE &amp; CREATE HACKATHON • SCHEDULE
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-[0.06em]">EVENT TIMELINE</h2>

        <div className="relative mt-7 space-y-3 pl-7">
          <div className="absolute bottom-3 left-[9px] top-3 w-px bg-gradient-to-b from-[#2563EB] via-[#6366F1] to-[#D97706]" />
          {TIMELINE_EVENTS.map((event, idx) => (
            <article
              key={event.time}
              className="relative rounded-xl border border-[#E2E6EE] bg-white/95 p-3 shadow-[0_2px_6px_-1px_rgba(15,23,42,0.06),0_12px_26px_-10px_rgba(15,23,42,0.12)] backdrop-blur-md"
            >
              <span
                className={`absolute -left-[23px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 bg-white ${
                  idx % 2 === 0 ? 'border-[#2563EB]' : 'border-[#D97706]'
                }`}
              />
              <p
                className={`font-['JetBrains_Mono'] text-[10px] font-semibold tracking-[0.08em] ${
                  idx % 2 === 0 ? 'text-[#2563EB]' : 'text-[#D97706]'
                }`}
              >
                {event.time}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-[#0F172A]">{event.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                {event.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
    <WhyJoinSection
      stageRef={whyJoinStageRef}
      card0Ref={card0Ref}
      card1Ref={card1Ref}
      onSeamProgress={handleSeamProgress}
      onSectionProgress={handleWhyJoinProgress}
    />
    <HomeFinalCta
      cardRef={finalCardRef}
      registerBtnRef={registerBtnRef}
      onApproachProgress={handleCtaApproachProgress}
      onPinProgress={handleCtaPinProgress}
      onExitProgress={handleCtaExitProgress}
    />
    </div>
  );
};

export default Home;
