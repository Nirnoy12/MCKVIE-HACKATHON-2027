import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const FlipValue: React.FC<{ value: string }> = ({ value }) => {
  const cls = "block font-['Bricolage_Grotesque'] text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums";
  return (
    <span className="flip-stage">
      <span className={`flip-base ${cls}`}>{value}</span>
      <span className={`flip-half flip-half--top ${cls}`}>{value}</span>
      <span className={`flip-half flip-half--bottom ${cls}`}>{value}</span>
    </span>
  );
};

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate }) => {
  const calculateTimeLeft = (): TimeLeft => {
    const difference = +new Date(targetDate) - +new Date();
    if (difference > 0) {
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const units: { label: string; value: number }[] = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ];

  return (
    <div className="w-full max-w-xl">
      <div className="mono-label mb-3 flex items-center gap-3">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2563EB] ticker-blink" />
        <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
          <i className="eq-bar w-0.5 h-3 bg-[#0F172A]/75 block" />
          <i className="eq-bar w-0.5 h-3 bg-[#2563EB]/70 block" style={{ animationDelay: '120ms' }} />
          <i className="eq-bar w-0.5 h-3 bg-[#0F172A]/75 block" style={{ animationDelay: '240ms' }} />
        </span>
        Hacking starts in
      </div>
      <div className="grid grid-cols-4 gap-2">
        {units.map((unit) => {
          const display = String(unit.value).padStart(2, '0');
          return (
            <div key={unit.label} className="cyber-panel cyber-panel--flat px-3 py-4 text-center">
              <FlipValue key={display} value={display} />
              <span className="mono-label mt-2 block">{unit.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CountdownTimer;
