import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ScheduleItem } from '../types';
import './ScheduleTimeline.css';

interface ScheduleTimelineProps {
  items: ScheduleItem[];
  /** Optional day labels and footer date span when the schedule spans multiple days. */
  dayLabels?: Record<number, string>;
  spanLabel?: string;
}

type Point = { x: number; y: number; left: number; top: number; right: number; bottom: number; w: number; h: number };

/** Layout position relative to a positioned ancestor — transform-independent so reveal motion never shifts the route. */
const offsetWithin = (el: HTMLElement, ancestor: HTMLElement) => {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
};

/** A vertical, serpentine route connecting the bottom of each stage to the top of the next. */
const buildRoute = (board: HTMLElement, cards: HTMLElement[]): string => {
  const pts: Point[] = cards.map((card) => {
    const { x, y } = offsetWithin(card, board);
    return {
      x: x + card.offsetWidth / 2,
      y: y + card.offsetHeight / 2,
      left: x,
      top: y,
      right: x + card.offsetWidth,
      bottom: y + card.offsetHeight,
      w: card.offsetWidth,
      h: card.offsetHeight,
    };
  });
  if (pts.length < 2) return '';

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].bottom.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const gap = b.top - a.bottom;
    if (gap >= 36) {
      const bend = Math.min(90, gap / 2 + 30);
      d += ` C ${a.x.toFixed(1)} ${(a.bottom + bend).toFixed(1)}, ${b.x.toFixed(1)} ${(b.top - bend).toFixed(1)}, ${b.x.toFixed(1)} ${b.top.toFixed(1)}`;
    } else {
      const dir = b.x >= a.x ? 1 : -1;
      const x1 = a.x + dir * a.w / 2;
      const x2 = b.x - dir * b.w / 2;
      const bend = Math.min(90, Math.abs(x2 - x1) / 2 + 20);
      d += ` C ${(x1 + dir * bend).toFixed(1)} ${a.y.toFixed(1)}, ${(x2 - dir * bend).toFixed(1)} ${b.y.toFixed(1)}, ${x2.toFixed(1)} ${b.y.toFixed(1)}`;
    }
  }
  return d;
};

