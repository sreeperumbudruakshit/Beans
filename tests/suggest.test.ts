import { describe, expect, it } from 'vitest';
import { can, cook, instead, needs, owned, START, things } from '../src/data/brewmate/kitchen';
import { drinks } from '../src/data/coffees/drinks';
import { menu } from '../src/data/coffees/menu';
import { recipes } from '../src/data/coffees/recipes';
import { likesOf, none, nothing, plantMilk, rank, stuff, sweetness, understand } from '../src/data/brewmate/suggest';
import { moments, places } from '../src/data/brewmate/tastes';

const best = (typed: string, n = 1) => rank(understand(typed)).slice(0, n).map((p) => p.item.drink.id);

describe('Suggest', () => {
  it('knows what every coffee is like', () => { for (const m of menu) { expect(likesOf(m.drink.id).length, m.drink.id).toBeGreaterThan(0); expect(sweetness(m.drink.id)).toBeGreaterThanOrEqual(0); } });
  it.each([
    ['something cold and sweet, not too strong', { heat: 'iced', sweet: 'sweet', strength: ['mild', 'medium'] }],
    ['hot, no milk or sugar', { heat: 'hot', milk: 'black', sweet: 'plain' }],
    ['strong but not bitter', { strength: ['strong'], avoid: ['bitter'] }],
    ['it’s a hot day', { heat: 'iced' }], ['a cold morning', { heat: 'hot' }], ['chocolaty', { likes: ['chocolate'] }], ['choclate', { likes: ['chocolate'] }],
    ['I don’t have an espresso machine', { noMachine: true }], ['no machine, something creamy', { noMachine: true, likes: ['creamy'] }], ['I have a French press', { tool: 'press' }],
    ['like a mocha but cold', { same: 'mocha', heat: 'iced' }], ['less sweet', { sweet: 'plain' }], ['black and strong', { milk: 'black', strength: ['strong'] }], ['not sweet but creamy', { sweet: 'plain', likes: ['creamy'] }],
    ['vegan', { vegan: true, dairyFree: true }], ['dairy free', { dairyFree: true }], ['something with orange', { has: ['orange'] }], ['no coconut', { without: ['coconut'] }], ['oat milk', { has: ['oatmilk'] }], ['something from Vietnam', { from: 'vietnam' }], ['strawbery', { has: ['strawberry'] }],
    ['I’m allergic to nuts, something sweet', { allergy: true, without: ['nuts'], sweet: 'sweet' }], ['allergic to eggs and dairy, dessert', { without: ['egg'], dairyFree: true, likes: ['dessert'] }], ['no dairy or nuts, cold', { dairyFree: true, without: ['nuts'], has: [], heat: 'iced' }], ['no nuts and dairy', { dairyFree: true, without: ['nuts'] }], ['allergic to nuts milk and eggs', { without: ['nuts', 'egg'], dairyFree: true }],
    ['nut allergy, want milk', { without: ['nuts'], milk: 'milk' }], ['gluten free', { without: ['gluten'] }], ['no cream', { without: ['cream'], avoid: [] }], ['not creamy', { avoid: ['creamy'], without: [] }], ['with rum', { has: ['rum'], alcohol: true }], ['no mango', { missing: [] }], ['mango', { missing: ['mango'] }], ['lactose intolerant', { dairyFree: true }], ['cant have peanuts', { without: ['peanut'] }], ['I need to wake up', { strength: ['strong'] }], ['something for the evening', { decaf: true }], ['sweeter', { sweet: 'sweet' }],
    ['surprise me', { moment: 'rare' }], ['something new', { moment: 'rare' }], ['nothing weird', { moment: 'famous' }], ['for a party', { moment: 'guests' }], ['friends are coming over', { moment: 'guests', likes: [] }], ['quick and strong', { moment: 'easy', strength: ['strong'] }], ['pretty and cold', { moment: 'pretty', heat: 'iced' }], ['new to coffee', { strength: ['mild'], sweet: 'sweet' }],
    ['low calorie', { milk: 'black', sweet: 'plain' }], ['healthy', { milk: 'black', sweet: 'plain' }], ['frozen', { has: ['blended'], heat: 'iced' }], ['for my kids', { child: true }], ['exam tomorrow', { strength: ['strong'] }], ['monsoon rain', { heat: 'hot' }], ['a coffee that doesn’t taste like coffee', { strength: ['mild'], sweet: 'sweet' }], ['not a strong coffee', { strength: ['mild', 'medium'] }],
  ])('%s', (typed, want) => expect(understand(typed)).toMatchObject(want));
  it('finds good matches', () => {
    expect(['iced-caramel', 'iced-mocha', 'cold-coffee']).toContain(best('something cold and sweet, not too strong')[0]);
    expect(best('like a mocha but cold')).toEqual(['iced-mocha']);
    expect(best('latte')).toEqual(['latte']);
    expect(best('fizzy')).toEqual(['espresso-tonic']);
    for (const [typed, id] of [['something with orange', 'orange-mocha'], ['capuccino', 'cappuccino'], ['kaapi', 'south-indian'], ['bubble tea', 'coffee-boba'], ['biscoff latte', 'biscuit-latte'], ['strawberry latte', 'iced-strawberry-latte'], ['camping', 'cowboy-coffee'], ['something for christmas', 'peppermint-mocha'], ['vietnamese coffee', 'vietnamese'], ['irish', 'irish-coffee'], ['rum', 'pharisaer'], ['gibraltar', 'cortado'], ['whipped coffee', 'dalgona'], ['mint and chocolate', 'peppermint-mocha'], ['filter coffee', 'south-indian'], ['cold coffee', 'cold-coffee'], ['avocado', 'avocado-coffee'], ['vegan latte', 'biscuit-latte']]) expect(best(typed, 5), typed).toContain(id);
    expect(best('chocolate and hot', 2)).toContain('mocha');
    expect(best('hot spiced no milk', 2)).toContain('cafe-de-olla');
    expect(best('whiskey')).toEqual(['irish-coffee']);
    const alcohol = new Set(menu.filter((m) => m.group === 'alcohol').map((m) => m.drink.id));
    for (const typed of ['sweet and rich', 'orange', 'something from Spain', 'cinnamon', 'no alcohol']) expect(best(typed, 188).filter((id) => alcohol.has(id)), typed).toEqual([]);
    expect(best('a cocktail', 16).every((id) => alcohol.has(id))).toBe(true);
    expect(best('instant coffee', 9)).toEqual(expect.arrayContaining(['dalgona', 'frappe', 'cold-coffee', 'beaten-coffee']));
    expect(best('instant coffee', 9)).not.toContain('latte');
    expect(best('french press', 9)).toContain('french-press');
    expect(best('french press', 188)).not.toContain('latte');
  });
  it('never claims something that isn’t true', () => {
    for (const heat of ['hot', 'iced', undefined] as const) for (const milk of ['milk', 'black', undefined] as const) for (const sweet of ['sweet', 'plain', undefined] as const) for (const strength of [['mild'], ['strong'], undefined] as const) {
      const list = rank({ ...none(), heat, milk, sweet, strength: strength && [...strength] } as never), top = list[0];
      expect(list.length).toBeGreaterThan(40);
      // If anything at all fits every wish, the first one does.
      if (list.some((p) => p.points.every((x) => x.good))) expect(top.points.every((x) => x.good), JSON.stringify({ heat, milk, sweet, strength, top: top.item.drink.id })).toBe(true);
    }
  });
  it('never offers something that has what they can’t have', () => {
    const inIt: [string, RegExp][] = [['nuts', /almond|hazelnut|pistachio|peanut|\bnuts?\b|amaretto/i], ['peanuts', /peanut/i], ['almonds', /almond|amaretto/i], ['sesame', /sesame/i], ['egg', /\beggs?\b|eggnog|ice cream/i], ['gluten', /biscuit|\boats?\b|kataifi|grains|oliang/i], ['soya', /soy|oliang|chocolate/i], ['dairy', /(?<!oat |almond |coconut |peanut |almond |the )\b(milk|cream|butter|yogurt|mascarpone)\b(?! liqueur)/i], ['coconut', /coconut/i], ['honey', /honey/i]];
    for (const [word, bad] of inIt) for (const typed of [`no ${word}`, `I’m allergic to ${word}`, `${word.replace(/s$/, '')} allergy`]) {
      const list = best(typed, 188);
      expect(list.length, typed).toBeGreaterThan(20);
      // What each one needs, in the recipe's own words. Things that go on top count too. Milk you may leave out doesn’t.
      for (const id of list) { const r = recipes.find((x) => x.id === id)!; for (const n of r.needs) if (word !== 'dairy' || !/if you like|dispenser/i.test(`${n.amount} ${n.what}`)) expect(`${id}: ${n.what}`, typed).not.toMatch(bad); }
      for (const id of list) for (const l of drinks.find((d) => d.id === id)!.layers) expect(`${id}: ${l.name}`, typed).not.toMatch(bad);
    }
  });
  it('calls oat milk what it is', () => { for (const m of menu) expect(!!plantMilk(m), m.drink.id).toBe(['maple-macchiato', 'biscuit-latte', 'brown-sugar-shaken', 'iced-banana-latte', 'iced-coconut-latte', 'iced-ube-latte'].includes(m.drink.id)); });
  it('knows places that are real coffees', () => { for (const p of places) for (const id of p.coffees.split(' ')) expect(menu.some((m) => m.drink.id === id), `${p.id}: ${id}`).toBe(true); });
  it('knows what suits the moment', () => {
    for (const m of moments) {
      const ids = m.coffees?.split(' ') ?? [];
      expect(new Set(ids).size, m.id).toBe(ids.length);
      for (const id of ids) expect(menu.some((x) => x.drink.id === id), `${m.id}: ${id}`).toBe(true);
    }
    // Quick has to mean quick.
    for (const id of moments.find((m) => m.id === 'easy')!.coffees!.split(' ')) { const r = recipes.find((x) => x.id === id)!; expect(r.time, id).toMatch(/^About [2-8] minutes$/); expect(r.steps.length, id).toBeLessThanOrEqual(5); }
    // Something unusual isn't the same coffee every time, and it's never a famous one.
    const first = [1, 7, 42, 99, 512, 4000].map((seed) => rank({ ...understand('surprise me'), seed })[0].item.drink.id);
    expect(new Set(first).size).toBeGreaterThan(3);
    for (const id of first) expect(best('famous', 20)).not.toContain(id);
    expect(best('kids', 9).every((id) => menu.find((m) => m.drink.id === id)!.strength < 3)).toBe(true);
  });
  it('only asks for things on the shelves', () => { for (const s of Object.values(stuff)) for (const id of `${s.in} ${s.risk ?? ''}`.trim().split(/\s+/)) expect(things.some((t) => t.id === id) || ['wheat', 'soy'].includes(id), id).toBe(true); });
  it('says when it understood nothing', () => { for (const t of ['', 'hello', 'zzz', 'what is the time', 'pizza', 'coffee', 'money', 'something nice', 'football']) expect(nothing(understand(t)), t).toBe(true); });
});

