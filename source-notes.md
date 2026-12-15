# Build notes and verified sources

## Current build

Notely is a React 19, TypeScript, and Vite project at `/home/ubuntu/notely`. It is a static local-first app: the notes side begins empty, user notes autosave locally, and typing `blueberry pancakes` in the note search is the only way to unlock the arcade. Covering or refreshing returns to the notes disguise; re-entry always requires typing the phrase again. The margin-note hint provides a breakfast clue but has no resume shortcut. The dev command is `npm run dev` on port 3000; the production command is `npm ci && npm run build`, with output in `dist`. The app logo is `assets/images/icon.png`, configured through `app.config.ts`, and `public/manus-routes.json` contains only `/`.

The notes interface uses a settings icon and neutral “My notes” and “Local notebook” labels. No personal names or initials appear in the header, sidebar, or note attribution.

GitHub Pages is built with `npm run build:pages`, which uses the `/notelyfree/` base path for `https://notelyfree.github.io/notelyfree/`. The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` builds and deploys the static `dist` output on each push to `main`.

The original built-in games are Snake, 2048, Breakout, Memory Flip, and the Blockworld voxel sandbox. Their local scores, recent plays, notes, and saved voxel worlds use the existing `notely.*` browser-storage keys. No account or backend is required.

## Free-web directory and player

The directory now has 65 curated free browser-game sources across Minecraft-style sandboxes, racing, action, puzzles, multiplayer, sports, and classics. It includes Minecraft Classic at `https://classic.minecraft.net/` and Drive Mad at `https://www.drivemad.com/`. Drive Mad’s official page identifies it as Martin Magni’s browser-driving game with 100 levels; Minecraft Classic is the official Mojang/Microsoft browser version.

Every directory card, the Minecraft feature, and the hero Drive Mad action use `ExternalGamePlayer`, a full-screen sandboxed iframe overlay within Notely. Its sandbox permits scripts, same-origin behavior inside each external frame, forms, pointer lock, and modals, but deliberately omits `allow-top-navigation` and popup permissions. A source therefore cannot navigate the Notely top-level tab. The player offers Reload, Fullscreen, Help/recovery, and Close controls; its background is inert while open, and it restores focus to the activating card on close. A brief local loading curtain handles publishers that do not dispatch a useful outer iframe load event after nested redirects.

Candidate sources were checked in Chromium for real iframe behavior. The catalog favors direct sources that loaded in a frame, including Drive Mad, Minecraft Classic, PolyTrack, Moto X3M, Drift Boss, Krunker, Shell Shockers, Smash Karts, Zombs Royale, Slither, Codenames, skribbl, A Dark Room, Fancade, Fireboy and Watergirl, Run 3, Tiny Fishing, and many direct `.io` games. Known blockers, including Poki pages, New York Times games, TETR.IO, Jstris, Lichess, and some card-game hosts, were omitted. Hex FRVR was also removed when its current redirect was verified to send `X-Frame-Options: SAMEORIGIN`.

The arcade uses a subtle moving visual grain layer. An optional, low-volume filtered ambient-noise control appears in the top bar and only starts after an intentional user gesture.

## Validation

`npm run typecheck`, `npm test`, and `npm run build` pass. The unit suite has 12 passing tests covering 2048 logic, memory-deck generation, and catalog integrity. Browser QA covers the empty notebook, note creation and reload persistence, the secret unlock, cover behavior, original games, the voxel sandbox, the in-tab external player, sandbox attributes, recovery controls, the ambient-noise toggle, and phone layouts at 390px. The player was verified to retain the Notely top-level URL and to have no `allow-top-navigation` capability. There are no first-party browser errors or horizontal-overflow regressions. Some third-party games can emit browser-enforced cross-origin warnings from inside their own frames; this confirms that the external game is isolated from Notely and does not affect the host app.
