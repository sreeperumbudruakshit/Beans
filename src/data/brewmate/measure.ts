// How much coffee and water to use, for any number of cups. The amounts come from the site's own recipes, scaled up.
//   About 60 g of coffee for each litre of water, give or take 10%:
//     https://sca.coffee/s/SCA_Standard_310-2021.pdf (55 g), and most home guides say 60 to 65 g
//   Moka pots: the size sets everything. Water for each size, and about 1 g of coffee for 10 ml of water:
//     https://www.homegrounds.co/moka-pot-sizes/ and https://honestcoffeeguide.com/coffee-to-water-ratio-calculator/
//   Instant coffee: one teaspoon, 1.8 g, for 200 ml of water at 80 to 85 °C. The first page calls that teaspoon heaped:
//     https://www.nescafe.com/gb/faq/how-to-serve-nescafe and https://www.nescafe.com/in/how-to-make-the-perfect-coffee
//   Espresso: the amounts in our own espresso, ristretto and lungo recipes. A single basket is in espresso.ts.
import { usual } from './espresso';
export type Way = 'french-press' | 'pour-over' | 'drip' | 'aeropress' | 'moka-pot' | 'cold-brew' | 'turkish' | 'south-indian' | 'vietnamese' | 'siphon' | 'cowboy-coffee' | 'espresso' | 'instant';
export interface Method {
  /** Also the id of its coffee page. Only instant has none. */
  id: Way;
  name: string;
  /** Grams of coffee for each litre of water, and how much water each gram keeps. */
  dose: number;
  keeps: number;
  /** The most water it can take in one go, in ml. */
  most?: number;
  /** It makes one cup at a time, whatever the size. */
  single?: true;
  /** What to call one, and the sizes to choose from in ml. With one size there is nothing to choose. */
  cup: [one: string, many: string];
  sizes: { name: string; ml: number }[];
  heat: string;
  grind: string;
  time: (water: number) => string;
  tip: string;
}
const MUGS = [{ name: 'Small cup', ml: 150 }, { name: 'Mug', ml: 215 }, { name: 'Big mug', ml: 330 }], MUG: [string, string] = ['cup', 'cups'];
export const methods: Method[] = [
  { id: 'french-press', name: 'French press', dose: 60, keeps: 7 / 3, most: 1000, cup: MUG, sizes: MUGS, heat: '93 to 96 °C', grind: 'Coarse, like sea salt', time: () => '4 minutes', tip: 'Pour it all out once it’s pressed. Coffee left inside goes on brewing.' },
  { id: 'pour-over', name: 'Pour-over', dose: 62.5, keeps: 2, most: 600, cup: MUG, sizes: MUGS, heat: 'About 95 °C', grind: 'Medium-fine, like table salt', time: (w) => (w <= 300 ? '2½ to 3 minutes' : '3 to 4 minutes'), tip: 'Wet all of the coffee with a little of the water first, and wait 30 seconds.' },
  { id: 'drip', name: 'Filter machine', dose: 60, keeps: 7 / 3, most: 1250, cup: MUG, sizes: MUGS, heat: 'Cold, into the tank', grind: 'Medium, like sand', time: () => 'The machine decides', tip: 'Take the jug off the hot plate as soon as it’s done.' },
  // An espresso is stopped by weight, so it has sums of its own. See espressos().
  { id: 'espresso', name: 'Espresso machine', dose: 0, keeps: 0, cup: ['espresso', 'espressos'], sizes: [], heat: 'About 93 °C', grind: '', time: () => '', tip: 'Put each cup on the scale, and stop the shot by weight. Without a scale, 1 g is about 1 ml, without the crema.' },
  { id: 'instant', name: 'Instant coffee', dose: 9, keeps: 0, cup: MUG, sizes: MUGS, heat: '80 to 85 °C, not boiling', grind: 'None, it just dissolves', time: () => 'Just stir it', tip: 'Mix the powder with a splash of cold water first, so it doesn’t go lumpy. Then add the hot water, and milk or sugar if you like.' },
  { id: 'aeropress', name: 'AeroPress', dose: 18 / 0.21, keeps: 25 / 18, most: 210, cup: MUG, sizes: [{ name: 'Cup', ml: 185 }], single: true, heat: '85 to 95 °C', grind: 'Medium-fine', time: () => '2 minutes a cup', tip: 'Press slowly, and stop when it hisses.' },
  { id: 'cold-brew', name: 'Cold brew', dose: 20 / 0.22, keeps: 2, cup: ['glass', 'glasses'], sizes: [{ name: 'Small glass', ml: 120 }, { name: 'Tall glass', ml: 180 }, { name: 'Big glass', ml: 260 }], heat: 'Cold', grind: 'Coarse, like raw sugar', time: () => '18 hours, or 24 in the fridge', tip: 'This leaves room for ice in the glass. It keeps for a few days in the fridge.' },
  { id: 'turkish', name: 'Turkish pot', dose: 100, keeps: 5 / 7, most: 280, cup: ['small cup', 'small cups'], sizes: [{ name: 'Small cup', ml: 65 }], heat: 'Cold, heated slowly', grind: 'As fine as cocoa powder', time: () => 'Slowly, until it foams', tip: 'Take it off the heat when the foam rises, before it boils.' },
  // 30 g and 120 ml give about 60 ml of decoction, because each gram keeps about 2 ml. The iced one's recipe says the same.
  { id: 'south-indian', name: 'South Indian filter', dose: 250, keeps: 2, cup: ['tumbler', 'tumblers'], sizes: [{ name: 'Decoction', ml: 30 }], heat: 'Just off the boil', grind: 'Fine, sold as filter coffee powder', time: () => '15 to 20 minutes to drip', tip: 'That’s 30 ml of decoction each. Add about 90 ml of hot milk to every one, and sugar if you like.' },
  { id: 'vietnamese', name: 'Vietnamese phin', dose: 14 / 0.12, keeps: 15 / 7, single: true, cup: ['phin', 'phins'], sizes: [{ name: 'Cup', ml: 90 }], heat: 'Just off the boil', grind: 'Fairly coarse', time: () => '4 to 5 minutes to drip', tip: 'Wet the coffee with a splash first, and wait 30 seconds. Each cup takes 2 tablespoons of condensed milk.' },
  { id: 'siphon', name: 'Siphon', dose: 17 / 0.24, keeps: 30 / 17, most: 600, cup: MUG, sizes: MUGS, heat: 'Hot, from the kettle', grind: 'Medium, a little finer than sand', time: () => '60 to 90 seconds, then it drains', tip: 'Wipe the glass dry before you heat it, and check the size of yours. Many hold 3 small cups.' },
  { id: 'cowboy-coffee', name: 'Just a pan', dose: 20 / 0.235, keeps: 1.75, cup: MUG, sizes: MUGS, heat: 'Boiled, then rested for 30 seconds', grind: 'Medium-coarse', time: () => '4 minutes', tip: 'Sprinkle a splash of cold water on top so the grounds sink, then pour slowly.' },
  { id: 'moka-pot', name: 'Moka pot', dose: 100, keeps: 0, cup: ['pot', 'pots'], sizes: [], heat: 'Hot, up to just below the valve', grind: 'Medium-fine, like table salt', time: () => 'Until it starts to hiss', tip: 'Fill the basket level, and don’t press it down. These are close, but your pot decides.' },
];
/** Moka pots are sold by "cups", which are small espresso cups. */
export const pots = [{ cups: 1, water: 60, out: 60 }, { cups: 3, water: 150, out: 130 }, { cups: 6, water: 280, out: 250 }, { cups: 9, water: 420, out: 410 }];
export const STRENGTHS = [{ id: 'light', name: 'Lighter', by: 0.87 }, { id: 'usual', name: 'Usual', by: 1 }, { id: 'strong', name: 'Stronger', by: 1.15 }];
/** Instant comes in spoons, so the steps are bigger. */
export const INSTANT_STRENGTHS = [{ ...STRENGTHS[0], by: 0.75 }, STRENGTHS[1], { ...STRENGTHS[2], by: 1.5 }];
export const strengths = (m: Method) => (m.id === 'instant' ? INSTANT_STRENGTHS : STRENGTHS);
export const MOST_CUPS = 8;

