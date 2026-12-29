import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { Character3D } from '../components/Character3D';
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
  const scrollProgressRef = useRef(0);

  // Two-layer wrappers per card: outer = GSAP cursor parallax, inner = idle float + hover lift
  const countdownParallaxRef = useRef<HTMLDivElement>(null);
  const countdownFloatRef = useRef<HTMLDivElement>(null);
  const statsParallaxRef = useRef<HTMLDivElement>(null);
  const statsFloatRef = useRef<HTMLDivElement>(null);

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());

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

        // Independent out-of-phase subtle floating animations for each card
        if (countdownFloatRef.current) {
          gsap.to(countdownFloatRef.current, {
            y: -4.5,
            duration: 3.9,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        }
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

    // Card 1 (Countdown) — closer foreground plane: crisper response, slightly higher tilt
    const cX = countdownParallaxRef.current
      ? gsap.quickTo(countdownParallaxRef.current, 'x', { duration: 0.72, ease: 'power3.out' })
      : null;
    const cY = countdownParallaxRef.current
      ? gsap.quickTo(countdownParallaxRef.current, 'y', { duration: 0.72, ease: 'power3.out' })
      : null;
    const cRx = countdownParallaxRef.current
      ? gsap.quickTo(countdownParallaxRef.current, 'rotationX', { duration: 0.8, ease: 'power3.out' })
      : null;
    const cRy = countdownParallaxRef.current
      ? gsap.quickTo(countdownParallaxRef.current, 'rotationY', { duration: 0.8, ease: 'power3.out' })
      : null;

    // Card 2 (Stats) — slightly deeper/lagged plane: longer inertia, distinct distance & softer angle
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

      // Countdown card moves smoothly with cursor (13px x 9px range, subtle 3D tilt)
      cX?.(nx * 13);
      cY?.(ny * 9);
      cRy?.(nx * 3.8);
      cRx?.(-ny * 3.2);

      // Stats card moves farther horizontally with gentle lag/delay & slightly distinct vertical ratio
      sX?.(nx * 19 + ny * 2.5);
      sY?.(ny * 12);
      sRy?.(nx * 2.8);
      sRx?.(-ny * 2.1);
    };

    const onPointerLeave = () => {
      cX?.(0);
      cY?.(0);
      cRx?.(0);
      cRy?.(0);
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
        const timeline = desktopTimelineRef.current;
        const heading = timelineHeadingRef.current;
        const line = timelineLineRef.current;
        if (!heroCopy || !timeline || !heading || !line) return;

        const scrollTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: '+=1600',
            scrub: 1,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
            onRefresh: (self) => {
              scrollProgressRef.current = self.progress;
            },
          },
        });

        scrollTimeline.to(
          heroCopy,
          { autoAlpha: 0, x: -40, duration: 0.3, ease: 'none' },
          0
        );
        scrollTimeline.fromTo(
          timeline,
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 0.16, ease: 'power2.out' },
          0.44
        );
        scrollTimeline.fromTo(
          heading,
          { autoAlpha: 0, x: -24 },
          { autoAlpha: 1, x: 0, duration: 0.15, ease: 'power2.out' },
          0.45
        );
        scrollTimeline.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.48,
            ease: 'none',
            transformOrigin: 'top center',
          },
          0.52
        );
        scrollTimeline.fromTo(
          Array.from(timeline.querySelectorAll('.timeline-branch')),
          { autoAlpha: 0, scaleX: 0 },
          {
            autoAlpha: 1,
            scaleX: 1,
            duration: 0.16,
            stagger: 0.045,
            ease: 'power2.out',
          },
          0.55
        );
        scrollTimeline.fromTo(
          Array.from(timeline.querySelectorAll('.timeline-icon')),
          { autoAlpha: 0, scale: 0.65 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.16,
            stagger: 0.045,
            ease: 'back.out(1.7)',
          },
          0.55
        );
        scrollTimeline.fromTo(
          Array.from(timeline.querySelectorAll('.timeline-card')),
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.18,
            stagger: 0.045,
            ease: 'power2.out',
          },
          0.55
        );

        return () => {
          scrollProgressRef.current = 0;
        };
    });

    return () => {
      media.revert();
      scrollProgressRef.current = 0;
    };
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
    <section
      ref={heroRef}
      className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#EDE2D1] text-[#514239] md:h-screen md:min-h-0"
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
      aria-label="MCKVIE Hackathon 2K27 Hero"
    >
      {/* LAYER 0: Independent warm parchment background & subtle architectural lines */}
      <HeroBackground />

      {/* LAYER 1: Interactive GLB character */}
      <Character3D
        anchorRef={charAnchorRef}
        scrollProgressRef={scrollProgressRef}
      />

      {/* Main Fullscreen Hero Content */}
      <div className="relative z-[20] mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-6 pt-28 sm:px-8 xl:px-12">
        {/* Hero Split Layout */}
        <div className="grid flex-1 grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-4">
          {/* LEFT COLUMN: Typography, Countdown Parallax Card, CTAs, Stats Parallax Card */}
          <div
            ref={heroCopyRef}
            className="flex flex-col items-start justify-center md:col-span-7"
          >
            {/* Main Hero Headline */}
            <h1 className="hero-reveal mt-5 text-[clamp(2.8rem,5.2vw,4.75rem)] font-bold leading-[0.94] tracking-[-0.065em] text-[#514239]">
              <span className="block">MCKVIE</span>
              <span className="mt-1 block">
                HACKATHON <span className="text-[#B76549]">2K27</span>
              </span>
            </h1>

            {/* Description */}
            <p className="hero-reveal mt-5 max-w-[540px] text-[15px] leading-[1.7] text-[#827367] sm:text-[16px]">
              Where ideas spark, prototypes shine, and Vibe Coding turns vision into reality
              — welcome to MCKVIE Hackathon 2K27!
            </p>

            {/* INTERACTIVE CARD 1: STARTS + Countdown (Independent GSAP Parallax + Float) */}
            <div
              className="hero-reveal mt-7 w-full max-w-[460px]"
              style={{ perspective: '950px' }}
            >
              <div
                ref={countdownParallaxRef}
                className="will-change-transform"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  ref={countdownFloatRef}
                  onMouseMove={handleCardSpot}
                  className="group relative overflow-hidden rounded-2xl border border-[#A96D58]/20 bg-[#F7F2E9]/82 px-6 py-5 shadow-[0_18px_48px_-30px_rgba(81,66,57,0.38),inset_0_1px_0_rgba(255,255,255,0.78)] backdrop-blur-xl transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#A96D58]/35 hover:bg-[#F7F2E9]/92 hover:shadow-[0_22px_48px_-26px_rgba(81,66,57,0.34),inset_0_1px_0_rgba(255,255,255,0.9)]"
                >
                  {/* Subtle restrained cursor specular glow */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,240,0.62), rgba(183,102,72,0.06) 45%, transparent 72%)',
                    }}
                    aria-hidden="true"
                  />

                  <p className="relative text-[11px] font-semibold uppercase tracking-[0.13em] text-[#827367]">
                    Starts March 13, 2027 at 10:00 AM
                  </p>

                  <div className="relative mt-2.5 grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start gap-2 sm:gap-3">
                    {[
                      { val: timeLeft.days, label: 'Days' },
                      { val: timeLeft.hours, label: 'Hours' },
                      { val: timeLeft.minutes, label: 'Minutes' },
                      { val: timeLeft.seconds, label: 'Seconds' },
                    ].map((unit, idx) => (
                      <React.Fragment key={unit.label}>
                        {idx > 0 && (
                          <span
                            className="pt-1 text-[22px] font-light leading-none text-[#c3a592] sm:text-[26px]"
                            aria-hidden="true"
                          >
                            :
                          </span>
                        )}
                        <div className="flex flex-col items-start">
                          <span className="text-[30px] font-semibold leading-none tabular-nums tracking-[-0.045em] text-[#B76549] sm:text-[36px]">
                            {unit.val}
                          </span>
                          <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#827367]">
                            {unit.label}
                          </span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons (intact as reference) */}
            <div className="hero-reveal mt-5 flex flex-wrap items-center gap-3.5">
              <Link
                to="/contact"
                className="inline-flex h-[50px] min-w-[190px] items-center justify-center gap-2 rounded-full bg-[#B76549] px-7 text-[14px] font-semibold text-[#F7F2E9] shadow-[0_14px_30px_-20px_rgba(81,66,57,0.68),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A2543D] hover:shadow-[0_18px_34px_-20px_rgba(81,66,57,0.58)]"
              >
                Register Now
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/events"
                className="inline-flex h-[50px] min-w-[194px] items-center justify-center rounded-full border border-[#D9C5AD] bg-[#F7F2E9]/60 px-7 text-[14px] font-medium text-[#A96D58] shadow-[0_8px_22px_-16px_rgba(81,66,57,0.26)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A96D58]/50 hover:bg-[#F7F2E9]/90"
              >
                View Challenges
              </Link>
            </div>

            {/* INTERACTIVE CARD 2: Stats Card (Independent GSAP Parallax — distinct delay, travel & float) */}
            <div
              className="hero-reveal mt-6 w-full max-w-[710px]"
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
                  className="group relative overflow-hidden rounded-2xl border border-[#A96D58]/20 bg-[#F7F2E9]/72 px-4 py-4 shadow-[0_16px_42px_-28px_rgba(81,66,57,0.34),inset_0_1px_0_rgba(255,255,255,0.78)] backdrop-blur-xl transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#A96D58]/32 hover:bg-[#F7F2E9]/88 hover:shadow-[0_20px_44px_-28px_rgba(81,66,57,0.3),inset_0_1px_0_rgba(255,255,255,0.9)] sm:px-5 sm:py-4"
                >
                  {/* Subtle restrained cursor specular glow */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,250,240,0.6), rgba(183,102,72,0.05) 48%, transparent 74%)',
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative grid grid-cols-5 divide-x divide-[#D9C5AD]/80">
                    {STATS.map((stat) => (
                      <div
                        key={stat.label}
                        className="flex min-w-0 flex-col items-center justify-start px-1.5 text-center transition-transform duration-300 hover:-translate-y-0.5 sm:px-2"
                      >
                        <stat.icon className="h-4 w-4 stroke-[1.65] text-[#A96D58]" />
                        <span className="mt-2 text-[17px] font-semibold leading-tight tabular-nums tracking-[-0.03em] text-[#B76549] sm:text-[20px]">
                          {stat.value}
                        </span>
                        <span className="mt-1 min-h-7 text-[9px] font-medium uppercase leading-[1.35] tracking-[0.045em] text-[#827367] sm:text-[10px]">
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
        className="pointer-events-none absolute bottom-5 left-5 top-[72px] z-[25] hidden w-[56%] max-w-[800px] md:block"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <div
          ref={timelineHeadingRef}
          className="pl-10"
          style={{ marginBottom: 'clamp(56px, calc(18.2vh - 84px), 80px)' }}
        >
          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-bold leading-none tracking-[0.015em] text-[#514239]">
            EVENT TIMELINE
          </h2>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#D9C5AD]/80 bg-[#F7F2E9]/85 px-3 py-1 font-semibold text-[14px] text-[#514239] shadow-[0_3px_12px_-8px_rgba(81,66,57,0.18)] sm:text-[16px]">
            CODE &amp; CREATE HACKATHON <span aria-hidden="true">•</span> SCHEDULE
          </p>
        </div>

        <div className="relative">
          <div
            ref={timelineLineRef}
            className="absolute bottom-0 top-0 w-[2px] bg-gradient-to-b from-[#E8D5B7]/70 via-[#A96D58] to-[#C77B5B]/70"
            style={{ left: 'calc(50% - 1px)', transformOrigin: 'top center' }}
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
                    className={`timeline-card relative z-[2] min-h-[88px] w-full max-w-[260px] rounded-xl border border-[#A96D58]/25 bg-[#F7F2E9]/75 px-3 py-2.5 shadow-[0_10px_25px_-17px_rgba(81,66,57,0.2)] backdrop-blur-md ${
                      leftSide
                        ? 'col-start-1 ml-auto pr-7 text-right'
                        : 'col-start-3 mr-auto pl-7 text-left'
                    }`}
                  >
                    <p className="text-[13px] font-bold leading-tight text-[#514239] sm:text-[16px]">
                      {event.time} <span aria-hidden="true">–</span>
                    </p>
                    <h3 className="mt-0.5 text-[15px] font-semibold leading-tight text-[#514239] sm:text-[18px]">
                      {event.title}
                    </h3>
                    <p className="mt-1 text-[12px] leading-[1.25] text-[#827367] sm:text-[14px]">
                      {event.description}
                    </p>
                  </article>
                  <div className="relative col-start-2 row-start-1 flex h-full items-center">
                    <span
                      className={`absolute z-[2] h-3.5 w-3.5 rounded-full border-2 border-[#e4ece4] shadow-[0_0_12px_rgba(74,157,162,0.48)] ${
                        index % 2 === 0 ? 'bg-[#A96D58]' : 'bg-[#C77B5B]'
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
                        stroke="#A96D58"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx={leftSide ? '30' : '60'}
                        cy="9"
                        r="2.5"
                        fill="#C9AE96"
                      />
                    </svg>
                    <div
                      className={`timeline-icon absolute top-1/2 z-[3] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#A96D58]/30 text-[#514239] shadow-[0_0_16px_rgba(169,109,88,0.2)] ${
                        leftSide
                          ? 'left-0 -translate-x-1/2'
                          : 'right-0 translate-x-1/2'
                      }`}
                      style={{
                        background:
                          'linear-gradient(130deg, #F7F2E9 0%, #E9BBA9 38%, #E8D5B7 70%, #D9D9CD 100%)',
                      }}
                    >
                      <EventIcon className="h-5 w-5 stroke-[1.8]" aria-hidden="true" />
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
      className="relative bg-[#EDE2D1] px-5 py-16 text-[#514239] md:hidden"
      aria-label="Event timeline"
    >
      <div className="mx-auto max-w-xl">
        <p className="font-['JetBrains_Mono'] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b76648]">
          CODE &amp; CREATE HACKATHON • SCHEDULE
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-[0.06em]">EVENT TIMELINE</h2>

        <div className="relative mt-7 space-y-3 pl-7">
          <div className="absolute bottom-3 left-[9px] top-3 w-px bg-gradient-to-b from-[#E8D5B7]/70 via-[#A96D58] to-[#C77B5B]/70" />
          {TIMELINE_EVENTS.map((event) => (
            <article
              key={event.time}
              className="relative rounded-xl border border-[#D9C5AD] bg-[#F7F2E9]/85 p-3 shadow-[0_8px_24px_-16px_rgba(81,66,57,0.2)] backdrop-blur-md"
            >
              <span className="absolute -left-[23px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[#A96D58] bg-[#EDE2D1]" />
              <p className="font-['JetBrains_Mono'] text-[10px] font-semibold tracking-[0.08em] text-[#b76648]">
                {event.time}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-[#594638]">{event.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6d5c4e]">
                {event.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
    <WhyJoinSection />
    <HomeFinalCta />
    </div>
  );
};

export default Home;
