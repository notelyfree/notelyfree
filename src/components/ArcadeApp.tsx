import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  ChevronDown,
  CircleDot,
  EyeOff,
  Gamepad2,
  Globe2,
  Grid3X3,
  Menu,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import Logo from './Logo';
import GameCover, { VoxelScene } from './GameCover';
import GamePlayer from './GamePlayer';
import ExternalGamePlayer from './ExternalGamePlayer';
import AmbientNoiseToggle from './AmbientNoiseToggle';
import {
  originalGames,
  getOriginalGame,
  type OriginalGame,
  type OriginalGameId,
} from '../lib/gameRegistry';
import {
  externalCategories,
  externalGames,
  type ExternalCategory,
  type ExternalGame,
} from '../lib/externalGames';
import { useStoredState } from '../lib/storage';

type ArcadeFilter = 'all' | 'originals' | 'minecraft' | 'free';
type ExternalFilter = 'All' | ExternalCategory;

interface ArcadeAppProps {
  onCover: () => void;
}

function readDevGame(): OriginalGameId | null {
  if (!import.meta.env.DEV) return null;
  const requested = new URLSearchParams(window.location.search).get('game');
  return originalGames.some((game) => game.id === requested) ? (requested as OriginalGameId) : null;
}

function ExternalCard({
  game,
  compact = false,
  onOpen,
}: {
  game: ExternalGame;
  compact?: boolean;
  onOpen: (game: ExternalGame) => void;
}) {
  return (
    <button
      type="button"
      className={`external-card${compact ? ' external-card--compact' : ''}`}
      onClick={() => onOpen(game)}
      aria-label={`Play ${game.title} inside Notely`}
      style={{ '--accent': game.accent } as React.CSSProperties}
    >
      <span className="external-card__glow" />
      <span className="external-card__top">
        <span className="external-card__provider">
          <i />
          {game.provider}
        </span>
        <Gamepad2 size={16} />
      </span>
      <h3>{game.title}</h3>
      <p>{game.description}</p>
      <span className="external-card__foot">
        <span>{game.tags.slice(0, 2).map((tag) => `#${tag.replace(/\s+/g, '')}`).join(' ')}</span>
        <span>PLAY HERE</span>
      </span>
    </button>
  );
}

function OriginalCard({ game, onOpen }: { game: OriginalGame; onOpen: (id: OriginalGameId) => void }) {
  return (
    <button
      type="button"
      className={`game-cabinet game-cabinet--${game.accent}`}
      onClick={() => onOpen(game.id)}
    >
      <div className="game-cabinet__cover">
        <GameCover id={game.id} />
        <span className="game-cabinet__play">
          <span>
            <Gamepad2 size={16} /> Play now
          </span>
        </span>
      </div>
      <div className="game-cabinet__body">
        <div className="game-cabinet__kicker">
          <span>{game.kicker}</span>
          <span className="original-badge">{game.badge}</span>
        </div>
        <h3>{game.title}</h3>
        <p>{game.description}</p>
        <div className="game-cabinet__foot">
          <span>{game.category} / {game.duration}</span>
          <ArrowUpRight size={16} />
        </div>
      </div>
    </button>
  );
}

