// A small flat drawing of a real cup, filled with the real amounts. Used for the icons and for Compare.
import { ingredients } from '../../data/coffees/ingredients';
import type { Drink } from '../../data/types';
import { vessels } from '../../data/coffees/vessels';
import { iceTop } from './ice';
import { CupShape, IcePile } from './volume';

export interface Picture { width: number; height: number; /** Pixels per cm. */ scale: number; /** How many straight pieces make up each curved side. */ steps?: number }
export const ICON: Picture = { width: 44, height: 42, scale: 3.3 };

export function flatCup(drink: Drink, poured = drink.layers.length, { width, height, scale, steps = 6 }: Picture = ICON) {
  const vessel = vessels[drink.vessel], cup = new CupShape(vessel), k = scale / ICON.scale;
  const pile = drink.ice && new IcePile(cup, drink.ice.grams, iceTop(cup, drink.ice.grams));
  const n = (v: number) => +v.toFixed(1), foot = height - k, floor = foot - 0.5 - vessel.base * scale * 0.8;
  const x = (h: number, side: number, grow = 0) => n(width / 2 + side * (cup.radiusAt(h) + grow) * scale), y = (h: number) => n(floor - h * scale);
  const heights = (a: number, b: number) => Array.from({ length: steps + 1 }, (_, i) => a + ((b - a) * i) / steps);
  /** The part of the cup between two heights. */
  const band = (a: number, b: number) => {
    const hs = heights(a, b);
    return `M${hs.map((h) => `${x(h, -1)} ${y(h)}`).join('L')}L${hs.reverse().map((h) => `${x(h, 1)} ${y(h)}`).join('L')}Z`;
  };
  let sum = 0;
  const bands = drink.layers.slice(0, poured).map((l, i) => {
    const a = cup.heightFor(sum, pile);
    sum += l.ml;
    const over = i + 1 < poured ? drink.layers[i + 1]?.mixed : undefined;
    return { d: band(a, cup.heightFor(sum, pile)), color: ingredients[over ?? l.mixed ?? l.ingredient].color };
  });
  const hs = heights(0, vessel.height);
  // The handle leaves the glass near the top, and always ends on it again.
  const from = vessel.height * 0.85, to = Math.max(vessel.height * 0.18, from - (9 * k) / scale), out = Math.min(x(from, -1), x(to, -1)) - 8.6 * k;
  return {
    bands,
    wall: `M${hs.slice().reverse().map((h) => `${x(h, -1, 0.25)} ${y(h)}`).join('L')}V${foot}H${x(0, 1, 0.25)}L${hs.map((h) => `${x(h, 1, 0.25)} ${y(h)}`).join('L')}`,
    handle: vessel.handle && `M${x(from, -1, 0.25)} ${y(from)}C${n(out)} ${n(y(from) - k)} ${n(out)} ${n(y(to) + k)} ${x(to, -1, 0.25)} ${y(to)}`,
    /** How much of the picture's height the cup needs, in pixels. */
    tall: n(height - floor + vessel.height * scale),
    cubes: drink.ice ? [[-3.2, 1, 12], [3.4, 1.6, -9], [-2.6, 7.6, -14], [3.6, 8.4, 16], [-0.4, 14, 6]].map(([cx, up, turn]) => ({ cx: width / 2 + cx * k, cy: floor - (up + 2.7) * k, turn })) : [],
    /** The side of an ice cube. */
    cube: 5.4 * k,
    /** Where the saucer ends on each side of the middle, or 0 if there isn't one. */
    saucer: vessel.saucer * 7.1 * scale,
    foot,
    /** Where the surface would be with this many ml, for a line across the cup. */
    level: (ml: number) => { const h = cup.heightFor(ml, pile); return { y: y(h), left: x(h, -1), right: x(h, 1) }; },
  };
}
