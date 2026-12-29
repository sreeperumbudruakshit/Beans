import { describe, expect, it } from 'vitest';
import { drinks } from '../src/data/coffees/drinks';
import { menu } from '../src/data/coffees/menu';
import { pieces, recipes } from '../src/data/coffees/recipes';
import { amountIn, becomes, blend, change, changed, choose, clash, doses, holds, limit, poured, read, said, sizeOf, strengthOf, tastes, tip, version, type Mine, type Taste } from '../src/data/tweak';
import { vessels } from '../src/data/coffees/vessels';
import { iceTop } from '../src/engine/cup/ice';
import { LivePour } from '../src/engine/cup/live';
import { emptyState, pourAt, timeOf } from '../src/engine/cup/pour';
import { CupShape, IcePile } from '../src/engine/cup/volume';

const find = (id: string) => drinks.find((d) => d.id === id)!;
const dose = (id: string, name: string) => doses(find(id)).find((d) => d.name === name)!;
const set = (id: string, amounts: Record<string, number>) => Object.entries(amounts).reduce<Mine>((m, [name, ml]) => change(find(id), m, dose(id, name), ml), {});
const named = (id: string, ...names: string[]) => names.map((n) => tastes(find(id)).find((t) => t.name === n)!);
/** Tapping the buttons one after another, as a visitor would. */
const tap = (id: string, ...names: string[]) => named(id, ...names).reduce<{ chosen: Taste[]; left: Taste[] }>((was, t) => choose(find(id), was.chosen, t), { chosen: [], left: [] });
const lit = (id: string, ...names: string[]) => tap(id, ...names).chosen.map((t) => t.name);
/** Everything a recipe says, with someone's own amounts. */
const words = (id: string, mine: Mine, cups = 1) => {
  const r = recipes.find((x) => x.id === id)!, say = (t: string) => read(find(id), mine, pieces(t), cups);
  return [...r.needs.flatMap((n) => [`${say(n.amount)} ${n.what}`, n.why ? say(n.why) : '']), ...r.steps.flatMap((s) => [say(cups > 1 && s.two ? s.two : s.do), s.why ? say(s.why) : ''])].filter(Boolean).join('\n');
};
const fits = (id: string, mine: Mine) => {
  const drink = find(id), v = version(drink, mine), cup = new CupShape(vessels[drink.vessel]), pile = v.ice ? new IcePile(cup, v.ice.grams, iceTop(cup, v.ice.grams)) : undefined, ml = v.layers.reduce((s, l) => s + l.ml, 0);
  expect(ml + (v.ice?.grams ?? 0)).toBeLessThanOrEqual(holds(drink));
  expect(cup.heightFor(ml, pile)).toBeLessThan(cup.height * 0.97);
  expect(v.layers.length).toBe(drink.layers.length);
};

