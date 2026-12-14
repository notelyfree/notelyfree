import { useEffect, useState } from 'react';
import { LockKeyhole } from 'lucide-react';

export default function UnlockTransition({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduceMotion ? 900 : 2200;
    const stepTimer = window.setInterval(() => setStep((current) => Math.min(current + 1, 2)), reduceMotion ? 260 : 620);
    const timer = window.setTimeout(onComplete, duration);

    return () => {
      window.clearInterval(stepTimer);
      window.clearTimeout(timer);
    };
  }, [onComplete]);

  const status = [
    'Checking study session…',
    'Decrypting after-hours access…',
    'The notes can wait.',
  ][step];

  return (
    <div className="unlock-screen" role="status" aria-live="polite">
      <div className="unlock-screen__scanlines" />
      <div className="unlock-screen__orb unlock-screen__orb--one" />
      <div className="unlock-screen__orb unlock-screen__orb--two" />

      <div className="unlock-content">
        <div className="unlock-badge">
          <LockKeyhole size={15} />
          <span>ACCESS GRANTED</span>
        </div>
        <h1>
          After hours
          <br />
          <em>is open.</em>
        </h1>
        <div className="unlock-rule">
          <span />
          <small>{String(step + 1).padStart(2, '0')} / 03</small>
        </div>
        <p className="unlock-status">{status}</p>
        <div className="unlock-progress">
          <span />
        </div>
        <p className="unlock-footnote">Local games only · No account · One tab</p>
      </div>
    </div>
  );
}
