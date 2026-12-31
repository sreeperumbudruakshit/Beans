import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { problems } from '../src/data/brewmate/problems';
import { called, questions } from '../src/data/brewmate/questions';
import { menu } from '../src/data/coffees/menu';
import { recipes } from '../src/data/coffees/recipes';
import { fix, follow, guides, inGuide, placeOf } from '../src/data/guides';
import { pageFor, pairs, slug } from '../src/data/pairs';
import { iso, recipeFacts, siteFacts, trail } from '../src/data/seo';
import { paths } from '../src/pages/sitemap.xml';

const SITE = new URL('https://beans.example'), find = (id: string) => menu.find((m) => m.drink.id === id)!;

describe('Guides', () => {
  it('have every problem and every general question, once', () => {
    const all = guides.flatMap((g) => { const x = inGuide(g); return [...x.questions.map((q) => `q ${q.id}`), ...x.problems.map((p) => `p ${p.id}`)]; });
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(all)).toEqual(new Set([...problems.map((p) => `p ${p.id}`), ...questions.filter((q) => q.topic !== 'drinks').map((q) => `q ${q.id}`)]));
  });
  it('never use one place on a page twice', () => {
    for (const g of guides) { const x = inGuide(g), ids = [...x.questions.map((q) => q.id), ...x.problems.map((p) => fix(p.id))]; expect(new Set(ids).size, g.id).toBe(ids.length); }
  });
  it('are worth reading, and fit in the search results', () => {
    for (const g of guides) {
      const x = inGuide(g);
      expect(x.questions.length + x.problems.length, g.id).toBeGreaterThanOrEqual(7);
      expect(g.title.length, g.title).toBeLessThanOrEqual(66);
      expect(g.about.length, g.about).toBeLessThanOrEqual(158);
    }
    expect(new Set(guides.flatMap((g) => [g.title, g.name, g.about])).size).toBe(guides.length * 3);
  });
  it('only link to places that exist', () => {
    for (const p of problems) for (const near of p.near) expect(placeOf('problems', near), `${p.id} → ${near}`).toBeTruthy();
    for (const q of questions) if (q.link) expect(follow(q.link[1])).toMatch(/^\/(guides\/[a-z-]+\/#|brewmate\/#|[a-z-]+\/|compare\/\?a=)/);
  });
});

describe('Popular comparisons', () => {
  it('are about two real coffees, once each', () => {
    for (const p of pairs) { expect(find(p.a) && find(p.b), slug(p)).toBeTruthy(); expect(p.ifA).toMatch(/^you.*\.$/); expect(p.ifB).toMatch(/^you.*\.$/); expect(p.short.length, slug(p)).toBeGreaterThan(80); }
    expect(new Set(pairs.map((p) => [p.a, p.b].sort().join())).size).toBe(pairs.length);
    expect(pageFor('latte', 'flat-white')).toBe('/compare/flat-white-vs-latte/');
    expect(pageFor('turkish', 'latte')).toBe('/compare/?a=turkish&b=latte');
  });
  it('say things that match the recipes', () => {
    const ml = (id: string, of: RegExp) => find(id).drink.layers.filter((l) => of.test(l.ingredient) || of.test(l.name)).reduce((s, l) => s + l.ml, 0), size = (id: string) => find(id).drink.layers.reduce((s, l) => s + (l.rises ? 0 : l.ml), 0);
    expect(ml('flat-white', /^espresso/)).toBe(ml('latte', /^espresso/));
    expect(Math.abs(ml('flat-white', /steamed-milk/) + ml('flat-white', /milk-foam/) - ml('cappuccino', /steamed-milk|milk-foam/))).toBeLessThan(10);
    expect(ml('cappuccino', /milk-foam/)).toBeGreaterThan(ml('flat-white', /milk-foam/) * 2);
    expect(ml('flat-white', /steamed-milk/) / ml('cortado', /steamed-milk/)).toBeCloseTo(2, 0);
    expect(size('cortado') / size('macchiato')).toBeCloseTo(2, 0);
    expect(ml('piccolo', /steamed-milk/)).toBeGreaterThan(ml('cortado', /steamed-milk/));
    expect(ml('long-black', /water/)).toBeLessThan(ml('americano', /water/));
    expect(size('breve')).toBeLessThan(size('latte'));
  });
});

describe('What search engines are told', () => {
  it('has a full recipe for every coffee', () => {
    for (const r of recipes) {
      const item = find(r.id), facts = recipeFacts(item.drink, r, called(item), 'espresso', SITE), text = JSON.stringify(facts);
      expect(text, r.id).not.toMatch(/undefined|NaN|\{\d|\|/);
      expect(facts.totalTime, r.id).toMatch(/^PT(\d+H)?(\d+M)?$/);
      expect(facts.totalTime).not.toBe('PT');
      expect(facts.recipeIngredient.length).toBeGreaterThan(0);
      expect(facts.recipeInstructions.length).toBeGreaterThan(1);
      expect(existsSync(`public/share/${r.id}.jpg`)).toBe(true);
    }
    expect(iso('5 minutes of work, then 18 hours of waiting')).toBe('PT18H5M');
    expect(iso('1 minute, once the syrup is ready')).toBe('PT1M');
  });
  it('leaves out whole addresses until the site has one', () => {
    expect(siteFacts(undefined)).toBeUndefined();
    expect(trail([['Menu', '/menu/']], undefined)).toBeUndefined();
    expect(JSON.stringify(trail([['Menu', '/menu/']], SITE))).toContain('https://beans.example/menu/');
  });
  it('lists every page once', () => {
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.length).toBe(11 + guides.length + menu.length + pairs.length);
  });
});
