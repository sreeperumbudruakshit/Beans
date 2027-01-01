// Making any drink on the menu to your own taste: which amounts can change, what each change does, and what the
// recipe says then. No drawing in here.
import { amount, nameFor, type Mix } from './mix';
import { drinks } from './coffees/drinks';
import { ingredients } from './coffees/ingredients';
import { isCoffee, kindOf, small } from './coffees/kinds';
import type { Drink, Layer } from './types';
import { vessels } from './coffees/vessels';

/** Something whose amount can change. `values` are the amounts to pick from, and always include the recipe's own. */
export interface Dose { key: string; name: string; unit: 'ml' | 'g'; start: number; values: number[] }
/** The visitor's amounts, by key. Anything missing is as in the recipe. `g` is how strong brewed coffee is, in percent. */
export type Mine = Record<string, number>;

const solid = (d: Drink) => d.layers.filter((l) => !l.rises);
const keyOf = (i: number) => `l${i}`;
/** How full a cup should get. The same as in Make your own. */
export const holds = (d: Drink) => Math.floor(vessels[d.vessel].capacityMl * (vessels[d.vessel].fill ?? 0.93));
/** An AeroPress takes about 240 ml of water, so one press can't make more than this. */
const MOST: Record<string, number> = { aeropress: 205 };

const stepFor = (l: Layer) => (l.name === 'Whipped coffee' ? 15 : l.ingredient === 'espresso' ? 2 : l.ml === 5 ? 1 : l.ml >= 100 && l.ml % 10 === 0 ? 10 : l.ml >= 40 || l.ml % 5 === 0 ? 5 : l.ml % 2 ? 3 : 2);
export function doses(drink: Drink): Dose[] {
  const own = solid(drink), top = Math.min(holds(drink), MOST[drink.id] ?? Infinity);
  const range = (start: number, step: number, low: number, high: number) => {
    const values: number[] = [];
    for (let v = start % step || step; v <= Math.max(high, start); v += step) if (v >= Math.min(low, start)) values.push(v);
    return values;
  };
  const list = drink.layers.flatMap((l, i): Dose[] => {
    if (l.rises) return [];
    // Nothing goes down to none, because a mocha without chocolate isn't a mocha, and its recipe wouldn't make sense.
    const least = l.ingredient === 'espresso' ? 0.5 : own.length === 1 || isCoffee(l) ? 0.45 : 0.4;
    return [{ key: keyOf(i), name: l.name, unit: 'ml', start: l.ml, values: range(l.ml, stepFor(l), l.ml * least, Math.min(top, l.ml * 2, l.ingredient === 'espresso' ? longest(l.ml) : Infinity)) }];
  });
  const icy = vessels[drink.vessel].ice ?? 120;
  if (drink.ice) list.push({ key: 'ice', name: 'Ice', unit: 'g', start: drink.ice.grams, values: range(drink.ice.grams, icy < 120 ? 10 : 20, 40, icy) });
  return list;
}
/** Small singles get more ground coffee as they grow. A double shot has 18 g, and shouldn't run past about 60 ml. */
const single = (start: number) => start === 25;
const longest = (start: number) => (single(start) ? 50 : start === 20 ? 40 : 60);
export const amountIn = (dose: Dose, mine: Mine) => mine[dose.key] ?? dose.start;
export const changed = (drink: Drink, mine: Mine) => (mine.g ?? 100) !== 100 || doses(drink).some((d) => amountIn(d, mine) !== d.start);

/** The recipe with the visitor's amounts, ready for the cup. */
export function version(drink: Drink, mine: Mine): Drink {
  const ml = (i: number) => mine[keyOf(i)] ?? drink.layers[i].ml, ice = drink.ice && (mine.ice ?? drink.ice.grams);
  const layers = drink.layers.map((l, i): Layer => ({
    ...l, key: keyOf(i), mixed: undefined,
    // Two things that mix completely are one colour from the start.
    ingredient: l.mixed ?? drink.layers[i + 1]?.mixed ?? l.ingredient,
    // Crema and other foam that forms by itself follows whatever it forms from.
    ml: l.rises ? (l.ml * ml(i - 1)) / drink.layers[i - 1].ml : ml(i),
  })).filter((l) => l.ml > 0);
  const top = layers.at(-1)!, same = top.key === keyOf(drink.layers.length - 1), milk = /milk/.test(top.ingredient) && layers.length > 1;
  return { ...drink, custom: true, layers, ice: ice ? { grams: ice } : undefined, surface: same ? drink.surface : { look: 'plain', color: milk ? '#b98455' : ingredients[top.ingredient].color } };
}
/** The same, but poured from the start like any drink on the menu. */
export function poured(drink: Drink, mine: Mine): Drink {
  const own = version(drink, mine);
  return { ...drink, layers: drink.layers.map((l, i) => ({ ...l, ml: own.layers[i].ml })), ice: own.ice };
}
/** Millilitres to drink, without the ice or crema. */
export const sizeOf = (drink: Drink, mine: Mine) => doses(drink).reduce((sum, d) => sum + (d.key === 'ice' ? 0 : amountIn(d, mine)), 0);
/** Everything that takes up room. Floating ice pushes aside its own weight, so 1 g takes 1 ml. */
const full = (drink: Drink, mine: Mine) => { const v = version(drink, mine); return v.layers.reduce((sum, l) => sum + l.ml, 0) + (v.ice?.grams ?? 0); };
/** The most of one thing that fits right now. Never less than what's already in. */
export function limit(drink: Drink, mine: Mine, dose: Dose) {
  const fits = dose.values.filter((v) => full(drink, { ...mine, [dose.key]: v }) <= holds(drink));
  return Math.max(amountIn(dose, mine), ...fits);
}
/** The amounts after one change, or as close to it as fits. */
export const change = (drink: Drink, mine: Mine, dose: Dose, to: number): Mine => ({ ...mine, [dose.key]: Math.min(to, limit(drink, mine, dose)) });

