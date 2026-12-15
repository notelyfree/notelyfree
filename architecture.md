# Notely — architecture

## Product shape

Notely is a single-page, local-first website. The visible product is a polished, deliberately empty study-notes application: users can create and edit blank notes, which autosave locally, but no sample content ships with it. Typing the secret phrase `blueberry pancakes` into the notes search and pressing Enter opens a hidden arcade. There is no backend, authentication, database, or runtime secret.

The app uses React 19, TypeScript, and Vite. Three.js powers the voxel sandbox and is lazy-loaded so the notes disguise stays light. The build is static and deploys from `dist`.

## Routes and state

- Public route: `/` only. Internal views are notes, arcade hub, and game player. This keeps the arcade out of the URL and preserves the disguise on refresh.
- Search text, selected folder, selected note, arcade filter, and active game are ephemeral React state.
- User-created notes, best scores, recent plays, and the saved voxel world are stored in `localStorage` under `notely.*` keys.
- The arcade has no persistent unlocked state. Refreshing or covering returns to the study app, and the secret phrase must be typed again to re-enter. Game data still persists.
- Selecting an external catalog game opens a full-screen `ExternalGamePlayer` overlay within the arcade. It uses a sandboxed cross-origin iframe without `allow-top-navigation`, with a close control, reload control, fullscreen option, and unavailable-source fallback. The selected game is ephemeral React state; no third-party game state is stored by Notely.

## Source layout

```
src/
  components/       Notes shell, unlock transition, arcade shell, shared UI
  games/            Snake, 2048, Breakout, Memory, Voxel sandbox
  lib/              game logic, storage hooks, curated link catalog
  styles/           tokens, notes styles, arcade styles, game styles
public/
  manus-routes.json
assets/images/
  icon.png
```

## Design

### Style exploration

- Quiet paper academia with a cobalt secret identity — 0.08.
- Hand-drawn bullet journal with warm ink and a hidden arcade — 0.04.
- Brutalist study terminal with oversized mono type — 0.02.

**Chosen direction:** Quiet paper academia with a cobalt secret identity.

- **Design movement:** Mid-century academic stationery meets late-night internet arcade. The notes side references archival paper, index cards, library stamps, and fountain-pen blue. The arcade side references CRT phosphors, pixel grids, and neon signage.
- **Core principles:** The disguise must be genuinely useful and calm, not a joke. The reveal must feel like a physical shift in the same product. Games get a focused, full-bleed stage. Controls must work with one hand on a phone.
- **Color philosophy:** Warm paper (`#f4f0e7`), ink (`#1b2430`), and a single institutional cobalt (`#335cff`) make the study app feel trustworthy and familiar. The arcade removes the paper and turns the lights off: carbon black (`#07090d`), acid lime (`#c9ff4d`), hot magenta (`#ff4aa2`), and cyan (`#65e6ff`). Color signals the mode change.
- **Layout paradigm:** The notes screen uses an asymmetric three-column desk: narrow folder rail, note index, wide writing sheet, plus a pinned margin card. The arcade uses a split command deck: fixed left navigation rail, a wide featured stage, and a dense cabinet grid. Avoid a generic centered hero.
- **Signature elements:** A folded-page monogram; blue rule lines and a red margin on the note sheet; a repeated `//` slash motif, dotted pixel grid, and restrained CRT grain in the arcade. A small blueberry mark in the notes footer is the only visible clue.
- **Interaction philosophy:** The notes app should feel finished and mundane. Search works, folders switch, notes open, and a study timer can run. The secret phrase does nothing visually until Enter, then a brief system-glitch transition reveals the arcade. The margin-note clue offers only a hint, never a shortcut. The arcade has one-click game launch, visible personal bests, and a persistent “Cover” escape hatch; returning always requires the phrase again.
- **Animation:** Notes use restrained 150–240ms fades and paper-lift hovers. The unlock uses a 1.4s flicker with scanlines and a typed status line. Arcade cards tilt subtly and glow at the edges; a very low-contrast moving grain adds CRT texture, while an optional filtered ambient hiss starts only after an intentional click. Respect `prefers-reduced-motion` and browser autoplay restrictions.
- **Typography:** Instrument Serif for note titles and editorial headlines; DM Sans for study-app body and controls; Space Grotesk for arcade headings; JetBrains Mono for labels, scores, and system text. The hierarchy is editorial in notes and compact/technical in the arcade.
- **Brand essence:** A serious study desk with a secret after-hours arcade for students who need a five-minute reset. Calm, clever, playful.
- **Brand voice:** Notes copy is practical and quietly dry. Arcade copy is short, confident, and a little conspiratorial. Examples: “Everything you meant to remember.” / “The notes can wait. Quietly.”
- **Wordmark and logo:** `notely.` in lowercase Instrument Serif with a cobalt folded-page N mark. In arcade mode, the wordmark gains a blinking lime period and a small `AFTER HOURS` stamp.
- **Signature brand color:** Notely Cobalt `#335cff`, with Acid Lime `#c9ff4d` reserved for the hidden mode.

## Data and persistence

The notes interface uses a settings icon, “My notes,” and neutral local-notebook attribution rather than a person's name or initials.

- `notely.notes` — user-created blank notes with local autosave
- `notely.snake.best`, `notely.2048.best`, `notely.breakout.best`
- `notely.memory.best` — one object with per-difficulty best results
- `notely.recent` — array of game ids, capped at 6
- `notely.voxel.world` — serialized block list, capped and validated on load
- No data leaves the browser.

## External game catalog

The directory in `src/lib/externalGames.ts` contains a broad set of free browser games across Minecraft-style sandboxes, racing, action, puzzles, multiplayer, sports, and classics. Entries are screened for iframe compatibility and favor official or direct publisher pages where possible. `ExternalGamePlayer.tsx` contains the isolated player shell; it explicitly omits `allow-top-navigation` and does not give a source a path to replace the top-level Notely page. A short grace-period clears the local loading curtain because some nested third-party game hosts do not dispatch a useful outer iframe load event. Some publishers can change framing rules later, so the player exposes reload, manual recovery, and return-to-directory controls.

## Delivery

- Dev server: `npm run dev` on port 3000.
- Production build: `npm ci && npm run build`, output `dist`.
- GitHub Pages build: `npm run build:pages`, output `dist` with the `/notelyfree/` base path. The workflow at `.github/workflows/deploy-pages.yml` deploys it to `https://notelyfree.github.io/notelyfree/`.
- Route manifest: `/manus-routes.json` lists `/`.
- Logo: `assets/images/icon.png` via `app.config.ts`.