export const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({ items, dayLabels, spanLabel }) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const maskId = `mckvie-timeline-mask-${uid}`;
  const gradientId = `mckvie-timeline-grad-${uid}`;

  const timelineRef = useRef<HTMLDivElement>(null);
  const honeycombRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLOListElement>(null);
  const litRef = useRef<SVGPathElement>(null);
  const maskRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const stageRefs = useRef<(HTMLLIElement | null)[]>([]);
  const statesRef = useRef<string[]>([]);

  const [route, setRoute] = useState({ d: '', width: 1100, height: 640 });
  const [enhanced, setEnhanced] = useState(false);

  const measure = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const cards = cardRefs.current.slice(0, items.length).filter((el): el is HTMLElement => Boolean(el));
    setRoute({ d: buildRoute(board, cards), width: board.clientWidth, height: board.clientHeight });
  }, [items.length]);

  // Keep the SVG route in sync with layout, font loading, and filter changes.
  useEffect(() => {
    statesRef.current = [];
    const board = boardRef.current;
    if (!board) return;

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(board);
    cardRefs.current.slice(0, items.length).forEach((card) => card && ro.observe(card));
    window.addEventListener('resize', measure, { passive: true });
    document.fonts?.ready.then(measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, items]);

  // Smooth entrance as each stage enters the viewport (all stages remain in the DOM).
  useEffect(() => {
    const stages = stageRefs.current.slice(0, items.length).filter((el): el is HTMLLIElement => Boolean(el));
    const revealAll = () => stages.forEach((stage) => stage.setAttribute('data-visible', 'true'));
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedQuery.matches || typeof IntersectionObserver === 'undefined') {
      revealAll();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    const onMotionChange = () => {
      if (reducedQuery.matches) {
        revealAll();
        io.disconnect();
      }
    };
    stages.forEach((stage) => io.observe(stage));
    reducedQuery.addEventListener?.('change', onMotionChange);
    return () => {
      io.disconnect();
      reducedQuery.removeEventListener?.('change', onMotionChange);
    };
  }, [items]);

  // Scroll-driven path reveal, marker travel, and completed / current / upcoming states.
  useEffect(() => {
    const board = boardRef.current;
    const path = litRef.current;
    if (!board || !path || !route.d) return;

    const total = path.getTotalLength();
    if (total <= 0) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cards = cardRefs.current.slice(0, items.length).filter((el): el is HTMLElement => Boolean(el));

    // Locate each stage along the path so state changes happen as the route actually reaches it.
    const sampleCount = 240;
    const samples = Array.from({ length: sampleCount + 1 }, (_, i) => path.getPointAtLength((total * i) / sampleCount));
    const anchors = cards.map((card) => {
      const pos = offsetWithin(card, board);
      const cx = pos.x + card.offsetWidth / 2;
      const cy = pos.y + card.offsetHeight / 2;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i <= sampleCount; i++) {
        const dx = samples[i].x - cx;
        const dy = samples[i].y - cy;
        const dist = dx * dx + dy * dy;
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      return best / sampleCount;
    });
    for (let i = 1; i < anchors.length; i++) {
      anchors[i] = Math.max(anchors[i], anchors[i - 1] + 0.001);
    }

    let shown = reducedQuery.matches ? 1 : 0;
    let target = shown;
    let raf = 0;
    let lastIndex = -1;

    const apply = (value: number) => {
      maskRef.current?.setAttribute('stroke-dasharray', `${value.toFixed(4)} 1`);
      if (meterRef.current) meterRef.current.style.transform = `scaleX(${value.toFixed(4)})`;

      const at = value * total;
      const point = path.getPointAtLength(at);
      const before = path.getPointAtLength(Math.max(0, at - 1));
      const after = path.getPointAtLength(Math.min(total, at + 1));
      const angle = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
      if (markerRef.current) {
        markerRef.current.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
        markerRef.current.style.opacity = reducedQuery.matches ? '0' : '1';
      }

      let passed = 0;
      while (passed < anchors.length && value >= anchors[passed] - 0.01) passed++;
      const currentIndex = Math.min(Math.max(0, passed - 1), Math.max(0, anchors.length - 1));
      if (currentIndex !== lastIndex) {
        lastIndex = currentIndex;
        if (counterRef.current) counterRef.current.textContent = String(currentIndex + 1).padStart(2, '0');
      }
      for (let i = 0; i < stageRefs.current.length; i++) {
        const stage = stageRefs.current[i];
        if (!stage) continue;
        const nextState = i < currentIndex ? 'completed' : i === currentIndex ? 'current' : 'upcoming';
        if (statesRef.current[i] !== nextState) {
          statesRef.current[i] = nextState;
          stage.setAttribute('data-state', nextState);
        }
      }
    };

    const tick = () => {
      shown += (target - shown) * 0.12;
      if (Math.abs(target - shown) < 1e-4) shown = target;
      apply(shown);
      raf = Math.abs(target - shown) > 1e-4 && !reducedQuery.matches ? requestAnimationFrame(tick) : 0;
    };

    const update = () => {
      const rect = board.getBoundingClientRect();
      const vh = window.innerHeight;
      if (reducedQuery.matches) {
        target = 1;
        shown = 1;
        apply(1);
        return;
      }
      target = Math.max(0, Math.min(1, (0.7 * vh - rect.top) / (0.86 * rect.height)));
      if (!raf) raf = requestAnimationFrame(tick);
    };

    setEnhanced(!reducedQuery.matches);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    reducedQuery.addEventListener?.('change', update);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      reducedQuery.removeEventListener?.('change', update);
    };
  }, [route.d, items]);

  // Honeycomb tracking: passive native listeners, cached bounds, one compositor-only
  // transform write per animation frame. No SVG or mask repaints while scrolling.
  useEffect(() => {
    const timeline = timelineRef.current;
    const layer = honeycombRef.current;
    if (!timeline || !layer) return;

    const radius = 400;
    const hidden = -1200;
    let rect = timeline.getBoundingClientRect();
    let x = hidden;
    let y = hidden;
    let paintRaf = 0;
    let measureRaf = 0;

    const measureNow = () => { rect = timeline.getBoundingClientRect(); };
    const measure = () => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measureNow();
      });
    };
    const paint = () => {
      paintRaf = 0;
      const tx = x - radius;
      const ty = y - radius;
      layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      // Counter-shift the tile so the hex grid stays fixed in timeline coordinates.
      layer.style.backgroundPosition = `${-tx}px ${-ty}px`;
    };
    const schedule = () => {
      if (!paintRaf) paintRaf = requestAnimationFrame(paint);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
      schedule();
    };
    const onPointerLeave = () => {
      x = hidden;
      y = hidden;
      schedule();
    };

    timeline.addEventListener('pointerenter', measureNow, { passive: true });
    timeline.addEventListener('pointermove', onPointerMove, { passive: true });
    timeline.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      cancelAnimationFrame(paintRaf);
      cancelAnimationFrame(measureRaf);
      timeline.removeEventListener('pointerenter', measureNow);
      timeline.removeEventListener('pointermove', onPointerMove);
      timeline.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  const totalStages = String(items.length).padStart(2, '0');
  const firstItem = items[0];
  const lastItem = items[items.length - 1];
  const firstDay = dayLabels && firstItem.day !== undefined ? dayLabels[firstItem.day] ?? `Day ${firstItem.day}` : '';
  const lastDay = dayLabels && lastItem.day !== undefined ? dayLabels[lastItem.day] ?? `Day ${lastItem.day}` : '';
  const daySpan = dayLabels ? (firstDay === lastDay ? firstDay : `${firstDay} — ${lastDay}`) : spanLabel ?? '';

  return (
    <div ref={timelineRef} className="mckvie-timeline">
      <div ref={honeycombRef} className="mckvie-timeline__honeycomb" aria-hidden="true" />

      <div className="mckvie-timeline__guide">
        <p className="mckvie-timeline__guide-line">
          <b>{totalStages}</b> stages in one schedule
        </p>
        <p className="mckvie-timeline__guide-hint">Scroll to follow the route</p>
      </div>

      <div className="mckvie-timeline__meter" aria-hidden="true">
        <span ref={meterRef} className="mckvie-timeline__meter-fill" />
      </div>

      <div className="mckvie-timeline__stage-wrap" data-enhanced={enhanced ? 'true' : 'false'}>
        <svg
          className="mckvie-timeline__route"
          width={route.width}
          height={route.height}
          viewBox={`0 0 ${route.width} ${route.height}`}
          aria-hidden="true"
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={route.width} height={route.height}>
              <path ref={maskRef} d={route.d} fill="none" stroke="white" strokeWidth={12} pathLength={1} strokeDasharray="0 1" />
            </mask>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path className="mckvie-timeline__track" d={route.d} fill="none" strokeWidth={2} strokeDasharray="6 8" strokeLinecap="round" />
          <path
            ref={litRef}
            className="mckvie-timeline__lit"
            d={route.d}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={2.5}
            strokeDasharray="6 8"
            strokeLinecap="round"
            mask={`url(#${maskId})`}
          />
          <g ref={markerRef} className="mckvie-timeline__marker" style={{ opacity: 0 }}>
            <circle className="mckvie-timeline__marker-halo" r={11} />
            <polygon className="mckvie-timeline__marker-arrow" points="-8,-6 8,0 -8,6" />
          </g>
        </svg>

        <ol ref={boardRef} className="mckvie-timeline__board" aria-label="Hackathon schedule stages in order">
          {items.map((item, i) => {
            const dayText = dayLabels && item.day !== undefined ? dayLabels[item.day] ?? `Day ${item.day}` : '';
            const dayNumber = dayLabels && item.day !== undefined ? `DAY ${item.day}` : '';
            const dayDate = dayText.includes('·')
              ? dayText.split('·').slice(1).join('·').trim()
              : dayText.includes(' - ')
              ? dayText.split(' - ').slice(1).join(' - ').trim()
              : dayText;
            return (
              <li
                key={item.id}
                ref={(el) => { stageRefs.current[i] = el; }}
                className="mckvie-timeline__stage"
                data-state="upcoming"
              >
                <article
                  ref={(el) => { cardRefs.current[i] = el; }}
                  className="mckvie-timeline__card cyber-panel cyber-panel--flat"
                >
                  <div className="mckvie-timeline__head">
                    <span className="mckvie-timeline__badge" aria-label={`Stage ${i + 1}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {(dayLabels || item.time) && (
                    <div className="mckvie-timeline__when">
                      {dayLabels && <span className="mckvie-timeline__day">{dayNumber}</span>}
                      {dayDate && <span className="mckvie-timeline__date">{dayDate}</span>}
                      {item.time && (
                        <span className="mckvie-timeline__time">
                          {item.time}
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="mckvie-timeline__title">{item.title}</h3>
                  <p className="mckvie-timeline__desc">{item.description}</p>

                  {item.location && (
                    <div className="mckvie-timeline__loc mono-label">
                      {item.location}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mckvie-timeline__footer">
        <span><span ref={counterRef}>01</span> of {totalStages}</span>
        {daySpan && <span>{daySpan}</span>}
      </p>
    </div>
  );
};

export default ScheduleTimeline;
