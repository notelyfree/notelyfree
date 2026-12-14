import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Trophy, Undo2 } from 'lucide-react';
import {
  canMove,
  createInitialGrid,
  hasWon,
  moveGrid,
  spawnTile,
  type Direction,
  type Grid,
} from '../lib/game2048';
import { useStoredState } from '../lib/storage';

type GameStatus = 'playing' | 'won' | 'over';

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
};

export default function Game2048() {
  const [grid, setGrid] = useState<Grid>(() => createInitialGrid());
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>('playing');
  const [keepPlaying, setKeepPlaying] = useState(false);
  const [history, setHistory] = useState<{ grid: Grid; score: number } | null>(null);
  const [best, setBest] = useStoredState('notely.2048.best', 0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const newGame = useCallback(() => {
    setGrid(createInitialGrid());
    setScore(0);
    setStatus('playing');
    setKeepPlaying(false);
    setHistory(null);
  }, []);

  const handleMove = useCallback(
    (direction: Direction) => {
      if (status === 'over') return;
      if (status === 'won' && !keepPlaying) return;

      const result = moveGrid(grid, direction);
      if (!result.moved) return;

      const next = spawnTile(result.grid);
      const nextScore = score + result.score;

      setHistory({ grid: grid.map((row) => [...row]), score });
      setGrid(next);
      setScore(nextScore);
      setBest((current) => Math.max(current, nextScore));

      if (hasWon(next) && !keepPlaying) {
        setStatus('won');
      } else if (!canMove(next)) {
        setStatus('over');
      }
    },
    [best, grid, keepPlaying, score, setBest, status],
  );

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      const direction = KEY_DIRECTIONS[event.key];
      if (!direction) return;
      event.preventDefault();
      handleMove(direction);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove]);

  const undo = () => {
    if (!history) return;
    setGrid(history.grid);
    setScore(history.score);
    setHistory(null);
    setStatus('playing');
    setKeepPlaying(false);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    swipeStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStart.current) return;
    const dx = event.clientX - swipeStart.current.x;
    const dy = event.clientY - swipeStart.current.y;
    swipeStart.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    handleMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  };

  return (
    <div className="game-2048">
      <div className="game-hud">
        <div className="hud-stat">
          <span>SCORE</span>
          <strong>{score.toString().padStart(5, '0')}</strong>
        </div>
        <div className="hud-stat hud-stat--best">
          <span><Trophy size={12} /> BEST</span>
          <strong>{best.toString().padStart(5, '0')}</strong>
        </div>
        <div className="hud-actions">
          <button type="button" className="stage-button stage-button--icon" onClick={undo} disabled={!history} aria-label="Undo last move">
            <Undo2 size={15} />
          </button>
          <button type="button" className="stage-button stage-button--icon" onClick={newGame} aria-label="New 2048 game">
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div
        className="board-2048"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        role="grid"
        aria-label="2048 board"
      >
        {grid.flatMap((row, rowIndex) =>
          row.map((value, columnIndex) => (
            <div
              className={`tile-2048 tile-2048--${value === 0 ? 'empty' : Math.min(value, 4096)}`}
              key={`${rowIndex}-${columnIndex}-${value}`}
              role="gridcell"
              aria-label={value === 0 ? 'Empty tile' : `Tile ${value}`}
            >
              {value || ''}
            </div>
          )),
        )}

        {status !== 'playing' && (
          <div className="game-overlay game-overlay--2048">
            <span className="game-eyebrow">{status === 'won' ? '2048 REACHED' : 'BOARD LOCKED'}</span>
            <h2>{status === 'won' ? 'You made room.' : 'No moves left.'}</h2>
            <p>
              {status === 'won'
                ? `You reached 2048 with ${score} points. Keep the board alive or start over.`
                : `The board is full. Your best this run was ${score} points.`}
            </p>
            <div className="overlay-actions">
              {status === 'won' && (
                <button
                  type="button"
                  className="stage-button stage-button--primary"
                  onClick={() => {
                    setKeepPlaying(true);
                    setStatus('playing');
                  }}
                >
                  Keep going
                </button>
              )}
              <button type="button" className="stage-button" onClick={newGame}>
                <RotateCcw size={15} /> New game
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="game-bottom-line">
        <p><span>HOW TO PLAY</span> Join matching tiles. Reach 2048. Keep one undo in your pocket.</p>
        <span className="keyboard-hint">↑ ↓ ← → / WASD</span>
      </div>
    </div>
  );
}
