import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import { useStoredState } from '../lib/storage';

const WIDTH = 800;
const HEIGHT = 600;
const PADDLE_WIDTH = 124;
const PADDLE_HEIGHT = 14;
const PADDLE_Y = HEIGHT - 42;
const BALL_RADIUS = 9;

type Phase = 'ready' | 'playing' | 'paused' | 'levelClear' | 'over';

interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  color: string;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface BreakoutState {
  paddleX: number;
  ball: Ball;
  bricks: Brick[];
  lives: number;
  score: number;
  level: number;
  phase: Phase;
  keys: { left: boolean; right: boolean };
}

const BRICK_COLORS = ['#ff4aa2', '#ff9f43', '#c9ff4d', '#65e6ff', '#a58cff'];

function ballForPaddle(paddleX: number, level: number): Ball {
  const speed = 370 + level * 35;
  const angle = (Math.random() - 0.5) * 0.55;
  return {
    x: paddleX + PADDLE_WIDTH / 2,
    y: PADDLE_Y - BALL_RADIUS - 2,
    vx: Math.sin(angle) * speed,
    vy: -Math.cos(angle) * speed,
    radius: BALL_RADIUS,
  };
}

function createBricks(level: number): Brick[] {
  const pattern = ((level - 1) % 3) + 1;
  const columns = pattern === 3 ? 10 : 9;
  const rows = pattern === 1 ? 4 : 5;
  const gap = 8;
  const marginX = 58;
  const top = 74;
  const brickWidth = (WIDTH - marginX * 2 - gap * (columns - 1)) / columns;
  const brickHeight = 24;
  const bricks: Brick[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (pattern === 2 && row === 0 && (column === 0 || column === columns - 1)) continue;
      if (pattern === 3 && (row + column) % 3 === 0) continue;
      if (pattern === 1 && row === 3 && column % 4 === 1) continue;

      const offset = pattern === 2 ? row * 10 : 0;
      bricks.push({
        x: marginX + column * (brickWidth + gap) + offset,
        y: top + row * (brickHeight + gap),
        width: brickWidth,
        height: brickHeight,
        hp: pattern === 2 && row < 2 ? 2 : 1,
        color: BRICK_COLORS[(row + level) % BRICK_COLORS.length],
      });
    }
  }

  return bricks;
}

function initialBreakoutState(): BreakoutState {
  const paddleX = (WIDTH - PADDLE_WIDTH) / 2;
  return {
    paddleX,
    ball: ballForPaddle(paddleX, 1),
    bricks: createBricks(1),
    lives: 3,
    score: 0,
    level: 1,
    phase: 'ready',
    keys: { left: false, right: false },
  };
}

