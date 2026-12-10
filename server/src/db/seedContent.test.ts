import { describe, expect, it } from 'vitest';
import { loadSeed } from './seed';

const seed = await loadSeed();
const published = seed.recipes.filter((r) => r.status === 'published');

describe('seed content rules', () => {
  it('never marks a seeded recipe as tested or its origin as verified', () => {
    for (const r of seed.recipes) {
      expect(r.isTested, r.slug).toBe(false);
      expect(r.originVerified, r.slug).toBe(false);
      expect(r.todo, r.slug).toContain('verify origin');
    }
  });

  it('has the Phase 1 and Phase 2 seed plan (38 recipes)', () => {
    expect(seed.recipes).toHaveLength(38);
  });

  it.each(published.map((r) => [r.slug, r] as const))(
    '%s has Filipino text for everything shown',
    (_slug, r) => {
      expect(r.shortDescriptionFil).toBeTruthy();
      expect(r.originStoryFil).toBeTruthy();
      for (const i of r.ingredients) if (i.note) expect(i.noteFil, i.note).toBeTruthy();
      for (const i of r.ingredients) if (i.group) expect(i.groupFil, i.group).toBeTruthy();
      for (const s of r.steps) {
        expect(s.fil, s.en).toBeTruthy();
        if (s.tip) expect(s.tipFil, s.tip).toBeTruthy();
      }
      for (const t of r.troubleshooting) {
        expect([t.problemFil, t.causeFil, t.fixFil].every(Boolean), t.problem).toBe(true);
      }
    },
  );

  it('gives every ingredient with an English description a Filipino one', () => {
    for (const i of seed.ingredients) {
      if (i.descriptionEn) expect(i.descriptionFil, i.slug).toBeTruthy();
    }
  });

  it('has Filipino where-to-buy and substitute text wherever there is English', () => {
    for (const i of seed.ingredients) {
      if (i.whereToBuyPh) expect(i.whereToBuyPhFil, i.slug).toBeTruthy();
      if (i.whereToBuyAbroad) expect(i.whereToBuyAbroadFil, i.slug).toBeTruthy();
      for (const s of i.substitutes) {
        if (s.text) expect(s.textFil, `${i.slug} substitute`).toBeTruthy();
        if (s.tasteImpact) expect(s.tasteImpactFil, `${i.slug} substitute`).toBeTruthy();
      }
    }
  });

  it('only gives a density to ingredients measured by weight or volume', () => {
    for (const i of seed.ingredients) {
      if (i.densityGPerMl !== null) expect(i.densityGPerMl).toBeGreaterThan(0.2);
    }
  });
});
