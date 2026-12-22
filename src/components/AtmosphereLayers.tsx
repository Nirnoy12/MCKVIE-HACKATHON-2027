import React, { useEffect } from 'react';

/** UTOPIA-style grain + idle layers. WebGL layer intentionally omitted for performance. */
export const AtmosphereLayers: React.FC = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const markActivity = () => {
      document.documentElement.classList.remove('is-idle');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => document.documentElement.classList.add('is-idle'), 3000);
    };
    markActivity();
    const events: (keyof WindowEventMap)[] = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel'];
    events.forEach((e) => window.addEventListener(e, markActivity, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, markActivity));
      document.documentElement.classList.remove('is-idle');
    };
  }, []);

  return <div className="grain-layer" aria-hidden="true" />;
};

export default AtmosphereLayers;