// ---------- what it does ----------
/** [more, less] */
type Effect = [string, string];
const BY_NAME: Record<string, Effect> = {
  'Irish whiskey': ['A stronger drink, with more alcohol.', 'Less alcohol, and more room for the coffee.'],
  'Tonic water': ['Longer and fizzier, with less coffee flavour.', 'Shorter, with a stronger coffee taste.'],
  'Vanilla ice cream': ['Sweeter and colder.', 'Less sweet, with a stronger coffee taste.'],
  'Half and half': ['Richer and softer.', 'Less rich, so you taste more coffee.'],
  'Hot chocolate': ['Sweeter, with more chocolate.', 'Less sweet, so you taste more coffee.'],
  'Sugar foam': ['Sweeter, with a thicker top.', 'Less sweet, with a thinner top.'],
  'Whipped coffee': ['Stronger and sweeter.', 'Milder and milkier.'],
  'Coffee foam': ['A thicker, stronger top.', 'A thinner top.'],
  'Beaten coffee': ['Stronger and sweeter.', 'Milder and milkier.'],
  'Egg cream': ['Richer and sweeter.', 'Less rich, so you taste more coffee.'],
  'Coconut milk': ['Creamier, with more coconut.', 'Less coconut, so you taste more coffee.'],
  'Coffee and cocoa milk': ['More chocolate, and thinner.', 'Thicker and icier.'],
  'Coffee liqueur': ['Sweeter, with more alcohol.', 'Less sweet, with less alcohol.'],
  'Licor 43': ['Sweeter, with more alcohol.', 'Less sweet, with less alcohol.'],
  'Orange liqueur': ['Sweeter, with more orange and alcohol.', 'Less sweet, with less alcohol.'],
  'Ginger beer': ['Longer, fizzier and spicier.', 'Shorter, with a stronger coffee taste.'],
  Lemonade: ['Sweeter and sharper, with less coffee flavour.', 'Less sweet, so you taste more coffee.'],
  'Lemon juice': ['Sharper and fresher.', 'Less sharp, so you taste more coffee.'],
  'Lime juice': ['Sharper and fresher.', 'Less sharp, so you taste more ginger.'],
  'Lemon-lime soda': ['Longer, sweeter and fizzier.', 'Shorter, with a stronger coffee taste.'],
  'Sparkling water': ['Longer and fizzier, with less coffee flavour.', 'Shorter, with a stronger coffee taste.'],
  'Soda water': ['Longer and fizzier, with less coffee flavour.', 'Shorter, with a stronger coffee taste.'],
  'Coconut water': ['Longer and lighter, with less coffee flavour.', 'Shorter, with a stronger coffee taste.'],
  'Coffee cream': ['Creamier, with more coffee.', 'Lighter, with more coconut water.'],
  'Black sesame paste': ['Nuttier and thicker.', 'Milder, so you taste more coffee.'],
  'Peanut butter': ['Nuttier, saltier and thicker.', 'Thinner, so you taste more coffee.'],
  'Tapioca pearls': ['More to chew, and less to drink.', 'Less to chew, and more to drink.'],
  Yogurt: ['Thicker and tangier.', 'Less tangy, so you taste more coffee.'],
  Avocado: ['Thicker and more buttery.', 'Thinner, so you taste more coffee.'],
  Banana: ['Thicker, sweeter and fruitier.', 'Thinner, so you taste more coffee.'],
  Eggnog: ['Richer and sweeter.', 'Less rich, so you taste more coffee.'],
  Butter: ['Richer and heavier.', 'Lighter, with a cleaner coffee taste.'],
  'Coconut oil': ['Richer, with a little coconut.', 'Lighter, with a cleaner coffee taste.'],
  'Thai tea': ['More tea, and a softer coffee taste.', 'Less tea, so you taste more coffee.'],
  'Coffee jelly': ['More jelly to eat.', 'Less jelly, with more cream in each spoon.'],
  'Coffee granita': ['More ice to eat.', 'Less ice, with more cream in each spoon.'],
  'Coffee syrup': ['Sweeter, with more coffee flavour.', 'Less sweet and milkier.'],
  'Spiced jaggery water': ['Longer, sweeter and spicier.', 'Shorter, with more coffee flavour.'],
  Brandy: ['A stronger drink, with more alcohol.', 'Less alcohol, so you taste more coffee.'],
  Amaretto: ['Sweeter, with more almond and alcohol.', 'Less sweet, with less alcohol.'],
  'Chocolate liqueur': ['Sweeter, with more chocolate and alcohol.', 'Less sweet, with less alcohol.'],
  'Irish cream': ['Sweeter and creamier, with more alcohol.', 'Less sweet, with less alcohol.'],
};
const BY_KIND: Record<string, Effect> = {
  espresso: ['Stronger and bolder.', 'Gentler, with less coffee flavour.'],
  coffee: ['Stronger, with more coffee flavour.', 'Gentler, with less coffee flavour.'],
  'long-coffee': ['Longer and milder.', 'Shorter and stronger.'],
  water: ['Longer and milder.', 'Shorter and stronger.'],
  milk: ['Softer and milder.', 'Less milky, so you taste more coffee.'],
  foam: ['Lighter, with a thicker top.', 'Smoother, with a thinner top.'],
  cream: ['Richer and smoother.', 'Less rich, so you taste more coffee.'],
  sweet: ['Sweeter.', 'Less sweet, so you taste more coffee.'],
  fruit: ['Fruitier, with less coffee flavour.', 'Less fruity, so you taste more coffee.'],
  tea: ['More tea, and a softer coffee taste.', 'Less tea, so you taste more coffee.'],
  spirit: ['A stronger drink, with more alcohol.', 'Less alcohol, so you taste more coffee.'],
  'ice cream': ['Sweeter and colder.', 'Less sweet, with a stronger coffee taste.'],
  crushed: ['Thicker and colder.', 'Thinner, with more flavour.'],
  whipped: ['A thicker top.', 'A thinner top.'],
  ice: ['Colder, with less room in the glass.', 'Less cold, with more room in the glass.'],
};
const effect = (l?: Layer): Effect => { if (!l) return BY_KIND.ice; const kind = kindOf(l); return BY_NAME[l.name] ?? BY_KIND[l.ingredient === 'long-coffee' ? l.ingredient : kind === 'ice' ? 'crushed' : kind]; };

