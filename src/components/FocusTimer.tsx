import { useEffect, useState, type CSSProperties } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { formatTime } from '../lib/storage';

const FOCUS_SECONDS = 25 * 60;

export default function FocusTimer() {
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  const progress = 1 - secondsLeft / FOCUS_SECONDS;

  return (
    <section className="focus-card" aria-label="Focus timer">
      <div className="focus-card__head">
        <span className="eyebrow">
          <Timer size={14} aria-hidden="true" />
          Focus session
        </span>
        <span className="focus-card__status">{running ? 'RUNNING' : secondsLeft === 0 ? 'DONE' : 'READY'}</span>
      </div>

      <div
        className="focus-ring"
        style={{ '--focus-angle': `${progress * 360}deg` } as CSSProperties}
      >
        <div className="focus-ring__inner">
          <strong>{formatTime(secondsLeft)}</strong>
          <span>{secondsLeft === 0 ? 'Take a break' : 'Deep work'}</span>
        </div>
      </div>

      <div className="focus-card__actions">
        <button
          type="button"
          className="focus-start"
          onClick={() => {
            if (secondsLeft === 0) setSecondsLeft(FOCUS_SECONDS);
            setRunning((current) => !current);
          }}
        >
          {running ? <Pause size={15} /> : <Play size={15} />}
          {running ? 'Pause' : secondsLeft === 0 ? 'Again' : 'Start'}
        </button>
        <button
          type="button"
          className="icon-button icon-button--paper"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(FOCUS_SECONDS);
          }}
          aria-label="Reset focus timer"
          title="Reset timer"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      <p className="focus-card__hint">25 minutes. One tab. The rest can wait.</p>
    </section>
  );
}
