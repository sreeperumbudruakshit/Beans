import { describe, expect, it } from 'vitest';
import { drinks } from '../src/data/coffees/drinks';
import { pieces, recipes } from '../src/data/coffees/recipes';
import { inWords, read } from '../src/data/tweak';

const drink = (id: string) => drinks.find((d) => d.id === id)!;
const note = (id: string, what: RegExp, cups: number, mine = {}) => { const n = recipes.find((r) => r.id === id)!.needs.find((x) => what.test(x.what))!; return read(drink(id), mine, pieces(n.why!), cups); };

describe('Notes beside the ingredients', () => {
  it('say amounts in words', () => {
    expect(inWords('Two tablespoons', 2)).toBe('Four tablespoons');
    expect(inWords('One tablespoon', 2)).toBe('Two tablespoons');
    expect(inWords('half a tablespoon', 2)).toBe('one tablespoon');
    expect(inWords('1½ tablespoons', 2)).toBe('Three tablespoons'.toLowerCase());
    expect(inWords('a quarter of a cup', 2)).toBe('half a cup');
    expect(inWords('One tablespoon', 1.5)).toBe('1½ tablespoons');
    expect(inWords('Two tablespoons', 0.5)).toBe('One tablespoon');
    expect(inWords('One medium banana', 2)).toBe('Two medium bananas');
    expect(inWords('half a cup', 2)).toBe('one cup');
  });
  it('follow the number of cups', () => {
    expect(note('latte', /ground coffee/, 1)).toMatch(/About 3 level/);
    expect(note('latte', /ground coffee/, 2)).toMatch(/About 6 level/);
    expect(note('mocha', /chocolate/, 2)).toMatch(/About 8 teaspoons/);
    expect(note('vietnamese', /condensed/, 2)).toBe('Four tablespoons.');
    expect(note('french-press', /water/, 2)).toMatch(/about 430 ml/);
    expect(note('baileys-coffee', /black coffee/, 2)).toBe('Use about 26 g of coffee and 420 ml of water.');
  });
  it('read the same as they’re written for one cup, and change no plain number left in a spoon or a scoop', () => {
    for (const r of recipes) for (const n of r.needs) {
      if (!n.why) continue;
      expect(read(drink(r.id), {}, pieces(n.why), 1), r.id).toBe(pieces(n.why).map((p) => p.text).join(''));
      for (const cups of [1, 2]) expect(read(drink(r.id), {}, pieces(n.why), cups), r.id).not.toMatch(/undefined|NaN|[{}|]/);
      // A spoonful that isn't marked would stay the same for two cups.
      if (/\{/.test(n.amount) && !/ holds /.test(n.why)) expect(pieces(n.why).filter((p) => !p.amount).map((p) => p.text).join(' '), `${r.id}: ${n.why}`).not.toMatch(/^(about )?(one|two|three|half a|a heaped|\d+½?) (level |more |medium )?(tea|table)?(spoon|scoop|banana)/i);
    }
  });
});
