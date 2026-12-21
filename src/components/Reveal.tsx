import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** default: y18/.45s · soft: y12/.32s · late: y20/.5s · attraction: y26/.7s */
  variant?: 'default' | 'soft' | 'late' | 'attraction';
  /** Stagger step, 0.08s each — matches the source site's stagger. */
  delay?: number;
  id?: string;
}

const variants = {
  default: { y: 18, duration: 0.45, step: 0.08 },
  soft: { y: 12, duration: 0.32, step: 0.04 },
  late: { y: 20, duration: 0.5, step: 0.08 },
  attraction: { y: 26, duration: 0.7, step: 0.14 },
} as const;

/** Framer-style whileInView: viewport once, amount .3, ease [.22,1,.36,1]. */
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
    '--reveal-y': `${config.y}px`,
    '--reveal-duration': `${config.duration}s`,
    '--reveal-delay': `${delay * config.step}s`,
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      id={id}
      style={style}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export default Reveal;
