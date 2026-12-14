export type ExternalCategory = 'Minecraft' | 'Action' | 'Puzzle' | 'Multiplayer' | 'Classics';

export interface ExternalGame {
  id: string;
  title: string;
  provider: string;
  description: string;
  url: string;
  category: ExternalCategory;
  tags: string[];
  accent: string;
  featured?: boolean;
}

export const externalCategories: ExternalCategory[] = [
  'Minecraft',
  'Action',
  'Puzzle',
  'Multiplayer',
  'Classics',
];

export const externalGames: ExternalGame[] = [
  {
    id: 'minecraft-classic',
    title: 'Minecraft Classic',
    provider: 'Mojang / Microsoft',
    description:
      'The official free browser version of Minecraft. Build with blocks in a classic world, no download required.',
    url: 'https://classic.minecraft.net/',
    category: 'Minecraft',
    tags: ['Official', 'Sandbox', 'Build'],
    accent: '#7dd45c',
    featured: true,
  },
  {
    id: 'bloxd',
    title: 'Bloxd.io',
    provider: 'Bloxd',
    description:
      'A fast voxel world with building, parkour, survival modes, and rooms you can join in the browser.',
    url: 'https://bloxd.io/',
    category: 'Minecraft',
    tags: ['Voxel', 'Parkour', 'Multiplayer'],
    accent: '#c9ff4d',
  },
  {
    id: 'voxiom',
    title: 'Voxiom.io',
    provider: 'Voxiom',
    description:
      'Blocky first-person survival and battle royale with mining, crafting, and short online rounds.',
    url: 'https://voxiom.io/',
    category: 'Minecraft',
    tags: ['Voxel', 'Battle royale', 'Crafting'],
    accent: '#ff9f43',
  },
  {
    id: 'krunker',
    title: 'Krunker',
    provider: 'FRVR',
    description:
      'A quick, low-poly arena shooter built for the browser. Pick a class, join a lobby, and jump straight in.',
    url: 'https://krunker.io/',
    category: 'Action',
    tags: ['FPS', 'Arena', 'Fast rounds'],
    accent: '#ff5d73',
  },
  {
    id: 'shell-shockers',
    title: 'Shell Shockers',
    provider: 'Blue Wizard Digital',
    description:
      'Egg-themed online FPS with several weapons, short matches, and a very low barrier to entry.',
    url: 'https://shellshock.io/',
    category: 'Action',
    tags: ['FPS', 'Online', 'Casual'],
    accent: '#ffce4a',
  },
  {
    id: 'smash-karts',
    title: 'Smash Karts',
    provider: 'Tall Team',
    description:
      'Mario Kart energy in a browser: race tiny karts, grab weapons, and bump rivals off the track.',
    url: 'https://smashkarts.io/',
    category: 'Action',
    tags: ['Racing', 'Combat', 'Multiplayer'],
    accent: '#65e6ff',
  },
  {
    id: 'zombs-royale',
    title: 'Zombs Royale',
    provider: 'End Game',
    description:
      'A top-down battle royale with quick matches, loot, building, and solo or squad play.',
    url: 'https://zombsroyale.io/',
    category: 'Action',
    tags: ['Battle royale', 'Squads', '2D'],
    accent: '#ff4aa2',
  },
  {
    id: 'slither',
    title: 'Slither.io',
    provider: 'Lowtech Studios',
    description:
      'The original giant snake arena. Eat glowing orbs, grow longer, and cut off other players.',
    url: 'https://slither.io/',
    category: 'Action',
    tags: ['IO game', 'Multiplayer', 'One more run'],
    accent: '#b9ff5f',
  },
  {
    id: 'agar',
    title: 'Agar.io',
    provider: 'Miniclip',
    description:
      'The classic cell-eating arena. Absorb smaller cells, split to chase, and try not to get surrounded.',
    url: 'https://agar.io/',
    category: 'Action',
    tags: ['IO game', 'Multiplayer', 'Strategy'],
    accent: '#ff8c42',
  },
  {
    id: 'diep',
    title: 'Diep.io',
    provider: 'Miniclip',
    description:
      'Drive a tank, blast shapes, level up, and choose a class in this deliberately simple arena game.',
    url: 'https://diep.io/',
    category: 'Action',
    tags: ['IO game', 'Tanks', 'Upgrades'],
    accent: '#65e6ff',
  },
  {
    id: 'paper-io',
    title: 'Paper.io 2',
    provider: 'Voodoo / Poki',
    description:
      'Claim territory by drawing loops, then defend your color from other players trying to cut you off.',
    url: 'https://poki.com/en/g/paperio-2',
    category: 'Action',
    tags: ['Territory', 'IO game', 'Mobile-friendly'],
    accent: '#ffcf4d',
  },
  {
    id: 'tetr-io',
    title: 'TETR.IO',
    provider: 'osk',
    description:
      'A polished, modern competitive block-stacking game with solo practice and live multiplayer rooms.',
    url: 'https://tetr.io/',
    category: 'Puzzle',
    tags: ['Stacking', 'Competitive', 'Keyboard'],
    accent: '#a58cff',
  },
  {
    id: 'jstris',
    title: 'Jstris',
    provider: 'Jstris',
    description:
      'A clean, fast block-stacking trainer with sprint modes, cheese races, and multiplayer lobbies.',
    url: 'https://jstris.jezevec10.com/',
    category: 'Puzzle',
    tags: ['Stacking', 'Sprint', 'Multiplayer'],
    accent: '#65e6ff',
  },
  {
    id: '2048',
    title: '2048',
    provider: 'Gabriele Cirulli',
    description:
      'The original sliding-tile game by its creator. Join matching numbers and chase the 2048 tile.',
    url: 'https://play2048.co/',
    category: 'Puzzle',
    tags: ['Numbers', 'Sliding', 'Classic'],
    accent: '#ffcf4d',
  },
  {
    id: 'nonograms',
    title: 'Nonograms',
    provider: 'Puzzle Nonograms',
    description:
      'Reveal a hidden picture by reading the number clues for each row and column. A quiet, absorbing logic grid.',
    url: 'https://www.puzzle-nonograms.com/',
    category: 'Puzzle',
    tags: ['Logic', 'Pictures', 'Relaxing'],
    accent: '#8da2b5',
  },
  {
    id: 'little-alchemy-2',
    title: 'Little Alchemy 2',
    provider: 'Recloak',
    description:
      'Combine elements to discover new ones. Start with air, earth, fire, and water, then keep experimenting.',
    url: 'https://littlealchemy2.com/',
    category: 'Puzzle',
    tags: ['Crafting', 'Discovery', 'Relaxing'],
    accent: '#65d0c5',
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper Online',
    provider: 'Minesweeper Online',
    description:
      'The dependable classic with beginner through expert boards, flags, timers, and no installation.',
    url: 'https://minesweeper.online/',
    category: 'Puzzle',
    tags: ['Logic', 'Classic', 'Quick play'],
    accent: '#8da2b5',
  },
  {
    id: 'sudoku',
    title: 'Sudoku',
    provider: 'Sudoku.com',
    description:
      'A clean daily Sudoku board with four difficulty levels, notes, hints, and keyboard support.',
    url: 'https://sudoku.com/',
    category: 'Puzzle',
    tags: ['Logic', 'Daily', 'Relaxing'],
    accent: '#65b8ff',
  },
  {
    id: 'wordle',
    title: 'Wordle',
    provider: 'The New York Times',
    description:
      'Six guesses, one five-letter word. The original daily word puzzle, with an archive for subscribers.',
    url: 'https://www.nytimes.com/games/wordle/index.html',
    category: 'Puzzle',
    tags: ['Words', 'Daily', 'Quick play'],
    accent: '#8bc989',
  },
  {
    id: 'connections',
    title: 'Connections',
    provider: 'The New York Times',
    description:
      'Group sixteen words into four categories. Easy at first glance, deceptively sharp by the last row.',
    url: 'https://www.nytimes.com/games/connections',
    category: 'Puzzle',
    tags: ['Words', 'Daily', 'Logic'],
    accent: '#b9a6ff',
  },
  {
    id: 'skribbl',
    title: 'skribbl.io',
    provider: 'skribbl.io',
    description:
      'A draw-and-guess party game. Make a private room, invite friends, and see who can spell the answer first.',
    url: 'https://skribbl.io/',
    category: 'Multiplayer',
    tags: ['Drawing', 'Party', 'Private rooms'],
    accent: '#ffce4a',
  },
  {
    id: 'gartic-phone',
    title: 'Gartic Phone',
    provider: 'Gartic',
    description:
      'Telephone, but with drawings. Start with a prompt and watch the story fall apart in the funniest way.',
    url: 'https://garticphone.com/',
    category: 'Multiplayer',
    tags: ['Drawing', 'Party', 'Friends'],
    accent: '#ff7eb6',
  },
  {
    id: 'codenames',
    title: 'Codenames',
    provider: 'CGE',
    description:
      'Official online version of the word-association party game. Two teams, one grid, and a lot of risky clues.',
    url: 'https://codenames.game/',
    category: 'Multiplayer',
    tags: ['Words', 'Teams', 'Party'],
    accent: '#d1d7e0',
  },
  {
    id: 'spyfall',
    title: 'Spyfall',
    provider: 'Spyfall',
    description:
      'Everyone shares a location except one player. Ask questions, bluff, and try to expose the spy.',
    url: 'https://www.spyfall.live/',
    category: 'Multiplayer',
    tags: ['Deduction', 'Party', 'Private rooms'],
    accent: '#ff9f43',
  },
  {
    id: 'kosmi',
    title: 'Kosmi',
    provider: 'Kosmi',
    description:
      'A social hangout space with browser games, watch parties, and rooms for a group of friends.',
    url: 'https://kosmi.io/',
    category: 'Multiplayer',
    tags: ['Party', 'Watch together', 'Rooms'],
    accent: '#65e6ff',
  },
  {
    id: 'playingcards',
    title: 'PlayingCards.io',
    provider: 'PlayingCards.io',
    description:
      'Virtual card tables with built-in classics and custom rooms for games you already know.',
    url: 'https://playingcards.io/',
    category: 'Multiplayer',
    tags: ['Cards', 'Tabletop', 'Custom rooms'],
    accent: '#d5bfff',
  },
  {
    id: 'lichess',
    title: 'Lichess',
    provider: 'Lichess',
    description:
      'Free, ad-free chess with puzzles, computer opponents, study tools, and no account needed for a quick game.',
    url: 'https://lichess.org/',
    category: 'Classics',
    tags: ['Chess', 'Puzzles', 'Free forever'],
    accent: '#d1d7e0',
  },
  {
    id: 'chess-computer',
    title: 'Chess.com vs Computer',
    provider: 'Chess.com',
    description:
      'Play a quick game against the computer at a comfortable level, with hints and analysis available.',
    url: 'https://www.chess.com/play/computer',
    category: 'Classics',
    tags: ['Chess', 'Practice', 'No pressure'],
    accent: '#8bc989',
  },
  {
    id: 'google-solitaire',
    title: 'Google Solitaire',
    provider: 'Google',
    description:
      'A fast, polished Solitaire table with difficulty options, undo, and a daily challenge.',
    url: 'https://www.google.com/logos/fnbx/solitaire/standalone.4.html',
    category: 'Classics',
    tags: ['Cards', 'Solo', 'Quick play'],
    accent: '#65b8ff',
  },
  {
    id: 'pac-man',
    title: 'Pac-Man Doodle',
    provider: 'Google',
    description:
      'The playable Google Doodle version of the arcade classic. Eat pellets, dodge ghosts, and chase a high score.',
    url: 'https://www.google.com/logos/2010/pacman10-i.html',
    category: 'Classics',
    tags: ['Arcade', 'Retro', 'Keyboard'],
    accent: '#ffce4a',
  },
  {
    id: 'champion-island',
    title: 'Doodle Champion Island',
    provider: 'Google',
    description:
      'A full little adventure built as a Google Doodle, with seven sports, quests, and a charming island to explore.',
    url: 'https://www.google.com/logos/2020/kitsune/rc7/kitsune20.html',
    category: 'Classics',
    tags: ['Adventure', 'Sports', 'Story'],
    accent: '#ff7a59',
  },
  {
    id: 'a-dark-room',
    title: 'A Dark Room',
    provider: 'Doublespeak Games',
    description:
      'A minimal text game that starts with a cold room and becomes something much larger. Best played without spoilers.',
    url: 'https://adarkroom.doublespeakgames.com/',
    category: 'Classics',
    tags: ['Story', 'Survival', 'Slow burn'],
    accent: '#d2b48c',
  },
  {
    id: 'cookie-clicker',
    title: 'Cookie Clicker',
    provider: 'Orteil',
    description:
      'The original idle game. Click a cookie, buy a factory, and look up to discover a very large number.',
    url: 'https://orteil.dashnet.org/cookieclicker/',
    category: 'Classics',
    tags: ['Idle', 'Upgrades', 'Absurd'],
    accent: '#e6b85c',
  },
  {
    id: 'sandspiel',
    title: 'Sandspiel',
    provider: 'Max Bittker',
    description:
      'A falling-sand toy with fire, water, plants, and strange reactions. More of a playground than a goal-driven game.',
    url: 'https://sandspiel.club/',
    category: 'Classics',
    tags: ['Sandbox', 'Physics', 'Experiment'],
    accent: '#ffcf4d',
  },
  {
    id: 'geoguessr',
    title: 'GeoGuessr',
    provider: 'GeoGuessr',
    description:
      'Land somewhere on Earth and work out where you are from road signs, plants, and architecture. A free daily round is available.',
    url: 'https://www.geoguessr.com/',
    category: 'Puzzle',
    tags: ['Geography', 'Daily', 'Deduction'],
    accent: '#7dd45c',
  },
  {
    id: 'coolmath-checkers',
    title: 'Checkers',
    provider: 'Coolmath Games',
    description:
      'A simple, clean Checkers board for a quick match against a friend or the computer.',
    url: 'https://www.coolmathgames.com/0-checkers',
    category: 'Classics',
    tags: ['Board game', 'Strategy', 'Quick play'],
    accent: '#e6b85c',
  },
  {
    id: 'run-3',
    title: 'Run 3',
    provider: 'Coolmath Games',
    description:
      'Run through rotating space tunnels, jump gaps, and unlock characters in this long-running browser platformer.',
    url: 'https://www.coolmathgames.com/0-run-3',
    category: 'Classics',
    tags: ['Platformer', 'Runner', 'Keyboard'],
    accent: '#65e6ff',
  },
  {
    id: 'papas-freezeria',
    title: "Papa's Freezeria",
    provider: 'Coolmath Games',
    description:
      'Build sundaes, keep the customers happy, and upgrade the shop in a classic time-management game.',
    url: 'https://www.coolmathgames.com/0-papas-freezeria',
    category: 'Classics',
    tags: ['Management', 'Cooking', 'Relaxing'],
    accent: '#ff9f43',
  },
  {
    id: 'fireboy-watergirl',
    title: 'Fireboy and Watergirl in the Forest Temple',
    provider: 'Coolmath Games',
    description:
      'Guide two characters through a temple with hazards only one of them can touch. Built for two players on one keyboard.',
    url: 'https://www.coolmathgames.com/0-fireboy-and-water-girl-in-the-forest-temple',
    category: 'Classics',
    tags: ['Co-op', 'Puzzle', 'Two players'],
    accent: '#ff7a59',
  },
  {
    id: 'tiny-fishing',
    title: 'Tiny Fishing',
    provider: 'Coolmath Games',
    description:
      'Drop a line, catch fish, and spend the coins on a longer line and a stranger collection of sea creatures.',
    url: 'https://www.coolmathgames.com/0-tiny-fishing',
    category: 'Classics',
    tags: ['Fishing', 'Upgrades', 'Idle'],
    accent: '#65e6ff',
  },
  {
    id: 'board-game-arena',
    title: 'Board Game Arena',
    provider: 'Board Game Arena',
    description:
      'A huge library of officially licensed board games you can play online, with tutorials and async turns.',
    url: 'https://boardgamearena.com/',
    category: 'Multiplayer',
    tags: ['Board games', 'Online', 'Many games'],
    accent: '#d5bfff',
  },
];

export function getExternalGame(id: string): ExternalGame | undefined {
  return externalGames.find((game) => game.id === id);
}
