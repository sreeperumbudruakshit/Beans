// How much coffee and water to use, for any number of cups. The amounts come from the site's own recipes, scaled up.
//   About 60 g of coffee for each litre of water, give or take 10%:
//     https://sca.coffee/s/SCA_Standard_310-2021.pdf (55 g), and most home guides say 60 to 65 g
//   Moka pots: the size sets everything. Water for each size, and about 1 g of coffee for 10 ml of water:
//     https://www.homegrounds.co/moka-pot-sizes/ and https://honestcoffeeguide.com/coffee-to-water-ratio-calculator/
export type Way = 'french-press' | 'pour-over' | 'drip' | 'aeropress' | 'moka-pot' | 'cold-brew' | 'turkish';
export interface Method {
  /** Also the id of its coffee page. */
  id: Way;
  name: string;
  /** Grams of coffee for each litre of water, and how much water each gram keeps. */
  dose: number;
  keeps: number;
  /** The most water it can take in one go, in ml. */
  most?: number;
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
  { id: 'aeropress', name: 'AeroPress', dose: 18 / 0.21, keeps: 25 / 18, most: 210, cup: MUG, sizes: [{ name: 'Cup', ml: 185 }], heat: '85 to 95 °C', grind: 'Medium-fine', time: () => '2 minutes a cup', tip: 'Press slowly, and stop when it hisses.' },
  { id: 'cold-brew', name: 'Cold brew', dose: 20 / 0.22, keeps: 2, cup: ['glass', 'glasses'], sizes: [{ name: 'Small glass', ml: 120 }, { name: 'Tall glass', ml: 180 }, { name: 'Big glass', ml: 260 }], heat: 'Cold', grind: 'Coarse, like raw sugar', time: () => '18 hours, or 24 in the fridge', tip: 'This leaves room for ice in the glass. It keeps for a few days in the fridge.' },
  { id: 'turkish', name: 'Turkish pot', dose: 100, keeps: 5 / 7, most: 280, cup: ['small cup', 'small cups'], sizes: [{ name: 'Small cup', ml: 65 }], heat: 'Cold, heated slowly', grind: 'As fine as cocoa powder', time: () => 'Slowly, until it foams', tip: 'Take it off the heat when the foam rises, before it boils.' },
  { id: 'moka-pot', name: 'Moka pot', dose: 100, keeps: 0, cup: ['pot', 'pots'], sizes: [], heat: 'Hot, up to just below the valve', grind: 'Medium-fine, like table salt', time: () => 'Until it starts to hiss', tip: 'Fill the basket level, and don’t press it down. These are close, but your pot decides.' },
];
/** Moka pots are sold by "cups", which are small espresso cups. */
export const pots = [{ cups: 1, water: 60, out: 60 }, { cups: 3, water: 150, out: 130 }, { cups: 6, water: 280, out: 250 }, { cups: 9, water: 420, out: 410 }];
export const STRENGTHS = [{ id: 'light', name: 'Lighter', by: 0.87 }, { id: 'usual', name: 'Usual', by: 1 }, { id: 'strong', name: 'Stronger', by: 1.15 }];
export const MOST_CUPS = 8;

export interface Amounts { coffee: number; water: number; spoons: string; /** How many times to brew, and what each one takes. */ goes: number; each: { coffee: number; water: number } }
const round = (n: number, to: number) => Math.round(n / to) * to;
/** Level tablespoons, at about 6 g each, to the nearest half. */
export function spoons(grams: number) { const n = round(grams / 6, 0.5), half = n % 1 ? '½' : ''; return `${Math.floor(n) || (half ? '' : 1)}${half} level tablespoon${n > 1 ? 's' : ''}`; }
const near = (water: number) => round(water, water < 100 ? 5 : 10);

export function amounts(m: Method, cups: number, ml: number, by: number): Amounts {
  const perMl = (m.dose * by) / 1000, water = (cups * ml) / (1 - perMl * m.keeps);
  // Rounding a full brewer up a few ml shouldn't ask for a second go.
  const goes = m.id === 'aeropress' ? cups : m.most ? Math.ceil((water - 15) / m.most) : 1, each = { coffee: Math.round((water * perMl) / goes), water: near(water / goes) };
  return { coffee: each.coffee * goes, water: each.water * goes, spoons: spoons(each.coffee * goes), goes, each };
}
export function pot(cups: number): Amounts { const p = pots.find((x) => x.cups === cups)!, coffee = Math.round(p.water / 10); return { coffee, water: p.water, spoons: spoons(coffee), goes: 1, each: { coffee, water: p.water } }; }
/** 1.5 litres is easier to read than 1500 ml. */
export const volume = (ml: number) => (ml >= 1000 ? `${+(ml / 1000).toFixed(2)} litre${ml > 1000 ? 's' : ''}` : `${ml} ml`);
