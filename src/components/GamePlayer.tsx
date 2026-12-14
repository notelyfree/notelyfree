import { lazy, Suspense } from 'react';
import { ArrowLeft, ArrowUpRight, EyeOff, HardDrive, Trophy } from 'lucide-react';
import type { OriginalGame } from '../lib/gameRegistry';
import SnakeGame from '../games/SnakeGame';
import Game2048 from '../games/Game2048';
import BreakoutGame from '../games/BreakoutGame';
import MemoryGame from '../games/MemoryGame';

const VoxelSandbox = lazy(() => import('../games/VoxelSandbox'));

interface GamePlayerProps {
  game: OriginalGame;
  onBack: () => void;
  onCover: () => void;
}

function LoadingGame() {
  return (
    <div className="game-loading">
      <span className="loader-pixel" />
      <p>Loading the block world…</p>
    </div>
  );
}

export default function GamePlayer({ game, onBack, onCover }: GamePlayerProps) {
  return (
    <div className={`game-player game-player--${game.accent}`}>
      <header className="player-header">
        <button type="button" className="player-back" onClick={onBack}>
          <ArrowLeft size={17} /> Arcade
        </button>
        <div className="player-heading">
          <span>{game.kicker} / {game.badge}</span>
          <h1>{game.title}</h1>
        </div>
        <button type="button" className="player-cover" onClick={onCover}>
          <EyeOff size={16} /> Cover
        </button>
      </header>

      <div className="player-layout">
        <main className="player-stage">
          <div className="stage-chrome">
            <span><i /> LOCAL SESSION</span>
            <span>NO SAVE REQUIRED</span>
          </div>
          <div className="stage-game">
            {game.id === 'snake' && <SnakeGame />}
            {game.id === '2048' && <Game2048 />}
            {game.id === 'breakout' && <BreakoutGame />}
            {game.id === 'memory' && <MemoryGame />}
            {game.id === 'voxel' && (
              <Suspense fallback={<LoadingGame />}>
                <VoxelSandbox />
              </Suspense>
            )}
          </div>
        </main>

        <aside className="player-side">
          <section className="player-info">
            <span className="eyebrow">The brief</span>
            <p>{game.description}</p>
          </section>

          <section className="player-info player-info--controls">
            <span className="eyebrow">Controls</span>
            <p>{game.controls}</p>
            <div className="control-note">
              <ArrowUpRight size={15} />
              <span>Click the stage first if keyboard controls feel quiet.</span>
            </div>
          </section>

          <section className="player-save-card">
            <span className="player-save-icon">
              <Trophy size={18} />
            </span>
            <div>
              <small>{game.bestLabel}</small>
              <strong>Kept on this device</strong>
            </div>
            <HardDrive size={16} />
          </section>

          <button type="button" className="player-all-games" onClick={onBack}>
            View all cabinets <ArrowUpRight size={15} />
          </button>

          <p className="player-privacy">
            Your score and creations stay in this browser. No account, no leaderboard, no upload.
          </p>
        </aside>
      </div>
    </div>
  );
}
