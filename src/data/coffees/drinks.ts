// Every drink, with checked amounts. Each one has its own page: the words for it are in recipes/.
// 1 ml of espresso is treated as 1 g. Every address in `sources` is named in recipes.ts.
import type { Drink, Layer } from '../types';

const ESPRESSO = 'https://thecoffeelocator.com/guide/how-to-make-iced-latte/'; // 18–20 g in, 36–40 g out, 25–30 seconds
const ITALIAN = 'https://www.nespressoguide.com/files/File/istituzionale_inei_hq_en.pdf';
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
const RATIOS = 'https://barista-essentials.de/en/blogs/blog/espresso-vs-ristretto'; // 1:1, 1:2 and 1:3
const BICERIN = 'https://www.nationalgeographic.com/travel/article/what-is-bicerin-turins-winter-drink-you-should-know';
const shot = { name: 'Espresso', ingredient: 'espresso', ml: 36 };
const crema = (ml: number): Layer => ({ name: 'Crema', ingredient: 'crema', ml, rises: true, blend: 0.18, note: 'forms by itself' });

type Look = Drink['surface'];
const CREMA: Look = { look: 'crema', color: '#b87434' }, ART: Look = { look: 'art', color: '#a4602c' }, MARBLED: Look = { look: 'marbled', color: '#5b2c14' };
const FOAM: Look = { look: 'foam', color: '#f3dfc2' }, WHITE: Look = { look: 'foam', color: '#fff4e0' }, WHIPPED: Look = { look: 'foam', color: '#b9824a' };
const plain = (color: string): Look => ({ look: 'plain', color });
const BLACK = plain('#35170b');

