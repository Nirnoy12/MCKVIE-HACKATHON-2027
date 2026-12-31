import { useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Countdown } from './Countdown';
import { useProjection } from './projection';
import './preview.css';

export default function Preview() {
  const root = useRef<HTMLElement>(null);
  const [paused, pause] = useState(false);
  useProjection(root);
  return (
    <main className="nx" ref={root} data-paused={paused}>
      <div className="nx-frame">
        <div className="nx-sky" aria-hidden="true">
          <div className="nx-halo" />
        </div>
        <header>
          <a className="nx-brand" href="#opening">
            <svg width="33" height="25" viewBox="0 0 40 30" aria-hidden="true">
              <path fill="currentColor" d="M0 28 10 2h7l3 13 10-13h10L30 28h-8l5-13-10 13h-3l-3-13-5 13Z" />
            </svg>
            MCKVIE
          </a>
          <nav aria-label="Scenes">
            <a href="#opening">Intro</a>
            <a href="#countdown">Countdown</a>
            <a href="#about">About</a>
          </nav>
          <a href="/register">
            Register <ArrowUpRight size={16} />
          </a>
        </header>
        <h1>
          <span>Hack</span>
          <span>athon</span>
        </h1>
        <div className="nx-world" aria-hidden="true">
          <div className="nx-shutter" />
          <img src="/assets/character-solid.png" alt="" fetchPriority="high" />
        </div>
        <div className="nx-intro">
          <div className="nx-year">2K27</div>
          <div className="nx-date">
            12–14 March 2027
            <br /> Liluah, Howrah
          </div>
          <div className="nx-edition">Next-gen AI edition</div>
        </div>
        <button className="nx-touch" aria-label="Activate the light in the mascot’s hand" />
        <Countdown paused={paused} />
        <article>
          <small>About the hackathon</small>
          <h2>
            Ideas into
            <br />
            <em>impact.</em>
          </h2>
          <p>
            At MCKV Institute of Engineering, student teams bring AI, machine learning and emerging
            technologies into working software for real-world problems.
          </p>
          <a href="/problems">
            Explore the challenges <ArrowUpRight size={17} />
          </a>
        </article>
        <div className="nx-controls">
          <button
            className="nx-pause"
            aria-label={paused ? 'Resume animation' : 'Pause animation'}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <a className="nx-next" href="#countdown">
            <ArrowDown size={15} />
            <span>Scroll to explore</span>
          </a>
          <div className="nx-progress" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
      <div className="nx-stops" aria-hidden="true">
        <div id="opening" />
        <div id="countdown" />
        <div id="about" />
      </div>
    </main>
  );
}
