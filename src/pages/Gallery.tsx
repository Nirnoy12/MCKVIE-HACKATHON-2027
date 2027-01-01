import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { motion, type MotionValue, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import MarqueeAlongSvgPath from '../components/fancy/blocks/marquee-along-svg-path';
import MaskedHeading from '../components/reactbits/MaskedHeading';
import { WorksWheel, type WorksWheelItem } from '../components/ui/works-wheel';
import { photos } from './galleryPhotos';
import './Gallery.css';

const items = photos.map(({ title, src }) => ({ title, image: src }));
const path = 'M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5';
const flowDistance = 1600;
const wheelRevealDistance = 200;
const introDistance = flowDistance + wheelRevealDistance;
const photoDistance = 420;

function GalleryIntro({ onFinish, position }: {
  onFinish: () => void;
  position: MotionValue<number>;
}) {
  const visibility = useTransform(position, value => value < 1 ? 'visible' : 'hidden');
  const titleOpacity = useTransform(position, [0, 0.2], [1, 0]);
  const titleY = useTransform(position, [0, 0.2], [0, -32]);
  const offset = useTransform(position, [0.08, 0.52, 1], [-100, 0, 102]);
  const photoOpacity = useTransform(position, [0.08, 0.22, 0.76, 1], [0, 1, 1, 0]);
  const skipOpacity = useTransform(position, [0.76, 1], [1, 0]);

  return (
    <motion.div className="gallery-intro" style={{ visibility }}>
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
      <motion.button type="button" className="gallery-skip" onClick={onFinish} style={{ opacity: skipOpacity }}>
        Scroll down or skip intro
      </motion.button>
    </motion.div>
  );
}

export function Gallery() {
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const introLength = reduced ? 0 : introDistance;
  const travel = introLength + photos.length * photoDistance;
  const [preview, setPreview] = useState<WorksWheelItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const progress = useMotionValue(reduced ? introDistance : 0);
  const spring = useSpring(progress, { stiffness: 240, damping: 32 });
  const position = reduced ? progress : spring;
  // The trail and wheel share a boundary, so reversing the scroll also keeps them separate.
  const intro = useTransform(position, [0, flowDistance], [0, 1]);
  const wheelOpacity = useTransform(position, [flowDistance, introDistance], [0, 1]);
  const wheelVisibility = useTransform(wheelOpacity, value => value > 0 ? 'visible' : 'hidden');
  const turn = useTransform(position, [introDistance, introDistance + photos.length * photoDistance], [0, photos.length]);

  // The sticky stage and both animations share the same document scroll range.
  // Beyond the last card the stage moves out with the page, exposing the footer.
  useLayoutEffect(() => {
    const element = track.current!;
    let settle = 0;
    const update = () => {
      window.clearTimeout(settle);
      const distance = Math.max(0, Math.min(travel, -element.getBoundingClientRect().top));
      const offset = distance - introLength;
      const nearest = Math.round(offset / photoDistance) * photoDistance;
      // Account for subpixel rounding at the ring and card positions.
      if (offset >= -1 && (reduced || Math.abs(offset - nearest) <= 1)) {
        progress.set(introDistance + nearest);
      } else {
        progress.set(introDistance + offset);
        // Settle the front card without scrolling the page or moving the footer.
        if (offset > 0) settle = window.setTimeout(() => progress.set(introDistance + nearest), 140);
      }
    };
    update();
    spring.jump(progress.get());
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [introLength, travel, progress, spring, reduced]);

  const seek = useCallback((next: number) => {
    const top = window.scrollY + track.current!.getBoundingClientRect().top;
    const distance = Math.max(0, Math.min(travel, introLength + next * photoDistance));
    window.scrollTo({ top: top + distance, behavior: 'instant' });
  }, [introLength, travel]);

  // Keyboard repeats and drags start from the scroll position, even mid-animation.
  const readTurn = useCallback(() => {
    const offset = -track.current!.getBoundingClientRect().top - introLength;
    return Math.max(0, Math.min(photos.length, offset / photoDistance));
  }, [introLength]);

  useLayoutEffect(() => {
    if (preview && !dialog.current?.open) dialog.current?.showModal();
  }, [preview]);

  return (
    <div ref={track} style={{ height: `calc(100svh + ${travel}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col bg-[var(--bg)] pt-24">
        {!reduced && <GalleryIntro onFinish={() => seek(0)} position={intro} />}
        <motion.div className="gallery-wheel" style={{ opacity: wheelOpacity, visibility: wheelVisibility }}>
          <WorksWheel className="min-h-0 flex-1" items={items}
            label="MCKVIE Hackathon / Photo gallery"
            onPreview={setPreview}
            turn={turn}
            readTurn={readTurn}
            onSeek={seek}
            photoDistance={photoDistance}
          />
          <p className="px-4 pb-5 text-center text-sm text-[#475569] font-['DM_Sans']">
            Scroll or drag to browse. Select a photo to bring it forward, then select it again to enlarge.
          </p>
        </motion.div>
      </div>
      <dialog ref={dialog} aria-label={preview?.title} onClose={() => setPreview(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="gallery-preview m-auto max-h-[94dvh] max-w-[92vw] rounded-xl bg-[var(--surface)] text-[var(--text)] backdrop:bg-black/70">
        {preview && (
          <figure className="p-3">
            <figcaption className="flex items-center justify-between gap-4 pb-2">
              <span>{preview.title}</span>
              <button type="button" aria-label="Close preview"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-[#0F172A] text-white hover:bg-[#2563EB] transition-colors"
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