/** Drinks that are only an espresso are named by how long the shot runs: 1 part coffee to 1, 2 or 3 parts in the cup. */
const shotName = (ml: number) => (ml < 27 ? 'ristretto' : ml <= 45 ? 'espresso' : 'lungo');
/** What a barista would call it, if this kind of drink can be told by its amounts. */
function called(d: Drink): string | undefined {
  const own = solid(d);
  if (own.length === 1 && own[0].ingredient === 'espresso') return shotName(own[0].ml);
  const layers = own.map((l) => ({ id: /water$/i.test(l.name) && l.ingredient !== 'water' ? 'water' : l.name === 'Half and half' ? '' : l.ingredient, ml: l.ml }));
  if (layers.some((l) => !/^(espresso|water|steamed-milk|cold-milk|milk-foam|cream|chocolate|caramel)$/.test(l.id))) return;
  const mix: Mix = { vessel: d.vessel, ice: d.ice?.grams ?? 0, layers };
  return amount(mix) ? nameFor(mix) : undefined;
}
/** Another drink on the menu that these amounts are closer to. */
export function becomes(drink: Drink, mine: Mine) {
  const before = called(version(drink, {})), now = called(version(drink, mine));
  // Some drinks are named for more than their amounts, so only those the names agree on.
  if (before !== drink.name.toLowerCase() || !now || now === before) return;
  return drinks.find((d) => d.name.toLowerCase() === now);
}

const BREWED: Record<string, Effect> = {
  'moka-pot': ['You’ll need a bigger moka pot, because each size only works well when it’s full.', 'Fill the pot as usual, and pour yourself less.'],
  'cafe-de-olla': ['The pot makes several cups, so just pour more.', 'The pot makes several cups, so just pour less.'],
  qahwa: ['The pot makes several cups, so just pour more.', 'The pot makes several cups, so just pour less.'],
  'chukku-kaapi': ['The pot makes several cups, so just pour more.', 'The pot makes several cups, so just pour less.'],
  mirra: ['The pot makes many cups, so just pour more.', 'The pot makes many cups, so just pour less.'],
  'scandinavian-egg-coffee': ['The pot makes several cups, so just pour more.', 'The pot makes several cups, so just pour less.'],
  nitro: ['A bigger glass, so chill more cold brew.', 'A smaller glass, so chill less cold brew.'],
};

export interface Tip { title: string; text: string; /** A drink it's now closer to. */ to?: Drink }
export { small };
export const an = (drink: Drink) => `${/^[aeiou]/i.test(drink.name) ? 'an' : 'a'} ${small(drink.name)}`;
/** "20 ml less steamed milk, 5 ml more milk foam": everything that's different from the recipe. */
export const differences = (drink: Drink, mine: Mine) => doses(drink).flatMap((d) => {
  const by = amountIn(d, mine) - d.start;
  return by ? [`${Math.abs(by)} ${d.unit} ${by > 0 ? 'more' : 'less'} ${small(d.name)}`] : [];
}).join(', ');

/** "36 ml espresso, 105 ml steamed milk": what goes in. */
export const contents = (drink: Drink, mine: Mine = {}) => doses(drink).map((d) => `${amountIn(d, mine)} ${d.unit} ${small(d.name)}`).join(', ');

/** What to say after one amount was changed on the cup. `tried` is the direction, when nothing moved. */
export function tip(drink: Drink, mine: Mine, dose: Dose, tried = 0): Tip {
  const now = amountIn(dose, mine), by = now - dose.start, name = small(dose.name), own = solid(drink), to = becomes(drink, mine);
  const layer = dose.key === 'ice' ? undefined : drink.layers[+dose.key.slice(1)];
  const title = !by ? `${dose.name}: the recipe’s amount.` : `${Math.abs(by)} ${dose.unit} ${by > 0 ? 'more' : 'less'} ${name}.`;
  if (tried > 0) return { title, text: now < dose.values.at(-1)! ? 'That’s all the cup has room for.' : layer?.ingredient === 'espresso' ? 'That’s as far as one shot should go.' : 'That’s as much as it should have.', to };
  if (tried < 0) return { title, text: own.length === 1 ? 'That’s as small as it should be.' : `With any less, it wouldn’t be ${an(drink)}.`, to };
  if (!by) return { title, text: '', to };
  if (own.length === 1) {
    if (layer?.ingredient === 'espresso') return { title, text: by > 0 ? 'Let the shot run longer. It gets thinner and more bitter.' : 'Stop the shot sooner. It gets thicker and more intense.', to };
    return { title, text: BREWED[drink.id]?.[by > 0 ? 0 : 1] ?? 'The recipe below has the new amounts.', to };
  }
  return { title, text: effect(layer)[by > 0 ? 0 : 1], to };
}

