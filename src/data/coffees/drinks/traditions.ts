// More coffees that belong to a place or a kitchen. The words for them are in recipes/traditions.ts.
import type { Drink } from '../../types';
import { BLACK, CREMA, crema, FOAM, plain, shot, WHITE, wiki } from './shared';

const HOME = 'https://www.homegrounds.co/', LIST = `${HOME}coffee-drinks/`, ARCHANA = 'https://archanaskitchen.com/', COUPLE = 'https://www.acouplecooks.com/';
/** Coffee that's brewed in one go, so it's all one thing in the cup. */
const brew = (ml: number, name = 'Coffee', ingredient = 'coffee') => [{ name, ingredient, ml }];

export const traditions: Drink[] = [
  // ---------- India ----------
  {
    id: 'karupatti-kaapi', name: 'Karupatti kaapi', tagline: 'Coffee boiled with dark palm jaggery, then hot milk.',
    vessel: 'mug', hot: true, background: '#8a5230',
    layers: [{ name: 'Palm jaggery coffee', ingredient: 'spiced-coffee', ml: 100 }, { name: 'Hot milk', ingredient: 'steamed-milk', ml: 120, blend: 2 }],
    surface: { look: 'foam', color: '#d3a877' },
    sources: ['https://www.sharmispassions.com/karupatti-coffee-recipe-palm-jaggery-coffee/'],
  },
  {
    id: 'black-jaggery-coffee', name: 'Black jaggery coffee', tagline: 'Ginger, pepper and jaggery, with no milk.',
    vessel: 'mug', hot: true, background: '#7a3f28',
    // Archana's Kitchen, for two: 2½ cups of water, a quarter of a cup of decoction. The same shares, for one mug.
    layers: [{ name: 'Spiced jaggery water', ingredient: 'spiced-coffee', ml: 190 }, { name: 'Coffee decoction', ingredient: 'spiced-coffee', ml: 20, blend: 4 }],
    surface: plain('#4a2210'),
    sources: [`${ARCHANA}jaggery-coffee-without-milk-recipe`],
  },
  {
    id: 'chukku-kaapi', name: 'Chukku kaapi', tagline: 'Dry ginger, pepper and holy basil for a rainy day.',
    vessel: 'mug', hot: true, background: '#5c7043',
    layers: brew(200, 'Spiced coffee'), surface: BLACK,
    sources: [`${ARCHANA}chukku-kaapi-recipe-dry-ginger-coffee`, 'https://www.pachakam.com/wprm_print/103090'],
  },
  // ---------- Southeast Asia ----------
  {
    id: 'vietnamese-latte', name: 'Vietnamese latte', tagline: 'Bạc xỉu: sweet milk with a little strong coffee.',
    vessel: 'tall-glass', hot: false, background: '#5f9a8a', ice: { grams: 120 },
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 30 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 50, blend: 0.8 }, { name: 'Strong coffee', ingredient: 'coffee', ml: 40, blend: 2 }],
    surface: { look: 'marbled', color: '#5b2c14' },
    sources: ['https://tinhte.vn/thread/3-cong-thuc-pha-bac-xiu-ngon-nhu-quan-de-lam-de-ban.4056287/', 'https://meta.vn/hotro/cach-lam-bac-siu-5326', wiki('Vietnamese_iced_coffee')],
  },
  {
    id: 'yogurt-coffee', name: 'Yogurt coffee', tagline: 'Hanoi’s cold, tangy yogurt with a little dark coffee.',
    vessel: 'rocks-glass', hot: false, background: '#7f9fb8',
    // Delightful Plate, for three: 360 ml of yogurt, 60 ml of condensed milk and 2 tablespoons of coffee.
    layers: [{ name: 'Yogurt', ingredient: 'yogurt', ml: 120 }, { name: 'Condensed milk', ingredient: 'yogurt', ml: 20, blend: 2 }, { name: 'Crushed ice', ingredient: 'yogurt', ml: 50, blend: 2 }, { name: 'Strong coffee', ingredient: 'coffee', ml: 20, blend: 1.4 }],
    surface: { look: 'marbled', color: '#5b2c14' },
    sources: ['https://delightfulplate.com/vietnamese-yogurt-coffee/', wiki('Vietnamese_iced_coffee')],
  },
  {
    id: 'avocado-coffee', name: 'Avocado coffee', tagline: 'A thick, sweet avocado shake with strong coffee.',
    vessel: 'tall-glass', hot: false, background: '#d99a8b',
    // Cà Phê Project: a whole avocado, 30 ml of condensed milk, up to 180 ml of milk and a cup of ice. We use about two thirds.
    layers: [{ name: 'Avocado', ingredient: 'avocado', ml: 100 }, { name: 'Condensed milk', ingredient: 'avocado', ml: 20 }, { name: 'Cold milk', ingredient: 'avocado', ml: 90 }, { name: 'Crushed ice', ingredient: 'avocado', ml: 80 }, { name: 'Strong coffee', ingredient: 'coffee', ml: 40, blend: 1.4 }],
    surface: { look: 'marbled', color: '#4a2110' },
    sources: ['https://capheproject.squarespace.com/recipes/avocado-coffee'],
  },
  {
    id: 'ipoh-white-coffee', name: 'Ipoh white coffee', tagline: 'Malaysian coffee, roasted with margarine and served sweet.',
    vessel: 'mug', hot: true, background: '#b9926a',
    // Home Grounds: 220 ml of coffee and 30 ml of condensed milk, for a slightly bigger cup.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 25 }, { name: 'Strong coffee', ingredient: 'coffee', ml: 185, blend: 1.4 }],
    surface: { look: 'foam', color: '#c99b6c' },
    sources: [LIST, `${HOME}ipoh-white-coffee/`, wiki('Ipoh_white_coffee')],
  },
  {
    id: 'kopi-tubruk', name: 'Kopi tubruk', tagline: 'Java’s unfiltered coffee, stirred once and left to settle.',
    vessel: 'cappuccino-cup', hot: true, background: '#4f6b4d',
    layers: brew(140), surface: BLACK,
    sources: ['https://coffee-essentials.pages.dev/drinks/kopi-tubruk', 'https://www.nescafe.com/id/en-id/coffee-culture/coffee-lifestyle/craving-kopi-tubruk', wiki('Kopi_tubruk')],
  },
  {
    id: 'oliang', name: 'Oliang', tagline: 'Thai iced black coffee, roasted with grains and seeds.',
    vessel: 'tall-glass', hot: false, background: '#b65632', ice: { grams: 130 },
    layers: [{ name: 'Sugar', ingredient: 'syrup', ml: 10 }, { name: 'Thai coffee', ingredient: 'coffee', ml: 165, blend: 0.8 }],
    surface: plain('#35170b'),
    sources: ['https://hot-thai-kitchen.com/thai-coffee-4-ways', LIST, wiki('Oliang')],
  },
  {
    id: 'black-tie', name: 'Black tie', tagline: 'Thai iced tea with a shot of espresso and a cream float.',
    vessel: 'tall-glass', hot: false, background: '#b9532a', ice: { grams: 110 },
    // Home Grounds: 240 ml of tea and 30 ml of cream. Less tea, to fit the glass.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 15 }, { ...shot, ml: 25, blend: 0.5 }, { name: 'Thai tea', ingredient: 'thai-tea', ml: 155, blend: 2 }, { name: 'Cream', ingredient: 'cream', ml: 30, blend: 1 }],
    surface: { look: 'marbled', color: '#c8703a' },
    sources: [`${HOME}black-tie-coffee-recipe/`],
  },
  // ---------- Japan ----------
  {
    id: 'coffee-jelly', name: 'Coffee jelly', tagline: 'Wobbly cubes of coffee in cold, sweet cream.',
    vessel: 'rocks-glass', hot: false, background: '#6fa39b',
    // Home Grounds: 2 cups of coffee and 4 tablespoons of water make four. The cream is our estimate.
    layers: [{ name: 'Coffee jelly', ingredient: 'jelly', ml: 130 }, { name: 'Sweet cream', ingredient: 'cream', ml: 45, blend: 0.4 }],
    surface: WHITE,
    sources: [`${HOME}coffee-jelly-recipe/`, 'https://www.brewcoffeehome.com/japanese-coffee-jelly-recipe/', wiki('Coffee_jelly')],
  },
  // ---------- The Middle East and Africa ----------
  {
    id: 'mirra', name: 'Mırra', tagline: 'Two bitter sips, boiled for hours, for guests.',
    vessel: 'finjan', hot: true, background: '#7c3a2a',
    layers: brew(25, 'Reduced coffee'), surface: plain('#2a120a'),
    sources: ['https://sanliurfa.com/yemek-tarifleri/mirra-kahvesi', 'https://anisahcoffee.com/en/blogs/blog/mirra-kahvesi', wiki('M%C4%B1rra')],
  },
  {
    id: 'nous-nous', name: 'Nous nous', tagline: 'Morocco’s half and half: as much milk as coffee.',
    vessel: 'small-glass', hot: true, background: '#3f7c8c',
    // Half and half. A longer shot than usual, so that it fills its share of the glass.
    layers: [{ name: 'Steamed milk', ingredient: 'steamed-milk', ml: 40 }, { ...shot, ml: 50, blend: 1 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 14 }],
    surface: FOAM,
    sources: ['https://www.middleeasteye.net/discover/coffee-turkey-yemen-morocco-middle-east-around', 'https://marocmama.com/mothers-day-moroccan-kahwah-coffee'],
  },
  {
    id: 'moroccan-spiced-coffee', name: 'Moroccan spiced coffee', tagline: 'Dark coffee ground together with seven spices.',
    vessel: 'mug', hot: true, background: '#a95f2c',
    layers: brew(200, 'Spiced coffee'), surface: BLACK,
    sources: ['https://salimaskitchen.com/moroccan-coffee/'],
  },
  {
    id: 'cafe-touba', name: 'Café Touba', tagline: 'Senegal’s peppery coffee, dripped through cloth.',
    vessel: 'mug', hot: true, background: '#3f7a55',
    layers: brew(200, 'Peppered coffee'), surface: BLACK,
    sources: [`${HOME}cafe-touba-recipe/`, 'https://www.foodnetwork.com/how-to/packages/food-network-essentials/what-is-cafe-touba', wiki('Caf%C3%A9_Touba')],
  },
  // ---------- Europe ----------
  {
    id: 'caffe-leccese', name: 'Caffè leccese', tagline: 'Espresso over ice with sweet almond syrup.',
    vessel: 'rocks-glass', hot: false, background: '#c39a5f', ice: { grams: 60 },
    layers: [{ name: 'Almond syrup', ingredient: 'almond', ml: 10 }, { ...shot, blend: 1 }],
    surface: plain('#5b2c14'),
    sources: ['https://www.lavazzausa.com/en/recipes-and-coffee-hacks/how-to-make-caffe-leccese', 'https://www.dissapore.com/ricette/caffe-leccese/'],
  },
  {
    id: 'caffe-padovano', name: 'Caffè padovano', tagline: 'Espresso under cold mint cream, dusted with cocoa.',
    vessel: 'small-cup', hot: true, background: '#4f8f74',
    // Sonia Peronaci, for four: 90 ml of cream, 20 ml of milk and 50 g of mint syrup.
    layers: [shot, { name: 'Mint cream', ingredient: 'mint-cream', ml: 38 }],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5b2f1a' }],
    surface: { look: 'foam', color: '#dcebd2' },
    sources: ['https://www.soniaperonaci.it/caffe-padovano/', 'https://micaelaskitchen.com/the-irresistible-recipe-for-italian-mint-coffee'],
  },
  {
    id: 'coffee-granita', name: 'Coffee granita', tagline: 'Sicily’s icy coffee crystals under whipped cream.',
    vessel: 'rocks-glass', hot: false, background: '#5f87a5',
    // Inside the Rustic Kitchen: 400 ml of coffee and 90 g of sugar, which is about three glasses. The cream is an estimate.
    layers: [{ name: 'Coffee granita', ingredient: 'granita', ml: 140 }, { name: 'Whipped cream', ingredient: 'cream', ml: 45 }],
    surface: WHITE,
    sources: ['https://www.insidetherustickitchen.com/wprm_print/granita-al-caffe-con-panna-coffee-granita', 'https://www.gaggia.com/coffee-granita/'],
  },
  {
    id: 'melya', name: 'Melya', tagline: 'Espresso stirred into cocoa and honey.',
    vessel: 'espresso-glass', hot: true, background: '#c08328',
    // A teaspoon each of cocoa and honey.
    layers: [{ name: 'Honey and cocoa', ingredient: 'chocolate', ml: 8 }, { ...shot, blend: 0.6 }, crema(5)],
    surface: CREMA,
    sources: ['https://thecocktaildb.com/drink.php?c=12776'],
  },
  {
    id: 'flat-red', name: 'Flat red', tagline: 'Espresso with warm, frothy orange and pomegranate juice.',
    vessel: 'rocks-glass', hot: true, background: '#b5402f',
    // Perfect Daily Grind: a 50 ml double. Ours is 36 ml. The foam is an estimate.
    layers: [shot, { name: 'Orange and pomegranate juice', ingredient: 'red-juice', ml: 110, blend: 1.4 }, { name: 'Juice foam', ingredient: 'red-foam', ml: 14, rises: true, note: 'forms by itself' }],
    surface: { look: 'foam', color: '#e59a78' },
    sources: ['https://perfectdailygrind.com/2023/03/what-is-a-flat-red-coffee-where-did-it-come-from/'],
  },
  {
    id: 'scandinavian-egg-coffee', name: 'Scandinavian egg coffee', tagline: 'Boiled with a whole egg, and clear as tea.',
    vessel: 'mug', hot: true, background: '#4d6f97',
    layers: brew(200, 'Coffee', 'light-brew'), surface: plain('#7a3f18'),
    sources: ['https://www.saveur.com/article/Recipes/Swedish-Egg-Coffee/', 'https://www.coffeebeancorral.com/blog/post/swedish-egg-coffee', LIST],
  },
  // ---------- The Americas ----------
  {
    id: 'cafe-lagrima', name: 'Café lágrima', tagline: 'Argentina’s hot milk with a teardrop of coffee.',
    vessel: 'mug', hot: true, background: '#8fb0cb',
    // Home Grounds: 200 ml of milk and 20 ml of espresso.
    layers: [{ name: 'Steamed milk', ingredient: 'steamed-milk', ml: 180 }, { ...shot, ml: 20, blend: 1.4 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 20 }],
    surface: FOAM,
    sources: [LIST, 'https://www.timeout.com/buenos-aires/basic-guide-specialty-coffee-types-espresso-filtered'],
  },
  {
    id: 'coffee-milk', name: 'Coffee milk', tagline: 'Rhode Island’s cold milk with sweet coffee syrup.',
    vessel: 'tall-glass', hot: false, background: '#6183ab',
    layers: [{ name: 'Coffee syrup', ingredient: 'sweet-coffee', ml: 30 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 240, blend: 3.4 }],
    surface: plain('#ead0a8'),
    sources: ['https://whatscookingamerica.net/beverage/coffeemilk.htm', wiki('Coffee_milk')],
  },
  {
    id: 'cowboy-coffee', name: 'Cowboy coffee', tagline: 'Coffee and hot water in a pot, and nothing else.',
    vessel: 'mug', hot: true, background: '#8f6a4a',
    // A Couple Cooks: 3 tablespoons to 180 ml of water. The same strength, for a full mug.
    layers: brew(200), surface: BLACK,
    sources: [`${COUPLE}cowboy-coffee/`, wiki('Coffee_preparation')],
  },
  {
    id: 'butter-coffee', name: 'Butter coffee', tagline: 'Black coffee blended with butter until it froths.',
    vessel: 'mug', hot: true, background: '#c29a45',
    layers: [{ name: 'Black coffee', ingredient: 'butter-coffee', ml: 200 }, { name: 'Butter', ingredient: 'butter-coffee', ml: 15 }, { name: 'Coconut oil', ingredient: 'butter-coffee', ml: 5 }],
    surface: { look: 'foam', color: '#dfc08f' },
    sources: ['https://bakeitwithlove.com/bulletproof-coffee/', LIST],
  },
];
