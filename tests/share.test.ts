import { describe, expect, it } from 'vitest';
import { drinks } from '../src/data/coffees/drinks';
import { fromLink, linkFor, wordsFor } from '../src/data/share';
import { blend, change, clash, doses, tastes, type Mine } from '../src/data/tweak';

const find = (id: string) => drinks.find((d) => d.id === id)!;

describe('Share links', () => {
  it('open with exactly the same coffee, for every taste and pair of tastes', () => {
    for (const drink of drinks) for (const a of tastes(drink)) for (const b of tastes(drink)) {
      const chosen = tastes(drink).filter((t) => t === a || t === b), mine = clash(a, b) ? undefined : blend(drink, chosen);
      if (!mine) continue;
      const link = linkFor(drink, mine, chosen, 1);
      expect(link).toMatch(/^\?make=[a-z,-]+$/);
      expect(fromLink(drink, link)).toEqual({ mine, chosen, cups: 1 });
      expect(wordsFor(drink, mine, chosen)).not.toMatch(/undefined|NaN/);
    }
  });
  it('open with exactly the same amounts, for every amount and pair of amounts', () => {
    for (const drink of drinks) for (const a of doses(drink)) for (const b of doses(drink)) for (const x of [a.values[0], a.values.at(-1)!]) for (const y of [b.values[0], b.values.at(-1)!]) {
      const all = change(drink, change(drink, {}, a, x), b, y), mine: Mine = Object.fromEntries(Object.entries(all).filter(([key, n]) => doses(drink).find((d) => d.key === key)!.start !== n));
      expect(fromLink(drink, linkFor(drink, mine, [], 2)), `${drink.id} ${a.name} ${b.name}`).toEqual({ mine, chosen: [], cups: 2 });
    }
  });
  it('read well', () => {
    expect(linkFor(find('latte'), {}, [], 1)).toBe('');
    expect(linkFor(find('latte'), { l0: 44, l1: 140 }, [], 1)).toBe('?espresso=44&steamed-milk=140');
    expect(linkFor(find('pour-over'), { g: 120 }, [], 1)).toBe('?coffee-strength=120');
    expect(wordsFor(find('latte'), {}, [])).toBe('How to make a latte');
    expect(wordsFor(find('latte'), { l0: 44 }, [])).toBe('My latte: 8 ml more espresso');
  });
  it('ignore anything that isn’t a real amount', () => {
    for (const bad of ['?espresso=9999', '?espresso=-1', '?espresso=37', '?make=nonsense', '?make=stronger,milkier', '?steamed-milk=<b>', '?cups=9', '?coffee-strength=120']) expect(fromLink(find('latte'), bad), bad).toEqual({ mine: {}, chosen: [], cups: 1 });
  });
});
