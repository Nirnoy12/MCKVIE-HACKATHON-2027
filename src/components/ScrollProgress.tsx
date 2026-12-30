import React, { useEffect, useRef } from 'react';

/** UTOPIA-style canvas rail: progress lerp .14, pointer-Y lerp .18. */
export const ScrollProgress: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let progress = 0;
    let pointerY = -999;
    let pointerSmooth = -999;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const height = Math.max(window.innerHeight - 140, 200);
      canvas.width = 28 * dpr;
      canvas.height = height * dpr;
      canvas.style.width = '28px';
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointerY = e.clientY - 70;
    };
    const onLeave = () => { pointerY = -999; };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    const tick = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const target = Math.min(Math.max(window.scrollY / max, 0), 1);
      progress += (target - progress) * 0.14;
      pointerSmooth += (pointerY - pointerSmooth) * 0.18;

      const w = canvas.clientWidth || 28;
      const h = canvas.clientHeight || 500;
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#2563EB';
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(w / 2 - 1, 0, 2, h);
      ctx.fillStyle = accent;
      ctx.fillRect(w / 2 - 1, 0, 2, h * progress);
      if (pointerSmooth >= 0 && pointerSmooth <= h) {
        ctx.beginPath();
        ctx.arc(w / 2, pointerSmooth, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="scroll-rail" aria-hidden="true" />;
};

export default ScrollProgress;