describe('Your own amounts, on every coffee', () => {
  for (const drink of drinks) it(drink.name, () => {
    const list = doses(drink);
    expect(changed(drink, {})).toBe(false);
    expect(new Set(list.map((d) => d.name)).size).toBe(list.length);
    for (const d of list) {
      expect(d.values, d.name).toContain(d.start);
      expect(d.values.length, d.name).toBeGreaterThan(3);
      expect(d.values[0]).toBeGreaterThan(0);
      expect([...d.values].sort((a, b) => a - b)).toEqual(d.values);
      for (const to of d.values) {
        const mine = change(drink, {}, d, to), t = tip(drink, mine, d);
        fits(drink.id, mine);
        expect(t.title + t.text + words(drink.id, mine)).not.toMatch(/undefined|NaN|null|[{}|[\]]/);
        if (amountIn(d, mine) !== d.start) expect(t.text.length, `${d.name} ${to}`).toBeGreaterThan(5);
      }
    }
  });
  it('carries on from the recipe without emptying the cup, and settles on the new amounts', () => {
    for (const drink of drinks) for (const d of doses(drink)) for (const to of [d.values[0], limit(drink, {}, d)]) {
      const start = version(drink, {}), state = emptyState(drink);
      pourAt(drink, 30, state);
      const live = new LivePour(start, 0, state), before = state.layers.reduce((s, l) => s + l.ml, 0), goal = version(drink, change(drink, {}, d, to));
      live.change(goal);
      live.step(1 / 60);
      expect(live.state.layers.reduce((s, l) => s + l.ml, 0)).toBeGreaterThan(before * 0.6);
      for (let i = 0; i < 1800; i++) live.step(1 / 60);
      expect(live.settled, `${drink.id} ${d.name}`).toBe(true);
      for (const l of goal.layers) expect(live.state.layers[live.drink.layers.findIndex((x) => x.key === l.key)].ml, `${drink.id} ${l.name}`).toBeCloseTo(l.ml, 0);
    }
  });
  it('pours your version from the start, too', () => {
    for (const drink of drinks) for (const t of tastes(drink)) {
      const own = poured(drink, blend(drink, [t])!), state = emptyState(own);
      pourAt(own, 40, state);
      own.layers.forEach((l, i) => l.rises || expect(state.layers[i].ml, `${drink.id} ${l.name}`).toBeCloseTo(l.ml, 1));
    }
  });
  it('stops at each step before the next pour begins', () => {
    for (const drink of drinks) for (const own of [drink, ...tastes(drink).map((t) => poured(drink, blend(drink, [t])!)), ...doses(drink).flatMap((d) => d.values.map((v) => poured(drink, change(drink, {}, d, v))))]) for (let i = 1; i < own.layers.length; i++) {
      if (own.layers[i].rises) continue;
      const state = emptyState(own);
      pourAt(own, timeOf(own, i, 0), state);
      expect(state.pouring, `${drink.id} ${i}`).toBeLessThan(i);
    }
  });
  it('knows when it turns into another coffee', () => {
    expect(becomes(find('espresso'), set('espresso', { Espresso: 20 }))?.id).toBe('ristretto');
    expect(becomes(find('espresso'), set('espresso', { Espresso: 54 }))?.id).toBe('lungo');
    expect(becomes(find('lungo'), set('lungo', { Espresso: 36 }))?.id).toBe('espresso');
    expect(becomes(find('latte'), set('latte', { 'Steamed milk': 100 }))?.id).toBe('flat-white');
    for (const d of drinks) expect(becomes(d, {})).toBeUndefined();
  });
});

