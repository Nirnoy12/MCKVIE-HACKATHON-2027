import { useEffect, useState, type CSSProperties } from 'react';
import { PARTS, SHEET } from './parts';
import './form.css';

export const FORM_SHEET = '/logo/layers-phone.webp';
const ART = 1254;

/** The pieces from back to front, when each lights up in seconds, and how it comes in */
const ORDER: [name: string, at: number, how: 'draw' | 'light' | 'land'][] = [
  ['plate', 0.45, 'draw'],
  ['left', 0.75, 'draw'],
  ['right', 0.9, 'draw'],
  ['mascot', 0.35, 'light'],
  ['cup', 0.95, 'light'],
  ['laptop', 0.85, 'light'],
  ['panel', 0.8, 'draw'],
  ...[0, 1, 2, 3, 4, 5].map((k): [string, number, 'land'] => ['m' + k, 0.95 + k * 0.075, 'land']),
  ['hack', 1.4, 'land'],
  ['year', 1.58, 'land'],
];
/** From the first light to the finished logo, with a moment to look at it */
const DONE = 2900;

/**
 * The logo builds itself, for phones: one picture and movements the graphics card does
 * alone, so nothing has to be prepared first. `onDone` follows once it has stood a moment.
 */
export function LogoForm({ onDone }: { onDone: () => void }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let gone = false;
    const picture = new Image();
    picture.src = FORM_SHEET;
    // Without its picture the page opens at once.
    picture.decode().then(
      () => !gone && setOn(true),
      () => !gone && onDone()
    );
    return () => {
      gone = true;
    };
  }, []);
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(onDone, matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : DONE);
    return () => clearTimeout(id);
  }, [on]);

  return (
    <div className="mn-form" data-on={on || undefined} aria-hidden="true">
      {on &&
        ORDER.map(([name, at, how]) => {
          const [x, y, w, h, u, v] = PARTS[name];
          const share = (n: number) => (n / ART) * 100 + '%';
          return (
            <span
              key={name}
              data-how={how}
              style={{ left: share(x), top: share(y), width: share(w), height: share(h), '--at': at + 's' } as CSSProperties}
            >
              <i
                style={{
                  backgroundImage: `url(${FORM_SHEET})`,
                  backgroundSize: `${(SHEET[0] / w) * 100}% ${(SHEET[1] / h) * 100}%`,
                  backgroundPosition: `${(u / (SHEET[0] - w)) * 100}% ${(v / (SHEET[1] - h)) * 100}%`,
                }}
              />
            </span>
          );
        })}
      {on && <b />}
    </div>
  );
}