export const drinks: Drink[] = [
  {
    id: 'espresso',
    name: 'Espresso',
    tagline: 'Small, strong and gone in three sips.',
    vessel: 'espresso-glass',
    hot: true,
    background: '#bd4d2a',
    layers: [
      shot,
      // An estimate: a 36 g shot takes up about 40 to 50 ml once crema is counted.
      { name: 'Crema', ingredient: 'crema', ml: 6, rises: true, blend: 0.18, note: 'forms by itself' },
    ],
    surface: { look: 'crema', color: '#b87434' },
    sources: [ESPRESSO, ITALIAN],
  },
  {
    id: 'americano',
    name: 'Americano',
    tagline: 'Espresso with hot water added.',
    vessel: 'mug',
    hot: true,
    background: '#6a3f2c',
    // 1 part espresso to 3 or 4 parts water: usually 120 to 180 ml of water.
    layers: [shot, { name: 'Hot water', ingredient: 'long-coffee', ml: 140, blend: 3 }],
    surface: { look: 'plain', color: '#4a2110' },
    sources: [wiki('Caff%C3%A8_americano'), ESPRESSO],
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    tagline: 'Short, creamy and thick with foam.',
    vessel: 'cappuccino-cup',
    hot: true,
    background: '#3f6b57',
    layers: [
      // The Italian standard: 25 ml espresso, and 100 ml of cold milk steamed until it's about 125 ml.
      // How the 125 ml splits into milk and foam is ours: enough for more than 1 cm of foam.
      { name: 'Espresso', ingredient: 'espresso', ml: 25 },
      { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 65, blend: 0.16 },
      { name: 'Milk foam', ingredient: 'milk-foam', ml: 60, blend: 0.1 },
    ],
    surface: { look: 'art', color: '#a4602c' },
    sources: [ITALIAN, wiki('Cappuccino')],
  },
  {
    id: 'latte',
    name: 'Latte',
    tagline: 'Mostly steamed milk, with a thin layer of foam.',
    vessel: 'latte-glass',
    hot: true,
    background: '#e3b48c',
    // 200 to 300 ml in all. Arla: 1 part coffee, 4 parts milk, 1 part foam. Ours has a little less foam.
    layers: [shot, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 170, blend: 0.5 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 24 }],
    surface: { look: 'art', color: '#a4602c' },
    sources: ['https://www.arlafoods.co.uk/brands/arla-barista/articles/how-to-make-a-latte', wiki('Latte'), wiki('Cappuccino')],
  },
  {
    id: 'flat-white',
    name: 'Flat white',
    tagline: 'Smooth milk and very little foam, so the coffee comes through.',
    vessel: 'cappuccino-cup',
    hot: true,
    background: '#4f7a86',
    // A double espresso, about 130 ml of milk, and 5 mm of foam, in a cup of about 175 ml.
    layers: [shot, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 105, blend: 0.4 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 20 }],
    surface: { look: 'art', color: '#a4602c' },
    sources: [wiki('Flat_white'), ESPRESSO],
  },
  {
    id: 'cortado',
    name: 'Cortado',
    tagline: 'Espresso softened with a little warm milk.',
    vessel: 'small-glass',
    hot: true,
    background: '#c97b4a',
    // Between 1:1 and 1:2, and the milk is steamed but not frothy.
    layers: [shot, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 50, blend: 0.7 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 10 }],
    surface: { look: 'foam', color: '#f3dfc2' },
    sources: [wiki('Cortado'), ESPRESSO],
  },
  {
    id: 'mocha',
    name: 'Mocha',
    tagline: 'A latte with chocolate at the bottom.',
    vessel: 'latte-glass',
    hot: true,
    background: '#7a4334',
    // 20 ml of chocolate sauce in the Barista Institute's recipe, 30 ml in Home Grounds'.
    layers: [
      { name: 'Chocolate', ingredient: 'chocolate', ml: 20 },
      { ...shot, blend: 0.4 },
      { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 155, blend: 0.5 },
      { name: 'Milk foam', ingredient: 'milk-foam', ml: 25 },
    ],
    surface: { look: 'art', color: '#a4602c' },
    sources: ['https://perfectdailygrind.com/2020/10/what-is-a-mocha/', 'https://www.homegrounds.co/what-is-mocha/'],
  },
  {
    id: 'iced-latte',
    name: 'Iced latte',
    tagline: 'Cold milk with espresso sinking through it.',
    vessel: 'tall-glass',
    hot: false,
    background: '#7fa9c9',
    ice: { grams: 120 },
    layers: [
      { name: 'Cold milk', ingredient: 'cold-milk', ml: 150 },
      { name: 'Espresso', ingredient: 'espresso', ml: 36, blend: 3.6 },
    ],
    surface: { look: 'marbled', color: '#5b2c14' },
    sources: [ESPRESSO, 'https://completehomebarista.com/recipes/iced-latte/'],
  },
  {
    id: 'pour-over',
    name: 'Pour-over',
    tagline: 'Hot water poured slowly by hand. Clean and clear.',
    vessel: 'mug',
    hot: true,
    background: '#5c6b3f',
    // 15 g of coffee and 240 g of water. The grounds keep about 2 g of water per gram, so about 210 ml reaches the cup.
    layers: [{ name: 'Filter coffee', ingredient: 'coffee', ml: 210 }],
    surface: { look: 'plain', color: '#35170b' },
    sources: ['https://alternativebrewing.com.au/brew-tips/v60-brewing', 'https://crema.co/workplace/guides/hario-v60-pour-over'],
  },
  {
    id: 'south-indian',
    name: 'South Indian filter coffee',
    tagline: 'Strong drip coffee with hot frothy milk, often with chicory.',
    vessel: 'tumbler',
    hot: true,
    background: '#b2542a',
    // 1 part decoction to 3 parts hot milk. Froth comes from pouring it back and forth, and its amount is ours.
    layers: [
      { name: 'Decoction', ingredient: 'coffee', ml: 30 },
      { name: 'Hot milk', ingredient: 'steamed-milk', ml: 75, blend: 1.4 },
      { name: 'Froth', ingredient: 'milk-foam', ml: 15 },
    ],
    surface: { look: 'foam', color: '#f3dfc2' },
    sources: ['https://www.bigbasket.com/media/uploads/groot/html/sidapur-south-indian-filter-coffee-15-04-2020.html', 'https://www.onmanorama.com/food/recipe/2024/05/24/how-to-make-the-perfect-filter-kaapi-like-a-true-south-indian.html'],
  },

  // ---------- espresso ----------
  {
    id: 'ristretto', name: 'Ristretto', tagline: 'A shorter espresso. Thicker and sweeter.',
    vessel: 'espresso-glass', hot: true, background: '#7c2f24',
    // The same coffee as a double, stopped at about 20 ml.
    layers: [{ ...shot, ml: 20 }, crema(4)],
    surface: CREMA,
    sources: [wiki('Ristretto'), RATIOS],
  },
  {
    id: 'lungo', name: 'Lungo', tagline: 'A longer espresso, with more water through the same coffee.',
    vessel: 'espresso-glass', hot: true, background: '#a55b2a',
    // 18 g in and 54 g out, a ratio of 1 to 3.
    layers: [{ ...shot, ml: 54 }, crema(5)],
    surface: CREMA,
    sources: [RATIOS, wiki('Lungo')],
  },
  {
    id: 'macchiato', name: 'Macchiato', tagline: 'Espresso marked with a spoon of milk foam.',
    vessel: 'espresso-glass', hot: true, background: '#d99a3d',
    // 1 to 2 teaspoons of milk, or 10 to 20 ml in CoffeeGeek's.
    layers: [shot, { name: 'Milk foam', ingredient: 'milk-foam', ml: 12 }],
    surface: FOAM,
    sources: [wiki('Caff%C3%A8_macchiato'), 'https://www.coffeegeek.com/guides/modern-macchiato-how-to/'],
  },
  {
    id: 'con-panna', name: 'Espresso con panna', tagline: 'Espresso under a cap of whipped cream.',
    vessel: 'espresso-glass', hot: true, background: '#a8485a',
    // No source gives an exact amount of cream, so 20 ml is ours.
    layers: [shot, { name: 'Whipped cream', ingredient: 'cream', ml: 20 }],
    surface: WHITE,
    sources: [wiki('Espresso_con_panna'), ESPRESSO],
  },
  {
    id: 'long-black', name: 'Long black', tagline: 'Espresso poured over hot water, so the crema stays on top.',
    vessel: 'cappuccino-cup', hot: true, background: '#39505e',
    // A double shot over 100 to 120 ml of water.
    layers: [{ name: 'Hot water', ingredient: 'water', ml: 110 }, { ...shot, mixed: 'long-coffee' }, crema(6)],
    surface: CREMA,
    sources: [wiki('Long_black'), 'https://perfectdailygrind.com/2020/08/what-is-a-long-black/'],
  },
  {
    id: 'red-eye', name: 'Red eye', tagline: 'Filter coffee with a shot of espresso in it.',
    vessel: 'latte-glass', hot: true, background: '#8f2f2b',
    // About 210 to 240 ml of filter coffee and one shot.
    layers: [{ name: 'Filter coffee', ingredient: 'coffee', ml: 210 }, { ...shot, blend: 2 }],
    surface: BLACK,
    sources: ['https://www.homegrounds.co/red-eye-coffee/', 'https://honestcoffeeguide.com/what-is-a-red-eye-coffee/'],
  },

  // ---------- with milk ----------
  {
    id: 'piccolo', name: 'Piccolo latte', tagline: 'A latte made small, on a short shot.',
    vessel: 'small-glass', hot: true, background: '#5d7b52',
    // A ristretto and 3 to 4 parts milk, 90 to 114 ml in all.
    layers: [{ ...shot, name: 'Ristretto', ml: 20 }, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 70, blend: 0.5 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 8 }],
    surface: FOAM,
    sources: ['https://tastingtable.com/1458889/piccolo-latte-different-coffee-drink-explained', wiki('Ristretto')],
  },
  {
    id: 'latte-macchiato', name: 'Latte macchiato', tagline: 'Espresso poured through hot milk, so it settles in layers.',
    vessel: 'latte-glass', hot: true, background: '#cf8f5f',
    // 130 to 200 ml of milk and 25 to 50 ml of espresso.
    layers: [{ name: 'Steamed milk', ingredient: 'steamed-milk', ml: 160 }, { ...shot, blend: 0.9 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 45 }],
    surface: FOAM,
    sources: ['https://arlafoods.co.uk/recipes/latte-macchiato', 'https://www.kitchenaid.co.uk/recipes/latte-macchiato'],
  },
  {
    id: 'cafe-au-lait', name: 'Café au lait', tagline: 'Brewed coffee and hot milk, half and half.',
    vessel: 'mug', hot: true, background: '#7d5e8d',
    layers: [{ name: 'Filter coffee', ingredient: 'coffee', ml: 105 }, { name: 'Hot milk', ingredient: 'steamed-milk', ml: 105, mixed: 'milk-coffee' }],
    surface: plain('#a87548'),
    sources: ['https://en.wikibooks.org/wiki/Cookbook:Caf%C3%A9_au_lait', wiki('Caf%C3%A9_au_lait')],
  },
  {
    id: 'breve', name: 'Breve', tagline: 'Made with half milk, half cream. Rich and heavy.',
    vessel: 'cappuccino-cup', hot: true, background: '#dfa7a0',
    // Recipes run from equal parts to 1 part espresso and 5 parts half and half. Ours is 1 to 3.
    layers: [shot, { name: 'Half and half', ingredient: 'steamed-milk', ml: 85, blend: 0.4 }, { name: 'Foam', ingredient: 'milk-foam', ml: 25 }],
    surface: FOAM,
    sources: [wiki('Milk_coffee'), 'https://www.sugarandsoul.co/breve-latte/'],
  },
  {
    id: 'caramel-latte', name: 'Caramel latte', tagline: 'A latte sweetened with caramel.',
    vessel: 'latte-glass', hot: true, background: '#c98a2f',
    // Torani: 1 to 2 tablespoons.
    layers: [{ name: 'Caramel', ingredient: 'caramel', ml: 20 }, { ...shot, blend: 0.4 }, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 170, blend: 0.5 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 20 }],
    surface: ART,
    sources: ['https://www.webstaurantstore.com/documents/pdf/caramel_latte___torani.pdf', wiki('Latte')],
  },
  {
    id: 'vanilla-latte', name: 'Vanilla latte', tagline: 'A latte sweetened with vanilla syrup.',
    vessel: 'latte-glass', hot: true, background: '#e6c27a',
    // From 1 teaspoon (Starbucks) to 2 tablespoons (Torani). Ours is 1 tablespoon.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 15 }, { ...shot, blend: 0.4 }, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 175, blend: 0.5 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 20 }],
    surface: ART,
    sources: ['https://www.torani.com/recipes/torani-vanilla-latte', 'https://www.starbucksathome.com/au/recipes/vanilla-latte'],
  },

  // ---------- iced ----------
  {
    id: 'iced-americano', name: 'Iced americano', tagline: 'Espresso, cold water and ice.',
    vessel: 'tall-glass', hot: false, background: '#a9c3cf', ice: { grams: 100 },
    // 36 to 40 g of espresso, 120 to 150 g of water and 100 g of ice.
    layers: [shot, { name: 'Cold water', ingredient: 'long-coffee', ml: 130, blend: 3 }],
    surface: plain('#4a2110'),
    sources: ['https://completehomebarista.com/recipes/iced-americano/', ESPRESSO],
  },
  {
    id: 'cold-brew', name: 'Cold brew', tagline: 'Coffee steeped in cold water for many hours. Smooth and round.',
    vessel: 'tall-glass', hot: false, background: '#2f4a66', ice: { grams: 120 },
    // 90 g of coffee to a litre of water. The grounds keep about 2 g of water per gram.
    layers: [{ name: 'Cold brew', ingredient: 'coffee', ml: 180 }],
    surface: BLACK,
    sources: ['https://pactcoffee.com/brew-guides/coldbrew', wiki('Cold_brew_coffee')],
  },
  {
    id: 'nitro', name: 'Nitro cold brew', tagline: 'Cold brew filled with tiny gas bubbles. Creamy without milk.',
    vessel: 'latte-glass', hot: false, background: '#4b4f6b',
    // The amount of foam is ours.
    layers: [{ name: 'Cold brew', ingredient: 'coffee', ml: 230 }, { name: 'Fine foam', ingredient: 'whipped', ml: 20, rises: true, blend: 0.3, note: 'forms by itself' }],
    surface: { look: 'foam', color: '#d9b88a' },
    sources: ['https://www.homegrounds.co/how-to-make-nitro-cold-brew/', wiki('Cold_brew_coffee')],
  },
  {
    id: 'iced-mocha', name: 'Iced mocha', tagline: 'Chocolate, cold milk and espresso over ice.',
    vessel: 'tall-glass', hot: false, background: '#bd968d', ice: { grams: 120 },
    // From 1 tablespoon of chocolate (Starbucks) to 3, with 120 to 250 ml of milk.
    layers: [{ name: 'Chocolate', ingredient: 'chocolate', ml: 25 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 125, blend: 0.8 }, { ...shot, blend: 3 }],
    surface: MARBLED,
    sources: ['https://www.texanerin.com/iced-mocha-latte', 'https://starbucksathome.com/gb/recipes/iced-mocha-recipe'],
  },
  {
    id: 'iced-caramel', name: 'Iced caramel latte', tagline: 'Caramel, cold milk and espresso over ice.',
    vessel: 'tall-glass', hot: false, background: '#dfae62', ice: { grams: 120 },
    // 1 tablespoon of caramel and half a cup of milk.
    layers: [{ name: 'Caramel', ingredient: 'caramel', ml: 15 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 125, blend: 0.8 }, { ...shot, blend: 3 }],
    surface: MARBLED,
    sources: ['https://www.wholelattelove.com/blogs/recipes/caramel-iced-latte', ESPRESSO],
  },
  {
    id: 'espresso-tonic', name: 'Espresso tonic', tagline: 'Espresso floated on tonic water. Bright and fizzy.',
    vessel: 'tall-glass', hot: false, background: '#8fb59a', ice: { grams: 120 },
    // A glass filled with ice, tonic almost to the top, then 30 to 40 ml of espresso.
    layers: [{ name: 'Tonic water', ingredient: 'water', ml: 150 }, { ...shot, blend: 1.6 }],
    surface: plain('#5b2c14'),
    sources: ['https://perfectdailygrind.com/2021/08/what-is-espresso-tonic/', ESPRESSO],
  },
  {
    id: 'affogato', name: 'Affogato', tagline: 'Hot espresso poured over ice cream.',
    vessel: 'small-glass', hot: false, background: '#d98f86',
    // One scoop and one shot. The size of the scoop is ours.
    layers: [{ name: 'Vanilla ice cream', ingredient: 'cream', ml: 65 }, { ...shot, blend: 0.9 }],
    surface: plain('#5b2c14'),
    sources: [wiki('Affogato'), ESPRESSO],
  },
  {
    id: 'dalgona', name: 'Dalgona', tagline: 'Whipped instant coffee on cold milk.',
    vessel: 'tall-glass', hot: false, background: '#b7a3c4', ice: { grams: 120 },
    // Equal parts coffee, sugar and hot water. How much it grows when whipped is ours.
    layers: [{ name: 'Cold milk', ingredient: 'cold-milk', ml: 150 }, { name: 'Whipped coffee', ingredient: 'whipped', ml: 45, blend: 0.3 }],
    surface: WHIPPED,
    sources: [wiki('Dalgona_coffee')],
  },

  // ---------- brewed ----------
  {
    id: 'french-press', name: 'French press', tagline: 'Coarse coffee soaked, then pressed. Full and heavy.',
    vessel: 'mug', hot: true, background: '#54382b',
    // 15 g and 250 ml for each cup. Wet grounds hold on to about 30 ml.
    layers: [{ name: 'Coffee', ingredient: 'coffee', ml: 215 }],
    surface: BLACK,
    sources: [wiki('French_press'), 'https://driftaway.coffee/french-press-coffee-ratio/'],
  },
  {
    id: 'aeropress', name: 'AeroPress', tagline: 'Soaked, then pushed through a paper filter by hand.',
    vessel: 'mug', hot: true, background: '#8b8f94',
    // 18 g and 210 g of water. Pressing squeezes most of the water back out.
    layers: [{ name: 'Coffee', ingredient: 'coffee', ml: 185 }],
    surface: BLACK,
    sources: ['https://counterculturecoffee.com/learn/brewing-guides/aeropress', wiki('AeroPress')],
  },
  {
    id: 'moka-pot', name: 'Moka pot', tagline: 'Strong stovetop coffee, pushed up by steam.',
    vessel: 'espresso-glass', hot: true, background: '#6f5a7a',
    // Pots are sized at 40 to 60 ml a cup. A three-cup pot makes about 130 ml.
    layers: [{ name: 'Moka coffee', ingredient: 'coffee', ml: 60 }],
    surface: BLACK,
    sources: [wiki('Moka_pot'), 'https://www.stumptowncoffee.com/blogs/news/how-to-brew-in-a-moka-pot'],
  },
  {
    id: 'drip', name: 'Drip coffee', tagline: 'The everyday filter machine.',
    vessel: 'mug', hot: true, background: '#ad5e2d',
    // 15 g to 250 g of water.
    layers: [{ name: 'Filter coffee', ingredient: 'coffee', ml: 215 }],
    surface: BLACK,
    sources: ['https://store.driftaway.coffee/brew-guide-scaa-approved-drip-coffee-makers/', wiki('Drip_coffee')],
  },
  {
    id: 'siphon', name: 'Siphon', tagline: 'Brewed in glass bulbs with vapour and a vacuum. Light and tea-like.',
    vessel: 'latte-glass', hot: true, background: '#39736f',
    // 7 g to 100 ml.
    layers: [{ name: 'Coffee', ingredient: 'coffee', ml: 210 }],
    surface: BLACK,
    sources: ['https://coffeegeek.com/guides/siphoncoffee/', 'https://www.hario-europe.com/blogs/hario-community/an-introduction-to-brewing-with-siphons'],
  },

  // ---------- around the world ----------
  {
    id: 'turkish', name: 'Turkish coffee', tagline: 'Very fine coffee heated in a small pot. The grounds settle in the cup.',
    vessel: 'small-cup', hot: true, background: '#9b2f3a',
    // 7 g and 70 ml of water.
    layers: [{ name: 'Coffee', ingredient: 'coffee', ml: 65 }],
    surface: plain('#6b3d1d'),
    sources: ['https://homegrounds.co/how-to-make-turkish-coffee/', wiki('Turkish_coffee')],
  },
  {
    id: 'vietnamese', name: 'Vietnamese iced coffee', tagline: 'Dark drip coffee over condensed milk and ice.',
    vessel: 'tall-glass', hot: false, background: '#5fa38f', ice: { grams: 120 },
    // 14 g, 120 ml of water and 30 ml of condensed milk. The grounds keep about 30 ml.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 30 }, { name: 'Phin coffee', ingredient: 'coffee', ml: 90, blend: 0.5 }],
    surface: plain('#3a1a0c'),
    sources: ['https://coffeegeek.com/guides/howtos/how-to-make-vietnamese-iced-coffee/', wiki('Vietnamese_iced_coffee')],
  },
  {
    id: 'cafe-bombon', name: 'Café bombón', tagline: 'Spain. Espresso on condensed milk, in two clear layers.',
    vessel: 'espresso-glass', hot: true, background: '#e0a03c',
    // Equal parts.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 25 }, { ...shot, ml: 25 }],
    surface: plain('#4a2110'),
    sources: ['https://foodal.com/drinks-2/coffee/recipes-java/make-a-cafe-bombon/', ITALIAN],
  },
  {
    id: 'cafe-cubano', name: 'Café cubano', tagline: 'Cuba. Strong coffee with sugar whipped into a sweet foam.',
    vessel: 'small-cup', hot: true, background: '#2b737a',
    // How much foam the sugar makes is ours.
    layers: [shot, { name: 'Sugar foam', ingredient: 'whipped', ml: 15, blend: 0.25 }],
    surface: WHIPPED,
    sources: ['https://athome.starbucks.com/recipe/cafe-cubano', 'https://foodal.com/recipe/cafe-cubano-coffee/print-recipe'],
  },
  {
    id: 'galao', name: 'Galão', tagline: 'Portugal. One part espresso, three parts foamed milk.',
    vessel: 'latte-glass', hot: true, background: '#d4a184',
    // A quarter coffee and three quarters foamed milk, in a glass of 200 to 240 ml.
    layers: [{ ...shot, ml: 54 }, { name: 'Foamed milk', ingredient: 'steamed-milk', ml: 135, blend: 0.8 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 27 }],
    surface: FOAM,
    sources: [wiki('Gal%C3%A3o'), 'https://www.homegrounds.co/galao-portuguese-coffee/'],
  },
  {
    id: 'bicerin', name: 'Bicerin', tagline: 'Turin. Hot chocolate, espresso and cream, never stirred.',
    vessel: 'small-glass', hot: true, background: '#5a2f3a',
    // The café keeps its recipe secret. One shot each, with the rest scaled to a small glass.
    layers: [{ name: 'Hot chocolate', ingredient: 'chocolate', ml: 45 }, { ...shot, ml: 25 }, { name: 'Cream', ingredient: 'cream', ml: 30 }],
    surface: WHITE,
    sources: ['https://www.eataly.com/us_en/magazine/recipes/dessert-recipes/bicerin-recipe', BICERIN],
  },
  {
    id: 'einspanner', name: 'Einspänner', tagline: 'Vienna. Black coffee under a thick layer of cream.',
    vessel: 'small-glass', hot: true, background: '#3e5a49',
    // A double with up to 30 ml of hot water, and a layer of cream almost as deep.
    layers: [shot, { name: 'Hot water', ingredient: 'long-coffee', ml: 25, blend: 2 }, { name: 'Whipped cream', ingredient: 'cream', ml: 50 }],
    surface: WHITE,
    sources: ['https://tarasmulticulturaltable.com/einspanner-viennese-coffee/', wiki('Einsp%C3%A4nner')],
  },
  {
    id: 'irish-coffee', name: 'Irish coffee', tagline: 'Coffee, whiskey and sugar under soft cream.',
    vessel: 'glass-mug', hot: true, background: '#2f6b4c',
    // The official recipe of the International Bartenders Association.
    layers: [{ name: 'Hot coffee', ingredient: 'coffee', ml: 120 }, { name: 'Irish whiskey', ingredient: 'long-coffee', ml: 50, blend: 3 }, { name: 'Cream', ingredient: 'cream', ml: 50 }],
    surface: WHITE,
    sources: ['https://iba-world.com/iba-cocktail/irish-coffee/'],
  },
  {
    id: 'frappe', name: 'Greek frappé', tagline: 'Instant coffee shaken into a thick foam, over ice.',
    vessel: 'tall-glass', hot: false, background: '#6fa0c6', ice: { grams: 100 },
    // 2 teaspoons of coffee shaken with 2 tablespoons of water, then topped up. The foam's size is ours.
    layers: [{ name: 'Cold coffee', ingredient: 'long-coffee', ml: 140 }, { name: 'Coffee foam', ingredient: 'whipped', ml: 50, blend: 0.6 }],
    surface: WHIPPED,
    sources: ['https://youngandfoodish.substack.com/p/the-greek-style-frappe', wiki('Frapp%C3%A9_coffee')],
  },
  {
    id: 'cafe-de-olla', name: 'Café de olla', tagline: 'Mexico. Simmered with cinnamon and dark cane sugar.',
    vessel: 'mug', hot: true, background: '#b5562c',
    layers: [{ name: 'Spiced coffee', ingredient: 'coffee', ml: 200 }],
    surface: BLACK,
    sources: ['https://www.foodnetwork.com/recipes/food-network-kitchen/cafe-de-olla-22117335', 'https://patijinich.com/cafe_de_olla/'],
  },
  {
    id: 'qahwa', name: 'Arabic coffee', tagline: 'Lightly roasted coffee with cardamom, served without milk.',
    vessel: 'finjan', hot: true, background: '#b98d4b',
    // A few centilitres at a time, in a cup that's only half full.
    layers: [{ name: 'Light coffee', ingredient: 'light-coffee', ml: 40 }],
    surface: plain('#b98436'),
    sources: ['https://www.linsfood.com/arabic-qahwa-coffee/', wiki('Arabic_coffee')],
  },
];
