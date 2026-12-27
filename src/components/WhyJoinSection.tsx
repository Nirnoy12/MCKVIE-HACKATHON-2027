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

export const WhyJoinSection: React.FC = () => {
  const stageRef = useRef<HTMLElement>(null);
  const leftBracketRef = useRef<HTMLSpanElement>(null);
  const rightBracketRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const leftBracket = leftBracketRef.current;
    const rightBracket = rightBracketRef.current;
    if (!stage || !leftBracket || !rightBracket) return;

    const media = gsap.matchMedia();
    media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = Array.from(stage.querySelectorAll<HTMLElement>('.why-join__card'));
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.max(1, stage.offsetHeight - window.innerHeight)}`,
          scrub: true,
          invalidateOnRefresh: true,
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
      timeline.fromTo(
        cards,
        { autoAlpha: 0, scale: 0.9, y: 18 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.14,
          stagger: 0.12,
          ease: 'power2.out',
        },
        0.2
      );
      timeline.to({}, { duration: 0.25 }, 0.75);
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={stageRef}
      className="why-join__stage"
      aria-labelledby="why-join-title"
    >
      <div className="why-join__sticky">
        <div className="why-join__grid" aria-hidden="true" />
        <div className="why-join__content">
          <p className="why-join__eyebrow">
            <span className="why-join__eyebrow-mark" aria-hidden="true" />
            MCKVIE HACKATHON 2K27
          </p>
          <h2 className="why-join__heading" id="why-join-title">
            Why Join Our Hackathon?
          </h2>
          <p className="why-join__subtitle">
            Experience the perfect blend of competitive coding, learning opportunities, and Halloween fun at MCKV Institute of Engineering.
          </p>

          <div className="why-join__brackets" aria-hidden="true">
            <span ref={leftBracketRef} className="why-join__bracket why-join__bracket--left">(</span>
            <span ref={rightBracketRef} className="why-join__bracket why-join__bracket--right">)</span>
          </div>

          <div className="why-join__cards">
            {FEATURES.map(({ icon: Icon, title, description }, index) => (
              <article className="why-join__card" key={title}>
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
