import { describe, expect, it } from 'vitest';
import { shots } from '../src/data/coffees/shots';
import { recipes } from '../src/data/coffees/recipes';
import { drinks } from '../src/data/coffees/drinks';
import { aim, crema, cremaShade, DOSES, emptyMoment, FULLEST, judge, LIMITS, push, Shot, start, YIELD, type Recipe, type Roast } from '../src/engine/machine/brew';

const roasts: Roast[] = ['light', 'medium', 'dark'];
const base = start('medium');
const time = (change: Partial<Recipe>) => new Shot({ ...base, ...change }).timeFor(36);
const taste = (change: Partial<Recipe>, grams = 36) => { const s = new Shot({ ...base, ...change }); return judge(s, Math.min(s.timeFor(grams) - 0.4, s.end)); };
const range = ([lo, hi, step]: readonly [number, number, number]) => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);

describe('a standard shot', () => {
  it('gives 36 g from 18 g in 25 to 30 seconds', () => {
    expect(time({})).toBeGreaterThan(25);
    expect(time({})).toBeLessThan(30);
  });
  it.each(roasts)('is balanced with a %s roast and its suggested settings', (roast) => {
    const s = new Shot(start(roast)), r = judge(s, s.timeFor(36));
    expect(r.title).toBe('Balanced');
    expect(r.change).toBeUndefined();
  });
  it('shows its first drops after 4 to 10 seconds', () => {
    expect(new Shot(base).firstDrop).toBeGreaterThan(4);
    expect(new Shot(base).firstDrop).toBeLessThan(10);
  });
});

describe('each control pushes the right way', () => {
  it('finer is always slower', () => { const t = range(LIMITS.grind).map((grind) => new Shot({ ...base, grind }).timeFor(12)); for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThan(t[i - 1]); });
  it('one step of grind changes the time clearly', () => { expect(time({ grind: 7 }) - time({})).toBeGreaterThan(3); expect(time({}) - time({ grind: 5 })).toBeGreaterThan(3); });
  it('more coffee is slower', () => expect(time({ dose: 20 })).toBeGreaterThan(time({ dose: 16 })));
  it('more pressure is much faster at first, then levels off', () => {
    expect(push(6) / push(3)).toBeGreaterThan(1.5);
    expect(push(9) / push(6)).toBeLessThan(1.15);
    expect(push(12) / push(9)).toBeLessThan(1.03);
  });
  it('coarse is sour and pale, very fine is bitter and dark', () => {
    expect(taste({ grind: 2 }).taste).toBe('sour');
    expect(taste({ grind: 9 }).taste).toBe('bitter');
    expect(cremaShade({ ...base, grind: 2 })).toBeLessThan(0.3);
    expect(cremaShade({ ...base, grind: 9 })).toBeGreaterThan(0.7);
  });
  it('hotter water takes out more', () => expect(taste({ heat: 97 }).taken).toBeGreaterThan(taste({ heat: 88 }).taken));
  it('dark roasts give up more than light ones', () => expect(taste({ roast: 'dark' }).taken).toBeGreaterThan(taste({ roast: 'light' }).taken));
  it('stopping early is sour and strong, late is thin', () => { expect(taste({}, 15).taste).toBe('sour'); expect(taste({}, 15).strength).toBeGreaterThan(taste({}, 54).strength); });
  it('a tilted tamp is noticed', () => expect(taste({ tilt: 0.8 }).change!.key).toBe('tilt'));
  it('old beans and light roasts make less crema', () => {
    expect(crema({ ...base, age: 'old' }, 36)).toBeLessThan(crema(base, 36) * 0.5);
    expect(crema({ ...base, roast: 'light' }, 36)).toBeLessThan(crema(base, 36));
  });
});

