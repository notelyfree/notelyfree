import type { OriginalGameId } from '../lib/gameRegistry';

function IsoCube({
  x,
  y,
  size,
  top,
  left,
  right,
}: {
  x: number;
  y: number;
  size: number;
  top: string;
  left: string;
  right: string;
}) {
  const half = size / 2;
  const width = size * 0.866;
  return (
    <g>
      <polygon
        points={`${x},${y - half} ${x + width},${y} ${x},${y + half} ${x - width},${y}`}
        fill={top}
      />
      <polygon
        points={`${x - width},${y} ${x},${y + half} ${x},${y + half + size * 0.68} ${x - width},${y + size * 0.18}`}
        fill={left}
      />
      <polygon
        points={`${x + width},${y} ${x},${y + half} ${x},${y + half + size * 0.68} ${x + width},${y + size * 0.18}`}
        fill={right}
      />
    </g>
  );
}

export function VoxelScene({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`voxel-scene${compact ? ' voxel-scene--compact' : ''}`}
      viewBox="0 0 520 370"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="voxel-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9ff4d" stopOpacity=".34" />
          <stop offset="100%" stopColor="#c9ff4d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="voxel-floor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#27361f" />
          <stop offset="100%" stopColor="#11190e" />
        </linearGradient>
      </defs>

      <ellipse cx="260" cy="220" rx="220" ry="145" fill="url(#voxel-glow)" />
      <ellipse cx="260" cy="282" rx="200" ry="58" fill="url(#voxel-floor)" />
      <path d="M80 270 260 190l180 80-180 83z" fill="none" stroke="#c9ff4d" strokeOpacity=".16" strokeDasharray="4 8" />
      <path d="M80 250 260 170l180 80M80 230 260 150l180 80" fill="none" stroke="#c9ff4d" strokeOpacity=".06" />

      <g className="voxel-stars" fill="#c9ff4d">
        <circle cx="78" cy="92" r="2" />
        <circle cx="430" cy="64" r="2.5" />
        <circle cx="450" cy="180" r="1.5" />
        <circle cx="116" cy="184" r="1.5" />
        <circle cx="342" cy="46" r="1.5" />
      </g>

      <g className="voxel-block voxel-block--one">
        <IsoCube x={244} y={292} size={78} top="#9ade73" left="#5c9d4c" right="#78bb5e" />
      </g>
      <g className="voxel-block voxel-block--two">
        <IsoCube x={298} y={258} size={64} top="#d4e89b" left="#8a6d45" right="#a78153" />
      </g>
      <g className="voxel-block voxel-block--three">
        <IsoCube x={210} y={248} size={58} top="#c9ff4d" left="#70a93b" right="#94d04e" />
      </g>
      <g className="voxel-block voxel-block--four">
        <IsoCube x={256} y={214} size={50} top="#d8efff" left="#82a9bd" right="#a7ccdc" />
      </g>
      <g className="voxel-block voxel-block--five">
        <IsoCube x={330} y={306} size={46} top="#e8d6a2" left="#b7985d" right="#ccb075" />
      </g>
      <g className="voxel-block voxel-block--six">
        <IsoCube x={175} y={316} size={38} top="#ffce4a" left="#b68530" right="#dfa943" />
      </g>

      <g className="voxel-cloud voxel-cloud--one" fill="#e9f3ee" opacity=".22">
        <rect x="90" y="104" width="78" height="18" rx="2" />
        <rect x="112" y="86" width="44" height="18" rx="2" />
      </g>
      <g className="voxel-cloud voxel-cloud--two" fill="#e9f3ee" opacity=".12">
        <rect x="360" y="138" width="64" height="14" rx="2" />
        <rect x="378" y="124" width="30" height="14" rx="2" />
      </g>

      <g className="voxel-cursor" stroke="#c9ff4d" strokeWidth="1.5" fill="none">
        <path d="M244 254v-20h20" />
        <path d="M430 276v16h-16" />
      </g>
    </svg>
  );
}

function SnakeCover() {
  return (
    <div className="cover-art cover-art--snake">
      <div className="cover-grid-lines" />
      <svg viewBox="0 0 320 200" aria-hidden="true">
        <polyline
          points="48,60 88,60 88,100 128,100 128,60 168,60 168,100 208,100 208,140 248,140"
          fill="none"
          stroke="#c9ff4d"
          strokeWidth="18"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity=".18"
        />
        <polyline
          points="48,60 88,60 88,100 128,100 128,60 168,60 168,100 208,100 208,140 248,140"
          fill="none"
          stroke="#c9ff4d"
          strokeWidth="12"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="48" cy="60" r="8" fill="#c9ff4d" />
        <circle cx="248" cy="140" r="6" fill="#07090d" />
        <circle cx="265" cy="55" r="11" fill="#ff4aa2" />
        <circle cx="265" cy="55" r="20" fill="none" stroke="#ff4aa2" strokeOpacity=".3" />
        <circle cx="58" cy="40" r="2" fill="#c9ff4d" opacity=".7" />
        <circle cx="278" cy="112" r="2" fill="#c9ff4d" opacity=".5" />
      </svg>
      <span className="cover-label">SERPENT PROTOCOL</span>
    </div>
  );
}

function NumbersCover() {
  const tiles = [2, 0, 4, 8, 0, 16, 2, 0, 8, 4, 32, 2, 0, 2, 8, 64];
  return (
    <div className="cover-art cover-art--2048">
      <div className="mini-2048">
        {tiles.map((tile, index) => (
          <span key={index} data-value={tile || undefined} className={tile ? `mini-tile mini-tile--${Math.min(tile, 64)}` : 'mini-tile'}>
            {tile || ''}
          </span>
        ))}
      </div>
      <span className="cover-label">MAKE ROOM</span>
      <span className="cover-corner">4 × 4</span>
    </div>
  );
}

function BreakoutCover() {
  const bricks = [
    '#ff4aa2', '#ff4aa2', '#ff4aa2', '#ff4aa2', '#ff4aa2',
    '#ff9f43', '#ff9f43', '#ff9f43', '#ff9f43',
    '#c9ff4d', '#c9ff4d', '#c9ff4d',
    '#65e6ff', '#65e6ff',
  ];
  return (
    <div className="cover-art cover-art--breakout">
      <div className="mini-bricks">
        {bricks.map((color, index) => (
          <span key={index} style={{ background: color }} />
        ))}
      </div>
      <span className="mini-ball" />
      <span className="mini-paddle" />
      <span className="cover-label">WALL / BALL / REPEAT</span>
    </div>
  );
}

function MemoryCover() {
  return (
    <div className="cover-art cover-art--memory">
      <div className="memory-fan">
        <span className="memory-mini memory-mini--back">?</span>
        <span className="memory-mini memory-mini--one">✦</span>
        <span className="memory-mini memory-mini--two">◆</span>
      </div>
      <span className="cover-label">HOLD THE SHAPE</span>
    </div>
  );
}

export default function GameCover({ id }: { id: OriginalGameId }) {
  if (id === 'snake') return <SnakeCover />;
  if (id === '2048') return <NumbersCover />;
  if (id === 'breakout') return <BreakoutCover />;
  if (id === 'memory') return <MemoryCover />;
  return (
    <div className="cover-art cover-art--voxel">
      <VoxelScene compact />
      <span className="cover-label">BLOCKWORLD / SAVE 01</span>
    </div>
  );
}
