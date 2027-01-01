import { describe, expect, it } from 'vitest';
import { toward } from '../src/engine/math';
import { Sharpness } from '../src/engine/sharpness';

/** Runs for some seconds, where `cost` says how long a frame takes at each level. Gives back every level it went through. */
function run(s: Sharpness, seconds: number, cost: (level: number) => number) {
  const seen = [s.level];
  for (let t = 0; t < seconds * 1000;) { const ms = cost(s.level); t += ms; if (s.frame(ms)) seen.push(s.level); }
  return seen;
}

it('moves evenly towards a target, and then stays there', () => {
  // It used to step back and forth around 1 forever, and that shook the bean and portafilter.
  for (const step of [0.0121, 0.0333, 0.0667, 1]) for (const to of [0, 1]) {
    let at = 1 - to;
    for (let i = 0; i < 200; i++) at = toward(at, to, step);
    for (let i = 0; i < 5; i++) { at = toward(at, to, step); expect(at).toBe(to); }
  }
});

describe('Sharpness', () => {
  it('stays sharp when frames are quick', () => { expect(run(new Sharpness(), 30, () => 16.7)).toEqual([0]); expect(run(new Sharpness(), 30, () => 6)).toEqual([0]); });
  it('draws less when that helps a slow graphics card', () => {
    const s = new Sharpness();
    run(s, 10, (level) => [40, 26, 17, 12][level]);
    expect(s.level).toBe(2);
    expect(s.slow).toBe(false);
  });
  it('goes back to sharp, and stays, when the browser is saving battery', () => {
    for (const ms of [33.3, 43, 50]) {
      const s = new Sharpness(), seen = run(s, 120, () => ms);
      expect(seen).toEqual([0, 1, 2, 0]);
      expect(s.slow).toBe(true);
    }
  });
  it('can draw less again later, once it has been quick in between', () => {
    const s = new Sharpness();
    run(s, 20, () => 33.3);
    run(s, 10, () => 16.7);
    expect(s.level).toBe(0);
    run(s, 10, (level) => [40, 26, 17, 12][level]);
    expect(s.level).toBe(2);
  });
  it('ignores a slow start', () => { const s = new Sharpness(); for (let i = 0; i < 12; i++) s.frame(100); expect(s.level).toBe(0); });
});
