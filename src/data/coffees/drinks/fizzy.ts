// Coffee with fruit, fizz or both, and two new ideas for espresso and water. The words are in recipes/fizzy.ts.
import type { Drink } from '../../types';
import { over, plain, shot, wiki } from './shared';

const STARBUCKS = 'https://athome.starbucks.com/recipe/', HOME = 'https://www.homegrounds.co/';
const LEAF = '#4f8f3a', BASIL = '#3f7f35', DARK = plain('#5b2c14');
const mint = { name: 'Mint', kind: 'leaves', color: LEAF } as const, basil = { name: 'Basil', kind: 'leaves', color: BASIL } as const;
const lemon = { name: 'Lemon slice', kind: 'slice', color: '#efcf45' } as const;

export const fizzy: Drink[] = [
  {
    id: 'espresso-lemonade', name: 'Espresso lemonade', tagline: 'Cold lemonade with a shot of espresso on top.',
    vessel: 'tall-glass', hot: false, background: '#dcb53c', ice: { grams: 110 },
    // Nescafé: 180 to 200 ml of lemonade. Whole Latte Love: a 36 ml shot for each glass.
    layers: [{ name: 'Lemonade', ingredient: 'lemon', ml: 180 }, over(1.8)],
    topping: [lemon, mint],
    surface: DARK,
    sources: ['https://www.nescafe.com/au/recipes/iced-coffee-lemonade', 'https://www.wholelattelove.com/blogs/recipes/state-fair-espresso-lemonade'],
  },
  {
    id: 'mazagran', name: 'Mazagran', tagline: 'Strong coffee, lemon and honey over ice.',
    vessel: 'tall-glass', hot: false, background: '#b9862b', ice: { grams: 110 },
    layers: [{ name: 'Honey', ingredient: 'honey', ml: 30 }, { name: 'Lemon juice', ingredient: 'lemon', ml: 60, blend: 1.2 }, { name: 'Strong coffee', ingredient: 'coffee', ml: 120, blend: 2 }],
    surface: plain('#4a2312'),
    sources: [`${HOME}mazagran-lemon-coffee-recipe/`, wiki('Mazagran_(drink)')],
  },
  {
    id: 'cold-brew-lemonade', name: 'Lemon cold brew', tagline: 'Cold brew, sparkling water and lemonade.',
    vessel: 'tall-glass', hot: false, background: '#9c8a3a', ice: { grams: 110 },
    // Starbucks: 240, 120 and 120 ml, for a very big glass. Ours keeps the shares: half, a quarter and a quarter.
    layers: [{ name: 'Strong cold brew', ingredient: 'coffee', ml: 110 }, { name: 'Sparkling water', ingredient: 'long-coffee', ml: 55, blend: 4 }, { name: 'Lemonade', ingredient: 'light-coffee', ml: 55, blend: 3 }],
    topping: [lemon],
    surface: plain('#8a5a22'),
    sources: [`${STARBUCKS}cold-brew-lemonade`],
  },
  {
    id: 'peach-tonic', name: 'Peach espresso tonic', tagline: 'Peach syrup, bitter bubbles and espresso.',
    vessel: 'tall-glass', hot: false, background: '#d98a4e', ice: { grams: 110 },
    // Pachamama Coffee: 30 ml of syrup and 240 ml of tonic water, in a bigger glass.
    layers: [{ name: 'Peach syrup', ingredient: 'peach', ml: 25 }, { name: 'Tonic water', ingredient: 'water', ml: 165, blend: 2 }, over(1.8)],
    topping: [basil],
    surface: DARK,
    sources: ['https://pachamamacoffee.com/blogs/blog/peach-basil-espresso-tonic-recipe-at-home-coffee-recipes'],
  },
  {
    id: 'espresso-ginger-beer', name: 'Espresso ginger beer', tagline: 'Spicy ginger beer, lime and espresso.',
    vessel: 'tall-glass', hot: false, background: '#5b7a4f', ice: { grams: 120 },
    // Morgan Drinks Coffee: 60 ml of espresso, 22 ml of lime, and ginger beer to fill the mug. Peet's: 120 ml of ginger beer.
    layers: [{ name: 'Ginger beer', ingredient: 'ginger-beer', ml: 140 }, { name: 'Lime juice', ingredient: 'lemon', ml: 15, blend: 3 }, over(1.8)],
    topping: [{ name: 'Lime slice', kind: 'slice', color: '#a9c74a' }, mint],
    surface: DARK,
    sources: ['https://morgandrinkscoffee.com/blogs/recipes/the-espresso-mule', 'https://www.peets.com/blogs/peets/baridi-cold-brew-mule-recipe'],
  },
  {
    id: 'mint-espresso-soda', name: 'Mint espresso soda', tagline: 'Espresso shaken with fresh mint, then topped with bubbles.',
    vessel: 'tall-glass', hot: false, background: '#3f8f78', ice: { grams: 120 },
    // Starbucks: 30 ml of syrup to 60 ml of espresso, and sparkling water to fill the glass.
    layers: [{ name: 'Sugar syrup', ingredient: 'syrup', ml: 20 }, { ...shot, mixed: 'sweet-coffee' }, { name: 'Sparkling water', ingredient: 'light-coffee', ml: 130, blend: 3 }],
    topping: [mint],
    surface: plain('#8a5a26'),
    sources: [`${STARBUCKS}sparkling-espresso-mint`, 'https://www.nestleprofessional.com/recipe/how-make-perfect-espresso-mojito'],
  },
  {
    id: 'coffee-soda', name: 'Coffee soda', tagline: 'Cold coffee and soda water, half and half.',
    vessel: 'tall-glass', hot: false, background: '#4a778c', ice: { grams: 120 },
    layers: [{ name: 'Maple syrup', ingredient: 'maple', ml: 5 }, { name: 'Cold brew', ingredient: 'coffee', ml: 90, blend: 0.4 }, { name: 'Soda water', ingredient: 'light-coffee', ml: 90, blend: 4 }],
    surface: plain('#7a4a20'),
    sources: ['https://www.acouplecooks.com/coffee-soda/', 'https://coffeecopycat.com/easy-coffee-soda-recipe/'],
  },
  {
    id: 'cherry-cold-brew', name: 'Cherry cold brew', tagline: 'Cold brew, sweet cherry juice and tonic.',
    vessel: 'tall-glass', hot: false, background: '#8d2f42', ice: { grams: 120 },
    // Starbucks: 120 ml of cold brew, 30 ml of cherry juice and 120 ml of tonic. We use about 80%, to fit the glass.
    layers: [{ name: 'Cherry juice', ingredient: 'cherry', ml: 25 }, { name: 'Strong cold brew', ingredient: 'coffee', ml: 95, blend: 1.4 }, { name: 'Tonic water', ingredient: 'light-coffee', ml: 95, blend: 4 }],
    surface: plain('#7a4422'),
    sources: [`${STARBUCKS}cherry-cold-brew`],
  },
  {
    id: 'grapefruit-cold-brew', name: 'Grapefruit cold brew', tagline: 'Small, bitter and bubbly, with basil.',
    vessel: 'rocks-glass', hot: false, background: '#d57a63', ice: { grams: 80 },
    layers: [{ name: 'Grapefruit syrup', ingredient: 'grapefruit', ml: 8 }, { name: 'Strong cold brew', ingredient: 'coffee', ml: 60, blend: 0.8 }, { name: 'Tonic water', ingredient: 'light-coffee', ml: 60, blend: 3 }],
    topping: [{ name: 'Grapefruit slice', kind: 'slice', color: '#e9745a' }, basil],
    surface: plain('#7a4422'),
    sources: [`${STARBUCKS}grapefruit-basil-cold-brew`, 'https://bh.jura.com/en/about-coffee/coffee-recipes/cold-brew-tonic'],
  },
  {
    id: 'pomegranate-coffee', name: 'Pomegranate coffee', tagline: 'Pomegranate, vanilla and lemon-lime soda under cold coffee.',
    vessel: 'tall-glass', hot: false, background: '#a23a44', ice: { grams: 80 },
    layers: [{ name: 'Pomegranate juice', ingredient: 'pomegranate', ml: 30 }, { name: 'Vanilla syrup', ingredient: 'pomegranate', ml: 45, blend: 3 }, { name: 'Lemon-lime soda', ingredient: 'grapefruit', ml: 60, blend: 2 }, { name: 'Cold coffee', ingredient: 'coffee', ml: 120, blend: 1.8 }],
    surface: plain('#4a2010'),
    sources: [`${STARBUCKS}pomegranate-sparkling-coffee`],
  },
  {
    id: 'passion-fruit-coffee', name: 'Passion fruit iced coffee', tagline: 'Sharp passion fruit, cold milk and coffee.',
    vessel: 'tall-glass', hot: false, background: '#dc9a35', ice: { grams: 110 },
    layers: [{ name: 'Passion fruit pulp', ingredient: 'passion-fruit', ml: 30 }, { name: 'Sugar syrup', ingredient: 'passion-fruit', ml: 8, blend: 1 }, { name: 'Cold milk', ingredient: 'cold-milk', ml: 120, blend: 0.8 }, over(2.4)],
    surface: { look: 'marbled', color: '#5b2c14' },
    sources: ['https://www.onmanorama.com/food/recipe/2026/10/29/tropical-iced-coffee-drink.html', 'https://www.wonderchef.com/blogs/drink/passion-fruit-iced-espresso-the-chilled-espresso-combination-that-will-blow-your-mind'],
  },
  {
    id: 'pineapple-coffee', name: 'Pineapple iced coffee', tagline: 'Espresso poured over cold pineapple juice.',
    vessel: 'tall-glass', hot: false, background: '#d8a92c', ice: { grams: 120 },
    // Messy Vegan Cook: 180 ml of juice to 60 ml of espresso. A little less juice for our shorter shot.
    layers: [{ name: 'Pineapple juice', ingredient: 'pineapple', ml: 150 }, over(1.8)],
    surface: DARK,
    sources: ['https://messyvegancook.com/pineapple-americano/', 'https://au.jura.com/en/about-coffee/coffee-recipes/cold-brew-exotic-sunrise'],
  },
  {
    id: 'cloud-coffee', name: 'Cloud coffee', tagline: 'Coconut water under a cloud of coffee cream.',
    vessel: 'tall-glass', hot: false, background: '#79a3b8', ice: { grams: 90 },
    // Spoon University: 300 to 360 ml of coconut water, for a much bigger glass. The foam is as written.
    layers: [{ name: 'Coconut water', ingredient: 'coconut-water', ml: 170 }, { name: 'Coffee cream', ingredient: 'coffee-cream', ml: 75, blend: 0.6 }],
    surface: { look: 'foam', color: '#cda376' },
    sources: ['https://spoonuniversity.com/news/coconut-cloud-coffee-tiktok-trend/', 'https://www.mentalfloss.com/food/coffee/how-to-make-cloud-coffee'],
  },
  {
    id: 'aerocano', name: 'Aerocano', tagline: 'An iced americano, frothed until it’s silky.',
    vessel: 'rocks-glass', hot: false, background: '#7c5a45',
    // Brew Coffee Home. Part of the 130 g of ice melts in the jug, so the real glass is a little fuller. The foam is an estimate.
    layers: [shot, { name: 'Cold water', ingredient: 'long-coffee', ml: 100, blend: 4 }, { name: 'Coffee foam', ingredient: 'whipped', ml: 25, rises: true, note: 'forms by itself' }],
    surface: { look: 'foam', color: '#b9824a' },
    sources: ['https://www.brewcoffeehome.com/aerocano-recipe/', `${HOME}aerocano-recipe/`],
  },
];