export default function ArcadeApp({ onCover }: ArcadeAppProps) {
  const [activeGameId, setActiveGameId] = useState<OriginalGameId | null>(readDevGame);
  const [activeExternalGame, setActiveExternalGame] = useState<ExternalGame | null>(null);
  const [filter, setFilter] = useState<ArcadeFilter>('all');
  const [externalFilter, setExternalFilter] = useState<ExternalFilter>('All');
  const [query, setQuery] = useState('');
  const [railOpen, setRailOpen] = useState(false);
  const [recent, setRecent] = useStoredState<OriginalGameId[]>('notely.recent', []);

  const activeGame = activeGameId ? getOriginalGame(activeGameId) : undefined;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (activeExternalGame) {
        event.preventDefault();
        setActiveExternalGame(null);
        return;
      }
      onCover();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeExternalGame, onCover]);

  const normalizedQuery = query.trim().toLowerCase();
  const searchMatches = (text: string) => !normalizedQuery || text.toLowerCase().includes(normalizedQuery);

  const filteredOriginals = useMemo(() => {
    return originalGames.filter((game) => {
      if (filter === 'minecraft' && game.id !== 'voxel') return false;
      if (filter === 'free') return false;
      return searchMatches(`${game.title} ${game.description} ${game.category}`);
    });
  }, [filter, normalizedQuery]);

  const filteredExternal = useMemo(() => {
    return externalGames.filter((game) => {
      if (filter === 'originals') return false;
      if (filter === 'minecraft' && game.category !== 'Minecraft') return false;
      if (externalFilter !== 'All' && game.category !== externalFilter) return false;
      return searchMatches(`${game.title} ${game.description} ${game.provider} ${game.tags.join(' ')}`);
    });
  }, [externalFilter, filter, normalizedQuery]);

  const minecraftLinks = externalGames.filter((game) => game.category === 'Minecraft');
  const minecraftFeature = minecraftLinks.find((game) => game.id === 'minecraft-classic');
  const minecraftSide = minecraftLinks.filter((game) => game.id !== 'minecraft-classic');
  const driveMadFeature = externalGames.find((game) => game.id === 'drive-mad');
  const recentGames = recent
    .map((id) => getOriginalGame(id))
    .filter((game): game is OriginalGame => Boolean(game))
    .slice(0, 5);

  const openGame = (id: OriginalGameId) => {
    setRecent((current) => [id, ...current.filter((gameId) => gameId !== id)].slice(0, 6));
    setActiveGameId(id);
    setRailOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openExternalGame = (game: ExternalGame) => {
    setActiveExternalGame(game);
    setRailOpen(false);
  };

  const chooseFilter = (next: ArcadeFilter) => {
    setFilter(next);
    setExternalFilter('All');
    setRailOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const browseFreeGames = () => {
    chooseFilter('free');
    window.setTimeout(() => document.getElementById('free')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  if (activeGame) {
    return <GamePlayer game={activeGame} onBack={() => setActiveGameId(null)} onCover={onCover} />;
  }

  return (
    <div className="arcade">
      <div className="arcade-noise" aria-hidden="true" />
      <div className="arcade-grid" aria-hidden="true" />

      <aside className={`arcade-rail${railOpen ? ' is-open' : ''}`}>
        <div className="arcade-rail__brand">
          <Logo variant="night" />
          <span>AFTER HOURS</span>
        </div>

        <div className="rail-close-row">
          <span>Navigate</span>
          <button type="button" className="rail-close" onClick={() => setRailOpen(false)} aria-label="Close navigation">
            <X size={17} />
          </button>
        </div>

        <nav className="arcade-nav" aria-label="Arcade navigation">
          <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => chooseFilter('all')}>
            <Grid3X3 size={17} />
            <span>All games</span>
            <small>01</small>
          </button>
          <button type="button" className={filter === 'originals' ? 'is-active' : ''} onClick={() => chooseFilter('originals')}>
            <Gamepad2 size={17} />
            <span>Made here</span>
            <small>02</small>
          </button>
          <button type="button" className={filter === 'minecraft' ? 'is-active' : ''} onClick={() => chooseFilter('minecraft')}>
            <Boxes size={17} />
            <span>Block dept.</span>
            <small>03</small>
          </button>
          <button type="button" className={filter === 'free' ? 'is-active' : ''} onClick={() => chooseFilter('free')}>
            <Globe2 size={17} />
            <span>Free web</span>
            <small>04</small>
          </button>
        </nav>

        <div className="rail-label">Recently played</div>
        <div className="rail-recent">
          {recentGames.length > 0 ? (
            recentGames.map((game) => (
              <button type="button" key={game.id} onClick={() => openGame(game.id)}>
                <span className={`rail-recent__dot rail-recent__dot--${game.accent}`} />
                <span>{game.title}</span>
                <ArrowUpRight size={13} />
              </button>
            ))
          ) : (
            <p>Nothing yet. Pick a cabinet.</p>
          )}
        </div>

        <div className="rail-spacer" />

        <div className="local-mode">
          <span className="local-mode__dot" />
          <div>
            <strong>Local mode</strong>
            <small>No account. No upload.</small>
          </div>
        </div>

        <button type="button" className="rail-cover" onClick={onCover}>
          <EyeOff size={16} />
          <span>Cover portal</span>
          <kbd>ESC</kbd>
        </button>

        <div className="rail-footer">
          <span>NOTELY / AFTER HOURS</span>
          <span>V.1.0</span>
        </div>
      </aside>

      {railOpen && <button type="button" className="arcade-scrim" aria-label="Close navigation" onClick={() => setRailOpen(false)} />}

      <main className="arcade-main">
        <header className="arcade-topbar">
          <button type="button" className="arcade-menu" onClick={() => setRailOpen(true)} aria-label="Open arcade navigation">
            <Menu size={20} />
          </button>

          <div className="arcade-mobile-brand">
            <Logo variant="night" compact />
            <span>AFTER HOURS</span>
          </div>

          <label className="arcade-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a game or a way to waste ten minutes…"
              aria-label="Search arcade games"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear game search">
                <X size={14} />
              </button>
            )}
          </label>

          <div className="topbar-right">
            <span className="session-pill">
              <i />
              AFTER HOURS
            </span>
            <AmbientNoiseToggle />
            <button type="button" className="topbar-cover" onClick={onCover}>
              <EyeOff size={15} /> <span>Cover</span>
            </button>
          </div>
        </header>

        <div className="arcade-content">
          {(filter === 'all' || filter === 'minecraft') && (
            <section className="arcade-hero">
              <div className="hero-copy">
                <div className="hero-kicker">
                  <span className="hero-kicker__dot" />
                  SESSION 01 / THE NOTES CAN WAIT
                </div>
                <h1>
                  Stay a little
                  <br />
                  <em>longer.</em>
                </h1>
                <p>
                  A free browser-game directory pulled from across the internet. Stay in this tab, take a break, then cover it again.
                </p>
                <div className="hero-actions">
                  <button type="button" className="hero-primary" onClick={() => driveMadFeature && openExternalGame(driveMadFeature)}>
                    Play Drive Mad <ArrowRight size={17} />
                  </button>
                  <button type="button" className="hero-secondary" onClick={browseFreeGames}>
                    Browse free games <ArrowRight size={16} />
                  </button>
                </div>
                <div className="hero-stats">
                  <span><strong>{externalGames.length.toString().padStart(2, '0')}</strong> free games</span>
                  <span><strong>{externalCategories.length}</strong> shelves</span>
                  <span><strong>00</strong> accounts</span>
                </div>
              </div>

              <div className="hero-visual">
                <VoxelScene />
                <span className="hero-visual__tag hero-visual__tag--top">BLOCKWORLD / LIVE</span>
                <span className="hero-visual__tag hero-visual__tag--bottom">BUILD / ERASE / REPEAT</span>
                <span className="hero-visual__cross hero-visual__cross--one">+</span>
                <span className="hero-visual__cross hero-visual__cross--two">+</span>
              </div>

              <span className="hero-stamp">
                <Sparkles size={15} /> QUIETLY OPEN
              </span>
            </section>
          )}

          {filter === 'all' && recentGames.length > 0 && (
            <section className="arcade-section recent-section">
              <div className="section-heading section-heading--row">
                <div>
                  <span className="section-kicker">// jump back in</span>
                  <h2>Pick up where you left off</h2>
                </div>
                <button type="button" className="text-button" onClick={() => setRecent([])}>
                  Clear shelf <X size={14} />
                </button>
              </div>
              <div className="recent-shelf">
                {recentGames.map((game) => (
                  <button type="button" key={game.id} className={`recent-card recent-card--${game.accent}`} onClick={() => openGame(game.id)}>
                    <span className="recent-card__thumb"><GameCover id={game.id} /></span>
                    <span className="recent-card__copy">
                      <small>{game.kicker}</small>
                      <strong>{game.title}</strong>
                    </span>
                    <span className="recent-card__arrow"><ArrowRight size={15} /></span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {filteredOriginals.length > 0 && filter !== 'free' && (
            <section className="arcade-section" id="originals">
              <div className="section-heading">
                <div className="section-heading__index">01</div>
                <div>
                  <span className="section-kicker">// built for this tab</span>
                  <h2>{filter === 'minecraft' ? 'Build something small' : 'Made here'}</h2>
                  <p>No installs. No sign-in. Personal bests stay in this browser.</p>
                </div>
                <span className="section-count">{filteredOriginals.length.toString().padStart(2, '0')} cabinets</span>
              </div>
              <div className="cabinet-grid">
                {filteredOriginals.map((game) => (
                  <OriginalCard key={game.id} game={game} onOpen={openGame} />
                ))}
              </div>
            </section>
          )}

          {(filter === 'all' || filter === 'minecraft') && (
            <section className="arcade-section minecraft-section" id="minecraft">
              <div className="section-heading">
                <div className="section-heading__index">02</div>
                <div>
                  <span className="section-kicker">// the block department</span>
                  <h2>Blocks, officially.</h2>
                  <p>The free browser original, plus two places to build with strangers.</p>
                </div>
              </div>

              <div className="minecraft-layout">
                {minecraftFeature && (
                  <button
                    type="button"
                    className="minecraft-feature"
                    onClick={() => openExternalGame(minecraftFeature)}
                    aria-label="Play Minecraft Classic inside Notely"
                  >
                    <div className="minecraft-feature__art">
                      <div className="mc-sky-grid" />
                      <div className="mc-sun" />
                      <div className="mc-cloud mc-cloud--one" />
                      <div className="mc-cloud mc-cloud--two" />
                      <div className="mc-island">
                        <span className="mc-block mc-block--grass" />
                        <span className="mc-block mc-block--dirt" />
                        <span className="mc-block mc-block--stone" />
                        <span className="mc-tree mc-tree--trunk" />
                        <span className="mc-tree mc-tree--leaves mc-tree--leaves-a" />
                        <span className="mc-tree mc-tree--leaves mc-tree--leaves-b" />
                        <span className="mc-tree mc-tree--leaves mc-tree--leaves-c" />
                        <span className="mc-block mc-block--lime" />
                      </div>
                      <span className="mc-art-label">MOJANG / BROWSER EDITION</span>
                    </div>
                    <div className="minecraft-feature__copy">
                      <span className="feature-badge"><Boxes size={14} /> OFFICIAL + FREE</span>
                      <h3>Minecraft Classic</h3>
                      <p>
                        The original sandbox in a browser tab. Place blocks, dig around, and remember why you lost an afternoon.
                      </p>
                      <span className="minecraft-cta">
                        Play inside Notely <ArrowRight size={16} />
                      </span>
                      <small>Free browser original. Source owned by Mojang / Microsoft.</small>
                    </div>
                  </button>
                )}

                <div className="minecraft-side">
                  <div className="minecraft-side__heading">
                    <span className="eyebrow">More blocky places</span>
                    <span>{minecraftSide.length} games</span>
                  </div>
                  {minecraftSide.map((game) => (
                    <ExternalCard key={game.id} game={game} compact onOpen={openExternalGame} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {filteredExternal.length > 0 && filter !== 'originals' && (
            <section className="arcade-section directory-section" id="free">
              <div className="section-heading">
                <div className="section-heading__index">03</div>
                <div>
                  <span className="section-kicker">// the outside world</span>
                  <h2>Free web, one tab.</h2>
                  <p>Free browser games from across the web. Sources stay with their publishers; the protected player keeps the session here.</p>
                </div>
                <span className="section-count">{filteredExternal.length.toString().padStart(2, '0')} games</span>
              </div>

              <div className="external-filters" role="tablist" aria-label="External game categories">
                {(['All', ...externalCategories] as ExternalFilter[]).map((category) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={externalFilter === category}
                    key={category}
                    className={externalFilter === category ? 'is-active' : ''}
                    onClick={() => setExternalFilter(category)}
                  >
                    {category === 'All' ? 'All games' : category}
                  </button>
                ))}
              </div>

              <div className="external-grid">
                {filteredExternal.map((game) => (
                  <ExternalCard key={game.id} game={game} onOpen={openExternalGame} />
                ))}
              </div>
            </section>
          )}

          {filteredOriginals.length === 0 && filteredExternal.length === 0 && (
            <div className="arcade-empty">
              <CircleDot size={30} />
              <h2>No games under that rock.</h2>
              <p>Try a broader search or open a different shelf.</p>
              <button type="button" className="hero-primary" onClick={() => { setQuery(''); setFilter('all'); setExternalFilter('All'); }}>
                Reset the arcade <ArrowRight size={16} />
              </button>
            </div>
          )}

          <footer className="arcade-footer">
            <div>
              <Logo variant="night" />
              <p>Made for the five minutes between two things.</p>
            </div>
            <div className="arcade-footer__meta">
              <span><Trophy size={14} /> Local scores only</span>
              <span><Globe2 size={14} /> Free web games stay in Notely</span>
              <button type="button" onClick={onCover}>Return to notes <ChevronDown size={14} /></button>
            </div>
          </footer>
        </div>
      </main>
      {activeExternalGame && <ExternalGamePlayer game={activeExternalGame} onClose={() => setActiveExternalGame(null)} />}
    </div>
  );
}
