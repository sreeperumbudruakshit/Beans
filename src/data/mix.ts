// Make your own: how much of each thing is in the cup, how much is usual, and what adding more would do.
import { ingredients } from './coffees/ingredients';
import type { Drink, Layer } from './types';
import { vessels } from './coffees/vessels';

interface Part {
  id: string; name: string; unit: string;
  /** One tap of + or −. */
  step: number;
  /** The most the slider allows, if the cup has room. */
  most: number;
  /** Where it ends up: 0 sinks, 1 stays in the middle in the order it was poured, 2 and 3 float. */
  rests: 0 | 1 | 2 | 3;
  about: string;
  /** What a little more does, and what it does past the usual amount. */
  more: string; tooMuch: string;
}
export const parts: Part[] = [
  { id: 'espresso', name: 'Espresso', unit: 'ml', step: 6, most: 72, rests: 1, about: 'A small, strong shot. It’s the base of most coffees.', more: 'Stronger and bolder.', tooMuch: 'Very strong and bitter, with a lot of caffeine.' },
  { id: 'water', name: 'Hot water', unit: 'ml', step: 10, most: 300, rests: 1, about: 'Makes espresso longer and lighter without changing its flavour much.', more: 'Longer and milder.', tooMuch: 'Thin and watery.' },
  { id: 'steamed-milk', name: 'Steamed milk', unit: 'ml', step: 10, most: 300, rests: 1, about: 'Milk heated with steam until it’s smooth and slightly sweet.', more: 'Softer and milder.', tooMuch: 'Very milky. The coffee gets hard to taste.' },
  { id: 'cold-milk', name: 'Cold milk', unit: 'ml', step: 10, most: 300, rests: 1, about: 'Straight from the fridge, for iced drinks.', more: 'Softer and milder.', tooMuch: 'Very milky. The coffee gets hard to taste.' },
  { id: 'milk-foam', name: 'Milk foam', unit: 'ml', step: 5, most: 100, rests: 3, about: 'Milk full of tiny air bubbles. It’s light, so it always rises to the top.', more: 'Lighter, with a thicker top.', tooMuch: 'Mostly air, so it drinks dry.' },
  { id: 'cream', name: 'Cream', unit: 'ml', step: 5, most: 80, rests: 2, about: 'Rich, and light enough to float on coffee.', more: 'Richer and smoother.', tooMuch: 'Heavy. The cream covers the coffee.' },
  { id: 'chocolate', name: 'Chocolate', unit: 'ml', step: 5, most: 60, rests: 0, about: 'Heavy, so it sinks to the bottom until you stir.', more: 'Sweeter and richer.', tooMuch: 'The chocolate takes over from the coffee.' },
  { id: 'caramel', name: 'Caramel', unit: 'ml', step: 5, most: 50, rests: 0, about: 'Thick and sweet. It sinks to the bottom, like chocolate.', more: 'Sweeter.', tooMuch: 'Very sweet. The coffee gets lost.' },
  // Two cubes at a time.
  { id: 'ice', name: 'Ice', unit: 'g', step: 40, most: 120, rests: 1, about: 'It floats, and pushes the drink up the glass.', more: 'Colder, with less room for the drink.', tooMuch: '' },
];
export const partOf = (id: string) => parts.find((p) => p.id === id)!;
export const cups = [
  { id: 'small-glass', name: 'Small' }, { id: 'cappuccino-cup', name: 'Cup' }, { id: 'tall-glass', name: 'Tall' },
];
export const MIX_BACKGROUND = '#e2a94a';

/** `layers` is in the order things were first poured. Ice is kept apart, in grams. */
export interface Mix { vessel: string; ice: number; layers: { id: string; ml: number }[] }
export const emptyMix = (vessel = 'cappuccino-cup'): Mix => ({ vessel, ice: 0, layers: [] });
export const amount = (mix: Mix) => mix.layers.reduce((sum, l) => sum + l.ml, 0);
export const amountOf = (mix: Mix, id: string) => (id === 'ice' ? mix.ice : mix.layers.find((l) => l.id === id)?.ml ?? 0);
export const isEmpty = (mix: Mix) => !mix.layers.length && !mix.ice;