// ---------- taste buttons ----------
/** Each one changes one or more amounts, by a share of the recipe's. */
export interface Taste { id: string; name: string; moves: [key: string, share: number][] }
const STRENGTHS = [80, 90, 100, 110, 120, 130];
const taste = (name: string, ...moves: Taste['moves']): Taste => ({ id: name.toLowerCase().replace(/ /g, '-'), name, moves });
/** Drinks that don't fit the usual pattern. */
const ODD: Record<string, Taste[]> = {
  'red-eye': [taste('Stronger', ['l0', -0.2]), taste('Milder', ['l0', 0.2])],
  'con-panna': [taste('Creamier', ['l1', 0.35]), taste('Less creamy', ['l1', -0.35])],
  macchiato: [taste('Foamier', ['l1', 0.4]), taste('Shorter', ['l0', -0.2]), taste('Longer', ['l0', 0.2])],
  affogato: [taste('Sweeter', ['l0', 0.2]), taste('Stronger', ['l0', -0.2])],
  dalgona: [taste('Stronger', ['l1', 0.35]), taste('Milkier', ['l0', 0.2]), taste('Less icy', ['ice', -0.3])],
  vietnamese: [taste('Stronger', ['l1', 0.2]), taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35]), taste('Less icy', ['ice', -0.3])],
  'cafe-bombon': [taste('Stronger', ['l1', 0.25]), taste('Sweeter', ['l0', 0.4]), taste('Less sweet', ['l0', -0.4])],
  'cafe-cubano': [taste('Sweeter', ['l1', 0.35]), taste('Less sweet', ['l1', -0.35]), taste('Longer', ['l0', 0.2])],
  bicerin: [taste('Stronger', ['l1', 0.3]), taste('Sweeter', ['l0', 0.2]), taste('Creamier', ['l2', 0.3])],
  einspanner: [taste('Stronger', ['l1', -0.4]), taste('Milder', ['l1', 0.4]), taste('Creamier', ['l2', 0.2])],
  'irish-coffee': [taste('Milder', ['l0', 0.15]), taste('Less boozy', ['l1', -0.3]), taste('Creamier', ['l2', 0.2])],
  'cold-coffee-ice-cream': [taste('Stronger', ['l1', -0.2]), taste('Milkier', ['l1', 0.1]), taste('Sweeter', ['l3', 0.3])],
  'mocha-frappe': [taste('Thicker', ['l1', 0.2]), taste('Thinner', ['l1', -0.2]), taste('Creamier', ['l2', 0.35])],
  'sweet-cream-cold-brew': [taste('Creamier', ['l1', 0.35]), taste('Less creamy', ['l1', -0.35]), taste('Less icy', ['ice', -0.3])],
  'salted-caramel-cold-brew': [taste('Sweeter', ['l0', 0.5]), taste('Less sweet', ['l0', -0.5]), taste('Creamier', ['l2', 0.35]), taste('Less icy', ['ice', -0.3])],
  'mont-blanc': [taste('Stronger', ['l0', 0.2]), taste('Creamier', ['l1', 0.25]), taste('Less creamy', ['l1', -0.25]), taste('Less icy', ['ice', -0.3])],
  'orange-cold-brew': [taste('Stronger', ['l2', 0.25]), taste('Fruitier', ['l1', 0.2]), taste('Sweeter', ['l0', 0.35]), taste('Less icy', ['ice', -0.3])],
  bumble: [taste('Stronger', ['l1', -0.25]), taste('Fruitier', ['l1', 0.25]), taste('Sweeter', ['l0', 0.35]), taste('Less icy', ['ice', -0.3])],
  'cranberry-coffee': [taste('Fruitier', ['l0', 0.25]), taste('Stronger', ['l1', -0.3]), taste('Milder', ['l1', 0.2]), taste('Less icy', ['ice', -0.3])],
  shakerato: [taste('Sweeter', ['l0', 0.5]), taste('Less sweet', ['l0', -0.5]), taste('Longer', ['l1', 0.2])],
  'freddo-cappuccino': [taste('Stronger', ['l0', 0.2]), taste('Foamier', ['l1', 0.25]), taste('Less icy', ['ice', -0.3])],
  'egg-coffee': [taste('Stronger', ['l0', 0.2]), taste('Creamier', ['l1', 0.2]), taste('Less creamy', ['l1', -0.25])],
  'salt-coffee': [taste('Stronger', ['l1', 0.25]), taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35]), taste('Creamier', ['l2', 0.4])],
  'coconut-coffee': [taste('Stronger', ['l3', 0.2]), taste('Sweeter', ['l0', 0.4]), taste('Creamier', ['l1', 0.25])],
  'vietnamese-hot': [taste('Stronger', ['l1', 0.2]), taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35])],
  yuenyeung: [taste('Stronger', ['l0', -0.2]), taste('Milder', ['l1', -0.25])],
  'singapore-kopi': [taste('Stronger', ['g', 0.2]), taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35])],
  'kopi-tarik': [taste('Sweeter', ['l1', 0.35]), taste('Less sweet', ['l1', -0.35]), taste('Milkier', ['l2', 0.35])],
  'thai-iced-coffee': [taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35]), taste('Milkier', ['l2', 0.35]), taste('Less icy', ['ice', -0.3])],
  marocchino: [taste('Foamier', ['l1', 0.2]), taste('Shorter', ['l0', -0.2]), taste('Longer', ['l0', 0.2])],
  eiskaffee: [taste('Stronger', ['l0', 0.1]), taste('Sweeter', ['l1', 0.35]), taste('Creamier', ['l2', 0.4])],
  raf: [taste('Stronger', ['l1', -0.2]), taste('Creamier', ['l1', 0.15])],
  cortadito: [taste('Stronger', ['l1', -0.25]), taste('Milkier', ['l1', 0.25]), taste('Sweeter', ['l2', 0.4]), taste('Less sweet', ['l2', -0.4])],
  'espresso-martini': [taste('Less boozy', ['l0', -0.3]), taste('Sweeter', ['l2', 0.5]), taste('Less sweet', ['l2', -0.5])],
  carajillo: [taste('Sweeter', ['l0', 0.25]), taste('Less boozy', ['l0', -0.3]), taste('Less icy', ['ice', -0.25])],
  'caffe-corretto': [taste('Less boozy', ['l1', -0.4]), taste('Shorter', ['l0', -0.2]), taste('Longer', ['l0', 0.2])],
  barraquito: [taste('Sweeter', ['l0', 0.5]), taste('Milkier', ['l3', 0.35]), taste('Less boozy', ['l1', -0.4])],
  'spanish-coffee': [taste('Milder', ['l3', 0.2]), taste('Less boozy', ['l0', -0.35], ['l2', -0.25]), taste('Creamier', ['l4', 0.35])],
  'baileys-coffee': [taste('Sweeter', ['l1', 0.3]), taste('Less boozy', ['l1', -0.35]), taste('Creamier', ['l2', 0.4])],
  'black-sesame-latte': [taste('Milkier', ['l2', 0.2]), taste('Nuttier', ['l0', 0.5]), taste('Creamier', ['l3', 0.3]), taste('Less icy', ['ice', -0.3])],
  'pistachio-mocha': [taste('Stronger', ['l1', -0.2]), taste('Milkier', ['l1', 0.2]), taste('Creamier', ['l2', 0.3]), taste('Less icy', ['ice', -0.3])],
  'einspanner-latte': [taste('Stronger', ['l0', -0.2]), taste('Milkier', ['l0', 0.2]), taste('Creamier', ['l2', 0.3]), taste('Less icy', ['ice', -0.3])],
  'coffee-boba': [taste('Stronger', ['l2', 0.2]), taste('Sweeter', ['l1', 0.4]), taste('Less sweet', ['l1', -0.4]), taste('Chewier', ['l0', 0.3])],
  'coffee-smoothie': [taste('Stronger', ['l0', 0.4]), taste('Fruitier', ['l2', 0.2]), taste('Sweeter', ['l3', 0.8]), taste('Thicker', ['l4', 0.25])],
  'espresso-lemonade': [taste('Stronger', ['l0', -0.2]), taste('Fruitier', ['l0', 0.2]), taste('Less icy', ['ice', -0.3])],
  mazagran: [taste('Stronger', ['l2', 0.2]), taste('Sweeter', ['l0', 0.4]), taste('Less sweet', ['l0', -0.4]), taste('Fruitier', ['l1', 0.25])],
  'cold-brew-lemonade': [taste('Stronger', ['l0', 0.2]), taste('Fruitier', ['l2', 0.35]), taste('Fizzier', ['l1', 0.35]), taste('Less icy', ['ice', -0.3])],
  'espresso-ginger-beer': [taste('Stronger', ['l0', -0.2]), taste('Fizzier', ['l0', 0.2]), taste('Fruitier', ['l1', 0.4]), taste('Less icy', ['ice', -0.3])],
  'coffee-soda': [taste('Stronger', ['l1', 0.25]), taste('Fizzier', ['l2', 0.25]), taste('Sweeter', ['l0', 1]), taste('Less icy', ['ice', -0.3])],
  'cherry-cold-brew': [taste('Stronger', ['l1', 0.2]), taste('Fizzier', ['l2', 0.2]), taste('Fruitier', ['l0', 0.4]), taste('Less icy', ['ice', -0.3])],
  'grapefruit-cold-brew': [taste('Stronger', ['l1', 0.25]), taste('Fizzier', ['l2', 0.25]), taste('Sweeter', ['l0', 0.5]), taste('Less icy', ['ice', -0.3])],
  'pomegranate-coffee': [taste('Stronger', ['l3', 0.2]), taste('Fruitier', ['l0', 0.4]), taste('Less sweet', ['l1', -0.4]), taste('Less icy', ['ice', -0.3])],
  'passion-fruit-coffee': [taste('Stronger', ['l2', -0.2]), taste('Fruitier', ['l0', 0.3]), taste('Sweeter', ['l1', 0.75]), taste('Less icy', ['ice', -0.3])],
  'pineapple-coffee': [taste('Stronger', ['l0', -0.2]), taste('Fruitier', ['l0', 0.2]), taste('Less icy', ['ice', -0.3])],
  'cloud-coffee': [taste('Creamier', ['l1', 0.2]), taste('Less creamy', ['l1', -0.25]), taste('Less icy', ['ice', -0.3])],
  'peanut-butter-latte': [taste('Stronger', ['l1', -0.25]), taste('Milkier', ['l1', 0.25]), taste('Sweeter', ['l2', 0.5]), taste('Nuttier', ['l3', 0.5])],
  'saffron-latte': [taste('Stronger', ['l1', -0.2]), taste('Milkier', ['l1', 0.1]), taste('Creamier', ['l2', 0.35])],
  'eggnog-latte': [taste('Stronger', ['l2', -0.2]), taste('Creamier', ['l2', 0.15]), taste('Foamier', ['l4', 0.5])],
  'black-jaggery-coffee': [taste('Stronger', ['l1', 0.4]), taste('Milder', ['l1', -0.4])],
  'karupatti-kaapi': [taste('Stronger', ['l0', 0.2]), taste('Milkier', ['l1', 0.15])],
  'vietnamese-latte': [taste('Stronger', ['l2', 0.25]), taste('Milkier', ['l1', 0.4]), taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35])],
  'yogurt-coffee': [taste('Stronger', ['l3', 0.4]), taste('Sweeter', ['l1', 0.4]), taste('Less sweet', ['l1', -0.4]), taste('Thicker', ['l2', -0.3])],
  'avocado-coffee': [taste('Stronger', ['l4', 0.2]), taste('Sweeter', ['l1', 0.4]), taste('Less sweet', ['l1', -0.4]), taste('Thinner', ['l2', 0.2])],
  'ipoh-white-coffee': [taste('Sweeter', ['l0', 0.35]), taste('Less sweet', ['l0', -0.35])],
  oliang: [taste('Sweeter', ['l0', 0.5]), taste('Less sweet', ['l0', -0.5]), taste('Longer', ['l1', 0.2]), taste('Less icy', ['ice', -0.3])],
  'black-tie': [taste('Stronger', ['l1', 0.4]), taste('Sweeter', ['l0', 0.4]), taste('Creamier', ['l3', 0.35]), taste('Less icy', ['ice', -0.3])],
  'coffee-jelly': [taste('Creamier', ['l1', 0.35]), taste('Less creamy', ['l1', -0.35])],
  'caffe-leccese': [taste('Sweeter', ['l0', 0.5]), taste('Less sweet', ['l0', -0.5]), taste('Longer', ['l1', 0.2]), taste('Less icy', ['ice', -0.3])],
  'cafe-lagrima': [taste('Stronger', ['l1', 0.4]), taste('Milder', ['l1', -0.3]), taste('Foamier', ['l2', 0.5])],
  'caffe-padovano': [taste('Creamier', ['l1', 0.2]), taste('Less creamy', ['l1', -0.3])],
  'coffee-granita': [taste('Creamier', ['l1', 0.35]), taste('Less creamy', ['l1', -0.35])],
  melya: [taste('Sweeter', ['l0', 0.5]), taste('Less sweet', ['l0', -0.5]), taste('Shorter', ['l1', -0.2]), taste('Longer', ['l1', 0.2])],
  'flat-red': [taste('Stronger', ['l1', -0.2]), taste('Fruitier', ['l1', 0.2])],
  'coffee-milk': [taste('Stronger', ['l0', 0.4]), taste('Milkier', ['l1', 0.15]), taste('Less sweet', ['l0', -0.35])],
  'butter-coffee': [taste('Creamier', ['l1', 0.4]), taste('Less creamy', ['l1', -0.4])],
  asiatico: [taste('Sweeter', ['l0', 0.25]), taste('Less sweet', ['l0', -0.25]), taste('Less boozy', ['l1', -0.35], ['l2', -0.35]), taste('Stronger', ['l3', 0.2])],
  'cafe-brulot': [taste('Less boozy', ['l0', -0.35], ['l1', -0.35]), taste('Smaller', ['l0', -0.2], ['l1', -0.2], ['l2', -0.2])],
  'calypso-coffee': [taste('Less boozy', ['l0', -0.35], ['l1', -0.35]), taste('Milder', ['l3', 0.12]), taste('Creamier', ['l4', 0.4])],
  pharisaer: [taste('Less boozy', ['l0', -0.35]), taste('Milder', ['l1', 0.15]), taste('Creamier', ['l2', 0.3])],
  'rudesheimer-kaffee': [taste('Less boozy', ['l0', -0.35]), taste('Milder', ['l1', 0.2]), taste('Creamier', ['l2', 0.3])],
  'amaretto-coffee': [taste('Sweeter', ['l0', 0.35]), taste('Less boozy', ['l0', -0.35]), taste('Creamier', ['l2', 0.4])],
  'mexican-coffee': [taste('Less boozy', ['l0', -0.35], ['l1', -0.35], ['l2', -0.35]), taste('Milder', ['l3', 0.12]), taste('Creamier', ['l4', 0.4])],
  'ponce-livornese': [taste('Less boozy', ['l0', -0.35]), taste('Stronger', ['l1', 0.12])],
  'espresso-margarita': [taste('Less boozy', ['l0', -0.35], ['l1', -0.35]), taste('Sweeter', ['l2', 0.6]), taste('Less icy', ['ice', -0.3])],
  frappe: [taste('Stronger', ['l1', 0.3]), taste('Milder', ['l0', 0.2]), taste('Less icy', ['ice', -0.3])],
};
function usual(drink: Drink): Taste[] {
  const own = solid(drink), all = (share: number) => own.map((l): [string, number] => [keyOf(drink.layers.indexOf(l)), share]);
  if (own.length === 1) {
    if (own[0].ingredient === 'espresso') return [taste('Shorter', ['l0', -0.2]), taste('Longer', ['l0', 0.2])];
    return [...(brewsToTaste.has(drink.id) ? [taste('Stronger', ['g', 0.2]), taste('Milder', ['g', -0.2])] : []), taste('Smaller', ...all(-0.2)), taste('Bigger', ...all(0.25))];
  }
  const find = (test: (l: Layer) => boolean) => { const i = drink.layers.findIndex(test); return i < 0 ? undefined : keyOf(i); };
  const milk = find((l) => /^(steamed|cold|oat)-milk$/.test(l.ingredient) || kindOf(l) === 'milk'), water = find((l) => /water$/i.test(l.name)), foam = find((l) => kindOf(l) === 'foam'), sweet = find((l) => kindOf(l) === 'sweet');
  const long = (milk ?? water)!;
  return [
    taste('Stronger', [long, -0.2]), taste(milk ? 'Milkier' : /tonic/i.test(drink.layers[+long.slice(1)].name) ? 'Fizzier' : 'Milder', [long, 0.2]),
    ...(sweet ? [taste('Sweeter', [sweet, 0.4])] : foam ? [taste('Foamier', [foam, 0.5])] : []),
    ...(drink.ice ? [taste('Less icy', ['ice', -0.3])] : []), taste('Bigger', ...all(0.25)),
  ];
}
/** Brewed coffees where more or less ground coffee makes it stronger or milder. */
const brewsToTaste = new Set(['pour-over', 'french-press', 'aeropress', 'drip', 'siphon', 'cold-brew', 'turkish', 'iced-coffee', 'japanese-iced', 'cafezinho', 'kopi-tubruk', 'moroccan-spiced-coffee', 'cafe-touba', 'cowboy-coffee']);
/** The taste buttons for a drink: at most four, and only ones that can do something. */
export function tastes(drink: Drink): Taste[] {
  let list = known.get(drink.id);
  if (!list) known.set(drink.id, list = (ODD[drink.id] ?? usual(drink)).filter((t) => blend(drink, [t])).slice(0, 4));
  return list;
}
const known = new Map<string, Taste[]>();

