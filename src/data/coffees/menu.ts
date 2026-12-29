// The menu: which group each drink is in, and how strong it is. The amounts are in drinks.ts.
import { drinks } from './drinks';
import type { Drink } from '../types';

export interface Item { drink: Drink; group: GroupId; strength: 1 | 2 | 3 }
export type GroupId = 'espresso' | 'milk' | 'iced' | 'brewed' | 'world';

export const groups: { id: GroupId; name: string; about: string }[] = [
  { id: 'espresso', name: 'Espresso', about: 'Hot water pushed through fine coffee under pressure. Small and strong.' },
  { id: 'milk', name: 'With milk', about: 'Espresso and steamed milk. How much milk and foam you add changes the name.' },
  { id: 'iced', name: 'Iced', about: 'Poured over ice, or brewed cold from the start.' },
  { id: 'brewed', name: 'Brewed', about: 'Water soaks or drips through the coffee with little or no pressure. Lighter and longer.' },
  { id: 'world', name: 'Around the world', about: 'How other places make theirs.' },
];

/** In the order they appear, with 1 for mild, 2 for medium and 3 for strong. */
const list: Record<GroupId, [id: string, strength: 1 | 2 | 3][]> = {
  espresso: [['espresso', 3], ['ristretto', 3], ['lungo', 3], ['macchiato', 3], ['con-panna', 3], ['americano', 2], ['long-black', 3], ['red-eye', 3]],
  milk: [['cappuccino', 2], ['latte', 1], ['flat-white', 2], ['cortado', 3], ['piccolo', 2], ['mocha', 1], ['latte-macchiato', 1], ['cafe-au-lait', 1], ['breve', 2], ['caramel-latte', 1], ['vanilla-latte', 1]],
  iced: [['iced-latte', 2], ['iced-americano', 2], ['cold-brew', 3], ['nitro', 3], ['iced-mocha', 1], ['iced-caramel', 1], ['espresso-tonic', 2], ['affogato', 2], ['dalgona', 1]],
  brewed: [['pour-over', 2], ['french-press', 2], ['aeropress', 2], ['moka-pot', 3], ['drip', 2], ['siphon', 2]],
  world: [['south-indian', 2], ['turkish', 3], ['vietnamese', 3], ['cafe-bombon', 3], ['cafe-cubano', 3], ['galao', 2], ['bicerin', 2], ['einspanner', 3], ['irish-coffee', 2], ['frappe', 2], ['cafe-de-olla', 2], ['qahwa', 1]],
};
export const menu: Item[] = groups.flatMap(({ id: group }) => list[group].map(([id, strength]) => ({ group, strength, drink: drinks.find((d) => d.id === id)! })));

const MILKY = new Set(['steamed-milk', 'cold-milk', 'milk-foam', 'condensed-milk', 'cream']);
export const hasMilk = (d: Drink) => d.layers.some((l) => MILKY.has(l.ingredient));
/** Text for searching: small letters, no accents. */
export const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Other words people look for. These aren't shown anywhere. */
const ALSO: Record<string, string> = {
  espresso: 'short black', americano: 'black coffee', cortado: 'gibraltar', drip: 'filter black coffee', 'pour-over': 'v60 hario chemex filter black coffee', 'french-press': 'cafetiere plunger press pot',
  'moka-pot': 'stovetop espresso bialetti percolator', siphon: 'syphon vacuum pot', turkish: 'greek coffee cezve ibrik', 'south-indian': 'filter kaapi madras kumbakonam', vietnamese: 'ca phe sua da phin',
  qahwa: 'gahwa', frappe: 'cold coffee', 'iced-latte': 'cold coffee', dalgona: 'whipped', 'cafe-cubano': 'cuban', 'cold-brew': 'black coffee',
};
/** Everything a search can find a drink by. */
export const findable = (d: Drink) => plain([d.name, d.tagline, ...d.layers.map((l) => l.name), d.layers.some((l) => /chocolate/i.test(l.name)) ? 'cocoa' : '', ALSO[d.id] ?? ''].join(' '));
export const size = (d: Drink) => Math.round(d.layers.reduce((sum, l) => sum + (l.rises ? 0 : l.ml), 0));
