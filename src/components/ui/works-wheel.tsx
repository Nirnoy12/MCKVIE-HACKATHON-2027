"use client";

import * as React from "react";
import { clsx as cn } from "clsx";
import type { MotionValue } from "motion/react";

export interface WorksWheelItem {
  title: string;
  image: string;

}

export interface WorksWheelProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  items: WorksWheelItem[];
  label?: string;
  onPreview?: (item: WorksWheelItem) => void;
  turn: MotionValue<number>;
  readTurn: () => number;
  onSeek: (turn: number) => void;
  photoDistance: number;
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
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function place(ringDeg: number, drumDeg: number, height: number, m: number) {
  const bow = -height * BOW * (1 - Math.cos(drumDeg * Math.PI / 180));
  return (
    `translateX(${m * bow}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * height * RING_R}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * height * DRUM}px)`
  );
}

export function WorksWheel({ items, label = "Works '26", onPreview, turn, readTurn, onSeek, photoDistance, className, ...props }: WorksWheelProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const labelRef = React.useRef<HTMLHeadingElement>(null);
  const titleRef = React.useRef<HTMLDivElement>(null);
  const pressed = React.useRef<{ y: number; index: number; start: number; dragging: boolean } | null>(null);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState({ w: 0, h: 0 });
  const count = items.length;
  const compact = stage.w < 760 || stage.h < 340;
  const cardW = Math.min(stage.h * CARD_H * CARD_RATIO, stage.w * (compact ? 0.82 : CARD_MAX_W));
  const cardH = cardW / CARD_RATIO;
  const ringScale = clamp(2 * Math.PI * RING_R * 0.82 / (count * CARD_RATIO), 0.16, 1);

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
  const draw = React.useCallback((value: number) => {
    const m = clamp(value, 0, 1);
    const pos = Math.max(0, value - 1);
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
  }, [cardH, count, ringScale]);

  React.useLayoutEffect(() => {
    draw(turn.get());
    return turn.on("change", draw);
  }, [turn, draw]);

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
        className="absolute inset-0 cursor-grab outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--text)] active:cursor-grabbing"
        style={{ perspective: cardH * LENS }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          const index = cardRefs.current.findIndex(card => card?.contains(event.target as Node));
          pressed.current = { y: event.clientY, index, start: readTurn(), dragging: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const press = pressed.current;
          if (!press || event.pointerType === "touch") return;
          const distance = press.y - event.clientY;
          if (Math.abs(distance) < 6 && !press.dragging) return;
          press.dragging = true;
          onSeek(press.start + distance / photoDistance);
        }}
        onPointerUp={event => {
          const press = pressed.current;
          if (!press) return;
          const distance = press.y - event.clientY;
          if (press.dragging) {
            const next = press.start + distance / photoDistance;
            onSeek(next < 0 ? next : Math.round(next));
            return;
          }
          if (press.index < 0 || Math.abs(distance) > 6) return;
          if (turn.get() >= 1 && press.index === active) onPreview?.(item);
          else onSeek(press.index + 1);
        }}
        onLostPointerCapture={() => {
          pressed.current = null;
        }}
        onKeyDown={event => {
          const current = Math.round(readTurn());
          if (event.key === "ArrowDown" && current < count) onSeek(current + 1);
          else if (event.key === "ArrowUp" && current > 0) onSeek(current - 1);
          else if (event.key === "Enter" || event.key === " ") onPreview?.(item);
          else if (event.key === "Home") onSeek(0);
          else if (event.key === "End") onSeek(count);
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
                <span className="relative block size-full overflow-hidden rounded-2xl border border-[#E2E6EE] bg-white shadow-[0_20px_48px_-20px_rgba(15,23,42,0.22)]">
                  <img src={photo.image} alt={photo.title} draggable={false} className="size-full object-cover" />
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <h1 ref={labelRef} className="pointer-events-none absolute inset-0 grid place-content-center text-center tracking-tight font-['Bricolage_Grotesque'] font-extrabold text-[#0B0F19]"
        style={{ fontSize: clamp(cardH * 0.124, 13, 42) }}>
        {label.split(" / ").map(line => <span key={line} className="last:bg-gradient-to-r last:from-[#0F172A] last:via-[#2563EB] last:to-[#0284C7] last:bg-clip-text last:text-transparent">{line}</span>)}
      </h1>
      <div ref={titleRef} className={cn("pointer-events-none absolute opacity-0", compact
        ? "inset-x-4 bottom-4 rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E6EE] py-2 text-center shadow-sm" : "left-[5%] top-1/2 w-[23%] -translate-y-1/2")}>
        <p className="mb-2 font-['JetBrains_Mono'] text-xs font-bold text-[#2563EB]">{active + 1} / {count}</p>
        <p className="text-balance font-['Bricolage_Grotesque'] font-bold text-[#0B0F19] leading-tight tracking-tight" style={{ fontSize: clamp(cardH * 0.105, 19, 44) }}>{item.title}</p>
      </div>
      {!compact && stage.h >= 440 && <ol className="absolute right-[2.5%] top-1/2 w-[22%] -translate-y-1/2 text-right text-[#525C6D]"
        style={{ fontSize: clamp(cardH * 0.04, 12, 17), lineHeight: Math.min(1.75, stage.h / 340) }}>
        {items.map((photo, i) => (
          <li key={photo.image}>
            <button type="button" onClick={() => onSeek(i + 1)}
              className={cn("transition-colors hover:text-[#2563EB] focus-visible:outline-[var(--text)]", i === active && "font-bold text-[#0B0F19]")}>
              {photo.title}
            </button>
          </li>
        ))}
      </ol>}
    </section>
  );
}

export default WorksWheel;
