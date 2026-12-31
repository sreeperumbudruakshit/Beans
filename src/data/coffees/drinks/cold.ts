// Iced and blended coffees with milk or cream. The words for them are in recipes/cold.ts.
import type { Drink } from '../../types';
import { ESPRESSO, MARBLED, over, plain, WHITE } from './shared';

const HOME = 'https://www.homegrounds.co/', COPYCAT = 'https://coffeecopycat.com/', COUPLE = 'https://www.acouplecooks.com/';
const SHAKE = { look: 'foam', color: '#dfbf97' } as const;

export const cold: Drink[] = [
  // ---------- blended ----------
  // The ice is crushed into the drink, so it's a layer here and not cubes. 1 g melts to 1 ml.
  {
    id: 'cold-coffee', name: 'Cold coffee', tagline: 'India’s café classic. Milk, coffee and sugar, blended until frothy.',
    vessel: 'tall-glass', hot: false, background: '#a87b4f',
    // For two: 1 tablespoon of instant coffee in a quarter cup of water, 2 cups of milk and 6 to 8 ice cubes.
    layers: [{ name: 'Strong coffee', ingredient: 'blended', ml: 30 }, { name: 'Cold milk', ingredient: 'blended', ml: 240 }, { name: 'Crushed ice', ingredient: 'blended', ml: 60 }],
    surface: SHAKE,
    sources: ['https://www.vegrecipesofindia.com/cold-coffee-recipe-coffee-milkshake/', 'https://www.indianhealthyrecipes.com/cold-coffee-recipe/'],
  },
  {
    id: 'cold-coffee-ice-cream', name: 'Cold coffee with ice cream', tagline: 'Cold coffee, thicker, with a scoop of vanilla on top.',
    vessel: 'tall-glass', hot: false, background: '#8c5a3c',
    // The first recipe's amounts for one, made a third smaller so they fit this glass. A scoop is about 50 ml.
    layers: [{ name: 'Strong coffee', ingredient: 'blended', ml: 20 }, { name: 'Cold milk', ingredient: 'blended', ml: 200 }, { name: 'Blended ice cream', ingredient: 'blended', ml: 50 }, { name: 'Vanilla ice cream', ingredient: 'ice-cream', ml: 50 }],
    surface: { look: 'foam', color: '#fbedc8' },
    sources: ['https://www.vegrecipesofindia.com/cold-coffee-with-ice-cream-recipe/', 'https://www.indianhealthyrecipes.com/cold-coffee-recipe/'],
  },
  {
    id: 'mocha-frappe', name: 'Mocha frappe', tagline: 'Coffee, cocoa and milk blended with ice, under whipped cream.',
    vessel: 'tall-glass', hot: false, background: '#6f4a3a',
    // 180 ml of milk and a cup of ice. The amount of cream is ours.
    layers: [{ name: 'Coffee and cocoa milk', ingredient: 'blended-mocha', ml: 180 }, { name: 'Crushed ice', ingredient: 'blended-mocha', ml: 120 }, { name: 'Whipped cream', ingredient: 'cream', ml: 30 }],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5a2c18' }],
    surface: WHITE,
    sources: [`${COUPLE}mocha-frappe/`, 'https://www.food.com/recipe/the-incredible-mocha-frappe-280304'],
  },
  {
    id: 'caramel-frappe', name: 'Caramel frappe', tagline: 'Strong coffee, milk and caramel blended with ice.',
    vessel: 'tall-glass', hot: false, background: '#d19a55',
    // Budget Delicious for one, a fifth smaller to fit this glass: 22 ml espresso, 180 ml milk, 75 g condensed milk, 15 ml caramel, 140 g ice.
    layers: [{ name: 'Strong coffee', ingredient: 'blended', ml: 20 }, { name: 'Cold milk', ingredient: 'blended', ml: 145 }, { name: 'Condensed milk', ingredient: 'blended', ml: 45 }, { name: 'Caramel', ingredient: 'blended', ml: 12 }, { name: 'Crushed ice', ingredient: 'blended', ml: 110 }],
    topping: [{ name: 'Caramel', kind: 'drizzle', color: '#a4560f' }],
    surface: SHAKE,
    sources: ['https://budgetdelicious.com/caramel-frappe/', 'https://www.roastycoffee.com/caramel-frappe-recipe/'],
  },

  // ---------- espresso over ice ----------
  {
    id: 'iced-cappuccino', name: 'Iced cappuccino', tagline: 'Espresso and a little milk over ice, under thick cold foam.',
    vessel: 'tall-glass', hot: false, background: '#57796e', ice: { grams: 80 },
    // A double shot and 30 ml of milk, then a cap of cold foam. How tall the foam stands is ours.
    layers: [{ name: 'Cold milk', ingredient: 'cold-milk', ml: 30 }, over(2), { name: 'Cold foam', ingredient: 'cold-foam', ml: 70 }],
    surface: WHITE,
    sources: [`${COUPLE}iced-cappuccino/`, `${HOME}how-to-make-iced-cappuccino/`],
  },
  {
    id: 'iced-spanish-latte', name: 'Iced Spanish latte', tagline: 'An iced latte sweetened with condensed milk.',
    vessel: 'tall-glass', hot: false, background: '#e2bf8a', ice: { grams: 120 },
    // Brew Coffee Home: 2 teaspoons of condensed milk and half a cup of milk. Others go up to 2 tablespoons.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 10 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 120, blend: 0.6 }, over()],
    surface: MARBLED,
    sources: ['https://www.brewcoffeehome.com/spanish-latte-recipe/', `${HOME}spanish-latte-recipe/`],
  },
  {
    id: 'iced-hazelnut-latte', name: 'Iced hazelnut latte', tagline: 'Hazelnut syrup, cold milk and espresso over ice.',
    vessel: 'tall-glass', hot: false, background: '#c39a72', ice: { grams: 120 },
    // Torani: 2½ tablespoons of syrup and 240 ml of milk to a 60 ml double. The same shares for our 36 ml shot.
    layers: [{ name: 'Hazelnut syrup', ingredient: 'hazelnut', ml: 22 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 145, blend: 0.8 }, over()],
    surface: MARBLED,
    sources: ['https://www.torani.com/node/8553', ESPRESSO],
  },
  {
    id: 'brown-sugar-shaken', name: 'Brown sugar shaken espresso', tagline: 'Espresso shaken with brown sugar, cinnamon and ice, then oat milk.',
    vessel: 'tall-glass', hot: false, background: '#94653f', ice: { grams: 120 },
    // A Couple Cooks: 1½ tablespoons of syrup and half a cup of oat milk. Coffee Copycat uses 3 tablespoons.
    layers: [{ name: 'Brown sugar syrup', ingredient: 'brown-sugar', ml: 22 }, { name: 'Espresso', ingredient: 'espresso', ml: 36, mixed: 'sweet-coffee' }, { name: 'Oat milk', ingredient: 'oat-milk', ml: 120, blend: 2.6 }],
    surface: plain('#d3b48e'),
    sources: [`${COUPLE}iced-brown-sugar-oat-milk-espresso/`, `${COPYCAT}brown-sugar-shaken-espresso-starbucks-copycat/`],
  },
  {
    id: 'dirty-coffee', name: 'Dirty coffee', tagline: 'Hot espresso poured onto very cold milk. No ice, and no stirring.',
    vessel: 'latte-glass', hot: false, background: '#b9a48c',
    // Two shots over 6 fluid ounces of milk.
    layers: [{ name: 'Cold milk', ingredient: 'cold-milk', ml: 180 }, over(2.2)],
    surface: MARBLED,
    sources: ['https://www.brewcoffeehome.com/dirty-coffee-recipe/', 'https://perfectdailygrind.com/2024/09/dirty-coffee-espresso-signature-beverages/'],
  },
  {
    id: 'iced-coffee', name: 'Iced coffee', tagline: 'Strong hot-brewed coffee, cooled, then poured over ice.',
    vessel: 'tall-glass', hot: false, background: '#8fb3c4', ice: { grams: 120 },
    // Home Grounds: 30 g to 355 ml of water. Our glass takes two thirds of that, and the grounds keep about 2 g of water per gram.
    layers: [{ name: 'Strong coffee', ingredient: 'coffee', ml: 200 }],
    surface: plain('#35170b'),
    sources: [`${HOME}how-to-make-iced-coffee/`, 'https://balancejournal.co/food-drink/how-to-make-iced-coffee'],
  },
  {
    id: 'iced-flat-white', name: 'Iced flat white', tagline: 'Less milk than an iced latte, so the coffee comes through.',
    vessel: 'tall-glass', hot: false, background: '#6d94a8', ice: { grams: 100 },
    // Two shots and half a cup of milk in Home Grounds and Nespresso.
    layers: [{ name: 'Cold milk', ingredient: 'cold-milk', ml: 115 }, over()],
    surface: MARBLED,
    sources: [`${HOME}iced-flat-white-recipe/`, 'https://www.nespresso.com/uk/en/coffee-recipes/iced-flat-white-recipe'],
  },
  {
    id: 'iced-vanilla-latte', name: 'Iced vanilla latte', tagline: 'Vanilla syrup, cold milk and espresso over ice.',
    vessel: 'tall-glass', hot: false, background: '#ead2a0', ice: { grams: 120 },
    // Monin: 30 ml of syrup and 150 ml of milk to a 60 ml double. A little less syrup for our shorter shot.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 20 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 140, blend: 0.8 }, over()],
    surface: MARBLED,
    sources: ['https://monin.ca/products/iced-vanilla-latte', `${COUPLE}iced-vanilla-latte/`],
  },
  {
    id: 'iced-caramel-macchiato', name: 'Iced caramel macchiato', tagline: 'Vanilla milk over ice, espresso on top, and lines of caramel.',
    vessel: 'tall-glass', hot: false, background: '#cf8a3e', ice: { grams: 100 },
    // Starbucks and Coffee Copycat both use 30 ml of vanilla syrup and 180 ml of milk. Ours is a little smaller, to fit the glass.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 25 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 165, blend: 1 }, over(1.3)],
    topping: [{ name: 'Caramel', kind: 'drizzle', color: '#b0611a' }],
    surface: MARBLED,
    sources: ['https://athome.starbucks.com/recipe/iced-caramel-macchiato', `${COPYCAT}iced-caramel-macchiato-starbucks-copycat/`],
  },
  {
    id: 'iced-white-mocha', name: 'Iced white chocolate mocha', tagline: 'White chocolate, cold milk and espresso over ice.',
    vessel: 'tall-glass', hot: false, background: '#d9c3a5', ice: { grams: 120 },
    // 2 tablespoons of white chocolate in A Couple Cooks, up to 5 in CopyKat with a whole cup of milk.
    layers: [{ name: 'White chocolate', ingredient: 'white-chocolate', ml: 30 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 140, blend: 0.7 }, over()],
    surface: MARBLED,
    sources: [`${COUPLE}iced-white-chocolate-mocha/`, 'https://copykat.com/starbucks-iced-white-chocolate-mocha/'],
  },
  {
    id: 'iced-filter-coffee', name: 'Iced filter coffee', tagline: 'South Indian decoction with cold milk and ice.',
    vessel: 'tall-glass', hot: false, background: '#c4703f', ice: { grams: 80 },
    // 60 ml of decoction and 180 ml of cold milk, or 1 part to 3, as in the hot one.
    layers: [{ name: 'Cold milk', ingredient: 'cold-milk', ml: 180 }, { name: 'Decoction', ingredient: 'coffee', ml: 60, blend: 3 }],
    surface: MARBLED,
    sources: ['https://global.pandurangacoffee.com/blogs/list/cold-kaapi-using-filter-coffee-decoction', 'https://metercoffee.co.in/blogs/recipes/cold-filter-coffee-recipe'],
  },

  // ---------- cold brew ----------
  {
    id: 'cold-brew-latte', name: 'Cold brew with milk', tagline: 'Strong cold brew softened with cold milk.',
    vessel: 'tall-glass', hot: false, background: '#567690', ice: { grams: 80 },
    // 2 fluid ounces of concentrate and 6 to 8 of milk.
    layers: [{ name: 'Cold milk', ingredient: 'cold-milk', ml: 180 }, { name: 'Strong cold brew', ingredient: 'coffee', ml: 60, blend: 3 }],
    surface: MARBLED,
    sources: [`${HOME}coffee-drinks/`, 'https://explorercoldbrew.com/blogs/explorer-recipes/cold-brew-iced-latte-recipe'],
  },
  {
    id: 'sweet-cream-cold-brew', name: 'Vanilla sweet cream cold brew', tagline: 'Cold brew with vanilla cream sinking slowly through it.',
    vessel: 'tall-glass', hot: false, background: '#3f4f73', ice: { grams: 120 },
    // Starbucks: 45 ml of sweet cream to 240 ml of cold brew. The same shares, a quarter smaller.
    layers: [{ name: 'Cold brew', ingredient: 'coffee', ml: 180 }, { name: 'Vanilla cream', ingredient: 'cream', ml: 35, blend: 1.8 }],
    surface: { look: 'foam', color: '#f1dfc4' },
    sources: ['https://athome.starbucks.com/recipe/vanilla-sweet-cream-cold-brew', `${COPYCAT}vanilla-sweet-cream-cold-brew-starbucks-copycat/`],
  },
  {
    id: 'salted-caramel-cold-brew', name: 'Salted caramel cold brew', tagline: 'Cold brew with caramel, under lightly salted cream.',
    vessel: 'tall-glass', hot: false, background: '#5a3b52', ice: { grams: 100 },
    // Coffee Copycat's drink is twice this size: 360 ml of cold brew, 15 ml of caramel and about 60 ml of cream.
    layers: [{ name: 'Caramel', ingredient: 'caramel', ml: 8 }, { name: 'Cold brew', ingredient: 'coffee', ml: 180, blend: 0.5 }, { name: 'Salted caramel cream', ingredient: 'orange-cream', ml: 30, blend: 0.3 }],
    surface: { look: 'foam', color: '#f6dcae' },
    sources: [`${COPYCAT}salted-caramel-cream-cold-brew-starbucks-copycat/`],
  },
];