/** How full a cup should get, keeping a finger's width free at the top. */
export const usable = (vessel: string) => Math.floor(vessels[vessel].capacityMl * 0.93);
/** Floating ice pushes aside its own weight, so 1 g takes up 1 ml. */
export const room = (mix: Mix) => usable(mix.vessel) - amount(mix) - mix.ice;

/** The most of one thing the cup can take right now, in whole steps. */
export function limit(mix: Mix, id: string) {
  const { step, most } = partOf(id), now = amountOf(mix, id);
  if (id === 'ice' && mix.vessel !== 'tall-glass') return 0;
  return Math.max(now, Math.min(most, now + Math.floor(Math.max(0, room(mix)) / step) * step));
}

/** The mix with a new amount of one thing, or as close to it as fits. */
export function setAmount(mix: Mix, id: string, wanted: number): Mix {
  const ml = Math.max(0, Math.min(wanted, limit(mix, id)));
  if (id === 'ice') return { ...mix, ice: ml };
  if (!ml) return { ...mix, layers: mix.layers.filter((l) => l.id !== id) };
  if (mix.layers.some((l) => l.id === id)) return { ...mix, layers: mix.layers.map((l) => (l.id === id ? { id, ml } : l)) };
  return { ...mix, layers: [...mix.layers, { id, ml }] };
}

/** The same drink in another cup. If there's too much, everything shrinks equally, so it tastes the same. */
export function moveTo(mix: Mix, vessel: string): Mix {
  const ice = vessel === 'tall-glass' ? mix.ice : 0, share = Math.min(1, (usable(vessel) - ice) / (amount(mix) || 1));
  if (share === 1) return { ...mix, vessel, ice };
  const layers = mix.layers.map(({ id, ml }) => ({ id, ml: Math.max(partOf(id).step, Math.round((ml * share) / partOf(id).step) * partOf(id).step) }));
  // Some amounts were rounded up, so take any overflow from the biggest one.
  for (let over = layers.reduce((sum, l) => sum + l.ml, 0) + ice - usable(vessel); over > 0;) {
    const biggest = layers.reduce((a, b) => (b.ml > a.ml ? b : a)), { step } = partOf(biggest.id);
    biggest.ml -= step; over -= step;
  }
  return { vessel, ice, layers };
}

// ---------- suggested amounts ----------
// Milk, water, foam and chocolate follow the checked recipes in coffees/drinks.ts. Caramel: 1 to 2 tablespoons in most
// latte recipes (Torani, Whole Latte Love). Cream: about 2 tablespoons on a double shot (A Couple Cooks).
// Smaller amounts for the small glass, and where each range ends, are ours.
const SHOT = 36;
/** Usual parts of milk or water to one part espresso. Small is a cortado (1 to 1.5), the cup is a flat
    white (about 3), and the tall glass is a latte (4 to 5). Water follows an americano (3 to 4). */
const MILK_PARTS: Record<string, [number, number]> = { 'small-glass': [1, 1.5], 'cappuccino-cup': [2.5, 3.5], 'tall-glass': [4.2, 5] };
const WATER_PARTS: Record<string, [number, number]> = { 'small-glass': [1.7, 2.3], 'cappuccino-cup': [3, 3.6], 'tall-glass': [3.5, 5] };
/** Foam: 5 to 15 on a cortado, 20 on a flat white up to 60 on a cappuccino, 20 to 35 on a latte. */
const FOAM: Record<string, [number, number]> = { 'small-glass': [5, 15], 'cappuccino-cup': [20, 60], 'tall-glass': [20, 35] };

