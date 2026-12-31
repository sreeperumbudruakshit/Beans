import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { vessels } from '../src/data/coffees/vessels';
import { fitCup, liftOf, project } from '../src/engine/view';

describe('Cups on phones', () => {
  it('always show their whole rim, in any space', () => {
    for (const v of Object.values(vessels)) for (const width of [320, 344, 360, 375, 393, 440, 768]) for (const height of [120, 170, 210, 280, 340, 450, 600]) for (const least of [0, 40, height * 0.2]) {
      const wide = Math.min(width * 1.05, height * 1.2, 560), { size, y } = fitCup(v, 100, 100 + height, wide, 0.2, least);
      const rim = v.profile[v.profile.length - 1][1] + v.wall, back = project({ x: 0, y, size }, v.span, 0, v.base + v.height + liftOf(v), -rim).y;
      expect(back, `${v.id} in ${width}x${height}`).toBeGreaterThanOrEqual(99.9);
      expect(y).toBeLessThanOrEqual(100 + height - least + 0.1);
      expect(size).toBeLessThanOrEqual(Math.max(40, wide));
    }
  });
  it('keep their size when there’s room', () => {
    expect(fitCup(vessels['espresso-glass'], 0, 400, 380).size).toBe(380);
    expect(fitCup(vessels['latte-glass'], 0, 300, 380).size).toBeLessThan(380);
  });
});

describe('The sheet on phones', () => {
  it('is never hidden by the fade that’s meant for wide screens', () => {
    // It once opened unseen near the end of the homepage's menu, and blocked every tap.
    const faded = readFileSync('src/styles/menu.css', 'utf8').split('\n').filter((line) => /\.side\b[^{]*\{[^}]*opacity: 0/.test(line));
    expect(faded.length).toBeGreaterThan(0);
    for (const line of faded) expect(line).toMatch(/^@media \(min-width: 900px\)/);
  });
});
