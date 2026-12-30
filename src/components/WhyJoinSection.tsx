import React, { useEffect, useRef } from 'react';
import { Award, Code2, Lightbulb, Network } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './WhyJoinSection.css';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: Code2,
    title: 'Cutting-Edge Challenges',
    description: 'Tackle real-world problems with AI, blockchain, web dev, and mobile tech',
  },
  {
    icon: Lightbulb,
    title: 'Expert Mentorship',
    description: 'Get guidance from industry professionals and experienced faculty',
  },
  {
    icon: Award,
    title: 'Amazing Prizes',
    description: 'Win cash prizes, internships, and exclusive tech goodies',
  },
  {
    icon: Network,
    title: 'Networking Opportunities',
    description: 'Connect with like-minded developers and potential employers',
  },
];

interface WhyJoinProps {
  stageRef?: React.RefObject<HTMLElement | null>;
  card0Ref?: React.RefObject<HTMLElement | null>;
  card1Ref?: React.RefObject<HTMLElement | null>;
  onSeamProgress?: (p: number) => void;
  onSectionProgress?: (p: number) => void;
}

export const WhyJoinSection: React.FC<WhyJoinProps> = ({
  stageRef: externalStageRef,
  card0Ref,
  card1Ref,
  onSeamProgress,
  onSectionProgress,
}) => {
  const internalStageRef = useRef<HTMLElement>(null);
  const stageRef = (externalStageRef ?? internalStageRef) as React.RefObject<HTMLElement>;
  const leftBracketRef = useRef<HTMLSpanElement>(null);
  const rightBracketRef = useRef<HTMLSpanElement>(null);
  const breakLeftRef = useRef<HTMLSpanElement>(null);
  const breakRightRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const leftBracket = leftBracketRef.current;
    const rightBracket = rightBracketRef.current;
    const breakLeft = breakLeftRef.current;
    const breakRight = breakRightRef.current;
    if (!stage || !leftBracket || !rightBracket) return;

    const media = gsap.matchMedia();
    media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = Array.from(stage.querySelectorAll<HTMLElement>('.why-join__card'));

      // 1) Seam transition: divider line breaks open as character jumps down into this section,
      //    and cards reveal early so Card 01 & Card 02 are solid before the miniature character lands!
      const seamTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          refreshPriority: 2,
          invalidateOnRefresh: true,
          onUpdate: (self) => onSeamProgress?.(self.progress),
          onRefresh: (self) => onSeamProgress?.(self.progress),
        },
      });

      if (breakLeft && breakRight) {
        seamTimeline.to(
          breakLeft,
          { rotation: 48, y: 26, autoAlpha: 0.25, duration: 0.35, ease: 'power2.in' },
          0.32
        );
        seamTimeline.to(
          breakRight,
          { rotation: -48, y: 26, autoAlpha: 0.25, duration: 0.35, ease: 'power2.in' },
          0.32
        );
      }

      seamTimeline.fromTo(
        cards,
        { autoAlpha: 0, scale: 0.9, y: 18 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.08,
          ease: 'power2.out',
        },
        0.48
      );

      // 2) Sticky card-top parkour & brackets animation inside WhyJoinSection
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.max(1, stage.offsetHeight - window.innerHeight)}`,
          scrub: true,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => onSectionProgress?.(self.progress),
          onRefresh: (self) => onSectionProgress?.(self.progress),
        },
      });

      timeline.to(
        leftBracket,
        { x: () => -(Math.min(740, window.innerWidth * 0.68) / 2 + 44), duration: 0.75, ease: 'none' },
        0
      );
      timeline.to(
        rightBracket,
        { x: () => Math.min(740, window.innerWidth * 0.68) / 2 + 44, duration: 0.75, ease: 'none' },
        0
      );

      // Gentle downward bounce on Card 02 synced to miniature character landing directly on it (whyJoinP ≈ 0.42)
      const c1 = cards[1];
      if (c1) {
        timeline.to(c1, { y: 8, duration: 0.035, ease: 'power2.out' }, 0.41);
        timeline.to(c1, { y: 0, duration: 0.07, ease: 'elastic.out(1, 0.45)' }, 0.445);
      }

      timeline.to({}, { duration: 0.25 }, 0.75);
    });

    return () => {
      media.revert();
      onSeamProgress?.(0);
      onSectionProgress?.(0);
    };
  }, [stageRef, onSeamProgress, onSectionProgress]);

  return (
    <section
      id="why-join"
      ref={stageRef}
      className="why-join__stage"
      aria-labelledby="why-join-title"
    >
      {/* Breakable horizontal divider line between Section 1 & Section 2 */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-[24] hidden h-[4px] md:flex items-center"
        aria-hidden="true"
      >
        <div className="h-[2px] flex-1 bg-gradient-to-r from-[#CBD5E1]/60 via-[#2563EB] to-[#2563EB]" />
        <div className="relative flex w-[130px] shrink-0 items-center justify-center mr-[16%]">
          <span
            ref={breakLeftRef}
            className="h-[3px] w-1/2 origin-left bg-[#2563EB] shadow-[0_1px_8px_rgba(37,99,235,0.45)]"
          />
          <span
            ref={breakRightRef}
            className="h-[3px] w-1/2 origin-right bg-[#D97706] shadow-[0_1px_8px_rgba(217,119,6,0.45)]"
          />
        </div>
        <div className="h-[2px] w-[10%] bg-gradient-to-r from-[#D97706] to-[#CBD5E1]/60" />
      </div>

      <div className="why-join__sticky">
        <div className="why-join__grid" aria-hidden="true" />
        <div className="why-join__content">
          <p className="why-join__eyebrow">
            <span className="why-join__eyebrow-mark" aria-hidden="true" />
            MCKVIE HACKATHON 2K27
          </p>
          <h2
            className="why-join__heading"
            id="why-join-title"
            style={{ fontFamily: "'Bricolage Grotesque', 'Space Grotesk', sans-serif" }}
          >
            Why Join Our{' '}
            <span className="bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#D97706] bg-clip-text text-transparent">
              Hackathon?
            </span>
          </h2>
          <p className="why-join__subtitle">
            Experience the perfect blend of competitive coding, Next-Gen AI mentorship, and high-energy building at MCKV Institute of Engineering.
          </p>

          <div className="why-join__brackets" aria-hidden="true">
            <span ref={leftBracketRef} className="why-join__bracket why-join__bracket--left">(</span>
            <span ref={rightBracketRef} className="why-join__bracket why-join__bracket--right">)</span>
          </div>

          <div className="why-join__cards">
            {FEATURES.map(({ icon: Icon, title, description }, index) => (
              <article
                className="why-join__card"
                key={title}
                ref={
                  index === 0
                    ? (card0Ref as React.RefObject<HTMLElement>)
                    : index === 1
                    ? (card1Ref as React.RefObject<HTMLElement>)
                    : undefined
                }
              >
                <span className="why-join__card-index">0{index + 1}</span>
                <Icon className="why-join__card-icon" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
