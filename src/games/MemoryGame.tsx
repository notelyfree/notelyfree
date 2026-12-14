import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Timer, Trophy } from 'lucide-react';
import {
  buildDeck,
  memoryDifficulties,
  type MemoryCard,
  type MemoryDifficulty,
} from '../lib/memory';
import { formatTime, useStoredState } from '../lib/storage';

interface BestResult {
  moves: number;
  seconds: number;
}

function betterResult(next: BestResult, current: BestResult | null): boolean {
  if (!current) return true;
  if (next.moves !== current.moves) return next.moves < current.moves;
  return next.seconds < current.seconds;
}

export default function MemoryGame() {
  const [difficulty, setDifficulty] = useState<MemoryDifficulty>('easy');
  const [cards, setCards] = useState<MemoryCard[]>(() => buildDeck('easy'));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const timeoutRef = useRef<number | undefined>(undefined);
  const [bestByDifficulty, setBestByDifficulty] = useStoredState<
    Partial<Record<MemoryDifficulty, BestResult>>
  >('notely.memory.best', {});

  const config = memoryDifficulties[difficulty];
  const totalPairs = config.pairs;
  const complete = matched.size === totalPairs;
  const best = bestByDifficulty[difficulty] ?? null;

  const reset = useCallback(
    (nextDifficulty: MemoryDifficulty = difficulty) => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      setDifficulty(nextDifficulty);
      setCards(buildDeck(nextDifficulty));
      setFlipped([]);
      setMatched(new Set());
      setMoves(0);
      setSeconds(0);
      setRunning(false);
      setCelebrated(false);
    },
    [difficulty],
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!running || complete) return;
    const timer = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [complete, running]);

  useEffect(() => {
    if (!complete || celebrated) return;
    setRunning(false);
    setCelebrated(true);
    const result = { moves, seconds };
    if (betterResult(result, best)) {
      setBestByDifficulty((current) => ({ ...current, [difficulty]: result }));
    }
  }, [best, celebrated, complete, difficulty, moves, seconds, setBestByDifficulty]);

  const flipCard = (index: number) => {
    if (flipped.length >= 2 || flipped.includes(index) || matched.has(cards[index].pairIndex)) return;
    if (!running) setRunning(true);

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((current) => current + 1);
      const [first, second] = nextFlipped;
      if (cards[first].pairIndex === cards[second].pairIndex) {
        setMatched((current) => new Set(current).add(cards[first].pairIndex));
        window.setTimeout(() => setFlipped([]), 420);
      } else {
        timeoutRef.current = window.setTimeout(() => setFlipped([]), 850);
      }
    }
  };

  const bestLabel = useMemo(() => {
    if (!best) return 'No record yet';
    return `${best.moves} moves · ${formatTime(best.seconds)}`;
  }, [best]);

  return (
    <div className="memory-game">
      <div className="memory-toolbar">
        <div className="difficulty-tabs" role="tablist" aria-label="Memory difficulty">
          {(Object.keys(memoryDifficulties) as MemoryDifficulty[]).map((key) => (
            <button
              type="button"
              role="tab"
              aria-selected={difficulty === key}
              key={key}
              className={difficulty === key ? 'is-active' : ''}
              onClick={() => reset(key)}
            >
              {memoryDifficulties[key].label}
            </button>
          ))}
        </div>
        <button type="button" className="stage-button stage-button--icon" onClick={() => reset()} aria-label="Restart memory game">
          <RotateCcw size={15} />
        </button>
      </div>

      <div className="game-hud memory-hud">
        <div className="hud-stat">
          <span>MOVES</span>
          <strong>{moves.toString().padStart(3, '0')}</strong>
        </div>
        <div className="hud-stat">
          <span><Timer size={12} /> TIME</span>
          <strong>{formatTime(seconds)}</strong>
        </div>
        <div className="hud-stat">
          <span>PAIRS</span>
          <strong>{matched.size}/{totalPairs}</strong>
        </div>
        <div className="hud-stat hud-stat--best">
          <span><Trophy size={12} /> BEST</span>
          <strong className="hud-stat__text">{bestLabel}</strong>
        </div>
      </div>

      <div
        className="memory-board"
        style={{ '--memory-cols': config.columns } as React.CSSProperties}
        aria-label={`Memory board, ${config.label.toLowerCase()} difficulty`}
      >
        {cards.map((card, index) => {
          const isFlipped = flipped.includes(index) || matched.has(card.pairIndex);
          return (
            <button
              type="button"
              key={card.id}
              className={`memory-card${isFlipped ? ' is-flipped' : ''}${matched.has(card.pairIndex) ? ' is-matched' : ''}`}
              onClick={() => flipCard(index)}
              aria-label={isFlipped ? `Card showing ${card.symbol}` : 'Hidden memory card'}
            >
              <span className="memory-card__inner">
                <span className="memory-card__back"><span>?</span></span>
                <span className={`memory-card__front memory-card__front--${card.tone}`}>{card.symbol}</span>
              </span>
            </button>
          );
        })}
      </div>

      {complete && (
        <div className="memory-complete">
          <span className="game-eyebrow">SET COMPLETE</span>
          <h2>You found all {totalPairs} pairs.</h2>
          <p>{moves} moves · {formatTime(seconds)} · {difficulty} board</p>
          <button type="button" className="stage-button stage-button--primary" onClick={() => reset()}>
            <RotateCcw size={15} /> Shuffle again
          </button>
        </div>
      )}

      <p className="game-microcopy memory-microcopy">Flip two cards. A matched pair stays lit. The clock starts on your first flip.</p>
    </div>
  );
}
