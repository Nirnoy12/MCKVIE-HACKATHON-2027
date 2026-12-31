import { useEffect, useRef, type MutableRefObject } from 'react';
import { createCount, type Ask, type Look, type Told } from './count';
// Inside the page's own code: as a file of its own it would queue behind the 3D models.
import CountWorker from './count.worker?worker&inline';

/** Tells the number how much has loaded, 0 to 1. Works while the page itself is busy. */
export type Report = MutableRefObject<(share: number) => void>;

const FACE = '"Hedvig Letters Sans", sans-serif';

/** The ten digits in the page's own face, side by side, and the size of one in CSS pixels */
async function draw(): Promise<{ look: Look; width: number; height: number }> {
  const ratio = Math.min(2, devicePixelRatio);
  const font = `${Math.round(Math.max(112, Math.min(innerWidth * 0.105, innerHeight * 0.24, 300)) * ratio)}px ${FACE}`;
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d')!;
  c.font = font;
  const sizes = Array.from({ length: 10 }, (_, i) => c.measureText(String(i)));
  const up = Math.max(...sizes.map((m) => m.actualBoundingBoxAscent));
  const down = Math.max(...sizes.map((m) => m.actualBoundingBoxDescent));
  const w = Math.ceil(Math.max(...sizes.map((m) => m.width)));
  // A little air, so two digits never touch on the wheel
  const h = Math.ceil((up + down) * 1.06);
  canvas.width = w * 10;
  canvas.height = h;
  c.font = font;
  c.textAlign = 'center';
  c.fillStyle = '#cdb8ff';
  for (let i = 0; i < 10; i++) c.fillText(String(i), (i + 0.5) * w, (h - up - down) / 2 + up);
  return { look: { digits: await createImageBitmap(canvas), cell: [w, h] }, width: (w * 3) / ratio, height: h / ratio };
}

/** 000 to 100 in the corner. `onFull` says when it has arrived, `onLeft` when it has rolled away. */
export function Counter({ report, share, onFull, onLeft }: { report: Report; share: number; onFull: () => void; onLeft: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const now = useRef({ onFull, onLeft });
  now.current = { onFull, onLeft };

  useEffect(() => {
    const host = box.current!;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const told = (what: Told) => (what === 'full' ? now.current.onFull() : now.current.onLeft());
    let gone = false;
    let started = false;
    let early = 0;
    let place = { left: 0, top: 0, width: 1, height: 1 };
    let send: (a: Ask, give?: Transferable[]) => void;
    let end = () => {};
    if ('transferControlToOffscreen' in canvas) {
      const worker = new CountWorker();
      worker.onmessage = ({ data }: MessageEvent<Told>) => told(data);
      worker.onerror = () => {
        now.current.onFull();
        now.current.onLeft();
      };
      send = (a, give = []) => worker.postMessage(a, give);
      end = () => worker.terminate();
    } else {
      let count: ReturnType<typeof createCount> = null;
      send = (a) => {
        if (a.type === 'start') {
          count = createCount(canvas, a.look, a.still, told);
          count?.share(early);
        } else if (a.type === 'look') count?.look(a.look);
        else if (a.type === 'push') count?.push(a.at, a.by);
        else if (count) count.share(a.share);
        else early = Math.max(early, a.share);
      };
      end = () => count?.stop();
    }
    report.current = (s) => send({ type: 'share', share: s });

    const show = async () => {
      const { look, width, height } = await draw();
      if (gone) return;
      Object.assign(host.style, { width: width + 'px', height: height + 'px' });
      place = host.getBoundingClientRect();
      if (started) return send({ type: 'look', look }, [look.digits]);
      started = true;
      const off = 'transferControlToOffscreen' in canvas ? canvas.transferControlToOffscreen() : (canvas as unknown as OffscreenCanvas);
      send({ type: 'start', canvas: off, look, still }, [off, look.digits]);
    };
    // The digits wait for their face, but not for long.
    Promise.race([document.fonts.load(`100px ${FACE}`, '0123456789').catch(() => {}), new Promise((done) => setTimeout(done, 700))]).then(show);

    const resize = () => void (started && show());
    let before = 0;
    const move = (e: PointerEvent) => {
      const by = (e.clientY - before) / place.height;
      before = e.clientY;
      const x = (e.clientX - place.left) / place.width;
      const y = (e.clientY - place.top) / place.height;
      if (x > -0.1 && x < 1.1 && y > -0.3 && y < 1.3 && Math.abs(by) < 1) send({ type: 'push', at: x * 3, by });
    };
    addEventListener('resize', resize);
    addEventListener('pointermove', move, { passive: true });
    return () => {
      gone = true;
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      report.current = () => {};
      end();
      canvas.remove();
    };
  }, [report]);

  return (
    <div
      className="mn-count"
      ref={box}
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(share * 100)}
    />
  );
}
