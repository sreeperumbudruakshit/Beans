// Coffee with fruit, fizz, or nothing but ice. The words for them are in recipes/fruity.ts.
import type { Drink } from '../../types';
import { crema, MARBLED, over, plain, shot, wiki } from './shared';

const HOME = 'https://www.homegrounds.co/';
const FROTH = { look: 'foam', color: '#c08a55' } as const;

export const fruity: Drink[] = [
  {
    id: 'mont-blanc', name: 'Mont Blanc', tagline: 'Cold brew under orange cream, with orange zest and nutmeg.',
    vessel: 'tall-glass', hot: false, background: '#e8a04c', ice: { grams: 120 },
    // Cocktail Rings, for one of four: 120 ml of cold brew, 45 ml of cream, and orange syrup and juice whipped in.
    layers: [{ name: 'Cold brew', ingredient: 'coffee', ml: 120 }, { name: 'Orange cream', ingredient: 'orange-cream', ml: 60, blend: 0.25 }],
    topping: [{ name: 'Orange zest', kind: 'zest', color: '#f0861a' }, { name: 'Nutmeg', kind: 'dust', color: '#8a5527' }],
    surface: { look: 'foam', color: '#ffe7bd' },
    sources: ['https://cookingwithcocktailrings.com/mont-blanc-coffee-cold-brew-with-orange-cold-foam/', 'https://www.breville.com/inspiration/en-au/recipes/coffee-espresso/our-mont-blanc', 'https://sightglasscoffee.com/blogs/blog/two-ways-to-build-a-mont-blanc-at-home'],
  },
  {
    id: 'orange-cold-brew', name: 'Orange cold brew', tagline: 'Cold brew shaken with orange juice and vanilla.',
    vessel: 'tall-glass', hot: false, background: '#d9742c', ice: { grams: 100 },
    // 90 ml of cold brew, 130 ml of orange juice and a tablespoon of vanilla syrup.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 15 }, { name: 'Orange juice', ingredient: 'orange', ml: 130, blend: 1 }, { name: 'Cold brew', ingredient: 'coffee', ml: 90, mixed: 'orange-coffee' }],
    surface: { look: 'foam', color: '#b9743a' },
    sources: ['https://www.wholelattelove.com/blogs/recipes/shaken-orange-vanilla-cold-brew', 'https://www.floridacitrus.org/?p=15416'],
  },
  {
    id: 'bumble', name: 'Orange espresso (bumble)', tagline: 'Orange juice and espresso over ice, in stripes like a bee.',
    vessel: 'tall-glass', hot: false, background: '#f0b63f', ice: { grams: 120 },
    // 1 tablespoon of caramel syrup, 100 ml of juice and a shot. A German recipe has 90 ml of juice and no syrup.
    layers: [{ name: 'Caramel syrup', ingredient: 'caramel', ml: 15 }, { name: 'Orange juice', ingredient: 'orange', ml: 100, blend: 0.4 }, over(0.8)],
    surface: plain('#4a2110'),
    sources: ['https://lifehacker.ru/recipe/bambl-kofe/', 'https://www.lecker.de/bumble-coffee-84138.html'],
  },
  {
    id: 'coconut-water-coffee', name: 'Coconut water coffee', tagline: 'Espresso over cold coconut water. Light and naturally sweet.',
    vessel: 'tall-glass', hot: false, background: '#7fb0a2', ice: { grams: 100 },
    // A cup of coconut water to 60 ml of strong coffee. The same shares for our shot, with a little extra.
    layers: [{ name: 'Coconut water', ingredient: 'coconut-water', ml: 180 }, over(1.8)],
    surface: plain('#5b2c14'),
    sources: ['https://www.brewcoffeehome.com/coconut-water-coffee-recipe/', 'https://hungryinthailand.com/coconut-water-coffee-recipe/'],
  },
  {
    id: 'cranberry-coffee', name: 'Cranberry coffee', tagline: 'Cranberry juice and espresso over ice. Sharp and very red.',
    vessel: 'tall-glass', hot: false, background: '#cb5e70', ice: { grams: 80 },
    // Breville: 4 fluid ounces of juice, 3½ of cold water and a double espresso.
    layers: [{ name: 'Cranberry juice', ingredient: 'cranberry', ml: 120 }, { name: 'Cold water', ingredient: 'cranberry', ml: 100, blend: 3 }, over(1.4)],
    surface: plain('#4a1510'),
    sources: ['https://www.breville.com/inspiration/en-us/recipes/coffee-espresso/iced-cranberry-americano', 'https://curlytales.com/what-is-cranberry-coffee-the-refreshing-blend-taking-the-coffee-world-by-storm-recipe-inside'],
  },
  {
    id: 'cold-brew-tonic', name: 'Cold brew tonic', tagline: 'Strong cold brew on tonic water. Crisp, with a squeeze of lime.',
    vessel: 'tall-glass', hot: false, background: '#6fa58c', ice: { grams: 120 },
    // Union: 50 ml of concentrate and 140 ml of tonic. The Green Creator: 75 and 175.
    layers: [{ name: 'Tonic water', ingredient: 'water', ml: 140 }, { name: 'Strong cold brew', ingredient: 'coffee', ml: 50, blend: 1.6 }],
    surface: plain('#4a2110'),
    sources: ['https://unionroasted.com/blogs/cocktails-and-recipes/cold-brew-tonic', 'https://thegreencreator.com/cold-brew-tonic/'],
  },
  {
    id: 'shakerato', name: 'Shakerato', tagline: 'Italy. Espresso shaken hard with ice until it’s covered in foam.',
    vessel: 'martini-glass', hot: false, background: '#a63f35',
    // A double shot and a little syrup. The ice is strained out, and leaves some water behind. That and the foam are our estimates.
    layers: [{ name: 'Sugar syrup', ingredient: 'sweet-coffee', ml: 10 }, { name: 'Espresso', ingredient: 'espresso', ml: 36, mixed: 'sweet-coffee' }, { name: 'Coffee foam', ingredient: 'whipped', ml: 22, rises: true, blend: 0.2, note: 'forms by itself' }],
    surface: FROTH,
    sources: [`${HOME}coffee-drinks/`, 'https://www.littlesugarsnaps.com/caffe-shakerato/', wiki('Shakerato')],
  },
  {
    id: 'japanese-iced', name: 'Japanese iced coffee', tagline: 'Hot pour-over dripped straight onto ice, to keep all its smell.',
    vessel: 'tall-glass', hot: false, background: '#77949c', ice: { grams: 100 },
    // Counter Culture: a normal recipe, with a third of its water weighed out as ice.
    layers: [{ name: 'Coffee', ingredient: 'coffee', ml: 200 }],
    surface: plain('#3d1a0c'),
    sources: [`${HOME}japanese-style-iced-coffee-recipe/`, 'https://counterculturecoffee.com/learn/iced-coffee'],
  },
  {
    id: 'freddo-espresso', name: 'Freddo espresso', tagline: 'Greece. Espresso whipped with ice until it foams.',
    vessel: 'rocks-glass', hot: false, background: '#4c86b0', ice: { grams: 60 },
    // A double shot over 3 or 4 ice cubes. The amount of foam is ours.
    layers: [shot, { ...crema(18), name: 'Coffee foam', ingredient: 'whipped' }],
    surface: FROTH,
    sources: [`${HOME}coffee-drinks/`, 'https://youngandfoodish.substack.com/p/the-freddo-cappuccino-is-a-modern'],
  },
  {
    id: 'freddo-cappuccino', name: 'Freddo cappuccino', tagline: 'Greece. Whipped iced espresso under thick, cold milk foam.',
    vessel: 'tall-glass', hot: false, background: '#8ab4d1', ice: { grams: 60 },
    // Home Grounds: 80 ml of cold foam. Wildkaffee froths about 100 ml of milk.
    layers: [shot, { name: 'Cold milk foam', ingredient: 'cold-foam', ml: 80, blend: 0.4 }],
    surface: { look: 'foam', color: '#fff4e0' },
    sources: [`${HOME}coffee-drinks/`, 'https://wild-kaffee.com/en/blogs/brewing-of-coffee/freddo-cappuccino'],
  },
  {
    id: 'dirty-matcha', name: 'Dirty matcha', tagline: 'Green tea and cold milk with a shot of espresso on top.',
    vessel: 'tall-glass', hot: false, background: '#9fb56a', ice: { grams: 120 },
    // 2 g of matcha in 30 ml of water, 100 ml of milk and one shot.
    layers: [{ name: 'Matcha', ingredient: 'matcha', ml: 30 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 100, blend: 0.5 }, over(0.9)],
    surface: MARBLED,
    sources: ['https://www.idntimes.com/food/recipe/resep-dirty-matcha-untuk-00-mk1yf-t2k7zf', 'https://www.dallmayr.com/deen/academy/magazine/dirty-matcha-latte/'],
  },
];