const OPPOSITES = [['Stronger', 'Milkier'], ['Stronger', 'Milder'], ['Stronger', 'Fizzier'], ['Bigger', 'Smaller'], ['Shorter', 'Longer'], ['Sweeter', 'Less sweet'], ['Creamier', 'Less creamy'], ['Thicker', 'Thinner']];
/** Two tastes that can't both be true. */
export const clash = (a: Taste, b: Taste) => OPPOSITES.some((pair) => a !== b && pair.includes(a.name) && pair.includes(b.name))
  || a.moves.length === 1 && b.moves.length === 1 && a.moves[0][0] === b.moves[0][0] && a.moves[0][1] * b.moves[0][1] < 0;

/** Whether the drink really is stronger, foamier or bigger than the recipe with these amounts. */
function shows(drink: Drink, mine: Mine, t: Taste, chosen: Taste[]) {
  const size = sizeOf(drink, mine), usually = sizeOf(drink, {}), resized = chosen.some((c) => /^(Bigger|Smaller)$/.test(c.name));
  if (/^(Bigger|Longer)$/.test(t.name)) return size >= usually * 1.05;
  if (/^(Smaller|Shorter)$/.test(t.name)) return size < usually;
  return t.moves.every(([key, share]) => {
    const start = doses(drink).find((d) => d.key === key)?.start ?? 100, now = mine[key] ?? start;
    // In a bigger cup there's more of everything, so what counts is how much of the cup it is.
    return ((resized && /^l/.test(key) ? now / size - start / usually : now - start) * share) > 0;
  });
}
const nearest = (values: number[], aim: number) => values.reduce((best, v) => (Math.abs(v - aim) < Math.abs(best - aim) ? v : best));
function together(drink: Drink, chosen: Taste[]): Mine | undefined {
  const list = doses(drink), room = Math.max(holds(drink), full(drink, {})), shares: Record<string, number> = {};
  for (const [key, share] of chosen.flatMap((t) => t.moves)) shares[key] = (shares[key] ?? 0) + share;
  // When the cup is full, more of one thing means a little less of everything else.
  for (let fit = 1; fit > 0.6; fit -= 0.01) {
    const next: Mine = {};
    if (shares.g) next.g = nearest(STRENGTHS, 100 * (1 + shares.g));
    for (const { key, start, values } of list) {
      const to = nearest(values, start * (1 + (shares[key] ?? 0)) * (key === 'ice' ? 1 : fit));
      if (to !== start) next[key] = to;
    }
    if (full(drink, next) <= room) return chosen.every((t) => shows(drink, next, t, chosen)) ? next : undefined;
  }
}
const same = (a: Mine, b: Mine = {}) => [...Object.keys(a), ...Object.keys(b)].every((k) => a[k] === b[k]);
/** The amounts for one or more tastes together. They're always worked out from the recipe, so the order of taps never
    matters and nothing adds up over time. Nothing comes back if they don't fit the cup together. */