describe('the shot over time', () => {
  it('starts rich and turns pale', () => {
    const s = new Shot(base), early = s.at(s.firstDrop + 1, 99, emptyMoment()).rich, late = s.at(s.timeFor(50), 99, emptyMoment()).rich;
    expect(early).toBeGreaterThan(0.85);
    expect(late).toBeLessThan(0.3);
  });
  it('never overfills the glass or runs backwards, whatever you choose', () => {
    for (const grind of [1, 4, 7, 10]) for (const dose of [14, 21]) for (const pressure of [3, 12]) for (const tilt of [0, 1]) {
      const r = { ...base, grind, dose, pressure, tilt }, s = new Shot(r), m = emptyMoment();
      let last = -1;
      for (let t = 0; t < s.end + 5; t += 0.5) { s.at(t, s.end, m); expect(m.grams).toBeGreaterThanOrEqual(last); last = m.grams; }
      expect(last + crema({ ...r, age: 'fresh', roast: 'dark' }, last)).toBeLessThan(78);
      expect(last).toBeLessThan(FULLEST + 9);
    }
  });
});

describe('a single shot', () => {
  const single = start('medium', 7), s = new Shot(single);
  it('gives 25 g from 7 g in about 25 seconds, the Italian standard', () => {
    expect(aim(single)).toBe(25);
    expect(s.timeFor(25)).toBeGreaterThan(22.5);
    expect(s.timeFor(25)).toBeLessThan(27.5);
  });
  it('is judged for its own size, not as half a double', () => {
    expect(judge(s, s.timeFor(25)).title).toBe('Balanced');
    expect(judge(s, s.timeFor(12)).taste).toBe('sour');
    expect(judge(s, s.timeFor(12)).change!.to).toBe(25);
    expect(judge(s, s.timeFor(36)).change!.key).toBe('stop');
  });
  it('is steered back to a full basket', () => { for (const dose of [DOSES[7].range[0], DOSES[7].range[1]]) { const x = new Shot({ ...single, dose }); expect(judge(x, x.timeFor(25)).change).toMatchObject({ key: 'dose', to: 7 }); } });
  it('still uses up no more coffee than there is', () => { for (const grind of [1, 6, 10]) { const x = new Shot({ ...single, grind }), m = x.at(x.end + 9, x.end, emptyMoment()); expect(m.solids).toBeLessThan(7 * 0.28); } });
});

describe('the shot for each drink', () => {
  it('exists for every drink with a normal shot of espresso', () => {
    const odd = ['ristretto', 'lungo', 'piccolo', 'galao', 'carajillo', 'espresso-martini', 'magic', 'maple-macchiato', 'nous-nous', 'cafe-lagrima']; // a shorter or longer shot than the machine makes
    expect(shots.map((x) => x.id)).toEqual(recipes.map((r) => r.id).filter((id) => !odd.includes(id) && drinks.find((d) => d.id === id)!.layers.some((l) => l.ingredient === 'espresso')));
  });
  it.each(shots)('$name: matches the recipe on its page, and tastes balanced as set', ({ id, roast, basket }) => {
    const ml = drinks.find((d) => d.id === id)!.layers.find((l) => l.ingredient === 'espresso')!.ml, r = start(roast, basket), s = new Shot(r);
    expect(ml).toBe(YIELD[basket]);
    expect(recipes.find((x) => x.id === id)!.needs.some((n) => (n.amount === `{${basket}} g` || n.amount === `{${basket}|e} g`) && /coffee/.test(n.what))).toBe(true);
    expect(judge(s, s.timeFor(aim(r))).title).toBe('Balanced');
  });
});

describe('the advice', () => {
  it('leads to a balanced shot from anywhere, one change at a time', () => {
    const stuck: string[] = [];
    let most = 0;
    for (const roast of roasts) for (const grind of [1, 3, 5, 6, 8, 10]) for (const dose of [14, 16, 18, 20, 21]) for (const pressure of [3, 6, 9, 12]) for (const heat of [86, 93, 97]) for (const tilt of [0, 0.7]) for (const stopAt of [12, 36, 55]) {
      let r: Recipe = { roast, age: 'rested', grind, basket: 18, dose, pressure, heat, tilt }, grams = stopAt, n = 0;
      for (; n < 12; n++) {
        const s = new Shot(r), { change } = judge(s, Math.min(s.timeFor(grams), s.end));
        if (!change) break;
        if (change.key === 'stop') grams = change.to; else r = { ...r, [change.key]: change.to };
      }
      most = Math.max(most, n);
      if (n === 12) stuck.push(JSON.stringify({ roast, grind, dose, pressure, heat, tilt, stopAt }));
    }
    expect(stuck.slice(0, 5)).toEqual([]);
    expect(most).toBeLessThanOrEqual(8);
  });
});
