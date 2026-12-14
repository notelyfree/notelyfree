import { useCallback, useEffect, useState } from 'react';
import NotesApp from './components/NotesApp';
import UnlockTransition from './components/UnlockTransition';
import ArcadeApp from './components/ArcadeApp';

type AppMode = 'notes' | 'unlocking' | 'arcade';

function readSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem('notely.unlocked') === '1';
  } catch {
    return false;
  }
}

function readDevMode(): AppMode {
  if (!import.meta.env.DEV) return 'notes';
  return new URLSearchParams(window.location.search).get('qa') === 'arcade' ? 'arcade' : 'notes';
}

export default function App() {
  const [mode, setMode] = useState<AppMode>(readDevMode);
  const [hasUnlocked, setHasUnlocked] = useState(() => readSessionUnlocked() || readDevMode() === 'arcade');

  const unlock = useCallback(() => {
    try {
      window.sessionStorage.setItem('notely.unlocked', '1');
    } catch {
      // Session storage is optional; the portal still works without it.
    }
    setHasUnlocked(true);
    setMode('unlocking');
  }, []);

  const enterArcade = useCallback(() => {
    setMode('arcade');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const coverPortal = useCallback(() => {
    setMode('notes');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    document.title =
      mode === 'arcade'
        ? 'After Hours — Notely'
        : 'Notely — Notes, Flashcards & Study Tools';
    document.documentElement.dataset.mode = mode;
    const theme = document.querySelector('meta[name="theme-color"]');
    theme?.setAttribute('content', mode === 'arcade' ? '#07090d' : '#f4f0e7');
  }, [mode]);

  return (
    <>
      {mode === 'notes' && (
        <NotesApp
          onUnlock={unlock}
          onResume={hasUnlocked ? () => setMode('unlocking') : undefined}
          hasUnlocked={hasUnlocked}
        />
      )}
      {mode === 'unlocking' && <UnlockTransition onComplete={enterArcade} />}
      {mode === 'arcade' && <ArcadeApp onCover={coverPortal} />}
    </>
  );
}
