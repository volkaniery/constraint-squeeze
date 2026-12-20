import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../countries';
import { ELEMENTS } from '../elements';
import { MOVIES } from '../movies';

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe('Verified Datasets', () => {
  it('each domain has at least 90 unique, emoji-free entries', () => {
    for (const [label, list] of [
      ['countries', COUNTRIES],
      ['movies', MOVIES],
      ['elements', ELEMENTS],
    ] as const) {
      expect(list.length, `${label} count`).toBeGreaterThanOrEqual(90);
      const ids = new Set<string>();
      const names = new Set<string>();
      for (const item of list) {
        expect(ids.has(item.id), `duplicate id ${item.id}`).toBe(false);
        expect(names.has(item.name), `duplicate name ${item.name}`).toBe(false);
        expect(EMOJI_RE.test(item.name)).toBe(false);
        ids.add(item.id);
        names.add(item.name);
      }
    }
  });

  it('countries have disjoint landlocked and islandNation flags + expected aliases', () => {
    for (const c of COUNTRIES) {
      expect(c.landlocked && c.islandNation, c.name).toBe(false);
      expect(c.population).toBeGreaterThan(0);
      expect(c.landAreaKm2).toBeGreaterThan(0);
    }
    const uk = COUNTRIES.find((c) => c.id === 'united-kingdom');
    expect(uk?.aliases).toContain('UK');
    expect(uk?.islandNation).toBe(true);
  });

  it('elements include symbol aliases and accurate room-temperature states', () => {
    const gold = ELEMENTS.find((e) => e.id === 'gold');
    expect(gold?.symbol).toBe('Au');
    expect(gold?.aliases).toContain('Au');
    expect(gold?.isMetal).toBe(true);

    const liquids = ELEMENTS.filter((e) => e.stateAtRoomTemp === 'Liquid').map(
      (e) => e.id,
    );
    expect(liquids.sort()).toEqual(['bromine', 'mercury']);
  });

  it('movies include verified Best Picture winners and franchise flags', () => {
    const parasite = MOVIES.find((m) => m.id === 'parasite');
    expect(parasite?.wonBestPicture).toBe(true);
    expect(parasite?.nonUsDirector).toBe(true);
    expect(parasite?.setOutsideUS).toBe(true);
    expect(parasite?.wordCount).toBe(1);
  });
});