export interface Amounts { coffee: number; water: number; spoons: string; /** How many times to brew, and what each one takes. */ goes: number; each: { coffee: number; water: number } }
const round = (n: number, to: number) => Math.round(n / to) * to;
/** Level tablespoons, at about 6 g each, to the nearest half. */
export function spoons(grams: number) { const n = round(grams / 6, 0.5), half = n % 1 ? '½' : ''; return `${Math.floor(n) || (half ? '' : 1)}${half} level tablespoon${n > 1 ? 's' : ''}`; }
const near = (water: number) => round(water, water < 100 ? 5 : 10);

const QUARTERS = ['', '¼', '½', '¾'];
/** Teaspoons of instant coffee, at 1.8 g each, to the nearest quarter. */
export function teaspoons(grams: number) { const n = Math.max(0.25, round(grams / 1.8, 0.25)); return `${Math.floor(n) || ''}${QUARTERS[(n % 1) * 4]} teaspoon${n > 1 ? 's' : ''}`; }

/** What comes out of an 18 g basket, and how it's made, from each one's own recipe. */
export const SHOTS = [
  { id: 'ristretto', name: 'Ristretto', out: 20, time: '20 to 25 seconds', grind: 'Finer than for espresso' },
  { id: 'espresso', name: 'Espresso', out: 36, time: '25 to 30 seconds', grind: 'Fine, a little finer than table salt' },
  { id: 'lungo', name: 'Lungo', out: 54, time: 'About 45 seconds', grind: 'A bit coarser than for espresso' },
];
export const BASKETS = [{ name: 'Single', coffee: 7 }, { name: 'Double', coffee: 18 }];
/** Here `water` is the espresso in the cup. The machine measures the water itself. */
export function espressos(cups: number, basket: number, shot: number): Amounts {
  const { coffee } = BASKETS[basket], water = Math.round((usual(coffee) * SHOTS[shot].out) / usual(18));
  return { coffee: coffee * cups, water: water * cups, spoons: spoons(coffee * cups), goes: cups, each: { coffee, water } };
}

