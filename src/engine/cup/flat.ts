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
  const n = (v: number) => +v.toFixed(1), foot = height - k, under = foot - (vessel.stem?.height ?? 0) * scale, floor = under - 0.5 - vessel.base * scale * 0.8;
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
  const hs = heights(0, vessel.height), mid = width / 2;
  const stem = vessel.stem ? `M${mid} ${n(under)}V${foot}M${n(mid - vessel.stem.foot * scale)} ${foot}H${n(mid + vessel.stem.foot * scale)}` : '';
  // What's on top, seen from the side, as thick lines with round ends.
  const full = poured >= drink.layers.length && drink.topping ? cup.heightFor(sum, pile) : 0, wide = cup.radiusAt(full) * scale;
  const tops = full ? drink.topping!.map(({ kind, color }, i) => {
    const thick = { dust: 1.7, drizzle: 1.8, zest: 1.5, peel: 2.2, beans: 3, crumbs: 2.4, leaves: 2, slice: 2, popcorn: 3.6 }[kind] * k, up = y(full) - thick * 0.35;
    const at = (list: number[], one: (x: number, i: number) => string) => list.map((s, j) => one(n(mid + s * wide), j)).join('');
    // Two toppings share the surface, instead of hiding each other.
    const spread = i ? [-0.45, 0.1, 0.6] : [-0.72, -0.3, 0.32, 0.75];
    const d = kind === 'drizzle' ? `M${n(mid - wide * 0.8)} ${n(up)}${at([-0.4, 0, 0.4, 0.8], (_, j) => `q${n(wide * 0.2)} ${n((j % 2 ? 2 : -2) * k)} ${n(wide * 0.4)} 0`)}`
      : kind === 'peel' ? `M${n(mid - 3 * k)} ${n(up)}c${n(0.5 * k)} ${n(-6 * k)} ${n(6 * k)} ${n(-6 * k)} ${n(6 * k)} 0`
      : kind === 'beans' ? at([-0.2, 0.02, 0.24], (cx) => `M${cx} ${n(up)}h${n(1.2 * k)}`)
      : kind === 'zest' ? at(spread, (cx, j) => `M${cx} ${n(up)}l${n(2 * k)} ${n((j % 2 ? 1 : -1) * k)}`)
      // Leaves stand up a little, and a slice lies flat.
      : kind === 'leaves' ? `M${n(mid + wide * 0.2)} ${n(up + 0.4 * k)}l${n(-3 * k)} ${n(-2.4 * k)}M${n(mid + wide * 0.2)} ${n(up + 0.4 * k)}l${n(2.6 * k)} ${n(-2.8 * k)}`
      : kind === 'slice' ? `M${n(mid - wide * 0.7)} ${n(up)}h${n(wide * 0.75)}`
      : kind === 'popcorn' ? at([-0.5, -0.05, 0.42], (cx, j) => `M${cx} ${n(up - (j % 2) * 0.8 * k)}h.01`)
      : at(kind === 'dust' ? [...spread, 0.05, 0.52, -0.52] : spread, (cx, j) => `M${cx} ${n(up - (j % 2) * 0.5 * k)}h.01`);
    return { d, color, thick: n(thick) };
  }) : [];
  // The handle leaves the glass near the top, and always ends on it again.
  const from = vessel.height * 0.85, to = Math.max(vessel.height * 0.18, from - (9 * k) / scale), out = Math.min(x(from, -1), x(to, -1)) - 8.6 * k;
  return {
    bands,
    wall: `M${hs.slice().reverse().map((h) => `${x(h, -1, 0.25)} ${y(h)}`).join('L')}V${n(under)}H${x(0, 1, 0.25)}L${hs.map((h) => `${x(h, 1, 0.25)} ${y(h)}`).join('L')}${stem}`,
    tops,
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
