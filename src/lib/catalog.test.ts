import { describe, expect, it } from 'vitest';
import { externalCategories, externalGames } from './externalGames';

describe('external game catalog', () => {
  it('contains at least 30 curated links', () => {
    expect(externalGames.length).toBeGreaterThanOrEqual(30);
  });

  it('has unique ids and valid HTTPS destinations', () => {
    const ids = new Set<string>();
    externalGames.forEach((game) => {
      expect(ids.has(game.id)).toBe(false);
      ids.add(game.id);
      expect(game.url.startsWith('https://')).toBe(true);
      expect(() => new URL(game.url)).not.toThrow();
      expect(game.title.trim().length).toBeGreaterThan(0);
      expect(game.description.trim().length).toBeGreaterThan(0);
    });
  });

  it('uses only declared categories and includes Minecraft Classic', () => {
    externalGames.forEach((game) => {
      expect(externalCategories).toContain(game.category);
    });
    expect(externalGames.some((game) => game.id === 'minecraft-classic' && game.featured)).toBe(true);
  });
});
