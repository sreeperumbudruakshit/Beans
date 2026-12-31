// What can be made with what someone has. Water, a kettle and a hob are taken for granted.
import { menu, type Item } from '../coffees/menu';

export interface Thing { id: string; name: string; /** How it reads after "Get" or "With". */ as: string }
export const shelves: { name: string; things: Thing[] }[] = [
  {
    name: 'To brew with', things: [
      { id: 'machine', name: 'Espresso machine', as: 'an espresso machine' }, { id: 'moka', name: 'Moka pot', as: 'a moka pot' }, { id: 'press', name: 'French press', as: 'a French press' },
      { id: 'cone', name: 'Pour-over cone', as: 'a pour-over cone' }, { id: 'drip', name: 'Filter machine', as: 'a filter machine' }, { id: 'aeropress', name: 'AeroPress', as: 'an AeroPress' },
      { id: 'indian', name: 'South Indian filter', as: 'a South Indian filter' }, { id: 'phin', name: 'Vietnamese phin', as: 'a Vietnamese phin' }, { id: 'cezve', name: 'Turkish coffee pot', as: 'a Turkish coffee pot' },
      { id: 'siphon', name: 'Siphon', as: 'a siphon' }, { id: 'whipper', name: 'Cream dispenser', as: 'a cream dispenser' },
    ],
  },
  { name: 'Coffee', things: [{ id: 'beans', name: 'Beans or ground coffee', as: 'ground coffee' }, { id: 'instant', name: 'Instant coffee', as: 'instant coffee' }] },
  {
    name: 'In the kitchen', things: [
      { id: 'milk', name: 'Milk', as: 'milk' }, { id: 'ice', name: 'Ice', as: 'ice' }, { id: 'sugar', name: 'Sugar', as: 'sugar' }, { id: 'cream', name: 'Cream', as: 'cream' }, { id: 'chocolate', name: 'Chocolate', as: 'chocolate' },
      { id: 'caramel', name: 'Caramel sauce', as: 'caramel sauce' }, { id: 'vanilla', name: 'Vanilla syrup', as: 'vanilla syrup' }, { id: 'condensed', name: 'Condensed milk', as: 'condensed milk' }, { id: 'icecream', name: 'Vanilla ice cream', as: 'vanilla ice cream' },
      { id: 'tonic', name: 'Tonic water', as: 'tonic water' }, { id: 'cinnamon', name: 'Cinnamon', as: 'cinnamon' }, { id: 'cardamom', name: 'Cardamom', as: 'cardamom' }, { id: 'whiskey', name: 'Irish whiskey', as: 'Irish whiskey' },
    ],
  },
];
export const things = shelves.flatMap((s) => s.things);
export const thing = (id: string) => things.find((t) => t.id === id)!;

/** Any one of these will do. The first is what the recipe uses. */
type Need = string | string[];
/** Moka coffee is strong enough to stand in for espresso once milk, ice or water is added, but it has no crema. */
const SHOT = ['machine', 'moka'], BREWED = ['drip', 'cone', 'press', 'aeropress'], WITH = (...more: Need[]): Need[] => ['beans', SHOT, ...more];
export const needs: Record<string, Need[]> = {
  espresso: ['beans', 'machine'], ristretto: ['beans', 'machine'], lungo: ['beans', 'machine'], 'long-black': ['beans', 'machine'], macchiato: WITH('milk'), 'con-panna': WITH('cream'), americano: WITH(), 'red-eye': WITH(BREWED),
  cappuccino: WITH('milk'), latte: WITH('milk'), 'flat-white': WITH('milk'), cortado: WITH('milk'), piccolo: WITH('milk'), mocha: WITH('milk', 'chocolate'), 'latte-macchiato': WITH('milk'),
  'cafe-au-lait': ['beans', BREWED, 'milk'], breve: WITH('milk', 'cream'), 'caramel-latte': WITH('milk', 'caramel'), 'vanilla-latte': WITH('milk', 'vanilla'),
  'iced-latte': WITH('milk', 'ice'), 'iced-americano': WITH('ice'), 'cold-brew': ['beans', 'ice'], nitro: ['beans', 'whipper'], 'iced-mocha': WITH('milk', 'chocolate', 'ice'), 'iced-caramel': WITH('milk', 'caramel', 'ice'),
  'espresso-tonic': WITH('tonic', 'ice'), affogato: WITH('icecream'), dalgona: ['instant', 'sugar', 'milk', 'ice'],
  'pour-over': ['beans', 'cone'], 'french-press': ['beans', 'press'], aeropress: ['beans', 'aeropress'], 'moka-pot': ['beans', 'moka'], drip: ['beans', 'drip'], siphon: ['beans', 'siphon'],
  'south-indian': ['beans', 'indian', 'milk', 'sugar'], turkish: ['beans', 'cezve'], vietnamese: ['beans', 'phin', 'condensed', 'ice'], 'cafe-bombon': WITH('condensed'), 'cafe-cubano': WITH('sugar'), galao: WITH('milk'),
  bicerin: WITH('chocolate', 'milk', 'cream'), einspanner: WITH('cream'), 'irish-coffee': ['beans', [...BREWED, ...SHOT], 'whiskey', 'sugar', 'cream'], frappe: ['instant', 'ice'], 'cafe-de-olla': ['beans', 'cinnamon', 'sugar'], qahwa: ['beans', 'cardamom'],
};

const met = (need: Need, own: Set<string>) => (typeof need === 'string' ? own.has(need) : need.some((n) => own.has(n)));
export const can = (id: string, own: Set<string>) => needs[id].every((n) => met(n, own));
/** Said when it works, but not quite like the recipe. */
export function instead(id: string, own: Set<string>) {
  return needs[id].includes(SHOT) && !own.has('machine') && own.has('moka') ? 'Moka coffee instead of espresso' : undefined;
}
export interface Shopping { thing: Thing; items: Item[] }
/** What can be made now, and what one more thing would add, the most useful thing first. */
export function cook(own: Set<string>): { now: Item[]; next: Shopping[] } {
  // Only the coffees it knows the shopping list of.
  const known = menu.filter((m) => needs[m.drink.id]), now = known.filter((m) => can(m.drink.id, own));
  const next = things.filter((t) => !own.has(t.id)).map((t) => { const more = new Set(own).add(t.id); return { thing: t, items: known.filter((m) => !can(m.drink.id, own) && can(m.drink.id, more)) }; }).filter((s) => s.items.length);
  return { now, next: next.sort((a, b) => b.items.length - a.items.length) };
}

export const KEY = 'beans-kitchen';
/** Most people looking for a coffee recipe have coffee, milk, sugar and ice. The rest is theirs to tick. */
export const START = ['beans', 'milk', 'sugar', 'ice'];
/** What this browser remembers. Anything that isn't on the shelves any more is ignored. */
export function owned(saved: string | null): Set<string> {
  try { const list = JSON.parse(saved ?? 'null') as unknown; if (Array.isArray(list)) return new Set(list.filter((id) => things.some((t) => t.id === id))); } catch { /* damaged */ }
  return new Set(START);
}
