import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './HomeFinalCta.css';

gsap.registerPlugin(ScrollTrigger);

export const HomeFinalCta: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const leftFigureRef = useRef<SVGGElement>(null);
  const rightFigureRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const leftFigure = leftFigureRef.current;
    const rightFigure = rightFigureRef.current;
    const navbar = document.querySelector<HTMLElement>('[data-site-navbar]');
    if (!section || !leftFigure || !rightFigure || !navbar) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let onPointerMove: ((event: PointerEvent) => void) | undefined;
    let onPointerLeave: (() => void) | undefined;
    let animation: gsap.core.Timeline | undefined;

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

      animation = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          end: 'top 45%',
          scrub: true,
        },
      });
      animation.to(navbar, { yPercent: -100, autoAlpha: 0, ease: 'none', duration: 1 });
    }

    return () => {
      animation?.scrollTrigger?.kill();
      animation?.kill();
      if (onPointerMove) section.removeEventListener('pointermove', onPointerMove);
      if (onPointerLeave) section.removeEventListener('pointerleave', onPointerLeave);
      gsap.set(navbar, { clearProps: 'transform,opacity,visibility' });
      gsap.set([leftFigure, rightFigure], { clearProps: 'transform' });
    };
  }, []);

  return (
    <section ref={sectionRef} className="home-final-cta" aria-labelledby="home-final-cta-title">
      <svg
        className="home-final-cta__figures"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id="cta-dots-copper" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.25" fill="#A96D58" />
          </pattern>
          <pattern id="cta-dots-coral" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.15" fill="#D99576" />
          </pattern>
          <pattern id="cta-dots-champagne" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.15" fill="#E8D5B7" />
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

      <div className="home-final-cta__card">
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
          <Link to="/register" className="home-final-cta__button home-final-cta__button--primary">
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

      <footer className="home-final-cta__footer">
        <span>© 2027 MCKVIE Hackathon</span>
        <span className="home-final-cta__footer-right">
          MCKV Institute of Engineering
          <Link to="/contact">Contact</Link>
        </span>
      </footer>
    </section>
  );
};