function circleRect(
  ball: Ball,
  rect: { x: number; y: number; width: number; height: number },
): boolean {
  const nearestX = Math.max(rect.x, Math.min(ball.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(ball.y, rect.y + rect.height));
  const dx = ball.x - nearestX;
  const dy = ball.y - nearestY;
  return dx * dx + dy * dy <= ball.radius * ball.radius;
}

function drawRoundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

export default function BreakoutGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<BreakoutState>(initialBreakoutState());
  const bestRef = useRef(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [best, setBest] = useStoredState('notely.breakout.best', 0);

  useEffect(() => {
    bestRef.current = best;
  }, [best]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const state = stateRef.current;

    const background = context.createLinearGradient(0, 0, 0, HEIGHT);
    background.addColorStop(0, '#080b12');
    background.addColorStop(0.58, '#0a0e16');
    background.addColorStop(1, '#090b0e');
    context.fillStyle = background;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.save();
    context.strokeStyle = 'rgba(101, 230, 255, 0.055)';
    context.lineWidth = 1;
    for (let x = 40; x < WIDTH; x += 40) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, HEIGHT);
      context.stroke();
    }
    for (let y = 40; y < HEIGHT; y += 40) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WIDTH, y);
      context.stroke();
    }

    const glow = context.createRadialGradient(WIDTH / 2, 0, 10, WIDTH / 2, 0, WIDTH * 0.75);
    glow.addColorStop(0, 'rgba(255, 74, 162, 0.1)');
    glow.addColorStop(1, 'rgba(255, 74, 162, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.restore();

    context.save();
    context.font = '600 11px "JetBrains Mono", monospace';
    context.fillStyle = 'rgba(255, 255, 255, 0.16)';
    context.fillText(`LEVEL ${String(state.level).padStart(2, '0')} / ${state.phase.toUpperCase()}`, 58, HEIGHT - 78);
    context.fillText('BREAKOUT // NO MERCY', WIDTH - 212, HEIGHT - 78);
    context.restore();

    state.bricks.forEach((brick) => {
      context.save();
      context.shadowColor = brick.color;
      context.shadowBlur = brick.hp > 1 ? 18 : 8;
      context.fillStyle = brick.hp > 1 ? '#f5f7ff' : brick.color;
      context.globalAlpha = brick.hp > 1 ? 0.88 : 0.9;
      drawRoundedRect(context, brick.x, brick.y, brick.width, brick.height, 4);
      context.fill();
      context.globalAlpha = 1;
      context.shadowBlur = 0;
      context.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      context.lineWidth = 1;
      drawRoundedRect(context, brick.x + 0.5, brick.y + 0.5, brick.width - 1, brick.height - 1, 4);
      context.stroke();
      context.restore();
    });

    context.save();
    context.shadowColor = '#65e6ff';
    context.shadowBlur = 22;
    const paddleGradient = context.createLinearGradient(state.paddleX, PADDLE_Y, state.paddleX + PADDLE_WIDTH, PADDLE_Y);
    paddleGradient.addColorStop(0, '#65e6ff');
    paddleGradient.addColorStop(0.55, '#d4fbff');
    paddleGradient.addColorStop(1, '#a58cff');
    context.fillStyle = paddleGradient;
    drawRoundedRect(context, state.paddleX, PADDLE_Y, PADDLE_WIDTH, PADDLE_HEIGHT, 7);
    context.fill();
    context.restore();

    context.save();
    context.shadowColor = '#c9ff4d';
    context.shadowBlur = 24;
    context.fillStyle = '#f3ffcf';
    context.beginPath();
    context.arc(state.ball.x, state.ball.y, state.ball.radius, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = 'rgba(201, 255, 77, 0.36)';
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(state.ball.x, state.ball.y, state.ball.radius + 7, 0, Math.PI * 2);
    context.stroke();
    context.restore();

    context.save();
    context.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    context.setLineDash([5, 9]);
    context.beginPath();
    context.moveTo(0, PADDLE_Y - 1);
    context.lineTo(WIDTH, PADDLE_Y - 1);
    context.stroke();
    context.restore();
  }, []);

  const syncHud = useCallback(() => {
    const state = stateRef.current;
    setScore(state.score);
    setLives(state.lives);
    setLevel(state.level);
    setPhase(state.phase);
  }, []);

  const newGame = useCallback(() => {
    stateRef.current = initialBreakoutState();
    syncHud();
  }, [syncHud]);

  const launch = useCallback(() => {
    const state = stateRef.current;
    if (state.phase === 'over') {
      newGame();
      return;
    }
    if (state.phase === 'ready' || state.phase === 'paused') {
      state.phase = 'playing';
      setPhase('playing');
    }
  }, [newGame]);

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

  const nextLevel = useCallback(() => {
    const state = stateRef.current;
    if (state.phase !== 'levelClear') return;
    if (state.level >= 3) {
      newGame();
      return;
    }
    state.level += 1;
    state.bricks = createBricks(state.level);
    state.paddleX = (WIDTH - PADDLE_WIDTH) / 2;
    state.ball = ballForPaddle(state.paddleX, state.level);
    state.phase = 'playing';
    syncHud();
  }, [newGame, syncHud]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let frame = 0;
    let last = performance.now();

    const loseLife = () => {
      const state = stateRef.current;
      state.lives -= 1;
      if (state.lives <= 0) {
        state.phase = 'over';
        if (state.score > bestRef.current) {
          bestRef.current = state.score;
          setBest(state.score);
        }
      } else {
        state.phase = 'ready';
        state.paddleX = (WIDTH - PADDLE_WIDTH) / 2;
        state.ball = ballForPaddle(state.paddleX, state.level);
      }
      syncHud();
    };

    const update = (delta: number) => {
      const state = stateRef.current;
      if (state.phase !== 'playing') return;

      if (state.keys.left) state.paddleX -= 640 * delta;
      if (state.keys.right) state.paddleX += 640 * delta;
      state.paddleX = Math.max(0, Math.min(WIDTH - PADDLE_WIDTH, state.paddleX));

      const previousX = state.ball.x;
      const previousY = state.ball.y;
      state.ball.x += state.ball.vx * delta;
      state.ball.y += state.ball.vy * delta;

      if (state.ball.x - state.ball.radius < 0) {
        state.ball.x = state.ball.radius;
        state.ball.vx = Math.abs(state.ball.vx);
      } else if (state.ball.x + state.ball.radius > WIDTH) {
        state.ball.x = WIDTH - state.ball.radius;
        state.ball.vx = -Math.abs(state.ball.vx);
      }

      if (state.ball.y - state.ball.radius < 0) {
        state.ball.y = state.ball.radius;
        state.ball.vy = Math.abs(state.ball.vy);
      }

      if (state.ball.y - state.ball.radius > HEIGHT) {
        loseLife();
        return;
      }

      const paddleRect = {
        x: state.paddleX,
        y: PADDLE_Y,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
      };

      if (state.ball.vy > 0 && circleRect(state.ball, paddleRect)) {
        const hitOffset = (state.ball.x - (state.paddleX + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2);
        const speed = Math.min(760, Math.hypot(state.ball.vx, state.ball.vy) * 1.018);
        const angle = hitOffset * 1.08;
        state.ball.y = PADDLE_Y - state.ball.radius - 1;
        state.ball.vx = Math.sin(angle) * speed;
        state.ball.vy = -Math.abs(Math.cos(angle) * speed);
      }

      for (let index = 0; index < state.bricks.length; index += 1) {
        const brick = state.bricks[index];
        if (!circleRect(state.ball, brick)) continue;

        if (previousY + state.ball.radius <= brick.y + 2) {
          state.ball.y = brick.y - state.ball.radius;
          state.ball.vy = -Math.abs(state.ball.vy);
        } else if (previousY - state.ball.radius >= brick.y + brick.height - 2) {
          state.ball.y = brick.y + brick.height + state.ball.radius;
          state.ball.vy = Math.abs(state.ball.vy);
        } else if (previousX + state.ball.radius <= brick.x + 2) {
          state.ball.x = brick.x - state.ball.radius;
          state.ball.vx = -Math.abs(state.ball.vx);
        } else if (previousX - state.ball.radius >= brick.x + brick.width - 2) {
          state.ball.x = brick.x + brick.width + state.ball.radius;
          state.ball.vx = Math.abs(state.ball.vx);
        } else {
          state.ball.vy *= -1;
        }

        brick.hp -= 1;
        state.score += 50 * state.level;
        if (brick.hp <= 0) state.bricks.splice(index, 1);
        if (state.score > bestRef.current) {
          bestRef.current = state.score;
          setBest(state.score);
        }
        setScore(state.score);
        break;
      }

      if (state.bricks.length === 0) {
        state.phase = 'levelClear';
        setPhase('levelClear');
        if (state.score > bestRef.current) {
          bestRef.current = state.score;
          setBest(state.score);
        }
      }
    };

    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.034);
      last = now;
      update(delta);
      draw();
      frame = window.requestAnimationFrame(loop);
    };

    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [draw, setBest, syncHud]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      const state = stateRef.current;

      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        state.keys.left = true;
        event.preventDefault();
      } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        state.keys.right = true;
        event.preventDefault();
      } else if (event.code === 'Space') {
        event.preventDefault();
        if (state.phase === 'playing') togglePause();
        else if (state.phase === 'levelClear') nextLevel();
        else launch();
      }
    };

    const onKeyUp = (event: globalThis.KeyboardEvent) => {
      const state = stateRef.current;
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') state.keys.left = false;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') state.keys.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [launch, nextLevel, togglePause]);

  const movePaddle = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * WIDTH;
    const state = stateRef.current;
    state.paddleX = Math.max(0, Math.min(WIDTH - PADDLE_WIDTH, x - PADDLE_WIDTH / 2));
    if (state.phase === 'ready') {
      state.ball.x = state.paddleX + PADDLE_WIDTH / 2;
    }
  };

  const overlayTitle =
    phase === 'levelClear'
      ? level >= 3
        ? 'All three circuits clear.'
        : `Level ${level} clear.`
      : phase === 'over'
        ? 'The wall won.'
        : phase === 'paused'
          ? 'Paused.'
          : 'Ball on deck.';

  const overlayCopy =
    phase === 'levelClear'
      ? level >= 3
        ? `You cleared the whole wall with ${score} points. Another circuit?`
        : 'The next pattern is a little less polite.'
      : phase === 'over'
        ? `You kept it alive for ${score} points. The bricks can be rebuilt.`
        : phase === 'paused'
          ? 'The ball will wait exactly where you left it.'
          : 'Move the paddle. The first ball launches when you say so.';

  return (
    <div className="breakout-game">
      <div className="game-hud">
        <div className="hud-stat">
          <span>SCORE</span>
          <strong>{score.toString().padStart(5, '0')}</strong>
        </div>
        <div className="hud-stat">
          <span>LIVES</span>
          <strong className="lives-value">
            {Array.from({ length: 3 }, (_, index) => (
              <i key={index} className={index < lives ? 'is-live' : ''} />
            ))}
          </strong>
        </div>
        <div className="hud-stat hud-stat--best">
          <span><Trophy size={12} /> BEST</span>
          <strong>{best.toString().padStart(5, '0')}</strong>
        </div>
        <div className="hud-actions">
          <button type="button" className="stage-button stage-button--icon" onClick={togglePause} disabled={phase === 'ready' || phase === 'over' || phase === 'levelClear'} aria-label={phase === 'paused' ? 'Resume Breakout' : 'Pause Breakout'}>
            {phase === 'paused' ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button type="button" className="stage-button stage-button--icon" onClick={newGame} aria-label="Restart Breakout">
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      <div className="breakout-board-wrap">
        <canvas
          ref={canvasRef}
          className="breakout-canvas"
          width={WIDTH}
          height={HEIGHT}
          aria-label="Breakout game board"
          onPointerMove={(event) => movePaddle(event.clientX)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            movePaddle(event.clientX);
          }}
        />
        {phase !== 'playing' && (
          <div className="game-overlay">
            <span className="game-eyebrow">
              {phase === 'levelClear' ? 'LEVEL COMPLETE' : phase === 'over' ? 'RUN COMPLETE' : phase === 'paused' ? 'PAUSED' : 'BREAKOUT / READY'}
            </span>
            <h2>{overlayTitle}</h2>
            <p>{overlayCopy}</p>
            {phase === 'levelClear' ? (
              <button type="button" className="stage-button stage-button--primary" onClick={nextLevel}>
                {level >= 3 ? <RotateCcw size={16} /> : <Play size={16} />}
                {level >= 3 ? 'Start another circuit' : `Play level ${level + 1}`}
              </button>
            ) : phase === 'over' ? (
              <button type="button" className="stage-button stage-button--primary" onClick={newGame}>
                <RotateCcw size={16} /> Rebuild the wall
              </button>
            ) : (
              <button type="button" className="stage-button stage-button--primary" onClick={launch}>
                <Play size={16} /> {phase === 'paused' ? 'Resume' : 'Launch ball'}
              </button>
            )}
            <small>Mouse / touch · arrows or A / D · space to pause</small>
          </div>
        )}
      </div>

      <p className="game-microcopy breakout-microcopy">Three lives. Three patterns. The paddle gets smaller if you think about it too hard.</p>
    </div>
  );
}