export function blend(drink: Drink, chosen: Taste[]): Mine | undefined {
  const mine = together(drink, chosen);
  // Every taste has to do something. If the cup is so full that one makes no difference, they don't fit.
  return mine && chosen.every((t) => !same(mine, together(drink, chosen.filter((c) => c !== t)))) ? mine : undefined;
}
/** What's chosen after a tap. Tapping one again lets it go, and opposites swap. `left` is what there was no room for. */
export function choose(drink: Drink, chosen: Taste[], t: Taste): { chosen: Taste[]; left: Taste[] } {
  const sorted = (list: Taste[]) => tastes(drink).filter((x) => list.includes(x)), others = chosen.filter((c) => c !== t && !clash(c, t));
  if (chosen.includes(t)) return { chosen: sorted(others), left: [] };
  let kept = [t];
  if (blend(drink, sorted([t, ...others]))) kept = [t, ...others];
  else for (const c of others) if (blend(drink, sorted([...kept, c]))) kept.push(c);
  return { chosen: sorted(kept), left: others.filter((c) => !kept.includes(c)) };
}
export const joined = (words: string[]) => words.map((w, i) => (i ? (i === words.length - 1 ? ' and ' : ', ') + w.toLowerCase() : w)).join('');
/** What to say after a tap on the taste buttons. */
export function said(drink: Drink, mine: Mine, chosen: Taste[], left: Taste[] = []): Tip {
  if (!chosen.length || !changed(drink, mine)) return { title: 'Default.', text: `${contents(drink)}.` };
  const g = mine.g ?? 100, list = [g === 100 ? '' : `${Math.abs(g - 100)}% ${g > 100 ? 'more' : 'less'} ground coffee`, differences(drink, mine)].filter(Boolean).join(', ');
  const size = sizeOf(drink, mine) - sizeOf(drink, {}), how = size && solid(drink).length === 1 && BREWED[drink.id];
  return {
    title: `${joined(chosen.map((t) => t.name))}.`, to: becomes(drink, mine),
    text: `${list[0].toUpperCase()}${list.slice(1)}.${how ? ` ${how[size > 0 ? 0 : 1]}` : ''}${g === 100 ? '' : ' The exact grams are in the recipe below.'}${left.length ? ` There’s no room to make it ${joined(left.map((t) => t.name)).toLowerCase()} too.` : ''}`,
  };
}
/** How strong it is now, from 1 to 3: by how much of it is coffee, compared with the recipe. */
export function strengthOf(drink: Drink, mine: Mine, usually: 1 | 2 | 3) {
  const own = version(drink, mine).layers.filter((l) => !l.rises), share = (list: Layer[], of: Layer[]) => list.reduce((s, l, i) => s + (isCoffee(of[i]) || of[i].ingredient === 'whipped' ? l.ml : 0), 0) / list.reduce((s, l) => s + l.ml, 0);
  const more = (own.length > 1 ? share(own, solid(drink)) / share(solid(drink), solid(drink)) : 1) * ((mine.g ?? 100) / 100);
  return Math.max(1, Math.min(3, usually + (more >= 1.28 ? 1 : more <= 0.76 ? -1 : 0))) as 1 | 2 | 3;
}

