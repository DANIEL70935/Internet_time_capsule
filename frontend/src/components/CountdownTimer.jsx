// src/components/CountdownTimer.jsx
// Displays a live countdown (DD HH MM SS) that ticks every second.
// Calls the optional `onExpired` callback once when the target date is reached.

import React, { useState, useEffect, useRef } from 'react';

/** Pure helper — computes remaining time as an object. */
function calcTimeLeft(unlockDate) {
  const diff = new Date(unlockDate).getTime() - Date.now();
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    expired: false,
    days:    Math.floor(diff / 86_400_000),
    hours:   Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000)  / 60_000),
    seconds: Math.floor((diff % 60_000)     / 1_000),
  };
}

function CountdownTimer({ unlockDate, onExpired }) {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(unlockDate));
  // Use a ref so the interval closure is never stale even if onExpired changes
  const onExpiredRef = useRef(onExpired);
  useEffect(() => { onExpiredRef.current = onExpired; }, [onExpired]);

  useEffect(() => {
    const initial = calcTimeLeft(unlockDate);
    setTimeLeft(initial);

    // Already expired on mount — fire callback immediately
    if (initial.expired) {
      onExpiredRef.current?.();
      return;
    }

    const id = setInterval(() => {
      const next = calcTimeLeft(unlockDate);
      setTimeLeft(next);
      if (next.expired) {
        clearInterval(id);
        onExpiredRef.current?.();
      }
    }, 1_000);

    return () => clearInterval(id);
  }, [unlockDate]); // Re-initialise only if the target date itself changes

  if (timeLeft.expired) {
    return (
      <p className="countdown-expired" role="status">
        🔓 The capsule is now unlocked!
      </p>
    );
  }

  const units = [
    { label: 'Days',    value: timeLeft.days    },
    { label: 'Hours',   value: timeLeft.hours   },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <>
      <div className="countdown" role="timer" aria-live="off">
        {units.map(({ label, value }) => (
          <div key={label} className="cd-unit">
            <span className="cd-value">{String(value).padStart(2, '0')}</span>
            <span className="cd-label">{label}</span>
          </div>
        ))}
      </div>

      <style>{`
        .countdown {
          display: flex;
          gap: var(--sp-md);
          justify-content: center;
          flex-wrap: wrap;
        }
        .cd-unit {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: var(--color-bg-input);
          border: 1px solid var(--color-border);
          border-radius: var(--r-md);
          padding: var(--sp-md) var(--sp-lg);
          min-width: 78px;
        }
        .cd-value {
          font-size: 2.1rem;
          font-weight: 800;
          color: var(--color-accent);
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
          line-height: 1;
        }
        .cd-label {
          font-size: 0.68rem;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-top: 6px;
        }
        .countdown-expired {
          text-align: center;
          font-size: 1.05rem;
          color: var(--color-unlocked);
          font-weight: 600;
          animation: pulse 1.6s ease infinite;
        }
        @media (max-width: 480px) {
          .cd-unit  { min-width: 62px; padding: var(--sp-sm) var(--sp-md); }
          .cd-value { font-size: 1.7rem; }
        }
      `}</style>
    </>
  );
}

export default CountdownTimer;
