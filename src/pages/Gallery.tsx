import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { motion, type MotionValue, useMotionValue, useMotionValueEvent, useSpring, useTransform } from 'motion/react';
import MarqueeAlongSvgPath from '../components/fancy/blocks/marquee-along-svg-path';
import MaskedHeading from '../components/reactbits/MaskedHeading';
import { WorksWheel, type WorksWheelItem } from '../components/ui/works-wheel';
import { photos } from './galleryPhotos';
import './Gallery.css';

const items = photos.map(({ title, src }) => ({ title, image: src }));
const path = 'M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5';
const reducedMotion = '(prefers-reduced-motion: reduce)';
const scrollStep = (pixels: number) => Math.max(-0.36, Math.min(0.36, pixels / 800));

function GalleryIntro({ onFinish, progress, position }: {
  onFinish: () => void;
  progress: MotionValue<number>;
  position: MotionValue<number>;
}) {
  const introRef = useRef<HTMLDivElement>(null);
  const titleOpacity = useTransform(position, [0, 0.2], [1, 0]);
  const titleY = useTransform(position, [0, 0.2], [0, -32]);
  const offset = useTransform(position, [0.08, 0.52, 1], [-100, 0, 100]);
  const photoOpacity = useTransform(position, [0.08, 0.22, 0.76, 1], [0, 1, 1, 0]);

  useMotionValueEvent(position, 'change', value => {
    if (value >= 0.999 && progress.get() === 1) onFinish();
  });

  useEffect(() => {
    const element = introRef.current!;
    let start: { x: number; y: number } | null = null;
    const advance = (amount: number) => {
      progress.set(Math.min(1, Math.max(0, progress.get() + amount)));
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1;
      advance(scrollStep(event.deltaY * unit));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp'].includes(event.key)) return;
      if (document.activeElement !== document.body && !element.contains(document.activeElement)) return;
      event.preventDefault();
      advance(event.key.endsWith('Down') ? 0.34 : -0.34);
    };
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      start = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const distance = start.y - touch.clientY;
      if (Math.abs(distance) <= Math.abs(touch.clientX - start.x)) return;
      if (event.cancelable) event.preventDefault();
      advance(distance / element.clientHeight);
      start = { x: touch.clientX, y: touch.clientY };
    };

    element.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    element.addEventListener('touchstart', onTouchStart, { passive: true });
    element.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      element.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      element.removeEventListener('touchstart', onTouchStart);
      element.removeEventListener('touchmove', onTouchMove);
    };
  }, [progress]);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    const stop = () => { if (preference.matches) onFinish(); };
    preference.addEventListener('change', stop);
    return () => preference.removeEventListener('change', stop);
  }, [onFinish]);

  return (
    <div ref={introRef} className="gallery-intro">
      <motion.div className="gallery-flow" aria-hidden="true" style={{ opacity: photoOpacity }}>
        <MarqueeAlongSvgPath
          path={path}
          viewBox="0 0 996 330"
          scrollOffset={offset}
          repeat={2}
          className="h-full w-full"
          responsive
        >
          {photos.map(photo => (
            <div key={photo.id} className="h-16 w-14 transition-transform duration-300 ease-in-out hover:scale-150">
              <img src={photo.src} alt="" draggable={false}
                className="h-full w-full rounded-md object-cover shadow-md" />
            </div>
          ))}
        </MarqueeAlongSvgPath>
      </motion.div>
      <motion.div style={{ opacity: titleOpacity, y: titleY }} className="pointer-events-none">
        <h1 className="gallery-intro-title">
          MCKVIE Hackathon
          <MaskedHeading
            tag="span"
            text="Photo Gallery"
            reveal="scale"
            trigger="view"
            duration={1.1}
            stagger={0.09}
            outline
            outlineWidth={1}
            weight={400}
            tracking={-0.02}
            lineHeight={1.15}
            textScale={null}
            drift={0}
            parallax={0}
          />
          <small>From last year</small>
        </h1>
      </motion.div>
      <button type="button" className="gallery-skip" onClick={onFinish}>
        Scroll down or skip intro
      </button>
    </div>
  );
}

export function Gallery() {
  const [intro, setIntro] = useState(() => !window.matchMedia(reducedMotion).matches);
  const [preview, setPreview] = useState<WorksWheelItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const progress = useMotionValue(intro ? 0 : 1);
  const position = useSpring(progress, { stiffness: 240, damping: 32 });
  const wheelOpacity = useTransform(position, [0.76, 1], [0, 1]);
  const wheelVisibility = useTransform(position, value => value > 0.76 ? 'visible' : 'hidden');
  const finishIntro = useCallback(() => {
    setIntro(false);
    progress.jump(1);
    position.jump(1);
  }, [progress, position]);

  const reverseIntro = useCallback((distance: number) => {
    setIntro(true);
    progress.set(1 - scrollStep(distance));
  }, [progress]);

  useLayoutEffect(() => {
    if (preview && !dialog.current?.open) dialog.current?.showModal();
  }, [preview]);

  return (
    <div className="relative flex h-[100svh] min-h-[480px] flex-col bg-[var(--bg)] pt-24">
      {intro && <GalleryIntro onFinish={finishIntro} progress={progress} position={position} />}
      <motion.div className="gallery-wheel" style={{ opacity: wheelOpacity, visibility: wheelVisibility }}>
        <WorksWheel className="min-h-0 flex-1" items={items}
          label="MCKVIE Hackathon / Photo gallery"
          onPreview={setPreview}
          onReverseAtStart={reverseIntro}
        />
        <p className="px-4 pb-5 text-center text-sm text-[#685b50]">
          Scroll or drag to browse. Select a photo to bring it forward, then select it again to enlarge.
        </p>
      </motion.div>
      <dialog ref={dialog} aria-label={preview?.title} onClose={() => setPreview(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="gallery-preview m-auto max-h-[94dvh] max-w-[92vw] rounded-xl bg-[var(--surface)] text-[var(--text)] backdrop:bg-black/70">
        {preview && (
          <figure className="p-3">
            <figcaption className="flex items-center justify-between gap-4 pb-2">
              <span>{preview.title}</span>
              <button type="button" aria-label="Close preview"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-[#514239] text-white hover:bg-[#974d37]"
                onClick={() => dialog.current?.close()}>
                <X size={24} aria-hidden="true" />
              </button>
            </figcaption>
            <img className="max-h-[min(75dvh,calc(94dvh-6rem))] object-contain" src={preview.image} alt={preview.title} />
          </figure>
        )}
      </dialog>
    </div>
  );
}

export default Gallery;