export interface Suggestion {
  low: number; high: number; best: number;
  /** False when the cup can't take even the low amount any more. */
  fits: boolean;
}
/** The usual amount of one thing, for this cup and what's already in it. Undefined if it isn't usually added. */
export function suggest(mix: Mix, id: string): Suggestion | undefined {
  const { step } = partOf(id), has = (other: string) => amountOf(mix, other), coffee = has('espresso') || SHOT;
  const scaled = ([a, b]: [number, number]): [number, number] => [a * coffee, b * coffee];
  let range: [number, number], best: number | undefined;
  switch (id) {
    case 'espresso': range = [24, 36]; best = SHOT; break;
    case 'water':
      if (has('steamed-milk') || has('cold-milk')) return;
      range = scaled(WATER_PARTS[mix.vessel]); break;
    case 'steamed-milk': case 'cold-milk':
      if (has(id === 'cold-milk' ? 'steamed-milk' : 'cold-milk')) return;
      range = has('water') ? [20, 40] : scaled(MILK_PARTS[mix.vessel]); break;
    case 'milk-foam': range = FOAM[mix.vessel]; best = range[0] + (mix.vessel === 'tall-glass' ? 5 : 0); break;
    case 'cream': range = [20, 30]; break;
    case 'chocolate': range = mix.vessel === 'small-glass' ? [10, 20] : [20, 30]; best = range[0]; break;
    case 'caramel': range = mix.vessel === 'small-glass' ? [10, 15] : [15, 30]; best = range[0]; break;
    default: range = [80, 120]; best = 120;
  }
  // Leave room for the coffee, if there isn't any yet.
  const spare = id === 'ice' ? Infinity : has(id) + room(mix) - (id !== 'espresso' && !has('espresso') ? SHOT : 0);
  const whole = (n: number, round: (x: number) => number) => round(n / step + (round === Math.floor ? 1e-6 : 0)) * step;
  const low = whole(range[0], Math.round), high = Math.max(low, whole(Math.min(range[1], Math.max(spare, range[0])), Math.floor));
  return { low, high, best: best === undefined ? whole((low + high) / 2, Math.floor) : Math.min(best, high), fits: spare >= low };
}

// ---------- what adding more would do ----------
/** A rough guide from 0 to 1, by share of the cup. Good for comparing, not for measuring. */
export function taste(mix: Mix) {
  const total = amount(mix) || 1, ml = (id: string) => amountOf(mix, id);
  const milk = ml('steamed-milk') + ml('cold-milk') + ml('milk-foam');
  return {
    strength: Math.sqrt(ml('espresso') / total),
    sweetness: Math.min(1, Math.sqrt((ml('caramel') * 0.7 + ml('chocolate') * 0.55 + milk * 0.05) / total)),
    creaminess: Math.min(1, ((milk + ml('cream') * 4) / total) * 0.72),
  };
}
export type Taste = ReturnType<typeof taste>;

export interface Forecast {
  /** fine: go ahead. over: it fits, but it's well past the usual amount. full: it won't fit. most: the slider ends here. */
  kind: 'fine' | 'over' | 'full' | 'most';
  add: string; text: string;
  /** The mix after one more step, when it fits. */
  next?: Mix;
}
const article = (name: string) => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
/** What one more step of an ingredient would do. */
export function forecast(mix: Mix, id: string): Forecast {
  const part = partOf(id), now = amountOf(mix, id), add = `${part.step} ${part.unit} more`;
  if (now >= part.most) return { kind: 'most', add, text: id === 'ice' ? 'That’s all the ice this glass can take.' : 'That’s the most you can add here.' };
  if (now + part.step > limit(mix, id)) return { kind: 'full', add, text: 'There’s no room for it. The cup would spill when you pick it up.' };
  const next = setAmount(mix, id, now + part.step), usual = suggest(mix, id), name = nameFor(next);
  const past = usual ? (now + part.step) / usual.high : 0, over = past > 1.35;
  const words = [id !== 'espresso' && id !== 'ice' && !amountOf(mix, 'espresso') ? 'A fuller cup, but still no coffee in it.' : over && part.tooMuch ? part.tooMuch : part.more];
  if (past > 1 && !over) words.push('A little past the usual amount.');
  if (name && name !== nameFor(mix)) words.push(`It becomes ${article(name)}.`);
  if (room(next) < 5) words.push('That fills the cup.');
  return { kind: over ? 'over' : 'fine', add, text: words.join(' '), next };
}

