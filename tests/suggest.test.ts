import { describe, expect, it } from 'vitest';
import { can, cook, instead, needs, owned, START, things } from '../src/data/brewmate/kitchen';
import { drinks } from '../src/data/coffees/drinks';
import { menu } from '../src/data/coffees/menu';
import { recipes } from '../src/data/coffees/recipes';
import { known, likesOf, nothing, rank, sweetness, understand } from '../src/data/brewmate/suggest';

const best = (typed: string, n = 1) => rank(understand(typed)).slice(0, n).map((p) => p.item.drink.id);

describe('Suggest', () => {
  it('knows what every coffee is like', () => { for (const m of known) { expect(likesOf(m.drink.id).length, m.drink.id).toBeGreaterThan(0); expect(sweetness(m.drink.id)).toBeGreaterThanOrEqual(0); } });
  it.each([
    ['something cold and sweet, not too strong', { heat: 'iced', sweet: 'sweet', strength: ['mild', 'medium'] }],
    ['hot, no milk or sugar', { heat: 'hot', milk: 'black', sweet: 'plain' }],
    ['strong but not bitter', { strength: ['strong'], avoid: ['bitter'] }],
    ['it’s a hot day', { heat: 'iced' }], ['a cold morning', { heat: 'hot' }], ['chocolaty', { likes: ['chocolate'] }], ['choclate', { likes: ['chocolate'] }],
    ['I don’t have an espresso machine', { noMachine: true }], ['no machine, something creamy', { noMachine: true, likes: ['creamy'] }], ['I have a French press', { tool: 'press' }],
    ['like a mocha but cold', { same: 'mocha', heat: 'iced' }], ['less sweet', { sweet: 'plain' }], ['black and strong', { milk: 'black', strength: ['strong'] }], ['not sweet but creamy', { sweet: 'plain', likes: ['creamy'] }],
    ['vegan', { milk: 'black' }], ['I need to wake up', { strength: ['strong'] }], ['something for the evening', { decaf: true }], ['sweeter', { sweet: 'sweet' }],
  ])('%s', (typed, want) => expect(understand(typed)).toMatchObject(want));
  it('finds good matches', () => {
    expect(['iced-caramel', 'iced-mocha', 'dalgona']).toContain(best('something cold and sweet, not too strong')[0]);
    expect(best('like a mocha but cold')).toEqual(['iced-mocha']);
    expect(best('latte')).toEqual(['latte']);
    expect(best('fizzy')).toEqual(['espresso-tonic']);
    expect(best('chocolate and hot', 2)).toContain('mocha');
    expect(best('hot spiced no milk', 2)).toContain('cafe-de-olla');
    expect(best('whiskey')).toEqual(['irish-coffee']);
    expect(best('sweet and rich', 46)).not.toContain('irish-coffee');
    expect(best('instant coffee', 3).sort()).toEqual(['dalgona', 'frappe']);
    expect(best('french press', 40)).toContain('french-press');
    expect(best('french press', 40)).not.toContain('latte');
  });
  it('never claims something that isn’t true', () => {
    for (const heat of ['hot', 'iced', undefined] as const) for (const milk of ['milk', 'black', undefined] as const) for (const sweet of ['sweet', 'plain', undefined] as const) for (const strength of [['mild'], ['strong'], undefined] as const) {
      const list = rank({ likes: [], avoid: [], heat, milk, sweet, strength: strength && [...strength] } as never), top = list[0];
      expect(list.length).toBeGreaterThan(40);
      // If anything at all fits every wish, the first one does.
      if (list.some((p) => p.points.every((x) => x.good))) expect(top.points.every((x) => x.good), JSON.stringify({ heat, milk, sweet, strength, top: top.item.drink.id })).toBe(true);
    }
  });
  it('says when it understood nothing', () => { for (const t of ['', 'hello', 'zzz', 'what is the time', 'pizza']) expect(nothing(understand(t)), t).toBe(true); });
});

describe('What can I make', () => {
  const own = (...ids: string[]) => new Set(ids);
  it('knows what every coffee needs, and it agrees with the recipe', () => {
    const words: [RegExp, string][] = [[/\bmilk\b(?!.*condensed)/i, 'milk'], [/condensed milk/i, 'condensed'], [/\bice\b(?! cream)/i, 'ice'], [/chocolate/i, 'chocolate'], [/caramel sauce/i, 'caramel'], [/vanilla syrup/i, 'vanilla'], [/tonic/i, 'tonic'], [/whiskey/i, 'whiskey'], [/ice cream/i, 'icecream'], [/cardamom/i, 'cardamom'], [/cinnamon/i, 'cinnamon'], [/instant/i, 'instant'], [/cream dispenser/i, 'whipper']];
    for (const d of drinks) if (needs[d.id]) {
      const list = needs[d.id].flat();
      for (const id of list) expect(things.some((t) => t.id === id), `${d.id}: ${id}`).toBe(true);
      for (const n of recipes.find((r) => r.id === d.id)!.needs) if (!/if you like/i.test(n.amount)) for (const [say, id] of words) if (say.test(n.what) && !(id === 'milk' && /condensed/i.test(n.what))) expect(list, `${d.id} needs ${n.what}`).toContain(id);
    }
  });
  it('adds up', () => {
    const { now, next } = cook(own('beans', 'moka', 'milk', 'ice'));
    expect(now.map((m) => m.drink.id)).toEqual(expect.arrayContaining(['latte', 'iced-latte', 'moka-pot', 'cold-brew']));
    expect(now.map((m) => m.drink.id)).not.toContain('espresso');
    expect(instead('latte', own('beans', 'moka', 'milk'))).toMatch(/Moka/);
    expect(instead('latte', own('beans', 'machine', 'moka', 'milk'))).toBeUndefined();
    for (const s of next) for (const m of s.items) { expect(can(m.drink.id, own('beans', 'moka', 'milk', 'ice'))).toBe(false); expect(can(m.drink.id, own('beans', 'moka', 'milk', 'ice', s.thing.id))).toBe(true); }
    expect(cook(new Set(things.map((t) => t.id))).now).toHaveLength(known.length);
    expect(cook(own()).now).toEqual([]);
  });
  it('remembers only real things', () => { expect([...owned('["milk","rocket"]')]).toEqual(['milk']); expect([...owned('broken')]).toEqual(START); expect([...owned(null)]).toEqual(START); expect(owned('[]').size).toBe(0); });
});
