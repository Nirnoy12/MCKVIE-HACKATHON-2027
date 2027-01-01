import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { START } from './worlds';

// The schedule in a few words each; the full text lives on the schedule page.
export const SHORT: Record<string, string> = {
  's0-1': 'Our guests open the event',
  's0-2': 'See every problem statement',
  's0-3': 'Decide what your team builds',
  's1-1': 'Shortlisted teams start building',
  's1-2': 'Show what you made',
  's1-3': 'Winners across every track',
};

export function Action({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="mn-action" href={href}>
      <span>{children}</span>
      <i>
        <ArrowUpRight size={18} aria-hidden="true" />
      </i>
    </a>
  );
}

export function Countdown() {
  const [left, setLeft] = useState(() => Math.max(0, START - Date.now()));
  useEffect(() => {
    // Changes right on the second, where the music has its beat.
    let id = 0;
    const tick = () => {
      setLeft(Math.max(0, START - Date.now()));
      id = window.setTimeout(tick, 1005 - (Date.now() % 1000));
    };
    tick();
    return () => clearTimeout(id);
  }, []);
  const s = Math.floor(left / 1000);
  const parts = [
    [Math.floor(s / 86400), 'days'],
    [Math.floor(s / 3600) % 24, 'hours'],
    [Math.floor(s / 60) % 60, 'minutes'],
    [s % 60, 'seconds'],
  ] as const;
  return (
    <div className="mn-clock" role="timer" aria-label={`${parts[0][0]} days and ${parts[1][0]} hours to go`}>
      {parts.map(([n, unit]) => (
        <div key={unit} aria-hidden="true">
          <b>
            {[...String(n).padStart(2, '0')].map((digit, i, all) => (
              // A new digit melts into the place of the old one.
              <span className="mn-digit" key={all.length - i}>
                <span key={digit}>{digit}</span>
              </span>
            ))}
          </b>
          <span>{unit}</span>
        </div>
      ))}
    </div>
  );
}