/** Something worth knowing about two things that don't go well together. */
export function warning(mix: Mix, id: string): string | undefined {
  const hotMilk = amountOf(mix, 'steamed-milk') > 0;
  if (mix.ice && hotMilk && (id === 'ice' || id === 'steamed-milk')) return 'Hot milk melts ice quickly and thins the drink. Cold milk works better here.';
  if (hotMilk && id === 'cold-milk') return 'Cold milk cools the hot milk down, so the drink ends up lukewarm.';
}

/** Hot water would melt the ice, so it's cold water in an iced drink. */
export const nameOf = (mix: Mix, id: string) => (id === 'water' && mix.ice ? 'Cold water' : partOf(id).name);

// ---------- the drink ----------
const COFFEE = new Set(['espresso']), MILK = new Set(['steamed-milk', 'cold-milk']);

export function toDrink(mix: Mix): Drink {
  // Heavy things sink and light things float, whenever they were poured.
  const order = [0, 1, 2, 3].flatMap((rank) => mix.layers.filter((l) => partOf(l.id).rests === rank));
  const coffee = amountOf(mix, 'espresso') > 0;
  const layers = order.map((l, i): Layer => ({
    key: l.id, name: nameOf(mix, l.id), ml: l.ml,
    // Water and espresso become one thin coffee, not a clear layer.
    ingredient: l.id === 'water' && coffee ? 'long-coffee' : l.id,
    blend: l.id === 'water' ? 1.6 : MILK.has(l.id) ? 0.5 : COFFEE.has(l.id) && i > 0 ? 0.9 : 0.14,
  }));
  const top = layers.at(-1), color = top ? ingredients[top.ingredient].color : '#2b1109';
  // Where milk and coffee meet, the surface turns tan.
  const last = order.at(-1)?.id ?? '', below = (ids: Set<string>) => order.slice(0, -1).some((l) => ids.has(l.id));
  const surface = MILK.has(last) && below(COFFEE) ? '#b98455' : COFFEE.has(last) && below(MILK) ? '#6b391d' : color;
  const foamy = top && ingredients[top.ingredient].foam;
  return {
    id: 'mix', custom: true, name: 'Your coffee', tagline: '', vessel: mix.vessel, hot: !mix.ice && !amountOf(mix, 'cold-milk'),
    background: MIX_BACKGROUND, ice: mix.ice ? { grams: mix.ice } : undefined, layers, sources: [],
    surface: foamy ? { look: 'foam', color } : { look: 'plain', color: surface },
  };
}

/** What a barista would call it. */
export function nameFor(mix: Mix): string | undefined {
  if (!amount(mix)) return;
  const ml = (...ids: string[]) => ids.reduce((sum, id) => sum + amountOf(mix, id), 0);
  const coffee = ml('espresso'), milk = ml('steamed-milk', 'cold-milk'), foam = ml('milk-foam'), water = ml('water'), choc = ml('chocolate'), caramel = ml('caramel'), cream = ml('cream');
  if (!coffee) return choc && milk ? (mix.ice ? 'iced chocolate' : 'hot chocolate') : undefined;
  const iced = mix.ice ? 'iced ' : '', white = milk + foam;
  if (choc && white) return `${iced}mocha`;
  if (choc && cream) return 'bicerin';
  if (choc || (caramel && !white)) return undefined;
  if (caramel) return `${iced}caramel latte`;
  if (cream && !white) return `${iced}${water ? 'Vienna coffee' : 'espresso con panna'}`;
  if (cream) return `${iced}breve`;
  if (!white) return water ? `${iced}americano` : mix.ice ? 'iced espresso' : 'espresso';
  if (water) return `${iced}white americano`;
  if (mix.ice) return 'iced latte';
  if (!milk) return foam <= coffee ? 'macchiato' : 'dry cappuccino';
  if (foam >= milk * 0.5) return 'cappuccino';
  if (white <= coffee * 1.5) return 'cortado';
  return white <= coffee * 4 ? 'flat white' : 'latte';
}
/** The line under the ingredients. */
export function verdict(mix: Mix) {
  const name = nameFor(mix);
  if (name) return `That’s ${article(name)}.`;
  if (!amount(mix)) return '';
  return amountOf(mix, 'espresso') ? 'That’s your own invention.' : 'No coffee in it yet.';
}
