import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** default: token reveal distance · soft: nav-item · late: card · attraction: GSAP card · split: split-line */
  variant?: 'default' | 'soft' | 'late' | 'attraction' | 'split';
  delay?: number;
  id?: string;
}

const variants = {
  default: { desktopY: 32, mobileY: 16, duration: 'var(--duration-base)', step: '0.055s' },
  soft: { desktopY: 16, mobileY: 12, duration: '0.32s', step: '0.045s' },
  late: { desktopY: 20, mobileY: 16, duration: 'var(--duration-base)', step: '0.055s' },
  attraction: { desktopY: 26, mobileY: 18, duration: '0.7s', step: '0.14s' },
  split: { desktopY: 12, mobileY: 8, duration: 'var(--duration-base)', step: '0.065s' },
} as const;

/** Framer-style whileInView using UTOPIA's distance, duration and stagger tokens. */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  variant = 'default',
  delay = 0,
  id,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const config = variants[variant];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style = {
    '--reveal-y-desktop': `${config.desktopY}px`,
    '--reveal-y-mobile': `${config.mobileY}px`,
    '--reveal-duration': config.duration,
    '--reveal-delay': `calc(${config.step} * ${delay})`,
  } as React.CSSProperties;

  return (
    <div ref={ref} id={id} style={style} className={`reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}>
      {children}
    </div>
  );
};

export default Reveal;
