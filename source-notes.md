# Build notes and verified sources

## Project status

- Project initialized at `/home/ubuntu/notely`; React 19 + TypeScript + Vite.
- Dependencies installed; `npm run typecheck`, `npm test`, and `npm run build` pass.
- Tests: 11 passing (`src/lib/games.test.ts`, `src/lib/catalog.test.ts`).
- Production build output: `dist`; Vite built successfully. Three.js is lazy-loaded in a separate `VoxelSandbox` chunk.
- Current dev command to declare: `npm run dev`, port `3000`.
- Build command: `npm ci && npm run build`, output directory `dist`.
- Project logo: `assets/images/icon.png`, configured in `app.config.ts`.
- Route manifest: `public/manus-routes.json` with only `/`.

## Key product behavior

- Secret phrase: `blueberry pancakes` typed into notes search and Enter.
- Clue in notes: sidebar blueberry note and margin note referencing breakfast.
- Session unlock stored in `sessionStorage`; reload returns to notes; hint modal offers resume after unlock.
- Game data localStorage keys: snake best, 2048 best, breakout best, one memory-best object keyed by difficulty, recent games, voxel world.
- Original games: Snake, 2048, Breakout, Memory Flip, Blockworld voxel sandbox.
- External directory currently 41 links.

## Verified external URL fixes (checked with HTTP requests)

- Minecraft Classic: https://classic.minecraft.net/ (200)
- Google Solitaire direct playable: https://www.google.com/logos/fnbx/solitaire/standalone.4.html (200)
- Doodle Champion Island playable: https://www.google.com/logos/2020/kitsune/rc7/kitsune20.html (200)
- Papa's Freezeria: https://www.coolmathgames.com/0-papas-freezeria (200)
- Fireboy and Watergirl: https://www.coolmathgames.com/0-fireboy-and-water-girl-in-the-forest-temple (200)
- Spyfall moved to: https://www.spyfall.live/ (200)
- Paper.io 2 playable: https://poki.com/en/g/paperio-2 (verified search result; use Poki as reputable host)
- Hextris removed because `https://hextris.io/` has an SSL hostname mismatch; replaced with Nonograms at https://www.puzzle-nonograms.com/ (200)
- Tiny Fishing: https://www.coolmathgames.com/0-tiny-fishing (200)

Other previously checked 200 links include: Bloxd, Voxiom, Krunker, Shell Shockers, Smash Karts, Zombs Royale, Slither, Agar, Diep, TETR.IO, Jstris, 2048, Little Alchemy 2, Minesweeper Online, Sudoku, Wordle, Connections, skribbl, Gartic Phone, Codenames, Kosmi, PlayingCards.io, Lichess, Chess.com computer, Pac-Man Doodle, A Dark Room, Cookie Clicker, Sandspiel, GeoGuessr, Checkers, Run 3, Board Game Arena.

## Completed validation

The dev server is running on port 3000, the route manifest returns HTTP 200 JSON, and the production build command `npm ci && npm run build` passes. Browser QA covers the empty notebook, note creation and reload persistence, the secret phrase, session unlock, Escape-to-cover, 2048 scoring, Snake start and movement, Memory difficulty changes, Breakout launch, voxel rendering, and mobile layouts at 390px. There were no page errors and no horizontal overflow. Build output is static in `dist`; production dependency audit reports zero vulnerabilities.

## Remaining delivery

Checkpoint via commit/push to origin/main and final handoff with the hint phrase and feature summary.
