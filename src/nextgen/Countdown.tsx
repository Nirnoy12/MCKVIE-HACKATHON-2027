import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate } from 'motion/mini';
// Matches the live Home countdown. mockData.startDateISO describes a different start.
const start = Date.parse('2027-03-13T10:00:00+05:30');
const remaining = () => Math.max(0, Math.ceil((start - Date.now()) / 1000));

// React Bits-style rolling window. Only the departing and incoming numerals
// are needed for a countdown, including the 0 -> 9 rollover.
const Digit = memo(function Digit({ value, paused }: { value: string; paused: boolean }) {
  const strip = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const last = previous.current;
  useLayoutEffect(() => {
    const changed = previous.current !== value;
    previous.current = value;
    if (!changed || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const roll = animate(
      strip.current!,
      { transform: ['translateY(-50%)', 'translateY(0%)'] },
      { duration: 0.46, ease: [0.2, 0.78, 0.25, 1] }
    );
    return () => roll.cancel();
  }, [value, paused]);
  return (
    <span className="nx-digit">
      <span ref={strip}>
        <b>{value}</b>
        <b>{last}</b>
      </span>
    </span>
  );
});

export function Countdown({ paused }: { paused: boolean }) {
  const clock = useRef<HTMLDivElement>(null);
  const [seconds, update] = useState(remaining);
  useEffect(() => {
    let id: number;
    const sync = () => {
      clearTimeout(id);
      if (document.hidden || clock.current?.inert) return;
      const left = remaining();
      update(left);
      if (left) id = window.setTimeout(sync, 1010 - (Date.now() % 1000));
    };
    sync();
    const visibility = new MutationObserver(sync);
    visibility.observe(clock.current!, { attributes: true, attributeFilter: ['inert'] });
    document.addEventListener('visibilitychange', sync);
    return () => {
      visibility.disconnect();
      clearTimeout(id);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const units = ['Days', 'Hours', 'Minutes', 'Seconds'];
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  return (
    <div className="nx-clock" ref={clock}>
      <div>
        <small>{seconds ? 'Opening ceremony in' : 'Opening ceremony'}</small>13 Mar 2027 · 10:00 IST
      </div>
      <div role="timer" aria-label={values.map((v, i) => v + ' ' + units[i]).join(', ')}>
        {values.map((v, i) => (
          <div key={units[i]} aria-hidden="true">
            {String(v)
              .padStart(2, '0')
              .split('')
              .map((n, j) => (
                <Digit key={j} value={n} paused={paused} />
              ))}
            <small>{units[i]}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
