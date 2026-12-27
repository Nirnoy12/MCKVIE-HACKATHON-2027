"use client";

import * as React from "react";
import { clsx as cn } from "clsx";

export interface WorksWheelItem {
  title: string;
  image: string;

}

export interface WorksWheelProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  items: WorksWheelItem[];
  label?: string;
  onPreview?: (item: WorksWheelItem) => void;
  onReverseAtStart?: (distance: number) => void;
}

const CARD_H = 0.38;
const CARD_MAX_W = 0.34;
const CARD_RATIO = 1.45;
const STEP = 40;
const DRUM = 2.22;
const LENS = 2.7;
const RING_R = 1.14;
const BOW = 1.82;
const CULL = 1.6;
const WHEEL_UNITS = 900;
const DRAG_UNITS = 420;
const SETTLE = 140;
const EASE = 0.12;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function place(ringDeg: number, drumDeg: number, height: number, m: number) {
  const bow = -height * BOW * (1 - Math.cos(drumDeg * Math.PI / 180));
  return (
    `translateX(${m * bow}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * height * RING_R}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * height * DRUM}px)`
  );
}

export function WorksWheel({ items, label = "Works '26", onPreview, onReverseAtStart, className, ...props }: WorksWheelProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const labelRef = React.useRef<HTMLHeadingElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);
  const turn = React.useRef(0);
  const target = React.useRef(0);
  const frame = React.useRef(0);
  const settling = React.useRef(0);
  const drag = React.useRef<number | null>(null);
  const pressed = React.useRef<{ y: number; index: number } | null>(null);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState({ w: 0, h: 0 });
  const [reduced, setReduced] = React.useState(false);
  const count = items.length;
  const compact = stage.w < 760 || stage.h < 340;
  const cardW = Math.min(stage.h * CARD_H * CARD_RATIO, stage.w * (compact ? 0.82 : CARD_MAX_W));
  const cardH = cardW / CARD_RATIO;
  const ringScale = clamp(2 * Math.PI * RING_R * 0.82 / (count * CARD_RATIO), 0.16, 1);

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A single turn value drives both the ring and the perspective drum.
  const draw = React.useCallback(function draw() {
    const gap = target.current - turn.current;
    turn.current += reduced || Math.abs(gap) < 0.0005 ? gap : gap * EASE;
    const m = clamp(turn.current, 0, 1);
    const pos = Math.max(0, turn.current - 1);
    if (wheelRef.current) wheelRef.current.style.transform = `translateZ(${-m * cardH * DRUM}px)`;
    for (let i = 0; i < count; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const d = i - pos;
      card.style.transform = place(d * 360 / count, d * STEP, cardH, m);
      card.style.opacity = m > 0.5 && Math.abs(d) > CULL ? "0" : "1";
      card.style.pointerEvents = card.style.opacity === "0" ? "none" : "auto";
      card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));
      (card.firstElementChild as HTMLElement).style.transform = `scale(${ringScale + (1 - ringScale) * m})`;
    }
    if (labelRef.current) labelRef.current.style.opacity = String(1 - m);
    if (titleRef.current) titleRef.current.style.opacity = String(m);
    setActive(Math.round(pos));
    frame.current = turn.current === target.current ? 0 : requestAnimationFrame(draw);
  }, [cardH, count, reduced, ringScale]);

  React.useLayoutEffect(() => {
    draw();
    return () => cancelAnimationFrame(frame.current);
  }, [draw]);

  const to = React.useCallback((next: number) => {
    target.current = clamp(next, 0, count);
    if (!frame.current) frame.current = requestAnimationFrame(draw);
  }, [count, draw]);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientHeight : 1;
      const delta = event.deltaY * units;
      if (delta < 0 && target.current === 0 && onReverseAtStart && !reduced) {
        event.preventDefault();
        window.clearTimeout(settling.current);
        onReverseAtStart(-delta);
        return;
      }
      const start = Math.round(target.current);
      const next = target.current + delta / WHEEL_UNITS;
      if (next > 0 && next < count) event.preventDefault();
      to(next);
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(() => {
        const nearest = Math.round(target.current);
        to(nearest === start ? start + Math.sign(delta) : nearest);
      }, SETTLE);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(settling.current);
    };
  }, [to, count, onReverseAtStart, reduced]);

  const item = items[active];
  if (!item) return null;
  return (
    <section aria-label={label} className={cn("relative h-full w-full select-none overflow-hidden bg-[var(--bg)] text-[var(--text)]", className)} {...props}>
      <div
        ref={stageRef}
        tabIndex={0}
        data-cursor="drag"
        role="listbox"
        aria-label={label}
        aria-activedescendant={`works-wheel-${active}`}
        className="absolute inset-0 scroll-mt-36 cursor-grab touch-pan-x outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--text)] active:cursor-grabbing"
        style={{ perspective: cardH * LENS }}
        onPointerDown={event => {
          window.clearTimeout(settling.current);
          drag.current = event.clientY;
          const index = cardRefs.current.findIndex(card => card?.contains(event.target as Node));
          pressed.current = { y: event.clientY, index };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (drag.current === null) return;
          to(target.current + (drag.current - event.clientY) / DRAG_UNITS);
          drag.current = event.clientY;
        }}
        onPointerUp={event => {
          const start = pressed.current;
          if (start && event.clientY - start.y > 20 && target.current === 0 && !reduced) {
            onReverseAtStart?.(event.clientY - start.y);
            return;
          }
          if (!start || start.index < 0 || Math.abs(start.y - event.clientY) > 6) return;
          if (turn.current >= 1 && start.index === active) onPreview?.(item);
          else to(start.index + 1);
        }}
        onLostPointerCapture={() => {
          pressed.current = null;
          drag.current = null;
          to(Math.round(target.current));
        }}
        onKeyDown={event => {
          if (event.key === "ArrowDown") to(Math.round(target.current) + 1);
          else if (event.key === "ArrowUp" && target.current === 0 && onReverseAtStart && !reduced) onReverseAtStart(272);
          else if (event.key === "ArrowUp") to(Math.round(target.current) - 1);
          else if (event.key === "Enter" || event.key === " ") onPreview?.(item);
          else if (event.key === "Home") to(0);
          else if (event.key === "End") to(count);
          else return;
          event.preventDefault();
        }}
      >
        <div ref={wheelRef} className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
          {items.map((photo, i) => {
            return (
              <div key={photo.image} id={`works-wheel-${i}`} role="option" aria-selected={i === active}
                ref={(node: HTMLElement | null) => { cardRefs.current[i] = node; }}
                className="absolute [backface-visibility:hidden]"
                style={{ width: cardW, height: cardH, marginLeft: -cardW / 2, marginTop: -cardH / 2 }}>
                <span className="relative block size-full overflow-hidden rounded-lg bg-[var(--surface-alt)] shadow-[0_18px_40px_-18px_#51423955]">
                  <img src={photo.image} alt={photo.title} draggable={false} className="size-full object-cover" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <h1 ref={labelRef} className="pointer-events-none absolute inset-0 grid place-content-center text-center tracking-tight"
        style={{ fontSize: clamp(cardH * 0.124, 13, 42) }}>
        {label.split(" / ").map(line => <span key={line} className="last:font-serif last:italic last:text-[#974d37]">{line}</span>)}
      </h1>
      <div ref={titleRef} className={cn("pointer-events-none absolute opacity-0", compact
        ? "inset-x-4 bottom-4 bg-[#EDE2D1]/95 py-2 text-center" : "left-[5%] top-1/2 w-[23%] -translate-y-1/2")}>
        <p className="mb-2 text-xs font-medium text-[#974d37]">{active + 1} / {count}</p>
        <p className="text-balance leading-tight tracking-tight" style={{ fontSize: clamp(cardH * 0.105, 19, 44) }}>{item.title}</p>
      </div>
      {!compact && stage.h >= 440 && <ol className="absolute right-[2.5%] top-1/2 w-[22%] -translate-y-1/2 text-right text-[#685b50]"
        style={{ fontSize: clamp(cardH * 0.04, 12, 17), lineHeight: Math.min(1.75, stage.h / 340) }}>
        {items.map((photo, i) => (
          <li key={photo.image}>
            <button type="button" onClick={() => to(i + 1)}
              className={cn("hover:text-[#974d37] focus-visible:outline-[var(--text)]", i === active && "font-semibold text-[var(--text)]")}>
              {photo.title}
            </button>
          </li>
        ))}
      </ol>}
    </section>
  );
}

export default WorksWheel;
