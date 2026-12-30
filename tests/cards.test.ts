import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { drinks } from '../src/data/coffees/drinks';

describe('Pictures and icons for sharing', () => {
  it('has a picture for every coffee, small enough for chat apps', () => {
    for (const id of ['beans', ...drinks.map((d) => d.id)]) {
      const file = `public/share/${id}.jpg`;
      expect(existsSync(file), `${file} is missing: open /make-cards/ in the dev server`).toBe(true);
      expect(statSync(file).size, file).toBeLessThan(300_000);
    }
  });
  it('has every icon at the size it says', () => {
    const { icons } = JSON.parse(readFileSync('public/site.webmanifest', 'utf8')) as { icons: { src: string; sizes: string }[] };
    for (const { src, sizes } of [...icons, { src: '/apple-touch-icon.png', sizes: '180x180' }]) {
      const png = readFileSync(`public${src}`);
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, src).toBe(sizes);
    }
  });
});
