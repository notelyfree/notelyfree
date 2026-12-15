import { useCallback, useEffect, useState } from 'react';
import NotesApp from './components/NotesApp';
import UnlockTransition from './components/UnlockTransition';
import ArcadeApp from './components/ArcadeApp';

type AppMode = 'notes' | 'unlocking' | 'arcade';

function readDevMode(): AppMode {
  if (!import.meta.env.DEV) return 'notes';
  return new URLSearchParams(window.location.search).get('qa') === 'arcade' ? 'arcade' : 'notes';
}

export default function App() {
  const [mode, setMode] = useState<AppMode>(readDevMode);

  const unlock = useCallback(() => {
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
        <NotesApp onUnlock={unlock} />
      )}
      {mode === 'unlocking' && <UnlockTransition onComplete={enterArcade} />}
      {mode === 'arcade' && <ArcadeApp onCover={coverPortal} />}
    </>
  );
}
