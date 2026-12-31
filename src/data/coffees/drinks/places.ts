// More coffees from India and around the world. The words for them are in recipes/places.ts.
import type { Drink } from '../../types';
import { FOAM, MARBLED, over, plain, shot, WHIPPED, WHITE, wiki } from './shared';

const HOME = 'https://www.homegrounds.co/';

export const places: Drink[] = [
  // ---------- India ----------
  {
    id: 'beaten-coffee', name: 'Beaten coffee', tagline: 'India and Pakistan. Coffee and sugar beaten pale, with hot milk.',
    vessel: 'mug', hot: true, background: '#8a5b45',
    // For one: 1½ teaspoons of coffee, 1½ tablespoons of sugar and a cup of milk. How much the paste grows is ours.
    layers: [{ name: 'Hot milk', ingredient: 'steamed-milk', ml: 185 }, { name: 'Beaten coffee', ingredient: 'whipped', ml: 40, blend: 0.7 }],
    surface: WHIPPED,
    sources: ['https://www.vegrecipesofindia.com/hot-coffee-recipe-cafe-style/', 'https://sharmispassions.com/beaten-coffee-recipe'],
  },
  {
    id: 'bellada-kaapi', name: 'Bellada kaapi', tagline: 'Karnataka. Filter coffee and milk sweetened with jaggery.',
    vessel: 'tumbler', hot: true, background: '#a0522f',
    // For two: 2 cups of milk, a cup of water for the coffee, and 4 teaspoons of jaggery. A third of one share fills a tumbler.
    layers: [{ name: 'Melted jaggery', ingredient: 'jaggery', ml: 6 }, { name: 'Decoction', ingredient: 'coffee', ml: 40, blend: 0.4 }, { name: 'Hot milk', ingredient: 'steamed-milk', ml: 80, blend: 1.4 }],
    surface: plain('#a87548'),
    sources: ['https://archanaskitchen.com/bellada-coffee-recipe-with-milk-karnataka-style-filter-coffee-with-jaggery', wiki('Indian_filter_coffee')],
  },

  // ---------- Vietnam ----------
  {
    id: 'egg-coffee', name: 'Egg coffee', tagline: 'Hanoi. Strong coffee under whipped egg yolk and condensed milk.',
    vessel: 'small-glass', hot: true, background: '#c98f2e',
    // Vicky Pham, for one: 120 ml of water through a phin, 2 yolks, a tablespoon of condensed milk and a teaspoon of sugar. How much it all makes is ours.
    layers: [{ name: 'Phin coffee', ingredient: 'coffee', ml: 65 }, { name: 'Egg cream', ingredient: 'egg-cream', ml: 55, blend: 0.2 }],
    surface: { look: 'foam', color: '#f4d88a' },
    sources: ['https://vickypham.com/blog/vietnamese-egg-coffee/', `${HOME}egg-coffee-recipes/`],
  },
  {
    id: 'salt-coffee', name: 'Salt coffee', tagline: 'Hue. Coffee and condensed milk under lightly salted cream.',
    vessel: 'small-glass', hot: true, background: '#4b7985',
    // 25 g of coffee and 95 ml of water, 25 ml of condensed milk and 15 to 20 ml of salted cream.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 25 }, { name: 'Phin coffee', ingredient: 'coffee', ml: 50, blend: 0.4 }, { name: 'Salted cream', ingredient: 'cream', ml: 20 }],
    surface: WHITE,
    sources: ['https://vinwonders.com/en/wonderpedia/news/vietnamese-salted-coffee-recipe/', 'https://localvietnam.com/culture/cuisine/vietnamese-salt-coffee/'],
  },
  {
    id: 'coconut-coffee', name: 'Vietnamese coconut coffee', tagline: 'Strong coffee over a frozen coconut slush.',
    vessel: 'tall-glass', hot: false, background: '#6aa583',
    // Delightful Plate: 80 ml of coconut milk, 2 to 3 teaspoons of condensed milk and 80 ml of coffee. Blended ice melts to about its own weight.
    layers: [{ name: 'Condensed milk', ingredient: 'coconut', ml: 15 }, { name: 'Coconut milk', ingredient: 'coconut', ml: 80 }, { name: 'Crushed ice', ingredient: 'coconut', ml: 120 }, { name: 'Phin coffee', ingredient: 'coffee', ml: 80, blend: 1.1 }],
    surface: MARBLED,
    sources: ['https://delightfulplate.com/vietnamese-coconut-coffee-cafe-cot-dua/', 'https://vickypham.com/blog/vietnamese-iced-coconut-milk-coffee-ca-phe-dua/'],
  },
  {
    id: 'vietnamese-hot', name: 'Vietnamese hot milk coffee', tagline: 'Phin coffee dripped onto condensed milk. The hot one.',
    vessel: 'small-glass', hot: true, background: '#7d8c4a',
    // 1½ tablespoons of condensed milk. Home Grounds uses 30 ml.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 22 }, { name: 'Phin coffee', ingredient: 'coffee', ml: 70, blend: 0.3 }],
    surface: plain('#35170b'),
    sources: ['https://vickypham.com/blog/vietnamese-hot-milk-coffee-ca-phe-sua-nong/', `${HOME}coffee-drinks/`],
  },

  // ---------- the rest of Asia ----------
  {
    id: 'yuenyeung', name: 'Yuenyeung', tagline: 'Hong Kong. Coffee and strong milk tea in one cup.',
    vessel: 'mug', hot: true, background: '#b98350',
    // 3 parts coffee to 7 parts milk tea.
    layers: [{ name: 'Hong Kong milk tea', ingredient: 'milk-tea', ml: 150 }, { name: 'Coffee', ingredient: 'coffee', ml: 65, mixed: 'yuenyeung' }],
    surface: plain('#94602f'),
    sources: [wiki('Yuenyeung'), 'https://www.brewcoffeehome.com/coffee-milk-tea-recipe-yuenyeung/'],
  },
  {
    id: 'singapore-kopi', name: 'Singapore kopi', tagline: 'Dark coffee through a cloth sock, onto condensed milk.',
    vessel: 'mug', hot: true, background: '#b5432f',
    // 15 g and 240 ml of water, and 2 to 3 tablespoons of condensed milk.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 30 }, { name: 'Coffee', ingredient: 'coffee', ml: 190, mixed: 'kopi' }],
    surface: plain('#7d4a28'),
    sources: [`${HOME}nanyang-coffee/`, 'https://community.theasianparent.com/recipe/kopi_peng/2426', wiki('Kopi_(drink)')],
  },
  {
    id: 'kopi-tarik', name: 'Kopi tarik', tagline: 'Malaysia. Milky coffee “pulled” from cup to cup until it froths.',
    vessel: 'glass-mug', hot: true, background: '#c47a45',
    // Nescafé: 150 ml of water with 2 tablespoons each of condensed and evaporated milk. The froth is our estimate.
    layers: [{ name: 'Strong coffee', ingredient: 'kopi', ml: 150 }, { name: 'Condensed milk', ingredient: 'kopi', ml: 30 }, { name: 'Evaporated milk', ingredient: 'kopi', ml: 30 }, { name: 'Froth', ingredient: 'whipped', ml: 14, rises: true, blend: 0.25, note: 'forms by itself' }],
    surface: { look: 'foam', color: '#d8ae7c' },
    sources: ['https://nescafe.com/id/en-id/recipes/pulled-coffee', `${HOME}coffee-drinks/`],
  },
  {
    id: 'thai-iced-coffee', name: 'Thai iced coffee', tagline: 'Strong and sweet, with evaporated milk poured over the ice.',
    vessel: 'tall-glass', hot: false, background: '#e08a4a', ice: { grams: 120 },
    // Hot Thai Kitchen: 160 ml of coffee, 30 ml of condensed milk and 30 to 45 ml of evaporated milk.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 30 }, { name: 'Thai coffee', ingredient: 'coffee', ml: 160, mixed: 'kopi' }, { name: 'Evaporated milk', ingredient: 'evaporated-milk', ml: 30, blend: 1.6 }],
    surface: plain('#dcbd92'),
    sources: ['https://hot-thai-kitchen.com/thai-coffee-4-ways', wiki('Oliang')],
  },
  {
    id: 'kopi-susu', name: 'Kopi susu gula aren', tagline: 'Indonesia. Espresso and cold milk with palm sugar.',
    vessel: 'tall-glass', hot: false, background: '#5d8f6c', ice: { grams: 120 },
    // One shot, 150 ml of milk and 20 to 30 ml of liquid palm sugar.
    layers: [{ name: 'Palm sugar syrup', ingredient: 'palm-sugar', ml: 25 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 150, blend: 0.7 }, over()],
    surface: MARBLED,
    sources: ['https://www.akurat.co/food/876293/resep-es-kopi-susu-ala-kafe-yang-mudah-dibuat-di-rumah-creamy-dan-nikmat-dengan-gula-aren', 'https://www.idntimes.com/food/recipe/cara-membuat-kopi-susu-c1c2-01-fgtbv-hfwrn5'],
  },

  // ---------- Europe ----------
  {
    id: 'marocchino', name: 'Marocchino', tagline: 'Italy. Espresso, cocoa and milk foam in a tiny glass.',
    vessel: 'espresso-glass', hot: true, background: '#6d3b2c',
    // A teaspoon of cocoa and about 45 ml of milk for each. Only the foam and a little milk go in.
    layers: [shot, { name: 'Milk foam', ingredient: 'milk-foam', ml: 32 }],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5a2c18' }],
    surface: FOAM,
    sources: [`${HOME}marocchino-coffee-recipe/`, wiki('Marocchino')],
  },
  {
    id: 'cafe-con-leche', name: 'Café con leche', tagline: 'Spain. Strong coffee and hot milk, half and half.',
    vessel: 'cappuccino-cup', hot: true, background: '#b8503c',
    layers: [{ name: 'Strong coffee', ingredient: 'coffee', ml: 75 }, { name: 'Hot milk', ingredient: 'steamed-milk', ml: 80, mixed: 'milk-coffee' }],
    surface: plain('#a87548'),
    sources: ['https://www.spanishfoodguide.com/drinks/spanish-cafe-con-leche-recipe/', 'https://www.acouplecooks.com/cafe-con-leche/'],
  },
  {
    id: 'wiener-melange', name: 'Wiener Melange', tagline: 'Vienna. Mild coffee and hot milk with a little foam.',
    vessel: 'cappuccino-cup', hot: true, background: '#9b7593',
    // 60 to 80 ml of mild coffee and 80 to 100 ml of milk.
    layers: [{ name: 'Mild coffee', ingredient: 'coffee', ml: 70 }, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 70, blend: 1.4 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 20 }],
    surface: FOAM,
    sources: ['https://copenhagencoffeelab.com/en/blogs/inside-the-lab/wiener-melange-hvad-er-det-og-hvordan-laver-du-det', wiki('Wiener_Melange')],
  },
  {
    id: 'eiskaffee', name: 'Eiskaffee', tagline: 'Germany. Cold coffee with vanilla ice cream and whipped cream.',
    vessel: 'tall-glass', hot: false, background: '#b7828f',
    // A cup of chilled coffee and 1 to 2 scoops of ice cream each. The cream is ours.
    layers: [{ name: 'Cold coffee', ingredient: 'coffee', ml: 220 }, { name: 'Vanilla ice cream', ingredient: 'ice-cream', ml: 60, blend: 0.6 }, { name: 'Whipped cream', ingredient: 'cream', ml: 40 }],
    topping: [{ name: 'Grated chocolate', kind: 'crumbs', color: '#4b2110' }],
    surface: WHITE,
    sources: ['https://tarasmulticulturaltable.com/sundaysupper-recipes-with-coffee-eiskaffee-german-coffee-with-ice-cream/', 'https://mydinner.co.uk/eiskaffee/'],
  },
  {
    id: 'raf', name: 'Raf coffee', tagline: 'Moscow. Espresso, cream and vanilla sugar, all steamed together.',
    vessel: 'cappuccino-cup', hot: true, background: '#c9a07a',
    // 30 to 40 ml of espresso and 100 ml of cream. The amount of foam is ours.
    layers: [shot, { name: 'Light cream', ingredient: 'evaporated-milk', ml: 100, mixed: 'raf' }, { name: 'Fine foam', ingredient: 'cold-foam', ml: 12, rises: true, blend: 0.3, note: 'forms by itself' }],
    surface: { look: 'foam', color: '#e8cda6' },
    sources: ['https://www.crema.fi/en/recipe/raf-coffee', wiki('Raf_coffee')],
  },

  // ---------- Latin America ----------
  {
    id: 'cortadito', name: 'Cortadito', tagline: 'Cuba. Sweet, whipped espresso with the same amount of milk.',
    vessel: 'small-cup', hot: true, background: '#408c88',
    // Equal parts, with 2 teaspoons of sugar to 60 ml of coffee. How much foam the sugar makes is ours.
    layers: [shot, { name: 'Hot milk', ingredient: 'steamed-milk', ml: 35, blend: 1 }, { name: 'Sugar foam', ingredient: 'whipped', ml: 10, blend: 0.3 }],
    surface: WHIPPED,
    sources: [`${HOME}cortadito/`, 'https://completehomebarista.com/guides/how-to-make-a-cuban-cortadito-at-home/'],
  },
  {
    id: 'cafezinho', name: 'Cafezinho', tagline: 'Brazil. A little cup of strong coffee, sweetened before it’s brewed.',
    vessel: 'small-cup', hot: true, background: '#508f58',
    // 20 g to 200 ml of water with 2 to 3 tablespoons of sugar, in cups of 50 to 80 ml.
    layers: [{ name: 'Sweet coffee', ingredient: 'coffee', ml: 60 }],
    surface: plain('#35170b'),
    sources: ['https://coffee-essentials.pages.dev/drinks/cafezinho', `${HOME}cafezinho-recipe/`],
  },
];
