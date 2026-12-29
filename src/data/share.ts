// A link to one coffee, made someone's own way, like /latte/?make=stronger,foamier or /latte/?espresso=44.
import { amountIn, an, blend, changed, clash, differences, doses, joined, limit, small, tastes, type Mine, type Taste } from './tweak';
import type { Drink } from './types';

const key = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-');

/** What goes after the coffee's address. Nothing for the recipe as it is. */
export function linkFor(drink: Drink, mine: Mine, chosen: Taste[], cups: number) {
  const parts = chosen.length ? [`make=${chosen.map((t) => t.id).join(',')}`] : [...(mine.g ? [`coffee-strength=${mine.g}`] : []), ...doses(drink).filter((d) => amountIn(d, mine) !== d.start).map((d) => `${key(d.name)}=${amountIn(d, mine)}`)];
  if (cups > 1) parts.push(`cups=${cups}`);
  return parts.length ? `?${parts.join('&')}` : '';
}
/** What a link asks for. Anything that isn't a real amount for this coffee, or doesn't fit the cup, is left out. */
export function fromLink(drink: Drink, query: string): { mine: Mine; chosen: Taste[]; cups: number } {
  const asked = new URLSearchParams(query), ids = (asked.get('make') ?? '').split(','), cups = asked.get('cups') === '2' ? 2 : 1;
  const chosen = tastes(drink).filter((t) => ids.includes(t.id)), blended = chosen.some((a) => chosen.some((b) => clash(a, b))) ? undefined : blend(drink, chosen);
  if (chosen.length && blended) return { mine: blended, chosen, cups };
  const mine: Mine = {}, strength = Number(asked.get('coffee-strength'));
  if ([80, 90, 110, 120, 130].includes(strength) && tastes(drink).some((t) => t.moves[0][0] === 'g')) mine.g = strength;
  const wanted = doses(drink).flatMap((d) => { const n = Number(asked.get(key(d.name))); return d.values.includes(n) && n !== d.start ? [{ d, n }] : []; });
  // Less of something can make room for more of something else, so that goes first.
  for (const { d, n } of wanted.sort((a, b) => a.n - a.d.start - (b.n - b.d.start))) if (n <= d.start || n <= limit(drink, mine, d)) mine[d.key] = n;
  return { mine, chosen: [], cups };
}
/** The words that go with a link in a message. */
export function wordsFor(drink: Drink, mine: Mine, chosen: Taste[]) {
  if (!changed(drink, mine)) return `How to make ${an(drink)}`;
  return `My ${small(drink.name)}: ${chosen.length ? joined(chosen.map((t) => t.name)).toLowerCase() : [mine.g ? `${Math.abs(mine.g - 100)}% ${mine.g > 100 ? 'more' : 'less'} ground coffee` : '', differences(drink, mine)].filter(Boolean).join(', ')}`;
}
