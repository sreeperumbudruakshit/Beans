// Iced, flavoured coffees from modern cafés. The words for them are in recipes/cafe.ts.
// Most sources use a 60 ml double. Ours is 36 ml, so there's a little less syrup and milk to go with it.
import type { Drink } from '../../types';
import { MARBLED, over, plain, shot, wiki, type Look } from './shared';

const COPYCAT = 'https://coffeecopycat.com/', STARBUCKS = 'https://athome.starbucks.com/recipe/';
const milk = (ml: number, blend = 0.8) => ({ name: 'Cold milk', ingredient: 'cold-milk', ml, blend });
const foam = (color: string): Look => ({ look: 'foam', color });

export const cafe: Drink[] = [
  {
    id: 'iced-strawberry-latte', name: 'Iced strawberry latte', tagline: 'Pink strawberry milk under a shot of espresso.',
    vessel: 'tall-glass', hot: false, background: '#bd4b59', ice: { grams: 120 },
    // Starbucks: 30 ml of syrup and 120 ml of milk.
    layers: [{ name: 'Strawberry syrup', ingredient: 'strawberry', ml: 25 }, { name: 'Cold milk', ingredient: 'pink-milk', ml: 120, blend: 1.2 }, over()],
    surface: MARBLED,
    sources: [`${STARBUCKS}iced-strawberry-latte`, 'https://www.nutmegnanny.com/strawberry-milk-latte/'],
  },
  {
    id: 'iced-blueberry-latte', name: 'Iced blueberry latte', tagline: 'Deep purple syrup, cold milk and espresso.',
    vessel: 'tall-glass', hot: false, background: '#57487c', ice: { grams: 120 },
    // Coffee Copycat: 45 ml of syrup and 180 ml of milk.
    layers: [{ name: 'Blueberry syrup', ingredient: 'blueberry', ml: 30 }, milk(140, 0.9), over()],
    surface: MARBLED,
    sources: [`${COPYCAT}iced-blueberry-latte/`, 'https://www.pinchmeimeating.com/iced-blueberry-latte/'],
  },
  {
    id: 'iced-banana-latte', name: 'Iced banana latte', tagline: 'Spiced banana syrup with oat milk and espresso.',
    vessel: 'tall-glass', hot: false, background: '#e2bf4f', ice: { grams: 120 },
    layers: [{ name: 'Banana syrup', ingredient: 'banana', ml: 15 }, { name: 'Oat milk', ingredient: 'oat-milk', ml: 120, blend: 0.8 }, over()],
    surface: MARBLED,
    sources: ['https://owalalife.com/blogs/water-cooler/iced-banana-latte-recipe', 'https://carmyy.com/banana-latte/'],
  },
  {
    id: 'iced-coconut-latte', name: 'Iced coconut latte', tagline: 'Espresso over ice-cold coconut milk.',
    vessel: 'tall-glass', hot: false, background: '#6fa9a2', ice: { grams: 100 },
    layers: [{ name: 'Coconut milk', ingredient: 'coconut', ml: 180 }, over()],
    surface: MARBLED,
    sources: [`${STARBUCKS}iced-coconutmilk-latte`, 'https://www.brighteyedbaker.com/coconut-latte/'],
  },
  {
    id: 'iced-ube-latte', name: 'Iced ube coconut latte', tagline: 'Purple yam and coconut milk, with espresso on top.',
    vessel: 'tall-glass', hot: false, background: '#7c5aa6', ice: { grams: 100 },
    // Coffee Copycat: 45 ml of coconut syrup, 240 ml of coconut milk and 45 ml of espresso, in a bigger glass.
    layers: [{ name: 'Coconut syrup', ingredient: 'syrup', ml: 30 }, { name: 'Coconut milk with ube', ingredient: 'ube', ml: 165, blend: 1 }, over()],
    surface: MARBLED,
    sources: [`${COPYCAT}iced-coconut-ube-latte/`, 'https://www.seattlecoffeegear.com/blogs/scg-blog/iced-ube-latte-recipe'],
  },
  {
    id: 'iced-honey-cinnamon-latte', name: 'Iced honey cinnamon latte', tagline: 'Honey and cinnamon, stirred in while the coffee is hot.',
    vessel: 'tall-glass', hot: false, background: '#cb8a2e', ice: { grams: 120 },
    // Starbucks: 30 ml of syrup and 120 ml of milk.
    layers: [{ name: 'Honey cinnamon syrup', ingredient: 'honey', ml: 20 }, { ...shot, mixed: 'sweet-coffee' }, milk(120, 2.6)],
    surface: plain('#c99b6c'),
    sources: [`${STARBUCKS}iced-honey-cinnamon-latte`],
  },
  {
    id: 'black-sesame-latte', name: 'Black sesame latte', tagline: 'Nutty, toasty and grey, under black sesame cream.',
    vessel: 'tall-glass', hot: false, background: '#5b5f66', ice: { grams: 110 },
    // 1 to 2 teaspoons of paste. The cream is 30 ml, with 4 heaped teaspoons of sesame powder in it.
    layers: [{ name: 'Black sesame paste', ingredient: 'black-sesame', ml: 10 }, { ...shot, blend: 1 }, milk(120, 1.6), { name: 'Black sesame cream', ingredient: 'sesame-cream', ml: 40 }],
    surface: foam('#98918b'),
    sources: ['https://www.siftandsimmer.com/black-sesame-latte-coffee'],
  },
  {
    id: 'iced-creme-brulee-latte', name: 'Iced crème brûlée latte', tagline: 'Caramel cream with a lid of burnt sugar.',
    vessel: 'tall-glass', hot: false, background: '#c28a45', ice: { grams: 100 },
    // Coffee Copycat: 30 ml of syrup, 180 ml of milk, and 60 ml of cream, caramel and milk for the top.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 20 }, milk(130), over(), { name: 'Caramel cream', ingredient: 'caramel-cream', ml: 45 }],
    topping: [{ name: 'Burnt sugar', kind: 'dust', color: '#a8591a' }],
    surface: foam('#f0cf9c'),
    sources: [`${COPYCAT}iced-creme-brulee-latte/`],
  },
  {
    id: 'pistachio-mocha', name: 'Iced pistachio mocha', tagline: 'Chocolate milk and espresso under pistachio cream.',
    vessel: 'tall-glass', hot: false, background: '#68773e', ice: { grams: 110 },
    // Coffee Copycat: 60 ml of espresso, 120 ml of milk, 45 ml of mocha sauce, 45 ml of cream and 30 ml of pistachio sauce.
    layers: [shot, { name: 'Chocolate milk', ingredient: 'chocolate-milk', ml: 130, blend: 1.6 }, { name: 'Pistachio cream', ingredient: 'pistachio-cream', ml: 45 }],
    topping: [{ name: 'Toasted kataifi', kind: 'crumbs', color: '#c98f45' }],
    surface: foam('#c6cd8c'),
    sources: [`${COPYCAT}iced-dubai-chocolate-mocha-starbucks-copycat/`, wiki('Dubai_chocolate')],
  },
  {
    id: 'einspanner-latte', name: 'Einspänner latte', tagline: 'Korea’s iced latte with a cap of soft cream.',
    vessel: 'tall-glass', hot: false, background: '#836e5c', ice: { grams: 110 },
    // Volcanica: two thirds of a cup of milk and a third of a cup of cream, to a longer double.
    layers: [milk(125), over(2), { name: 'Whipped cream', ingredient: 'cream', ml: 50 }],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5b2f1a' }],
    surface: foam('#fff4e0'),
    sources: ['https://volcanicacoffee.com/blogs/news/chilled-creamy-and-classic-the-iced-einspanner-latte-you-ll-love-all-summer', 'https://www.nespresso.com/pro/kr/en/story/einspanner'],
  },
  {
    id: 'coffee-boba', name: 'Coffee boba', tagline: 'Milky cold brew with chewy tapioca pearls.',
    vessel: 'tall-glass', hot: false, background: '#ac7454', ice: { grams: 80 },
    // Coffee Copycat: 180 ml of cold brew, 120 ml of milk and 45 ml of syrup, in a much bigger glass. We use about 60%.
    layers: [{ name: 'Tapioca pearls', ingredient: 'pearls', ml: 55 }, { name: 'Brown sugar syrup', ingredient: 'brown-sugar', ml: 25 }, { name: 'Cold brew', ingredient: 'coffee', ml: 110, blend: 0.7 }, milk(70, 3)],
    surface: plain('#b98455'),
    sources: [`${COPYCAT}coffee-boba-tea-bubble-tea-recipe/`, wiki('Bubble_tea')],
  },
  {
    id: 'coffee-smoothie', name: 'Banana coffee smoothie', tagline: 'Banana, oats and coffee, blended thick.',
    vessel: 'tall-glass', hot: false, background: '#c7a052',
    // One of the two small glasses the recipe makes. The oats and almond butter aren't drawn as a layer: they blend in.
    layers: [{ name: 'Strong coffee', ingredient: 'smoothie', ml: 30 }, { name: 'Cold milk', ingredient: 'smoothie', ml: 30 }, { name: 'Banana', ingredient: 'smoothie', ml: 100 }, { name: 'Honey', ingredient: 'smoothie', ml: 7 }, { name: 'Crushed ice', ingredient: 'smoothie', ml: 70 }],
    surface: foam('#dcc097'),
    sources: ['https://www.acouplecooks.com/coffee-smoothie/'],
  },
];