describe('Taste buttons', () => {
  for (const drink of drinks) it(drink.name, () => {
    const list = tastes(drink);
    expect(list.length).toBeGreaterThanOrEqual(2);
    expect(new Set(list.map((t) => t.id)).size).toBe(list.length);
    // Every order of taps ends somewhere that fits, is really what the buttons say, and doesn't add up over time.
    const go = (chosen: Taste[], deep: number) => {
      const mine = chosen.length ? blend(drink, chosen)! : {};
      expect(mine, chosen.map((t) => t.name).join(' + ')).toBeDefined();
      expect(changed(drink, mine)).toBe(chosen.length > 0);
      fits(drink.id, mine);
      for (const t of list) {
        const next = choose(drink, chosen, t), now = blend(drink, next.chosen) ?? {}, s = said(drink, now, next.chosen, next.left);
        expect(next.chosen.includes(t)).toBe(!chosen.includes(t));
        expect(next.chosen.some((a) => next.chosen.some((b) => clash(a, b)))).toBe(false);
        expect(s.title + s.text + words(drink.id, now) + words(drink.id, now, 2)).not.toMatch(/undefined|NaN|null|[{}|[\]]/);
        // "There's no room" is only ever said when the cup really is nearly full.
        if (next.left.length) expect(sizeOf(drink, now) + (now.ice ?? drink.ice?.grams ?? 0), s.text).toBeGreaterThan(holds(drink) * 0.88);
        if (deep) go(next.chosen, deep - 1);
      }
    };
    go([], 3);
  });
  it('always start from the recipe', () => {
    for (const drink of drinks) for (const a of tastes(drink)) for (const b of tastes(drink)) if (clash(a, b)) {
      const { chosen } = choose(drink, [a], b);
      expect(chosen).toEqual([b]);
      expect(blend(drink, chosen)).toEqual(blend(drink, [b]));
    }
    expect(lit('latte', 'Milkier', 'Stronger')).toEqual(['Stronger']);
    expect(lit('latte', 'Stronger', 'Stronger')).toEqual([]);
  });
  it('go together, in any order', () => {
    for (const id of ['latte', 'cappuccino', 'flat-white', 'cortado', 'piccolo', 'galao', 'breve']) expect(lit(id, 'Foamier', 'Stronger'), id).toEqual(['Stronger', 'Foamier']);
    for (const drink of drinks) { const names = tastes(drink).map((t) => t.name); if (names.includes('Stronger') && names.includes('Bigger')) expect(lit(drink.id, 'Bigger', 'Stronger'), drink.id).toEqual(['Stronger', 'Bigger']); }
    expect(blend(find('latte'), tap('latte', 'Bigger', 'Foamier', 'Stronger').chosen)).toEqual(blend(find('latte'), tap('latte', 'Stronger', 'Foamier', 'Bigger').chosen));
  });
  it('do what they say', () => {
    for (const drink of drinks) for (const t of tastes(drink)) {
      const mine = blend(drink, [t])!, before = sizeOf(drink, {}), after = sizeOf(drink, mine);
      if (t.name === 'Bigger' || t.name === 'Longer') expect(after).toBeGreaterThan(before);
      if (t.name === 'Smaller' || t.name === 'Shorter') expect(after).toBeLessThan(before);
      if (t.name === 'Less icy') expect(mine.ice).toBeLessThan(drink.ice!.grams);
    }
  });
  it('move the strength', () => {
    expect(strengthOf(find('latte'), {}, 1)).toBe(1);
    expect(strengthOf(find('latte'), set('latte', { 'Steamed milk': 110 }), 1)).toBe(2);
    expect(strengthOf(find('pour-over'), { g: 130 }, 2)).toBe(3);
    for (const { drink, strength } of menu) expect(strengthOf(drink, {}, strength)).toBe(strength);
  });
});

describe('The recipe follows', () => {
  it('and says exactly what it always did when nothing has changed', () => {
    for (const { id } of recipes) expect(words(id, {})).toBe(recipes.filter((r) => r.id === id).flatMap((r) => [...r.needs.flatMap((n) => [`${n.amount} ${n.what}`, n.why ?? '']), ...r.steps.flatMap((s) => [s.do, s.why ?? ''])]).filter(Boolean).join('\n').replace(/[{[]([^|{}[\]]+)(\|[^}\]]+)?[}\]]/g, '$1'));
  });
  it('every amount in the cup changes something in the words', () => {
    // These are made by the pot, so the words don't say how much ends up in the cup.
    const pots = ['moka-pot', 'cafe-de-olla'];
    for (const drink of drinks) if (!pots.includes(drink.id)) for (const d of doses(drink)) {
      // Cold milk is rounded, so a few ml less foam may not show, but a lot more does.
      expect([d.values[0], d.values.at(-1)!].some((to) => words(drink.id, { [d.key]: to }) !== words(drink.id, {})), `${drink.id} ${d.name}`).toBe(true);
    }
  });
  it('with the right numbers', () => {
    expect(words('latte', { l1: 90 })).toContain('About 90 ml cold whole milk');
    expect(words('espresso', { l0: 44 })).toContain('Stop when 44 g is in the cup, after about 30 to 35 seconds.');
    expect(words('cappuccino', { l0: 50 })).toContain('14 g of coffee in, 50 ml out');
    expect(words('cappuccino', { l0: 50 }, 2)).toMatch(/^28 g ground coffee/);
    expect(words('pour-over', { g: 120 })).toContain('Add 18 g of coffee');
    expect(words('pour-over', { l0: 105 })).toMatch(/^8 g ground coffee\n120 ml water/);
    expect(words('iced-latte', { ice: 80 }, 2)).toContain('160 g ice');
    expect(words('dalgona', { l1: 60 })).toContain('1½ tbsp instant coffee');
  });
});
