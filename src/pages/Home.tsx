import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  Calendar,
  Megaphone,
  Users,
  Trophy,
  Globe,
  Code2,
  Clock,
} from 'lucide-react';
import { HeroBackground } from '../components/HeroBackground';
import { Character3D } from '../components/Character3D';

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

export const Home: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const charAnchorRef = useRef<HTMLDivElement>(null);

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

  // Card hover subtle cursor spotlight tracker
  const handleCardSpot = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#f4ede0] text-[#594638]"
      style={{ fontFamily: "'DM Sans', 'Space Grotesk', sans-serif" }}
      aria-label="MCKVIE Hackathon 2K27 Hero"
    >
      {/* LAYER 0: Independent warm parchment background & subtle architectural lines */}
      <HeroBackground />

      {/* LAYER 1: Interactive GLB character */}
      <Character3D anchorRef={charAnchorRef} />

      {/* Main Fullscreen Hero Content */}
      <div className="relative z-[20] mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-6 pt-28 sm:px-8 xl:px-12">
        {/* Centered Announcement Banner */}
        <div className="hero-reveal mx-auto mb-5 w-full max-w-[820px] rounded-2xl border border-[#ddbaa9] bg-[#f1e5db]/85 px-6 py-3 text-center shadow-[0_10px_28px_-18px_rgba(110,72,48,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md">
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-[14px] font-semibold tracking-[-0.005em] text-[#b76648] sm:text-[15.5px]">
            <Megaphone className="h-[16px] w-[16px] shrink-0 stroke-[1.9]" />
            <span>MCKVIE Hackathon Scheduled in 2027 — New Website Link Deploying Soon!</span>
          </p>
          <p className="mt-0.5 text-[13px] font-normal text-[#6d5a4d] sm:text-[14px]">
            Our next edition starts on March 13, 2027 at 10:00 AM.
          </p>
        </div>

        {/* Hero Split Layout */}
        <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-4">
          {/* LEFT COLUMN: Typography, Countdown Parallax Card, CTAs, Stats Parallax Card */}
          <div className="flex flex-col items-start justify-center lg:col-span-7">
            {/* Terracotta Date Pill */}
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full bg-[#b76648] px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#fff6f0] shadow-[0_8px_18px_-10px_rgba(183,102,72,0.7)]">
              <Calendar className="h-[13.5px] w-[13.5px] stroke-[2]" />
              <span>March 13, 2027 • 10:00 AM</span>
            </div>

            {/* Main Hero Headline */}
            <h1 className="hero-reveal mt-5 text-[clamp(2.1rem,4.35vw,3.65rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#594638]">
              MCKVIE HACKATHON{' '}
              <span className="text-[#b76648]">2K27</span>
            </h1>

            {/* Subtitle */}
            <p className="hero-reveal mt-3 text-[clamp(1.18rem,2vw,1.62rem)] font-semibold tracking-[-0.012em]">
              <span className="text-[#b76648]">Where Code Meets </span>
              <span className="text-[#9b8298]">Spookiness</span>
            </p>

            {/* Description */}
            <p className="hero-reveal mt-3.5 max-w-[540px] text-[14.5px] leading-[1.6] text-[#6d5c4e] sm:text-[15.5px]">
              Where ideas spark, prototypes shine, and Vibe Coding turns vision into reality
              — welcome to MCKVIE Hackathon 2K27!
            </p>

            {/* INTERACTIVE CARD 1: STARTS + Countdown (Independent GSAP Parallax + Float) */}
            <div
              className="hero-reveal mt-6 w-full max-w-[440px]"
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
                  className="group relative overflow-hidden rounded-2xl border border-[#dcc3ad] bg-[#f4eadb]/78 px-6 py-4 shadow-[0_20px_42px_-24px_rgba(105,72,46,0.3),inset_0_1px_0_rgba(255,255,255,0.72)] backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#b76648]/45 hover:bg-[#f8efe1]/88 hover:shadow-[0_26px_48px_-22px_rgba(155,90,56,0.28),inset_0_1px_0_rgba(255,255,255,0.88)]"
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

                  <p className="relative text-[12px] font-bold uppercase tracking-[0.045em] text-[#4e3d31]">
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
                          <span className="text-[28px] font-bold leading-none tabular-nums tracking-[-0.02em] text-[#b76648] sm:text-[34px]">
                            {unit.val}
                          </span>
                          <span className="mt-1.5 text-[11.5px] font-medium text-[#6e5c4e]">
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
                className="inline-flex h-[46px] min-w-[178px] items-center justify-center rounded-xl bg-[#b76648] px-7 text-[15px] font-semibold text-[#fff7f2] shadow-[0_12px_24px_-12px_rgba(183,102,72,0.75),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:-translate-y-[1.5px] hover:bg-[#a3553a] hover:shadow-[0_16px_28px_-12px_rgba(163,85,58,0.8)]"
              >
                Register Now
              </Link>
              <Link
                to="/events"
                className="inline-flex h-[46px] min-w-[194px] items-center justify-center rounded-xl border border-[#d6b29f] bg-[#f7efe5]/80 px-7 text-[15px] font-medium text-[#b76648] shadow-[0_8px_20px_-14px_rgba(89,70,56,0.2)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-[1.5px] hover:border-[#b76648] hover:bg-[#fcf6ee]"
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
                  className="group relative overflow-hidden rounded-2xl border border-[#dfd0bf] bg-[#f4ece0]/82 px-5 py-3.5 shadow-[0_18px_38px_-24px_rgba(105,72,46,0.26),inset_0_1px_0_rgba(255,255,255,0.72)] backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#b76648]/40 hover:bg-[#f9f2e6]/90 hover:shadow-[0_24px_46px_-22px_rgba(155,90,56,0.24),inset_0_1px_0_rgba(255,255,255,0.88)] sm:px-6 sm:py-4"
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

                  <div className="relative grid grid-cols-2 gap-4 sm:flex sm:items-start sm:justify-between sm:gap-4">
                    {STATS.map((stat) => (
                      <div
                        key={stat.label}
                        className="flex flex-col items-center justify-start text-center transition-transform duration-300 hover:-translate-y-[2px]"
                      >
                        <stat.icon className="h-[19px] w-[19px] stroke-[1.7] text-[#b76648]" />
                        <span className="mt-1.5 text-[18px] font-bold leading-tight tabular-nums text-[#b76648] sm:text-[19.5px]">
                          {stat.value}
                        </span>
                        <span className="mt-0.5 text-[11px] font-medium leading-tight text-[#6d5c4e] whitespace-nowrap">
                          {stat.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Screen-space anchor slot resting sneakers cleanly atop frosted pedestal */}
          <div className="relative flex min-h-[380px] flex-col items-center justify-end lg:col-span-5 lg:min-h-[560px]">
            {/* Anchor box defining the character position, scale, and grab region */}
            <div
              ref={charAnchorRef}
              className="relative mb-[48px] h-[340px] w-[260px] cursor-grab active:cursor-grabbing sm:h-[420px] sm:w-[320px] lg:mb-[52px] lg:h-[min(68vh,575px)] lg:w-[min(32vw,390px)]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
