# Notely — requirements

## Core experience

1. The first screen is a convincing school study-notes app, not a game landing page.
2. The notes app starts completely empty: no sample notes, biology content, flashcards, or planner entries. It includes a working folder rail, searchable note index, blank-note creation and editing, local autosave, focus timer, and empty-state tools.
3. Typing `blueberry pancakes` into the notes search and pressing Enter is the only way to enter the hidden arcade, after a short transition.
4. A subtle in-app clue points to breakfast without displaying the phrase outright. The clue must not reveal the arcade to a casual visitor and must not provide an arcade shortcut.
5. Reloading or covering the page returns to the notes disguise. Re-entering the arcade always requires typing the secret phrase again; game data persists locally.
6. The arcade can be covered at any time with a visible “Cover” control that returns to the notes app.

## Hidden arcade

1. Dark neon visual identity with a fixed navigation rail, featured stage, game cabinet grid, category filters, search, and recent-play shelf.
2. Original playable experiences: Snake, 2048, Breakout, Memory, and a Minecraft-inspired voxel sandbox.
3. A broad curated directory of free, reputable external browser games, including official Minecraft Classic and Drive Mad. Each entry is labeled, described, categorized, and opens in a sandboxed in-app player so it stays in the Notely tab; the player includes a close control, reload control, fullscreen option, and a graceful unavailable-source state.
4. Every game has keyboard and pointer/touch controls where applicable, pause or restart controls, score or progress feedback, and responsive sizing.
5. Personal bests and recent plays persist in localStorage. No accounts, backend, or network calls from game logic.
6. Users can return to the arcade from any game without losing progress unnecessarily.

## Individual games

### Snake

- Grid movement with arrow keys or WASD, touch D-pad, and swipe.
- Food, growth, collision, increasing speed, pause, restart, score, and local best score.

### 2048

- 4×4 board, arrow/WASD movement, swipe, score, best score, win/loss states, new game, and one-step undo.

### Breakout

- Canvas game with mouse, touch drag, and arrow-key paddle control.
- At least three brick layouts/levels, lives, score, pause, restart, and local best score.

### Memory

- Three difficulties, card flip animations, move count, elapsed timer, match feedback, restart, and local best result per difficulty.

### Voxel sandbox

- Three.js isometric-style 3D world with orbit and zoom.
- Base island, block palette, build and erase modes, place/remove blocks, reset, save/load locally.
- Desktop and touch-friendly camera controls.

## Quality and delivery

1. Responsive layouts for phone, tablet, and desktop. No horizontal overflow.
2. Reduced-motion support and visible keyboard focus states.
3. Accessible labels on icon buttons, dialogs, form controls, and game controls.
4. Static Vite build; no server or database. Third-party games render in a sandboxed iframe without top-level navigation permission, so they cannot navigate the Notely tab away.
5. `/manus-routes.json` lists the single public route `/`.
6. Targeted automated tests cover 2048 movement and merge logic, memory deck generation, and external catalog integrity.
7. The arcade has a subtle animated visual grain layer and an optional low-volume ambient-noise control that only starts after a user gesture. Both respect reduced-motion or browser audio policies.
8. The connected GitHub repository publishes the static app to GitHub Pages at `https://notelyfree.github.io/notelyfree/` through a repeatable deployment workflow.
9. The notes interface does not display personal names or initials; workspace, settings, profile, and note attribution use neutral notebook labels.
