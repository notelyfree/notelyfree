import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  CircleHelp,
  Expand,
  LoaderCircle,
  Minimize2,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ExternalGame } from '../lib/externalGames';

interface ExternalGamePlayerProps {
  game: ExternalGame;
  onClose: () => void;
}

type PlayerStatus = 'loading' | 'ready' | 'unavailable';

const safeSandbox = 'allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-modals';

export default function ExternalGamePlayer({ game, onClose }: ExternalGamePlayerProps) {
  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!returnFocusRef.current) {
      returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    const arcade = playerRef.current?.closest('.arcade');
    const inactiveSiblings = arcade
      ? Array.from(arcade.children).filter((child) => !child.classList.contains('external-player'))
      : [];
    const previousAccessibilityState = inactiveSiblings.map((child) => ({
      child,
      ariaHidden: child.getAttribute('aria-hidden'),
      inert: child instanceof HTMLElement ? child.inert : false,
    }));

    inactiveSiblings.forEach((child) => {
      if (child instanceof HTMLElement) child.inert = true;
      child.setAttribute('aria-hidden', 'true');
    });

    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      previousAccessibilityState.forEach(({ child, ariaHidden, inert }) => {
        if (child instanceof HTMLElement) child.inert = inert;
        if (ariaHidden === null) child.removeAttribute('aria-hidden');
        else child.setAttribute('aria-hidden', ariaHidden);
      });
      if (returnFocusRef.current && document.contains(returnFocusRef.current)) {
        returnFocusRef.current.focus();
      }
    };
  }, []);

  useEffect(() => {
    const updateFullscreen = () => setIsFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  useEffect(() => {
    setStatus('loading');
    // Some cross-origin game hosts never dispatch a useful iframe load event after their own
    // nested redirects. Let the frame become interactive after a short grace period instead.
    const timeout = window.setTimeout(() => {
      setStatus((current) => (current === 'loading' ? 'ready' : current));
    }, 1400);
    return () => window.clearTimeout(timeout);
  }, [game.id, reloadKey]);

  const reload = () => {
    setStatus('loading');
    setReloadKey((current) => current + 1);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await playerRef.current?.requestFullscreen();
      }
    } catch {
      // Fullscreen can be unavailable inside an embedded preview. The player remains usable.
    }
  };

  return (
    <div className="external-player" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="external-player__backdrop" aria-hidden="true" />
      <div className="external-player__shell" ref={playerRef}>
        <header className="external-player__bar">
          <div className="external-player__identity">
            <span className="external-player__status-dot" style={{ '--accent': game.accent } as React.CSSProperties} />
            <div>
              <span>{game.provider}</span>
              <h2 id={titleId}>{game.title}</h2>
            </div>
          </div>

          <div className="external-player__controls">
            <button type="button" onClick={reload} aria-label={`Reload ${game.title}`} title="Reload game">
              <RotateCcw size={15} />
              <span>Reload</span>
            </button>
            <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
              {isFullscreen ? <Minimize2 size={15} /> : <Expand size={15} />}
              <span>{isFullscreen ? 'Window' : 'Fullscreen'}</span>
            </button>
            <button type="button" onClick={() => setStatus('unavailable')} aria-label="Show source recovery options" title="Having trouble loading this game?">
              <CircleHelp size={15} />
              <span>Help</span>
            </button>
            <button type="button" className="external-player__close" onClick={onClose} ref={closeButtonRef} aria-label="Close game player">
              <X size={17} />
              <span>Close</span>
            </button>
          </div>
        </header>

        <div className="external-player__stage">
          <iframe
            key={`${game.id}-${reloadKey}`}
            className="external-player__frame"
            src={game.url}
            title={`${game.title} game player`}
            sandbox={safeSandbox}
            allow="fullscreen; gamepad; autoplay"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('unavailable')}
          />

          {status === 'loading' && (
            <div className="external-player__loading" aria-live="polite">
              <LoaderCircle size={25} />
              <strong>Opening {game.title}…</strong>
              <span>The game stays inside Notely.</span>
            </div>
          )}

          {status === 'unavailable' && (
            <div className="external-player__fallback" role="status">
              <AlertTriangle size={27} />
              <h3>This source is not opening here.</h3>
              <p>
                Some publishers can change their embedding settings without warning. Try reloading, or pick another free game from the directory.
              </p>
              <div>
                <button type="button" className="external-player__retry" onClick={reload}>
                  <RotateCcw size={15} /> Try again
                </button>
                <button type="button" className="external-player__back" onClick={onClose}>
                  Back to directory
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="external-player__foot">
          <span><ShieldCheck size={13} /> Sandboxed source — it cannot navigate this tab away from Notely.</span>
          <span>Close returns you to the arcade.</span>
        </footer>
      </div>
    </div>
  );
}
