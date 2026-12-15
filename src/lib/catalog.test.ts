import { describe, expect, it } from 'vitest';
import { externalCategories, externalGames } from './externalGames';

describe('external game catalog', () => {
  it('contains a broad directory of at least 60 curated free games', () => {
    expect(externalGames.length).toBeGreaterThanOrEqual(60);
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
      expect(game.provider.trim().length).toBeGreaterThan(0);
      expect(game.tags.length).toBeGreaterThan(0);
    });
  });

  it('uses declared categories with coverage for every directory shelf', () => {
    externalGames.forEach((game) => {
      expect(externalCategories).toContain(game.category);
    });
    externalCategories.forEach((category) => {
      expect(externalGames.some((game) => game.category === category)).toBe(true);
    });
  });

  it('keeps Minecraft Classic and Drive Mad as curated feature sources', () => {
    expect(externalGames.some((game) => game.id === 'minecraft-classic' && game.featured)).toBe(true);
    expect(externalGames.some((game) => game.id === 'drive-mad' && game.category === 'Racing')).toBe(true);
  });
});
