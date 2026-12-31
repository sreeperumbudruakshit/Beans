import { describe, expect, it } from 'vitest';
import { gear, tasks } from '../src/data/care';
import { drinks } from '../src/data/coffees/drinks';
import { areas, findProblems, lookUp, problem, problems, similar } from '../src/data/brewmate/problems';
import { source } from '../src/data/brewmate/sources';

const top = (typed: string, n = 1) => findProblems(typed).slice(0, n).map((p) => p.id);

describe('Problems', () => {
  it('are all complete, and point at things that exist', () => {
    expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length);
    for (const p of problems) {
      expect(areas.some((a) => a.id === p.area), p.id).toBe(true);
      expect(p.near.length, p.id).toBeGreaterThanOrEqual(2);
      for (const id of p.near) { expect(problem(id), `${p.id} > ${id}`).toBeDefined(); expect(id).not.toBe(p.id); }
      expect(p.then.length, p.id).toBeGreaterThan(0);
      expect(p.from.every((s) => source(s).url.startsWith('https://')), p.id).toBe(true);
      if ('drink' in p.show) expect(drinks.some((d) => d.id === (p.show as { drink: string }).drink), p.id).toBe(true);
      else { const { gear: g } = p.show; expect(gear.some((x) => x.id === g)).toBe(true); expect(tasks.some((t) => t.gear === g)).toBe(true); }
      for (const text of [p.name, p.why, p.first, ...p.then, p.careful ?? '']) { expect(text, p.id).not.toMatch(/[—']/); expect(text.length, `${p.id}: ${text}`).toBeLessThan(175); }
    }
    for (const a of areas) expect(problems.some((p) => p.area === a.id), a.id).toBe(true);
  });
  it('can be found by name', () => { for (const p of problems) expect(top(p.name, 2), p.name).toContain(p.id); });
  it.each([
    ['my milk has big bubbles', 'big-bubbles'], ['milk with bubbles', 'big-bubbles'], ['coffee tastes burnt', 'burnt'], ['tastes like burned', 'burnt'], ['no crema', 'no-crema'], ['there isn’t any crema on my espresso', 'no-crema'],
    ['espresso too fast', 'shot-fast'], ['shot is too slow', 'shot-slow'], ['water leaking from portafilter', 'leaks'], ['moka pot leaking', 'moka-leaks'], ['milk wont froth', 'no-foam'], ['steam wand not working', 'no-steam'],
    ['screeching noise when steaming', 'milk-screams'], ['oat milk curdles', 'milk-splits'], ['latte art', 'no-art'], ['v60 is stalling', 'drains-slow'], ['french press gritty', 'muddy'], ['plunger stuck', 'press-hard'],
    ['cold brew weak', 'cold-weak'], ['grinder jammed', 'grinder-stuck'], ['static', 'grinder-clumps'], ['how to store beans', 'store'], ['bean freezer', 'store'], ['watery coffee', 'weak'], ['sour coffee', 'sour'], ['acidic', 'sour'],
    ['sour and bitter', 'sour-and-bitter'], ['bittr', 'bitter'], ['chanelling', 'spraying'], ['machine leaks', 'leaks'], ['wet puck', 'wet-puck'], ['no pressure', 'low-pressure'], ['inconsistent', 'different'], ['iced coffee watery', 'iced-watery'],
    ['aeropress hard', 'aero-hard'], ['paper taste', 'papery'], ['nothing comes out', 'nothing-comes-out'], ['no water', 'no-water'], ['weak', 'weak'], ['screaming', 'milk-screams'], ['milk too hot', 'milk-burnt'], ['limescale', 'machine-slow'],
    ['coffee makes me anxious', 'jitters'], ['i cant sleep after coffee', 'cant-sleep'], ['acidity', 'stomach'], ['heartburn', 'stomach'], ['spilled coffee on my shirt', 'clothes'], ['yellow teeth', 'teeth'], ['coffee gets cold', 'goes-cold'],
    ['i dont have a grinder', 'no-grinder'], ['no steam wand', 'no-wand'], ['nespresso weak', 'pods-weak'], ['dalgona not fluffy', 'dalgona-flat'], ['filter kaapi decoction too thin', 'kaapi-weak'], ['microwave', 'reheat'], ['sugar doesnt melt in iced coffee', 'sugar-ice'],
    // Spelled wrong, run together, or split in two.
    ['bubles in milk', 'big-bubbles'], ['chanelling', 'spraying'], ['porta filter leaking', 'leaks'], ['latteart', 'no-art'], ['expresso to slow', 'shot-slow'], ['frenchpress muddy', 'muddy'], ['griner jamed', 'grinder-stuck'], ['curdeled', 'milk-splits'],
    ['krema missing', 'no-crema'], ['hedache', 'headache'], ['stomack ake', 'stomach'], ['decocsion', 'kaapi-weak'], ['coffe tasts bittter', 'bitter'], ['screaching', 'milk-screams'], ['jittry', 'jitters'], ['burnd taste', 'burnt'],
    // The newer coffees.
    ['my boba is hard', 'pearls-hard'], ['tapioca balls stuck together', 'pearls-sticky'], ['jelly not setting', 'jelly-soft'], ['my syrup has crystals', 'syrup-grainy'], ['caramel turned grainy', 'caramel-grainy'], ['irish coffee cream sank', 'cream-sinks'], ['whipped cream turned to butter', 'cream-grainy'], ['cream not whipping', 'cream-thin'],
    ['chocolate not melting', 'cocoa-lumps'], ['matcha clumps', 'matcha-lumps'], ['cinnamon floating on top', 'spice-gritty'], ['nutella wont dissolve', 'nut-butter'], ['butter floating on coffee', 'butter-slick'], ['jaggery milk split', 'jaggery-curdles'], ['gur coffee phat gaya', 'jaggery-curdles'], ['coconut milk separated', 'coconut-lumps'], ['lavender tastes like soap', 'floral-soap'],
    ['egg coffee smells', 'egg-smell'], ['egg yolk not fluffy', 'egg-thin'], ['cuban foam runny', 'espumita-runny'], ['tonic overflowed', 'fizz-over'], ['no fizz', 'fizz-flat'], ['lemon juice curdled milk', 'fruit-curdles'], ['orange coffee too sour', 'too-sharp'], ['frappe watery', 'blend-thin'], ['ice chunks in my frappe', 'blend-icy'],
    ['granita rock hard', 'granita-solid'], ['ice cream melted too fast', 'ice-cream-melts'], ['avocado turned brown', 'avocado-brown'], ['espresso martini no foam', 'shake-flat'], ['too sweet', 'too-sweet'], ['condensed milk at bottom', 'syrup-sinks'], ['cold foam runny', 'coldfoam-thin'], ['aeroccino stopped', 'frother-fails'], ['foam and milk separate', 'foam-stiff'],
    ['milk overflowed on the stove', 'milk-boils-over'], ['coffee too milky', 'too-milky'], ['weak moka pot', 'moka-weak'], ['aeropress watery', 'aero-weak'], ['machine keeps dripping', 'group-drips'], ['turkish coffee overflowed', 'turkish-over'], ['mud in turkish coffee', 'turkish-grit'], ['grounds in cowboy coffee', 'turkish-grit'], ['siphon stuck', 'siphon-stuck'], ['milk makes me bloated', 'milk-tummy'],
  ])('%s', (typed, id) => expect(top(typed, 2)).toContain(id));
  it('says what it searched for after fixing the spelling', () => {
    expect(lookUp('milk bubbels').read).toBe('milk bubbles');
    expect(lookUp('milk bubbles').read).toBeUndefined();
    expect(lookUp('no krema').read).toBe('no crema');
  });
  it('says nothing when it doesn’t know, and shows everything when nothing is typed', () => {
    for (const t of ['pizza', 'zzz', 'football', 'qwerty']) expect(findProblems(t), t).toEqual([]);
    expect(findProblems('')).toHaveLength(problems.length);
    expect(findProblems('', 'milk').every((p) => p.area === 'milk')).toBe(true);
    expect(findProblems('leaking').map((p) => p.id)).not.toContain('weak');
  });
  it('adds similar problems that aren’t already there', () => {
    const found = findProblems('no crema'), more = similar(found).map((p) => p.id);
    expect(more.length).toBeGreaterThan(1);
    for (const p of found) expect(more).not.toContain(p.id);
  });
});