// ---------- the recipe's own words ----------
/** How long a double shot runs before it reaches this many ml. */
const pace = (ml: number) => (ml <= 27 ? '20 to 25' : ml <= 40 ? '25 to 30' : ml <= 46 ? '30 to 35' : ml <= 52 ? '35 to 45' : ml <= 56 ? '45' : '45 to 50');
const written = (n: number) => { const half = Math.max(1, Math.round(n * 2)); return `${half > 1 ? Math.floor(half / 2) : ''}${half % 2 ? '½' : ''}`; };
const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], PART: Record<string, number> = { 'a quarter of a': 0.25, 'half a': 0.5, 'three quarters of a': 0.75, a: 1 };
/** "One tablespoon" for another amount: "Two tablespoons", "1½ tablespoons", "Half a tablespoon". */
export function inWords(text: string, times: number) {
  const [, first, rest] = /^(a quarter of a|half a|three quarters of a|a|[a-z]+|\d*½?) (.+)$/i.exec(text)!, word = first.toLowerCase();
  const was = PART[word] ?? (COUNT.includes(word) ? COUNT.indexOf(word) : (parseInt(word) || 0) + (word.endsWith('½') ? 0.5 : 0)), exact = was * times;
  const now = exact < 0.9 ? Math.max(0.25, Math.round(exact * 4) / 4) : Math.round(exact * 2) / 2, one = rest.replace(/s$/, '');
  const said = now < 1 ? Object.keys(PART).find((k) => PART[k] === now)! : now % 1 ? `${Math.floor(now)}½` : COUNT[now] ?? String(now);
  return `${/^[A-Z]/.test(text) ? said[0].toUpperCase() + said.slice(1) : said} ${one}${now > 1 ? 's' : ''}`;
}
/** An amount in the recipe's text, with the visitor's own amounts. The rules are explained in coffees/recipes.ts. */
export function told(drink: Drink, mine: Mine, text: string, rule?: string, cups = 1): string {
  // "Two tablespoons" follows the same rules as a number. It's worked out for 1000, so nothing is rounded twice.
  if (/[a-z]/i.test(text) && rule !== 'time') { const times = +told(drink, mine, '1000', rule, cups) / 1000; return times === 1 ? text : inWords(text, times); }
  if (!rule) return String(+text * cups);
  const now = (i: number) => mine[keyOf(i)] ?? drink.layers[i].ml, shot = drink.layers.findIndex((l) => l.ingredient === 'espresso');
  if (rule === 'time') return now(shot) === drink.layers[shot].ml ? text : pace(now(shot));
  let then = drink.ice?.grams ?? 0, today = mine.ice ?? then;
  if (rule !== 'ice') {
    then = today = 0;
    for (const i of rule === 'e' ? [shot] : (rule.match(/\d+/g) ?? []).map(Number)) {
      const weight = rule.includes('+') && drink.layers[i].ingredient === 'milk-foam' ? 0.5 : 1;
      then += drink.layers[i].ml * weight; today += now(i) * weight;
    }
  }
  if (rule.endsWith('g')) today *= (mine.g ?? 100) / 100;
  if (today === then) return String(+text * cups);
  const n = (+text * cups * today) / then;
  if (+text < 5) return written(n);
  // Amounts taken straight from the cup are exact. Ones worked out from it are rounded, like the recipe's own.
  return String(+text >= 40 && +text % then ? Math.round(n / 5) * 5 : Math.round(n));
}
/** Text with its amounts filled in, for checking. */
export const read = (drink: Drink, mine: Mine, pieces: { text: string; amount?: boolean; per?: boolean; rule?: string }[], cups = 1) => pieces.map((p) => (p.amount ? told(drink, mine, p.text, p.rule, p.per ? cups : 1) : p.text)).join('');
