import { useEffect, useRef, useState } from 'react';
import type { News, Order, Place } from './alive';

/**
 * The logo in layers, lit up piece by piece. `waking` brings it to life and flies the
 * camera through the goggles ('skip' goes straight to the last part). `onOpen` says when
 * the page behind may start. The plain picture takes over where motion is unwanted.
 */
export function LogoShow({ waking, onFormed, onOpen }: { waking: boolean | 'skip'; onFormed?: () => void; onOpen: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const send = useRef<((o: Order) => void) | null>(null);
  const now = useRef({ waking, onFormed, onOpen });
  now.current = { waking, onFormed, onOpen };
  const stop = useRef(() => {});
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('transferControlToOffscreen' in HTMLCanvasElement.prototype)) {
      setPlain(true);
      now.current.onFormed?.();
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.className = 'mn-alive';
    canvas.setAttribute('aria-hidden', 'true');
    box.current!.closest('.mn')!.append(canvas);
    const worker = new Worker(new URL('./alive.worker.ts', import.meta.url), { type: 'module' });
    let gone = false;
    const end = () => {
      gone = true;
      send.current = null;
      worker.terminate();
      canvas.remove();
    };
    const fail = () => {
      if (gone) return;
      end();
      if (now.current.waking) return now.current.onOpen();
      setPlain(true);
      now.current.onFormed?.();
    };
    stop.current = fail;
    const place = (): Place => {
      const b = box.current!.getBoundingClientRect();
      // Very large screens get slightly fewer pixels, never fewer frames
      const ratio = Math.min(2, devicePixelRatio, Math.sqrt(4.5e6 / (innerWidth * innerHeight)));
      return { width: innerWidth, height: innerHeight, ratio, logo: [b.left + b.width / 2, b.top + b.height / 2, b.width] };
    };
    worker.onerror = fail;
    worker.onmessage = ({ data }: MessageEvent<News>) => {
      if (data === 'formed') now.current.onFormed?.();
      else if (data === 'open') now.current.onOpen();
      else if (data === 'left') end();
      else fail();
    };
    fetch(innerWidth * devicePixelRatio < 1000 ? '/logo/layers-small.webp' : '/logo/layers.webp')
      .then((r) => r.blob())
      .then((b) => createImageBitmap(b, { premultiplyAlpha: 'premultiply' }))
      .then((picture) => {
        if (gone) return;
        const off = canvas.transferControlToOffscreen();
        worker.postMessage({ type: 'start', canvas: off, picture, place: place() } satisfies Order, [off, picture]);
        send.current = (o) => worker.postMessage(o);
        if (now.current.waking) send.current({ type: now.current.waking === 'skip' ? 'skip' : 'wake' });
      })
      .catch(fail);
    const resize = () => send.current?.({ type: 'place', place: place() });
    const move = (e: PointerEvent) => send.current?.({ type: 'point', x: e.clientX, y: e.clientY });
    addEventListener('resize', resize);
    addEventListener('pointermove', move, { passive: true });
    return () => {
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      end();
    };
  }, []);

  useEffect(() => {
    if (!waking) return;
    if (plain) {
      now.current.onOpen();
      return;
    }
    send.current?.({ type: waking === 'skip' ? 'skip' : 'wake' });
    // A click or a key goes straight to the page
    const skip = (e: Event) => {
      if (!(e as KeyboardEvent).repeat) send.current?.({ type: 'skip' });
    };
    addEventListener('pointerdown', skip);
    addEventListener('keydown', skip);
    // Should the graphics card give up on the way, the page opens all the same
    const id = setTimeout(() => stop.current(), 12000);
    return () => {
      removeEventListener('pointerdown', skip);
      removeEventListener('keydown', skip);
      clearTimeout(id);
    };
  }, [waking, plain]);

  return (
    <div className="mn-logo" ref={box}>
      {plain && <img src="/logo/logo.webp" alt="" />}
    </div>
  );
}
