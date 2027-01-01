import { describe, expect, it } from 'vitest';
import { drinks } from '../src/data/coffees/drinks';
import { calendar, daysLeft, due, read, say, tasks, type Care } from '../src/data/care';
import { differences } from '../src/data/compare';
import { inFamily } from '../src/data/coffees/family';
import { coffeeFor, isWarm, picks } from '../src/data/coffees/today';
import { menu } from '../src/data/coffees/menu';
import { names, pieces, recipes } from '../src/data/coffees/recipes';
import { amount, amountOf, emptyMix, forecast, limit, moveTo, nameFor, partOf, parts, room, setAmount, suggest, taste, toDrink, type Mix, MOST_PARTS, setTop, partGroups, warning } from '../src/data/mix';
import { LivePour } from '../src/engine/cup/live';
import { ingredients } from '../src/data/coffees/ingredients';
import { vessels } from '../src/data/coffees/vessels';
import { iceTop } from '../src/engine/cup/ice';
import { emptyState, pourAt } from '../src/engine/cup/pour';
import { inkFor } from '../src/engine/view';
import { CupShape, IcePile } from '../src/engine/cup/volume';

describe('cups', () => {
  for (const vessel of Object.values(vessels)) {
    const cup = new CupShape(vessel);
    it(`${vessel.name} holds exactly ${vessel.capacityMl} ml, drawn at close to its written size`, () => {
      expect(cup.volumeBelow(cup.height)).toBeCloseTo(vessel.capacityMl, 6);
      expect(cup.fit).toBeGreaterThan(0.95);
      expect(cup.fit).toBeLessThan(1.05);
    });
    it(`${vessel.name} turns ml into height and back`, () => {
      for (const share of [0.05, 0.3, 0.6, 0.95]) {
        const ml = vessel.capacityMl * share;
        expect(cup.volumeBelow(cup.heightFor(ml))).toBeCloseTo(ml, 3);
      }
    });
  }
  it('matches the textbook answer for a plain cylinder', () => {
    const cup = new CupShape({ ...vessels['tall-glass'], capacityMl: Math.PI * 9 * 10, height: 10, profile: [[0, 3], [1, 3]] });
    expect(cup.heightFor(Math.PI * 9 * 4)).toBeCloseTo(4, 4);
  });
});

describe('ice', () => {
  const cup = new CupShape(vessels['tall-glass']);
  const pile = new IcePile(cup, 120, iceTop(cup, 120));
  it('raises the level by its own weight in liquid once it floats', () => {
    const level = cup.heightFor(186, pile);
    expect(cup.volumeBelow(level)).toBeCloseTo(186 + 120, 3);
    expect(pile.lift(level)).toBeGreaterThan(0);
  });
  it('rests on the bottom while there is little liquid', () => {
    const level = cup.heightFor(30, pile);
    expect(pile.lift(level)).toBe(0);
    expect(level).toBeGreaterThan(cup.heightFor(30));
  });
});

describe('drinks', () => {
  for (const drink of drinks) {
    const cup = new CupShape(vessels[drink.vessel]);
    const pile = drink.ice && new IcePile(cup, drink.ice.grams, iceTop(cup, drink.ice.grams));
    const total = (t: number) => pourAt(drink, t, emptyState(drink)).layers.reduce((sum, l) => sum + l.ml, 0);
    it(`${drink.name} uses known ingredients and has a source`, () => {
      for (const layer of drink.layers) expect(ingredients[layer.ingredient]).toBeDefined();
      expect(drink.sources.length).toBeGreaterThan(0);
    });
    it(`${drink.name} never overflows, and leaves some room at the top`, () => {
      for (let t = 0; t < 30; t += 0.1) expect(cup.heightFor(total(t), pile)).toBeLessThan(cup.height * 0.95);
    });
    it(`${drink.name} fills up before anyone gets bored`, () => {
      const { end } = pourAt(drink, 0, emptyState(drink));
      expect(end).toBeGreaterThan(1); // Mırra is only a sip
      expect(end).toBeLessThan(9);
    });
    it(`${drink.name} ends with exactly the amounts in the recipe`, () => {
      const state = pourAt(drink, 15, emptyState(drink));
      drink.layers.forEach((layer, i) => { if (!layer.rises) expect(state.layers[i].ml).toBeCloseTo(layer.ml, 6); });
    });
  }
});