export function amounts(m: Method, cups: number, ml: number, by: number): Amounts {
  // Nobody brews instant, so there's nothing to keep water back, and a few grams are best as teaspoons.
  if (m.id === 'instant') { const water = near(cups * ml), exact = (cups * ml * m.dose * by) / 1000, coffee = round(exact, 0.5); return { coffee, water, spoons: teaspoons(exact), goes: 1, each: { coffee, water } }; }
  const perMl = (m.dose * by) / 1000, water = (cups * ml) / (1 - perMl * m.keeps);
  // Rounding a full brewer up a few ml shouldn't ask for a second go.
  const goes = m.single ? cups : m.most ? Math.ceil((water - 15) / m.most) : 1, each = { coffee: Math.round((water * perMl) / goes), water: near(water / goes) };
  return { coffee: each.coffee * goes, water: each.water * goes, spoons: spoons(each.coffee * goes), goes, each };
}
export function pot(cups: number): Amounts { const p = pots.find((x) => x.cups === cups)!, coffee = Math.round(p.water / 10); return { coffee, water: p.water, spoons: spoons(coffee), goes: 1, each: { coffee, water: p.water } }; }
/** 1.5 litres is easier to read than 1500 ml. */
export const volume = (ml: number) => (ml >= 1000 ? `${+(ml / 1000).toFixed(2)} litre${ml > 1000 ? 's' : ''}` : `${ml} ml`);
