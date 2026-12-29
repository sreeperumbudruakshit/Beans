import { describe, expect, it } from 'vitest';
import { advise, compare, FINE, LIMITS, machineLink, pace, read, speed, tastes, usual, type Shot, type Taste, type Tried } from '../src/data/brewmate/espresso';
import { Shot as Brew, start, type Roast } from '../src/engine/machine/brew';

const shot = (taste: Taste, seconds: number | null = 28, out: number | null = 36, more: Partial<Shot> = {}): Shot => ({ taste, seconds, out, dose: 18, roast: 'medium', ...more });
const fix = (...x: Parameters<typeof shot>) => advise(shot(...x)).fix;
const steps = ([lo, hi]: readonly [number, number, number], by: number) => Array.from({ length: Math.floor((hi - lo) / by) + 1 }, (_, i) => lo + i * by);

describe('Brewmate', () => {
  it('knows the textbook answers', () => {
    expect(fix('sour', 17)).toBe('finer');
    expect(fix('bitter', 42)).toBe('coarser');
    expect(fix('weak', 17)).toBe('finer');
    expect(fix('weak', 28)).toBe('shorter');
    expect(fix('weak', 28, 30)).toBe('more');
    expect(fix('weak', 30, 60)).toBe('finer'); // 60 g in 30 s is a fast shot
    expect(fix('strong', 45)).toBe('coarser');
    expect(fix('strong', 28)).toBe('longer');
    expect(fix('both', 28)).toBe('level');
    expect(fix('good', 28)).toBe('keep');
  });
  it('looks at the amount and the temperature once the time is right, never the grind', () => {
    expect(fix('sour', 28)).toBe('longer');
    expect(fix('sour', 30, 41)).toBe('hotter');
    expect(fix('sour', 28, 36, { roast: 'light' })).toBe('hotter');
    expect(fix('bitter', 28)).toBe('shorter');
    expect(fix('bitter', 27, 32)).toBe('cooler');
    expect(fix('bitter', 28, 36, { roast: 'dark' })).toBe('cooler');
  });
  it('sees a shot that barely ran, whatever it tasted like', () => { for (const t of ['sour', 'bitter', 'weak', 'strong'] as Taste[]) { expect(fix(t, 40, 12)).toBe('coarser'); expect(advise(shot(t, 40, 12)).title).toContain('two steps'); } });
  it('says so when the time and the taste disagree', () => { for (const s of [shot('sour', 45), shot('bitter', 15)]) { expect(advise(s).fix).toBe('level'); expect(advise(s).unsure).toBeTruthy(); } });
  it('still helps when nothing was measured, and calls it a guess', () => {
    const none = { dose: null, roast: null };
    expect([fix('sour', null, null, none), fix('bitter', null, null, none)]).toEqual(['finer', 'coarser']);
    expect(advise(shot('sour', null, null, none)).unsure).toContain('guess');
  });
  it('judges a single by its own amounts', () => {
    expect(usual(7)).toBe(25);
    expect(usual(18)).toBe(36);
    expect(speed({ dose: 7, out: 25, seconds: 25 })).toBe('right');
    expect(fix('sour', 14, 25, { dose: 7 })).toBe('finer');
  });
  it('calls every shot of the machine’s good recipes a normal speed', () => {
    for (const roast of ['light', 'medium', 'dark'] as Roast[]) { const s = new Brew(start(roast)).timeFor(36); expect(s, roast).toBeGreaterThan(FINE[0]); expect(s, roast).toBeLessThan(FINE[1]); }
  });
  it('goes back half a step after going too far', () => {
    const last: Tried = { ...shot('sour', 17), fix: 'finer', said: '' };
    expect(advise(shot('bitter', 44), last).title).toContain('half a step');
    expect(advise(shot('sour', 20), last).title).toBe('Grind one step finer');
  });
  it('compares with the last shot', () => {
    const last: Tried = { ...shot('sour', 17), fix: 'finer', said: '' };
    expect(compare(last, shot('sour', 21))).toContain('keep going');
    expect(compare(last, shot('sour', 26))).toContain('normal speed');
    expect(compare(last, shot('bitter', 45))).toContain('too far');
    expect(compare(last, shot('sour', 17))).toContain('Old grounds');
    expect(compare(last, shot('good', 27))).toBe('That did it.');
    expect(compare({ ...shot('weak'), fix: 'shorter', said: '' }, shot('bitter', 28, 30))).toBe('Last time it was weak, now it’s bitter.');
  });
  it('always gives one clear, possible answer', () => {
    const words = new Set<string>();
    for (const { id } of tastes) for (const roast of ['light', 'medium', 'dark', null] as const) for (const dose of [null, ...steps(LIMITS.dose, 2)]) for (const out of [null, ...steps(LIMITS.out, 4)]) for (const seconds of [null, ...steps(LIMITS.seconds, 5)]) {
      const s = { taste: id, roast, dose, out, seconds }, a = advise(s), say = [a.title, a.why, a.or, a.unsure].join(' ');
      if (/null|NaN|undefined|Infinity/.test([a.title, a.why, a.or ?? '', a.unsure ?? ''].join(' ')) || a.aim < 3 || a.aim > 95) throw new Error(JSON.stringify({ s, a }));
      if (a.fix === 'longer' && out !== null && a.aim <= out) throw new Error(`not longer ${JSON.stringify(s)} ${a.aim}`);
      if (a.fix === 'shorter' && out !== null && a.aim >= out) throw new Error(`not shorter ${JSON.stringify(s)} ${a.aim}`);
      words.add(say.length > 420 ? say : '');
    }
    expect([...words].filter(Boolean)).toEqual([]);
  });
  it('opens the machine with a shot that runs about as long', () => {
    for (const seconds of [18, 24, 28, 34]) {
      const q = new URLSearchParams(machineLink(shot('sour', seconds)).split('?')[1]), t = new Brew({ ...start('medium'), dose: +q.get('dose')!, grind: +q.get('grind')! }).timeFor(36);
      expect(Math.abs(t - seconds)).toBeLessThan(4.5);
    }
    expect(machineLink(shot('sour', null, null, { dose: null, roast: null }))).toBe('/machine/?from=brewmate&roast=medium&dose=18&grind=6');
  });
  it('ignores damaged memory', () => {
    for (const bad of [null, '', 'x', '[]', '{}', 'null', '{"taste":"loud"}']) expect(read(bad)).toBeUndefined();
    expect(read('{"taste":"sour","dose":900,"out":"a","seconds":17,"roast":"toString","fix":"explode"}')).toEqual({ taste: 'sour', dose: 22, out: null, seconds: 17, roast: null, fix: 'finer', said: 'Grind one step finer' });
    expect(pace({ dose: 18, out: 36, seconds: 28 })).toBe(28);
  });
});
