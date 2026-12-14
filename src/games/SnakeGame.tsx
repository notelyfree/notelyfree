import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { useStoredState } from '../lib/storage';

type Point = { x: number; y: number };
type Phase = 'ready' | 'playing' | 'paused' | 'over';

const COLS = 22;
const ROWS = 22;
const START_STEP = 140;
const MIN_STEP = 72;

interface SnakeState {
  snake: Point[];
  direction: Point;
  nextDirection: Point;
  food: Point;
  score: number;
  stepMs: number;
  accumulator: number;
  phase: Phase;
}

function initialSnake(): Point[] {
  return [
    { x: 11, y: 11 },
    { x: 10, y: 11 },
    { x: 9, y: 11 },
    { x: 8, y: 11 },
  ];
}

function newFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((point) => `${point.x},${point.y}`));
  const open: Point[] = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (!occupied.has(`${x},${y}`)) open.push({ x, y });
    }
  }
  return open[Math.floor(Math.random() * open.length)] ?? { x: 0, y: 0 };
}

function freshState(): SnakeState {
  const snake = initialSnake();
  return {
    snake,
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    food: newFood(snake),
    score: 0,
    stepMs: START_STEP,
    accumulator: 0,
    phase: 'ready',
  };
}

const DIRECTION_MAP: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  w: { x: 0, y: -1 },
  W: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  s: { x: 0, y: 1 },
  S: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  a: { x: -1, y: 0 },
  A: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  d: { x: 1, y: 0 },
  D: { x: 1, y: 0 },
};

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<SnakeState>(freshState());
  const bestRef = useRef(0);
  const swipeStart = useRef<Point | null>(null);
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [best, setBest] = useStoredState('notely.snake.best', 0);

  useEffect(() => {
    bestRef.current = best;
  }, [best]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const cell = Math.min(width / COLS, height / ROWS);
    const offsetX = (width - cell * COLS) / 2;
    const offsetY = (height - cell * ROWS) / 2;
    const state = stateRef.current;

    context.clearRect(0, 0, width, height);
    context.fillStyle = '#080b10';
    context.fillRect(0, 0, width, height);

    const gradient = context.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width * 0.8);
    gradient.addColorStop(0, 'rgba(201, 255, 77, 0.055)');
    gradient.addColorStop(1, 'rgba(201, 255, 77, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.strokeStyle = 'rgba(201, 255, 77, 0.055)';
    context.lineWidth = 1;
    for (let x = 0; x <= COLS; x += 1) {
      context.beginPath();
      context.moveTo(offsetX + x * cell, offsetY);
      context.lineTo(offsetX + x * cell, offsetY + ROWS * cell);
      context.stroke();
    }
    for (let y = 0; y <= ROWS; y += 1) {
      context.beginPath();
      context.moveTo(offsetX, offsetY + y * cell);
      context.lineTo(offsetX + COLS * cell, offsetY + y * cell);
      context.stroke();
    }

    const foodX = offsetX + state.food.x * cell + cell / 2;
    const foodY = offsetY + state.food.y * cell + cell / 2;
    context.save();
    context.shadowColor = '#ff4aa2';
    context.shadowBlur = cell * 1.2;
    context.fillStyle = '#ff4aa2';
    context.beginPath();
    context.arc(foodX, foodY, cell * 0.3, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = 'rgba(255, 74, 162, 0.35)';
    context.lineWidth = 1;
    context.beginPath();
    context.arc(foodX, foodY, cell * 0.42, 0, Math.PI * 2);
    context.stroke();
    context.restore();

    state.snake.forEach((segment, index) => {
      const x = offsetX + segment.x * cell + cell * 0.12;
      const y = offsetY + segment.y * cell + cell * 0.12;
      const size = cell * 0.76;
      const fade = 1 - index / (state.snake.length * 1.8);
      context.fillStyle = index === 0 ? '#d7ff7b' : `rgba(201, 255, 77, ${Math.max(0.25, fade)})`;
      context.beginPath();
      context.roundRect(x, y, size, size, Math.max(3, cell * 0.16));
      context.fill();

      if (index === 0) {
        const eyeSize = Math.max(2, cell * 0.09);
        const eyeOffset = cell * 0.25;
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const direction = state.direction;
        context.fillStyle = '#07090d';
        const perpX = direction.y;
        const perpY = direction.x;
        [1, -1].forEach((side) => {
          context.beginPath();
          context.arc(
            centerX + direction.x * eyeOffset + perpX * side * eyeOffset,
            centerY + direction.y * eyeOffset + perpY * side * eyeOffset,
            eyeSize,
            0,
            Math.PI * 2,
          );
          context.fill();
        });
      }
    });
  }, []);

  const endGame = useCallback(() => {
    const state = stateRef.current;
    state.phase = 'over';
    setPhase('over');
    if (state.score > bestRef.current) {
      bestRef.current = state.score;
      setBest(state.score);
    }
  }, [setBest]);

  const step = useCallback(() => {
    const state = stateRef.current;
    state.direction = state.nextDirection;
    const head = state.snake[0];
    const nextHead = { x: head.x + state.direction.x, y: head.y + state.direction.y };

    const hitWall = nextHead.x < 0 || nextHead.x >= COLS || nextHead.y < 0 || nextHead.y >= ROWS;
    const hitBody = state.snake.some(
      (segment, index) => index < state.snake.length - 1 && segment.x === nextHead.x && segment.y === nextHead.y,
    );
    if (hitWall || hitBody) {
      endGame();
      return;
    }

    const ate = nextHead.x === state.food.x && nextHead.y === state.food.y;
    state.snake = [nextHead, ...state.snake];
    if (ate) {
      state.score += 10;
      state.stepMs = Math.max(MIN_STEP, START_STEP - Math.floor(state.score / 40) * 8);
      state.food = newFood(state.snake);
      setScore(state.score);
      setLevel(1 + Math.floor(state.score / 50));
    } else {
      state.snake.pop();
    }
  }, [endGame]);

  const startOrResume = useCallback(() => {
    const state = stateRef.current;
    if (state.phase === 'over') {
      stateRef.current = freshState();
      stateRef.current.phase = 'playing';
      setScore(0);
      setLevel(1);
      setPhase('playing');
      return;
    }
    if (state.phase === 'ready' || state.phase === 'paused') {
      state.phase = 'playing';
      setPhase('playing');
    }
  }, []);

  const togglePause = useCallback(() => {
    const state = stateRef.current;
    if (state.phase === 'playing') {
      state.phase = 'paused';
      setPhase('paused');
    } else if (state.phase === 'paused') {
      state.phase = 'playing';
      setPhase('playing');
    }
  }, []);

  const reset = useCallback(() => {
    stateRef.current = freshState();
    setScore(0);
    setLevel(1);
    setPhase('ready');
  }, []);

  const setDirection = useCallback((next: Point) => {
    const state = stateRef.current;
    if (state.phase === 'over') return;
    if (state.phase === 'ready') {
      state.phase = 'playing';
      setPhase('playing');
    }
    if (next.x === -state.direction.x && next.y === -state.direction.y) return;
    state.nextDirection = next;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const context = canvas.getContext('2d');
      context?.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const loop = (now: number) => {
      const delta = Math.min(now - last, 60);
      last = now;
      const state = stateRef.current;
      if (state.phase === 'playing') {
        state.accumulator += delta;
        while (state.accumulator >= state.stepMs) {
          state.accumulator -= state.stepMs;
          step();
        }
      } else {
        state.accumulator = 0;
      }
      draw();
      frame = window.requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = window.requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [draw, step]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;

      const direction = DIRECTION_MAP[event.key];
      if (direction) {
        event.preventDefault();
        setDirection(direction);
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        if (stateRef.current.phase === 'ready' || stateRef.current.phase === 'over') startOrResume();
        else togglePause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setDirection, startOrResume, togglePause]);

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    swipeStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!swipeStart.current) return;
    const dx = event.clientX - swipeStart.current.x;
    const dy = event.clientY - swipeStart.current.y;
    swipeStart.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) setDirection({ x: dx > 0 ? 1 : -1, y: 0 });
    else setDirection({ x: 0, y: dy > 0 ? 1 : -1 });
  };

  const overlayTitle =
    phase === 'ready' ? 'Ready when you are.' : phase === 'paused' ? 'Paused.' : phase === 'over' ? 'That was a good run.' : '';
  const overlayCopy =
    phase === 'ready'
      ? 'Eat the pink light. Keep the walls at arm’s length.'
      : phase === 'paused'
        ? 'The grid will wait. It is very patient.'
        : phase === 'over'
          ? `You scored ${score} and reached level ${level}.`
          : '';

  return (
    <div className="snake-game">
      <div className="game-hud">
        <div className="hud-stat">
          <span>SCORE</span>
          <strong>{score.toString().padStart(4, '0')}</strong>
        </div>
        <div className="hud-stat">
          <span>LEVEL</span>
          <strong>{level.toString().padStart(2, '0')}</strong>
        </div>
        <div className="hud-stat hud-stat--best">
          <span><Trophy size={12} /> BEST</span>
          <strong>{best.toString().padStart(4, '0')}</strong>
        </div>
        <div className="hud-actions">
          <button type="button" className="stage-button stage-button--icon" onClick={togglePause} disabled={phase === 'ready' || phase === 'over'} aria-label={phase === 'paused' ? 'Resume game' : 'Pause game'}>
            {phase === 'paused' ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button type="button" className="stage-button stage-button--icon" onClick={reset} aria-label="Reset game">
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className="snake-board-wrap">
        <canvas
          ref={canvasRef}
          className="snake-canvas"
          aria-label="Snake game board"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        />
        {phase !== 'playing' && (
          <div className="game-overlay">
            <span className="game-eyebrow">{phase === 'over' ? 'RUN COMPLETE' : phase === 'paused' ? 'PAUSED' : 'SNAKE / 01'}</span>
            <h2>{overlayTitle}</h2>
            <p>{overlayCopy}</p>
            <button type="button" className="stage-button stage-button--primary" onClick={startOrResume}>
              {phase === 'over' ? <RotateCcw size={16} /> : <Play size={16} />}
              {phase === 'over' ? 'Run it again' : phase === 'paused' ? 'Resume' : 'Start game'}
            </button>
            <small>Arrows / WASD · swipe on the board</small>
          </div>
        )}
      </div>

      <div className="snake-controls">
        <div className="dpad" aria-label="Snake touch controls">
          <button type="button" onClick={() => setDirection({ x: 0, y: -1 })} aria-label="Move up"><ArrowUp size={18} /></button>
          <button type="button" onClick={() => setDirection({ x: -1, y: 0 })} aria-label="Move left"><ArrowLeft size={18} /></button>
          <button type="button" onClick={startOrResume} aria-label={phase === 'playing' ? 'Pause game' : 'Start game'}>
            {phase === 'playing' ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button type="button" onClick={() => setDirection({ x: 1, y: 0 })} aria-label="Move right"><ArrowRight size={18} /></button>
          <button type="button" onClick={() => setDirection({ x: 0, y: 1 })} aria-label="Move down"><ArrowDown size={18} /></button>
        </div>
        <p className="game-microcopy">A wall is a wall. A swipe is a swipe. The pink dot is dinner.</p>
      </div>
    </div>
  );
}