describe('What can I make', () => {
  const own = (...ids: string[]) => new Set(ids);
  it('knows what every coffee needs, and it agrees with the recipe', () => {
    const words: [RegExp, string][] = [[/^(?!.*(condensed|evaporated|oat|almond|coconut) milk).*\bmilk\b/i, 'milk'], [/condensed milk/i, 'condensed'], [/evaporated/i, 'evaporated'], [/\bice\b(?! cream)/i, 'ice'], [/^(?!.*(ice|coconut) cream).*(whipp|double |single |light |salted |^)cream(?! liqueur| dispenser)/i, 'cream'], [/oat milk/i, 'oatmilk'], [/almond milk/i, 'almondmilk'], [/coconut milk/i, 'coconutmilk'], [/coconut water/i, 'coconutwater'], [/honey/i, 'honey'], [/maple syrup$/i, 'maple'], [/jaggery|karupatti|palm sugar/i, 'jaggery'], [/hazelnut syrup/i, 'hazelnut'], [/pistachio/i, 'pistachio'], [/peanut/i, 'peanut'],
      [/orange (juice|zest|syrup)/i, 'orange'], [/lemon peel|lemon juice/i, 'lemon'], [/lime juice/i, 'lime'], [/\brum\b/i, 'rum'], [/vodka/i, 'vodka'], [/tequila/i, 'tequila'], [/brandy/i, 'brandy'], [/coffee liqueur/i, 'coffeeliqueur'], [/orange liqueur/i, 'orangeliqueur'], [/licor 43/i, 'licor43'], [/soda water|sparkling water/i, 'soda'], [/lemonade/i, 'lemonade'], [/ginger beer/i, 'gingerbeer'], [/egg yolk|^egg$/i, 'egg'], [/avocado/i, 'avocado'], [/matcha/i, 'matcha'], [/phin/i, 'phin'], [/decoction/i, 'indian'], [/^(?!.*(white|hazelnut|liqueur)).*(chocolate|cocoa)/i, 'chocolate'], [/caramel (sauce|syrup)/i, 'caramel'], [/vanilla (syrup|sugar)/i, 'vanilla'], [/tonic/i, 'tonic'], [/whiskey/i, 'whiskey'], [/ice cream/i, 'icecream'], [/cardamom/i, 'cardamom'], [/cinnamon/i, 'cinnamon'], [/instant/i, 'instant'], [/cream dispenser/i, 'whipper']];
    for (const d of drinks) {
      const list = needs[d.id].flat();
      for (const id of list) expect(things.some((t) => t.id === id), `${d.id}: ${id}`).toBe(true);
      for (const n of recipes.find((r) => r.id === d.id)!.needs) if (!/if you like|to taste/i.test(n.amount) && !/for the top|on top|grated chocolate|^cocoa$|^cinnamon$|^nutmeg$/i.test(n.what)) for (const [say, id] of words) if (say.test(n.what)) expect(list, `${d.id} needs ${n.what}`).toContain(id);
    }
  });
  it('adds up', () => {
    const { now, next } = cook(own('beans', 'moka', 'milk', 'ice'));
    expect(now.map((m) => m.drink.id)).toEqual(expect.arrayContaining(['latte', 'iced-latte', 'moka-pot', 'cold-brew']));
    expect(now.map((m) => m.drink.id)).not.toContain('espresso');
    expect(instead('latte', own('beans', 'moka', 'milk'))).toMatch(/Moka/);
    expect(instead('latte', own('beans', 'machine', 'moka', 'milk'))).toBeUndefined();
    for (const s of next) for (const m of s.items) { expect(can(m.drink.id, own('beans', 'moka', 'milk', 'ice'))).toBe(false); expect(can(m.drink.id, own('beans', 'moka', 'milk', 'ice', s.thing.id))).toBe(true); }
    expect(cook(new Set(things.map((t) => t.id))).now).toHaveLength(menu.length);
    expect(cook(own()).now).toEqual([]);
  });
  it('remembers only real things', () => { expect([...owned('["milk","rocket"]')]).toEqual(['milk']); expect([...owned('broken')]).toEqual(START); expect([...owned(null)]).toEqual(START); expect(owned('[]').size).toBe(0); });
});
