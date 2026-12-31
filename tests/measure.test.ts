import { describe, expect, it } from 'vitest';
import { amounts, methods, MOST_CUPS, pot, pots, spoons, STRENGTHS, volume } from '../src/data/brewmate/measure';
import { recipes } from '../src/data/coffees/recipes';
import { drinks } from '../src/data/coffees/drinks';

describe('Measure for me', () => {
  it('gives exactly the recipe for one usual cup', () => {
    for (const [id, coffee, water, ml] of [['french-press', 15, 250, 215], ['drip', 15, 250, 215], ['pour-over', 15, 240, 210], ['aeropress', 18, 210, 185], ['cold-brew', 20, 220, 180], ['turkish', 7, 70, 65], ['siphon', 17, 240, 210]] as const) {
      expect(amounts(methods.find((m) => m.id === id)!, 1, ml, 1), id).toMatchObject({ coffee, water, goes: 1 });
      const text = JSON.stringify(recipes.find((r) => r.id === id)!.needs);
      expect(text, id).toMatch(new RegExp(`\\{${coffee}\\|`)); expect(text, id).toMatch(new RegExp(`\\{${water}\\|`));
      expect(drinks.find((d) => d.id === id)!.layers[0].ml).toBe(ml);
    }
    // Its recipe says 235 ml. This one rounds to the nearest 10.
    expect(amounts(methods.find((m) => m.id === 'cowboy-coffee')!, 1, 200, 1)).toMatchObject({ coffee: 20, water: 240 });
    // A phin and a South Indian filter make the coffee part of a drink, and their recipes are for a whole phin or filter.
    const phin = methods.find((m) => m.id === 'vietnamese')!, indian = methods.find((m) => m.id === 'south-indian')!;
    expect(amounts(phin, 1, 90, 1)).toMatchObject({ coffee: 14, water: 120, goes: 1 }); expect(amounts(phin, 3, 90, 1)).toMatchObject({ coffee: 42, goes: 3 });
    expect(amounts(indian, 2, 30, 1)).toMatchObject({ coffee: 30, water: 120, goes: 1 });
    expect(pot(3)).toMatchObject({ coffee: 15, water: 150 });
  });
  it('makes sense for every choice', () => {
    for (const m of methods) for (const s of m.sizes) for (const { by } of STRENGTHS) for (let cups = 1, last = 0; cups <= MOST_CUPS; cups++) {
      const a = amounts(m, cups, s.ml, by), of = `${m.id} ${cups} x ${s.ml} x ${by}`;
      expect(a.coffee, of).toBeGreaterThan(last); last = a.coffee;
      expect(a.water, of).toBeGreaterThan(cups * s.ml * 0.97);
      if (m.most) expect(a.each.water, of).toBeLessThanOrEqual(m.most + 20);
      expect(Math.abs(a.coffee / a.water * 1000 - m.dose * by) / (m.dose * by), of).toBeLessThan(0.09);
    }
    for (const p of pots) expect(pot(p.cups).coffee).toBeGreaterThan(5);
  });
  it('reads well', () => { expect(spoons(15)).toBe('2½ level tablespoons'); expect(spoons(6)).toBe('1 level tablespoon'); expect(spoons(3)).toBe('½ level tablespoon'); expect(volume(1500)).toBe('1.5 litres'); expect(volume(1000)).toBe('1 litre'); expect(volume(250)).toBe('250 ml'); });
});