describe('menu', () => {
  it('has no repeated ids', () => expect(new Set(menu.map((m) => m.drink.id)).size).toBe(menu.length));
  for (const { drink } of menu) it(`${drink.name} fits its cup and uses known ingredients`, () => {
    const cup = new CupShape(vessels[drink.vessel]), pile = drink.ice && new IcePile(cup, drink.ice.grams, iceTop(cup, drink.ice.grams));
    for (const l of drink.layers) expect(ingredients[l.ingredient]).toBeDefined();
    for (let t = 0; t < 30; t += 0.25) {
      const ml = pourAt(drink, t, emptyState(drink)).layers.reduce((sum, l) => sum + l.ml, 0);
      expect(cup.heightFor(ml, pile)).toBeLessThan(cup.height * 0.96);
    }
  });
  it('has readable text on every background', () => {
    const light = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((s) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const low = menu.map(({ drink: d }) => { const [a, b] = [light(d.background), light(inkFor(d.background))].sort((x, y) => y - x); return [d.id, +((a + 0.05) / (b + 0.05)).toFixed(2)] as const; }).filter(([, r]) => r < 4.5);
    expect(low).toEqual([]);
  });
});

describe('drink pages', () => {
  const find = (id: string) => menu.find((m) => m.drink.id === id)!;
  it('exist for every drink on the menu, and no others', () => expect(recipes.map((r) => r.id).sort()).toEqual(menu.map((m) => m.drink.id).sort()));
  for (const r of recipes) {
    const { drink } = find(r.id), poured = drink.layers.filter((l) => !l.rises), plainly = (text: string) => pieces(text).map((p) => p.text).join(''), words = plainly(r.steps.map((s) => s.do).join(' '));
    it(`${drink.name}: every step fills the cup further, and the last one finishes it`, () => {
      const fills = r.steps.flatMap((s) => s.fill ?? []);
      expect(fills).toEqual([...new Set(fills)].sort((a, b) => a - b));
      expect(fills.at(-1)).toBe(drink.layers.length);
    });
    it(`${drink.name}: the words and the cup agree on the coffee`, () => {
      const shot = poured.find((l) => l.ingredient === 'espresso');
      if (shot) expect(words).toMatch(new RegExp(`${shot.ml} (g|ml)`));
      for (const l of poured) if (!['steamed-milk', 'milk-foam', 'espresso', 'coffee'].includes(l.ingredient)) expect(words + plainly(r.needs.map((n) => n.amount).join(' '))).toContain(`${l.ml}`);
    });
    it(`${drink.name}: there is enough cold milk, once steaming has added air`, () => {
      const hot = poured.filter((l) => ['steamed-milk', 'milk-foam'].includes(l.ingredient)).reduce((sum, l) => sum + l.ml, 0), need = r.needs.find((n) => /whole milk/.test(n.what));
      if (!hot) return expect(need).toBeUndefined();
      const cold = +pieces(need!.amount).find((p) => p.per)!.text;
      expect(hot / cold).toBeGreaterThan(1.04);
      expect(hot / cold).toBeLessThan(1.34); // Arla: grow it by up to a third
    });
    it(`${drink.name}: links lead somewhere and sources have names`, () => {
      for (const n of r.near) expect(recipes.some((other) => other.id === n.id && n.id !== r.id)).toBe(true);
      for (const url of [...drink.sources, ...r.storySources]) expect(names[url], url).toBeTruthy();
    });
  }
  it('amounts for two cups are double', () => expect(pieces('About {110} ml').map((p) => (p.per ? +p.text * 2 : p.text)).join('')).toBe('About 220 ml'));
});

describe('make your own', () => {
  const make = (vessel: string, amounts: Record<string, number>, ice = 0): Mix => Object.entries(amounts).reduce((mix, [id, ml]) => setAmount(mix, id, ml), { ...emptyMix(vessel), ice });
  const CUPS = ['small-glass', 'cappuccino-cup', 'tall-glass'];
  /** Many different cups, made by pressing buttons at random but the same way every time. */
  const many = CUPS.flatMap((vessel, v) => Array.from({ length: 60 }, (_, n) => {
    let mix = emptyMix(vessel), seed = v * 100 + n + 1;
    const next = (k: number) => { seed = (seed * 16807) % 2147483647; return seed % k; };
    for (let i = 0; i < 3 + (n % 9); i++) { const p = parts[next(parts.length)]; mix = setAmount(mix, p.id, next(p.most / p.step + 2) * p.step); }
    return mix;
  }));
  it('names what you made', () => {
    expect(nameFor(make('cappuccino-cup', { espresso: 36 }))).toBe('espresso');
    expect(nameFor(make('cappuccino-cup', { espresso: 36, water: 110 }))).toBe('americano');
    expect(nameFor(make('cappuccino-cup', { espresso: 24, 'steamed-milk': 70, 'milk-foam': 60 }))).toBe('cappuccino');
    expect(nameFor(make('tall-glass', { chocolate: 20, espresso: 36, 'steamed-milk': 150 }))).toBe('mocha');
    expect(nameFor(make('tall-glass', { 'cold-milk': 150, espresso: 36 }, 120))).toBe('iced latte');
    expect(nameFor(make('tall-glass', { 'steamed-milk': 60 }))).toBeUndefined();
  });
  it('suggested amounts make the drink each cup is meant for', () => {
    const follow = (vessel: string, ice: number, ...ids: string[]) => nameFor(ids.reduce((mix, id) => { const s = suggest(mix, id)!; expect(s.fits).toBe(true); return setAmount(mix, id, s.best); }, { ...emptyMix(vessel), ice }));
    for (const ids of [['espresso', 'steamed-milk', 'milk-foam'], ['milk-foam', 'steamed-milk', 'espresso']]) {
      expect(follow('small-glass', 0, ...ids)).toBe('cortado');
      expect(follow('cappuccino-cup', 0, ...ids)).toBe('flat white');
      expect(follow('tall-glass', 0, ...ids)).toBe('latte');
    }
    for (const vessel of CUPS) expect(follow(vessel, 0, 'espresso', 'water')).toBe('americano');
    expect(follow('tall-glass', 120, 'espresso', 'cold-milk')).toBe('iced latte');
  });
  it('suggestions are whole steps, and possible', () => {
    for (const mix of many) for (const p of parts) {
      const s = suggest(mix, p.id);
      if (!s) continue;
      for (const n of [s.low, s.high, s.best]) expect(Math.abs(n / p.step - Math.round(n / p.step))).toBeLessThan(1e-9);
      expect(s.low).toBeLessThanOrEqual(s.best);
      expect(s.best).toBeLessThanOrEqual(s.high);
      if (s.fits && !(p.id === 'ice' && mix.vessel !== 'tall-glass')) expect(limit(mix, p.id)).toBeGreaterThanOrEqual(Math.min(s.best, amountOf(mix, p.id)));
    }
  });
  it('never overflows, whatever you add', () => {
    for (const mix of many) {
      expect(room(mix)).toBeGreaterThanOrEqual(0);
      const cup = new CupShape(vessels[mix.vessel]), pile = mix.ice ? new IcePile(cup, mix.ice, iceTop(cup, mix.ice)) : undefined;
      expect(cup.heightFor(amount(mix), pile)).toBeLessThan(cup.height * 0.96);
    }
  });
  it('moving to another cup keeps it from overflowing, and keeps everything in it', () => {
    for (const mix of many) for (const vessel of CUPS) {
      const next = moveTo(mix, vessel);
      expect(room(next)).toBeGreaterThanOrEqual(0);
      expect(next.layers.map((l) => l.id)).toEqual(mix.layers.map((l) => l.id));
      for (const l of next.layers) { expect(l.ml).toBeGreaterThan(0); expect(l.ml % partOf(l.id).step).toBe(0); }
    }
    expect(nameFor(moveTo(make('tall-glass', { espresso: 36, 'steamed-milk': 180, 'milk-foam': 25 }), 'small-glass'))).toBe('latte');
  });
  it('says what more would do, and is right about it', () => {
    for (const mix of many) for (const p of parts) {
      const f = forecast(mix, p.id), after = setAmount(mix, p.id, amountOf(mix, p.id) + p.step);
      if (f.next) expect(f.next).toEqual(after); else expect(amountOf(after, p.id)).toBe(amountOf(mix, p.id));
      expect(f.text.length).toBeGreaterThan(5);
    }
    const cup = make('cappuccino-cup', { espresso: 36, 'steamed-milk': 50 });
    expect(forecast(cup, 'steamed-milk').text).toContain('It becomes a flat white.');
    expect(forecast(make('cappuccino-cup', { espresso: 54 }), 'espresso').kind).toBe('over');
    expect(forecast(make('small-glass', { espresso: 36, 'steamed-milk': 80 }), 'steamed-milk').kind).toBe('full');
  });
  it('more milk is milder, more coffee is stronger, more caramel is sweeter', () => {
    const base = { espresso: 36, 'steamed-milk': 80, caramel: 15 }, now = taste(make('tall-glass', base));
    expect(taste(make('tall-glass', { ...base, 'steamed-milk': 90 })).strength).toBeLessThan(now.strength);
    expect(taste(make('tall-glass', { ...base, espresso: 42 })).strength).toBeGreaterThan(now.strength);
    expect(taste(make('tall-glass', { ...base, caramel: 20 })).sweetness).toBeGreaterThan(now.sweetness);
  });
  it('heavy things sink and light things float, whenever they were poured', () => {
    const keys = toDrink(make('tall-glass', { 'milk-foam': 20, 'steamed-milk': 60, caramel: 15, cream: 20, espresso: 36, chocolate: 20 })).layers.map((l) => l.key);
    expect(keys).toEqual(['caramel', 'chocolate', 'steamed-milk', 'espresso', 'cream', 'milk-foam']);
  });
  it('knows the coffees made with the newer ingredients', () => {
    const name = (amounts: Record<string, number>, ice = 0) => nameFor(make('tall-glass', amounts, ice));
    expect(name({ hazelnut: 20, espresso: 36, 'steamed-milk': 160 })).toBe('hazelnut latte');
    expect(name({ 'oat-milk': 160, espresso: 36, 'milk-foam': 20 })).toBe('oat latte');
    expect(name({ syrup: 20, espresso: 36, 'cold-milk': 150 }, 120)).toBe('iced vanilla latte');
    expect(name({ tonic: 120, espresso: 36 }, 120)).toBe('espresso tonic');
    expect(name({ coffee: 150 }, 120)).toBe('cold brew');
    expect(name({ 'almond-milk': 160, espresso: 36 }, 80)).toBe('iced almond milk latte');
    expect(name({ lavender: 15, espresso: 36, 'steamed-milk': 160 })).toBe('lavender latte');
    expect(name({ lemon: 160, espresso: 36 }, 120)).toBe('espresso lemonade');
    expect(toDrink(make('tall-glass', { syrup: 20, 'cold-milk': 100, pearls: 50 })).layers[0].key).toBe('pearls');
    expect(name({ orange: 110 }, 120)).toBeUndefined();
    expect(name({ honey: 10, rum: 20, espresso: 36 })).toBeUndefined();
  });
  it('warns about juice with milk, whichever goes in first', () => {
    const both = make('tall-glass', { orange: 60, espresso: 36, 'cold-milk': 60 });
    for (const id of ['orange', 'cold-milk']) expect(warning(both, id)).toMatch(/curdle/);
    expect(warning(make('tall-glass', { lemon: 60, 'cold-milk': 60 }), 'cold-milk')).toMatch(/^Lemonade is sour/);
    expect(suggest(make('tall-glass', { 'cold-milk': 100 }), 'orange')).toBeUndefined();
  });
  it('stops at seven things, and says why', () => {
    const full = make('tall-glass', { espresso: 6, chocolate: 5, caramel: 5, syrup: 5, honey: 5, cream: 5, 'milk-foam': 5 });
    expect(full.layers.length).toBe(MOST_PARTS);
    expect(limit(full, 'hazelnut')).toBe(0);
    expect(forecast(full, 'hazelnut').text).toMatch(/Seven/);
    expect(forecast(full, 'espresso').next).toBeDefined();
  });
  it('takes two things on top, one of each kind, and gives them back', () => {
    let mix = make('cappuccino-cup', { espresso: 36, 'milk-foam': 20 });
    for (const t of ['cocoa', 'nutmeg', 'crumbs']) mix = setTop(mix, t);
    expect(mix.top).toEqual(['nutmeg', 'crumbs']);
    expect(toDrink(mix).topping!.map((t) => t.kind)).toEqual(['dust', 'crumbs']);
    expect(moveTo(mix, 'small-glass').top).toEqual(mix.top);
    expect(setTop(mix, 'crumbs').top).toEqual(['nutmeg']);
    expect(toDrink(setTop(emptyMix(), 'cocoa')).topping).toBeUndefined();
  });
  it('has a colour and a tab for every part', () => {
    for (const p of parts) { expect(p.id === 'ice' || ingredients[p.as ?? p.id], p.id).toBeTruthy(); expect(partGroups.some((g) => g.id === p.group)).toBe(true); expect((p.short ?? p.name).length, p.name).toBeLessThan(13); }
  });
  it('the cup catches up with every change, even in the middle of a pour', () => {
    const live = new LivePour(toDrink(make('tall-glass', { espresso: 36, 'steamed-milk': 120 })));
    const total = () => live.state.layers.reduce((sum, l) => sum + l.ml, 0);
    let last = 0;
    const run = (seconds: number) => { for (let t = 0; t < seconds; t += 1 / 60) { live.step(1 / 60); expect(Math.abs(total() - last)).toBeLessThan(26); last = total(); for (const l of live.state.layers) expect(l.ml).toBeGreaterThanOrEqual(0); } };
    run(1);
    live.change(toDrink(make('tall-glass', { espresso: 6, 'steamed-milk': 120, chocolate: 20 })));
    run(0.5);
    live.change(toDrink(make('tall-glass', { 'steamed-milk': 40, chocolate: 30 })));
    run(9);
    expect(live.settled).toBe(true);
    expect(live.spent).toBe(true); // the espresso has gone, and can be forgotten
    expect(live.drink.layers.map((l, i) => [l.key, +live.state.layers[i].ml.toFixed(1)]).filter(([, ml]) => ml)).toEqual([['chocolate', 30], ['steamed-milk', 40]]);
  });
});

describe('today’s coffee', () => {
  const ids = new Set(menu.map((m) => m.drink.id));
  for (const [part, { warm, cool }] of Object.entries(picks)) for (const { ids: list } of [warm, cool]) it(`${part}: only real coffees, none twice, none with alcohol`, () => {
    expect(list.length).toBeGreaterThan(3);
    expect(new Set(list).size).toBe(list.length);
    for (const id of list) { expect(ids.has(id), id).toBe(true); expect(id).not.toBe('irish-coffee'); }
    if (part === 'night') for (const id of list) expect(menu.find((m) => m.drink.id === id)!.strength).toBe(1);
  });
  it('never offers iced coffee on a cool day', () => { for (const { cool } of [picks.morning, picks.afternoon, picks.night]) for (const id of cool.ids) expect(drinks.find((d) => d.id === id)!.hot).toBe(true); });
  it('is a different coffee the next day, and the same all through one night', () => {
    const at = (d: number, h: number) => coffeeFor(new Date(2026, 11, d, h), 'Europe/London').id;
    for (let d = 1; d < 28; d++) for (const h of [8, 14, 19, 23]) expect(at(d, h)).not.toBe(at(d + 1, h));
    expect(at(12, 23)).toBe(at(13, 2));
  });
  it('knows which half of the world has summer', () => {
    expect([isWarm(0, 'Australia/Sydney'), isWarm(0, 'Europe/Paris'), isWarm(6, 'Europe/Paris'), isWarm(6, 'Australia/Sydney'), isWarm(3, 'Asia/Kolkata'), isWarm(11, 'Asia/Kolkata'), isWarm(11, 'Asia/Singapore')]).toEqual([true, false, true, false, true, false, true]);
  });
});

describe('the family tree', () => {
  it('has every coffee on the menu, once', () => expect([...inFamily].sort()).toEqual(menu.map((m) => m.drink.id).sort()));
});

describe('compare', () => {
  const find = (id: string) => menu.find((m) => m.drink.id === id)!;
  it('says what is different', () => {
    expect(differences(find('mocha'), find('latte'))[0]).toBe('Both have the same 36 ml of espresso.');
    expect(differences(find('espresso'), find('pour-over'))[0]).toBe('Only Espresso uses a shot of espresso.');
  });
  it('always has something to say, about any two', () => { for (const a of menu) for (const b of menu) { const d = differences(a, b); expect(d.length).toBeGreaterThan(0); expect(d.join(' ')).not.toMatch(/undefined|NaN/); } });
});

describe('machine care', () => {
  const task = tasks.find((t) => t.id === 'espresso-week')!, care = (day?: number): Care => ({ gear: ['espresso'], done: day === undefined ? {} : { [task.id]: day } });
  it('says when a job is due, and never before it has been done once', () => {
    expect([care(), care(100), care(99), care(94), care(93), care(90)].map((c) => say(daysLeft(task, c, 100), task))).toEqual(['Not started', 'Done today', 'Due in 6 days', 'Due tomorrow', 'Due today', '3 days late']);
    expect(due(care(), 100)).toEqual([]);
    expect(due(care(93), 100)).toEqual([task]);
    expect(due({ ...care(93), gear: ['moka'] }, 100)).toEqual([]);
  });
  it('survives anything found in the browser’s storage', () => { for (const saved of [null, '', 'null', '{}', '[]', '{"gear":5}', '{"gear":["x"],"done":{"y":1}}']) expect(() => read(saved)).not.toThrow(); });
  it('writes a calendar file that calendars can read', () => {
    const file = calendar(tasks, care(98), 100, 'https://example.com/care/'), lines = file.split('\r\n'), count = (s: string) => lines.filter((l) => l === s).length, repeating = tasks.filter((t) => t.every).length;
    expect(count('BEGIN:VEVENT')).toBe(repeating);
    expect(count('END:VEVENT')).toBe(repeating);
    for (const l of lines) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    const mine = file.slice(file.indexOf(`UID:${task.id}@`));
    expect(mine).toContain('DTSTART;VALUE=DATE:19700416\r\n'); // day 105, when it is next due
    expect(mine).toContain('RRULE:FREQ=DAILY;INTERVAL=7\r\n');
    expect(file.replace(/\r\n /g, '')).toContain('Wash the drip tray with warm soapy water.\\n2. Empty the water tank\\, rinse it');
  });
});
