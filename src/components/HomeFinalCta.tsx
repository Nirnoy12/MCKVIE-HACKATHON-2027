import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './HomeFinalCta.css';

gsap.registerPlugin(ScrollTrigger);

interface HomeFinalCtaProps {
  cardRef?: React.RefObject<HTMLDivElement | null>;
  registerBtnRef?: React.RefObject<HTMLAnchorElement | null>;
  onApproachProgress?: (p: number) => void;
  onPinProgress?: (p: number) => void;
  onExitProgress?: (p: number) => void;
}

export const HomeFinalCta: React.FC<HomeFinalCtaProps> = ({
  cardRef: externalCardRef,
  registerBtnRef,
  onApproachProgress,
  onPinProgress,
  onExitProgress,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const internalCardRef = useRef<HTMLDivElement>(null);
  const cardRef = (externalCardRef ?? internalCardRef) as React.RefObject<HTMLDivElement>;
  const gripHandRef = useRef<SVGSVGElement>(null);
  const pointHandRef = useRef<SVGSVGElement>(null);
  const leftFigureRef = useRef<SVGGElement>(null);
  const rightFigureRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const gripHand = gripHandRef.current;
    const pointHand = pointHandRef.current;
    const leftFigure = leftFigureRef.current;
    const rightFigure = rightFigureRef.current;
    if (!section || !card || !leftFigure || !rightFigure) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let onPointerMove: ((event: PointerEvent) => void) | undefined;
    let onPointerLeave: (() => void) | undefined;

    if (!reducedMotion) {
      const leftX = gsap.quickTo(leftFigure, 'x', { duration: 0.8, ease: 'power2.out' });
      const leftY = gsap.quickTo(leftFigure, 'y', { duration: 0.8, ease: 'power2.out' });
      const rightX = gsap.quickTo(rightFigure, 'x', { duration: 0.8, ease: 'power2.out' });
      const rightY = gsap.quickTo(rightFigure, 'y', { duration: 0.8, ease: 'power2.out' });
      onPointerMove = (event: PointerEvent) => {
        const bounds = section.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2;
        const y = ((event.clientY - bounds.top) / Math.max(1, bounds.height) - 0.5) * 2;
        leftX(-x * 12);
        leftY(-y * 7);
        rightX(x * 12);
        rightY(y * 7);
      };
      onPointerLeave = () => {
        leftX(0);
        leftY(0);
        rightX(0);
        rightY(0);
      };
      section.addEventListener('pointermove', onPointerMove, { passive: true });
      section.addEventListener('pointerleave', onPointerLeave);
    }

    const media = gsap.matchMedia();
    media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      // 1) Approach trigger: card starts faint/receded and fades in slowly as giant silhouette approaches
      const approachTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          refreshPriority: 0,
          invalidateOnRefresh: true,
          onUpdate: (self) => onApproachProgress?.(self.progress),
          onRefresh: (self) => onApproachProgress?.(self.progress),
        },
      });
      approachTimeline.set({}, {}, 1);
      approachTimeline.fromTo(
        card,
        { autoAlpha: 0, scale: 0.76, y: 120, rotation: 0, transformPerspective: 1100 },
        { autoAlpha: 0.7, scale: 0.86, y: 84, duration: 0.55, ease: 'power2.out' },
        0.45
      );

      // 2) Sticky scroll sequence (top top -> bottom bottom over 320vh without GSAP pin stacking trap)
      const pinTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.0,
          refreshPriority: -1,
          invalidateOnRefresh: true,
          onUpdate: (self) => onPinProgress?.(self.progress),
          onRefresh: (self) => onPinProgress?.(self.progress),
        },
      });

      pinTimeline.set({}, {}, 1);
      // Card finishes appearing smoothly in lower-center below giant head & shoulders (0.00 -> 0.18)
      pinTimeline.fromTo(
        card,
        { autoAlpha: 0.7, scale: 0.86, y: 84, rotation: 0, rotationX: 0, rotationY: 0 },
        { autoAlpha: 1, scale: 0.88, y: 76, duration: 0.18, ease: 'power2.out', immediateRender: false },
        0.00
      );
      // Giant character takes card in hand & tilts slightly to read it (0.18 -> 0.42)
      pinTimeline.to(
        card,
        { y: 52, scale: 0.86, rotation: -1.4, rotationX: 5, rotationY: 4, duration: 0.24, ease: 'power2.inOut' },
        0.18
      );
      // Gentle reading scan tilt (0.42 -> 0.64)
      pinTimeline.to(
        card,
        { rotationY: -2, duration: 0.22, ease: 'sine.inOut' },
        0.42
      );
      // Final reference pose: tilted card held low-center in front of giant torso (0.64 -> 0.86)
      pinTimeline.to(
        card,
        { y: 82, scale: 0.88, rotation: -2.2, rotationX: 0, rotationY: 0, duration: 0.22, ease: 'power2.out' },
        0.64
      );

      if (gripHand) {
        pinTimeline.fromTo(
          gripHand,
          { autoAlpha: 0, x: 18 },
          { autoAlpha: 1, x: 0, duration: 0.16, ease: 'power2.out' },
          0.22
        );
      }
      if (pointHand) {
        pinTimeline.fromTo(
          pointHand,
          { autoAlpha: 0, y: -26, scale: 0.88 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.2, ease: 'power2.out' },
          0.64
        );
      }

      // 3) Exit trigger as the Footer rises from below so Giant Character scrolls off cleanly with the card
      ScrollTrigger.create({
        trigger: section,
        start: 'bottom bottom',
        end: 'bottom top',
        scrub: true,
        refreshPriority: -2,
        invalidateOnRefresh: true,
        onUpdate: (self) => onExitProgress?.(self.progress),
        onRefresh: (self) => onExitProgress?.(self.progress),
      });
    });

    return () => {
      media.revert();
      onApproachProgress?.(0);
      onPinProgress?.(0);
      onExitProgress?.(0);
      if (onPointerMove) section.removeEventListener('pointermove', onPointerMove);
      if (onPointerLeave) section.removeEventListener('pointerleave', onPointerLeave);
      gsap.set([leftFigure, rightFigure, card], { clearProps: 'transform,opacity,visibility' });
      if (gripHand) gsap.set(gripHand, { clearProps: 'transform,opacity,visibility' });
      if (pointHand) gsap.set(pointHand, { clearProps: 'transform,opacity,visibility' });
    };
  }, [cardRef, onApproachProgress, onPinProgress, onExitProgress]);

  return (
    <section ref={sectionRef} className="home-final-cta" aria-labelledby="home-final-cta-title">
      {/* Background layer (z-index: 5) sits BEHIND the Giant Character (z-index: 26) */}
      <div className="home-final-cta__bg-sticky">
        <svg
          className="home-final-cta__figures"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern id="cta-dots-copper" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.25" fill="#2563EB" fillOpacity="0.38" />
            </pattern>
            <pattern id="cta-dots-coral" width="9" height="9" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.15" fill="#D97706" fillOpacity="0.42" />
            </pattern>
            <pattern id="cta-dots-champagne" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.15" fill="#CBD5E1" />
            </pattern>
          </defs>
          <g ref={leftFigureRef} className="home-final-cta__figure home-final-cta__figure--left">
            <path
              fill="url(#cta-dots-copper)"
              d="M0 900V655c34-84 106-131 211-150l42-8v-70c-54-36-85-96-85-168V208C168 104 233 42 326 42s158 62 158 166v51c0 72-31 132-85 168v70l42 8c105 19 177 66 211 150v245H0Z"
            />
            <path
              fill="url(#cta-dots-coral)"
              opacity=".7"
              d="M26 900V692c30-53 77-89 143-108l49-14v-54c-46-34-72-83-72-145V208c0-59 21-105 59-134 40 31 63 77 63 137v49c0 66-29 120-78 154v57l57 16c67 19 116 56 145 110v303H26Z"
            />
            <path
              d="M63 900V705c37-49 90-77 157-93m0-118c40 15 83 15 123 0m-18 113c65 16 117 44 154 92"
              fill="none"
              stroke="#E8D5B7"
              strokeOpacity=".7"
              strokeWidth="2"
            />
          </g>
          <g
            ref={rightFigureRef}
            className="home-final-cta__figure home-final-cta__figure--right"
            transform="translate(788 0)"
          >
            <path
              fill="url(#cta-dots-copper)"
              d="M0 900V655c34-84 106-131 211-150l42-8v-70c-54-36-85-96-85-168V208C168 104 233 42 326 42s158 62 158 166v51c0 72-31 132-85 168v70l42 8c105 19 177 66 211 150v245H0Z"
            />
            <path
              fill="url(#cta-dots-coral)"
              opacity=".7"
              d="M26 900V692c30-53 77-89 143-108l49-14v-54c-46-34-72-83-72-145V208c0-59 21-105 59-134 40 31 63 77 63 137v49c0 66-29 120-78 154v57l57 16c67 19 116 56 145 110v303H26Z"
            />
            <path
              d="M63 900V705c37-49 90-77 157-93m0-118c40 15 83 15 123 0m-18 113c65 16 117 44 154 92"
              fill="none"
              stroke="#E8D5B7"
              strokeOpacity=".7"
              strokeWidth="2"
            />
          </g>
        </svg>
      </div>

      {/* Foreground layer (z-index: 30) sits IN FRONT OF the Giant Character (z-index: 26) */}
      <div className="home-final-cta__fg-sticky">
        <div ref={cardRef} className="home-final-cta__card">
          {/* Top-left pointing gloved hand reaching over the card edge (matches reference pose) */}
          <svg
            ref={pointHandRef}
            className="pointer-events-none absolute -top-[42px] left-[13%] z-20 hidden w-[112px] drop-shadow-[0_14px_18px_rgba(30,24,20,0.34)] md:block"
            style={{ opacity: 0 }}
            viewBox="0 0 120 110"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="gloveDark" cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#43454a" />
                <stop offset="55%" stopColor="#232428" />
                <stop offset="100%" stopColor="#101114" />
              </radialGradient>
            </defs>
            <path d="M18 14 C28 -2, 82 2, 92 28 C98 46, 86 64, 62 66 C40 68, 12 46, 18 14 Z" fill="url(#gloveDark)" />
            <rect x="18" y="34" width="20" height="32" rx="10" transform="rotate(-12 18 34)" fill="url(#gloveDark)" />
            <rect x="35" y="38" width="20" height="34" rx="10" transform="rotate(-4 35 38)" fill="url(#gloveDark)" />
            <rect x="52" y="36" width="19" height="31" rx="9.5" transform="rotate(6 52 36)" fill="url(#gloveDark)" />
            <rect x="66" y="32" width="22" height="68" rx="11" transform="rotate(-24 66 32)" fill="url(#gloveDark)" />
          </svg>

          {/* Right-edge gripping gloved fingers wrapping in front of the card */}
          <svg
            ref={gripHandRef}
            className="pointer-events-none absolute right-[-20px] top-[40%] z-20 hidden w-[78px] drop-shadow-[-10px_10px_14px_rgba(30,24,20,0.3)] md:block"
            style={{ opacity: 0 }}
            viewBox="0 0 88 120"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="gloveFinger" x1="0%" y1="15%" x2="100%" y2="85%">
                <stop offset="0%" stopColor="#46484e" />
                <stop offset="50%" stopColor="#232428" />
                <stop offset="100%" stopColor="#101114" />
              </linearGradient>
            </defs>
            <rect x="10" y="6" width="70" height="22" rx="11" fill="url(#gloveFinger)" />
            <rect x="4" y="31" width="76" height="23" rx="11.5" fill="url(#gloveFinger)" />
            <rect x="8" y="57" width="72" height="22" rx="11" fill="url(#gloveFinger)" />
            <rect x="18" y="82" width="60" height="20" rx="10" fill="url(#gloveFinger)" />
          </svg>

          <span className="home-final-cta__crosshair home-final-cta__crosshair--tl" aria-hidden="true" />
          <span className="home-final-cta__crosshair home-final-cta__crosshair--tr" aria-hidden="true" />
          <span className="home-final-cta__crosshair home-final-cta__crosshair--bl" aria-hidden="true" />
          <span className="home-final-cta__crosshair home-final-cta__crosshair--br" aria-hidden="true" />
          <p className="home-final-cta__eyebrow">MCKVIE HACKATHON 2K27</p>
          <h2 id="home-final-cta-title">Ready to Join the Hunt?</h2>
          <p className="home-final-cta__description">
            Don&apos;t let this opportunity vanish into the night! Register your team now and be part of the most exciting hackathon experience at MCKVIE.
          </p>
          <div className="home-final-cta__actions">
            <Link
              ref={registerBtnRef as React.RefObject<HTMLAnchorElement> | undefined}
              to="/register"
              className="home-final-cta__button home-final-cta__button--primary"
            >
              Register <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link to="/contact" className="home-final-cta__button home-final-cta__button--secondary">
              Contact
            </Link>
            <Link to="/sponsors" className="home-final-cta__button home-final-cta__button--primary">
              Sponsor <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
