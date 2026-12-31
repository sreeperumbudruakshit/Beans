// Hot, flavoured and milky coffees. The words for them are in recipes/hot.ts.
// Nobody owns the recipe for a flavoured latte, so these follow published ones, with the source's shares where our
// 36 ml shot is smaller than its 60 ml one.
import type { Drink } from '../../types';
import { ART, CREMA, crema, FOAM, shot, WHITE } from './shared';

const HOME = 'https://www.homegrounds.co/', COPYCAT = 'https://coffeecopycat.com/', COUPLE = 'https://www.acouplecooks.com/', STARBUCKS = 'https://athome.starbucks.com/recipe/';
const milk = (ml: number, blend = 0.5) => ({ name: 'Steamed milk', ingredient: 'steamed-milk', ml, blend }), foam = (ml: number) => ({ name: 'Milk foam', ingredient: 'milk-foam', ml });
const onSyrup = { ...shot, blend: 0.4 }, whipped = (ml: number) => ({ name: 'Whipped cream', ingredient: 'cream', ml });

export const hot: Drink[] = [
  {
    id: 'espresso-romano', name: 'Espresso romano', tagline: 'Espresso with a twist of lemon peel.',
    vessel: 'espresso-glass', hot: true, background: '#c9a227',
    layers: [shot, crema(6)],
    topping: [{ name: 'Lemon peel', kind: 'peel', color: '#f2cf3a' }],
    surface: CREMA,
    sources: [`${HOME}coffee-drinks/`, 'https://www.brewcoffeehome.com/espresso-romano/'],
  },
  {
    id: 'spanish-latte', name: 'Spanish latte', tagline: 'A small latte sweetened with condensed milk.',
    vessel: 'latte-glass', hot: true, background: '#d3a26b',
    // 120 ml of milk and 30 to 60 ml of condensed milk. Brew Coffee Home uses only 2 teaspoons.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 30 }, onSyrup, milk(125), foam(15)],
    surface: ART,
    sources: [`${HOME}spanish-latte-recipe/`, 'https://www.brewcoffeehome.com/spanish-latte-recipe/'],
  },
  {
    id: 'hazelnut-latte', name: 'Hazelnut latte', tagline: 'A latte sweetened with hazelnut syrup.',
    vessel: 'latte-glass', hot: true, background: '#a9764a',
    // Texanerin: 30 ml of syrup and 120 ml of milk to a 60 ml double. A little less syrup for our shorter shot.
    layers: [{ name: 'Hazelnut syrup', ingredient: 'hazelnut', ml: 20 }, onSyrup, milk(130), foam(20)],
    surface: ART,
    sources: ['https://texanerin.com/hazelnut-latte', 'https://www.torani.com/node/8553'],
  },
  {
    id: 'caramel-macchiato', name: 'Caramel macchiato', tagline: 'Vanilla milk marked with espresso, and lines of caramel.',
    vessel: 'latte-glass', hot: true, background: '#cd8b3c',
    // Starbucks: 180 ml of milk and 1 tablespoon of vanilla syrup.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 15 }, milk(180, 0.8), { ...shot, blend: 0.9 }, foam(25)],
    topping: [{ name: 'Caramel', kind: 'drizzle', color: '#b0611a' }],
    surface: FOAM,
    sources: [`${STARBUCKS}caramel-macchiato`, 'https://www.recipegirl.com/caramel-macchiato/'],
  },
  {
    id: 'white-mocha', name: 'White chocolate mocha', tagline: 'Espresso, white chocolate and steamed milk, under whipped cream.',
    vessel: 'latte-glass', hot: true, background: '#d8bd93',
    // A quarter cup of white chocolate chips and half a cup of milk. Starbucks uses a whole cup. The cream is ours.
    layers: [{ name: 'White chocolate', ingredient: 'white-chocolate', ml: 35 }, onSyrup, milk(135), whipped(25)],
    surface: WHITE,
    sources: [`${COPYCAT}white-mocha-starbucks-copycat/`, `${STARBUCKS}white-chocolate-mocha`],
  },
  {
    id: 'pistachio-latte', name: 'Pistachio latte', tagline: 'A nutty latte with buttery biscuit crumbs on top.',
    vessel: 'latte-glass', hot: true, background: '#8f9a55',
    // Starbucks: 2 tablespoons of syrup and 240 ml of milk. Coffee Copycat: 3 tablespoons.
    layers: [{ name: 'Pistachio syrup', ingredient: 'pistachio', ml: 25 }, onSyrup, milk(170), foam(20)],
    topping: [{ name: 'Biscuit crumbs', kind: 'crumbs', color: '#b98a45' }],
    surface: FOAM,
    sources: [`${STARBUCKS}pistachio-latte`, `${COPYCAT}easy-pistachio-latte-starbucks-copycat/`],
  },
  {
    id: 'mocaccino', name: 'Mocaccino', tagline: 'Plenty of chocolate, espresso, and thick milk foam.',
    vessel: 'glass-mug', hot: true, background: '#7b4a35',
    // 60 ml of chocolate, 60 of espresso and 180 of milk. The same shares for our shot.
    layers: [{ name: 'Chocolate', ingredient: 'chocolate', ml: 35 }, onSyrup, milk(80), foam(50)],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5a2c18' }],
    surface: FOAM,
    sources: [`${HOME}mochaccino-recipe/`, 'https://lifeboostcoffee.com/blogs/lifeboost/easy-diy-homemade-mochaccino-recipe-step-by-step-guide'],
  },
  {
    id: 'orange-mocha', name: 'Orange mocha', tagline: 'Chocolate and orange, with espresso and steamed milk.',
    vessel: 'latte-glass', hot: true, background: '#cf6a35',
    // Starbucks: 2 tablespoons of chocolate sauce, a cup of milk and the zest of half an orange.
    layers: [{ name: 'Chocolate', ingredient: 'chocolate', ml: 30 }, onSyrup, milk(165), whipped(25)],
    topping: [{ name: 'Orange zest', kind: 'zest', color: '#f0861a' }],
    surface: WHITE,
    sources: [`${STARBUCKS}orange-mocha`, `${COPYCAT}orange-mocha-latte/`],
  },
  {
    id: 'cinnamon-latte', name: 'Cinnamon latte', tagline: 'A latte with cinnamon syrup. Warm and sweet.',
    vessel: 'latte-glass', hot: true, background: '#aa5e38',
    // 2 tablespoons of syrup and 180 ml of milk.
    layers: [{ name: 'Cinnamon syrup', ingredient: 'cinnamon', ml: 25 }, onSyrup, milk(175), foam(25)],
    topping: [{ name: 'Cinnamon', kind: 'dust', color: '#9a5426' }],
    surface: FOAM,
    sources: [`${COPYCAT}cinnamon-dolce-latte-starbucks-copycat/`, 'https://www.torani.com/node/57717'],
  },
  {
    id: 'pumpkin-spice-latte', name: 'Pumpkin spice latte', tagline: 'Pumpkin, maple and spice with espresso and milk.',
    vessel: 'latte-glass', hot: true, background: '#d98236',
    // 1 tablespoon each of pumpkin and maple syrup, and 120 ml of milk.
    layers: [{ name: 'Pumpkin purée', ingredient: 'pumpkin', ml: 15 }, { name: 'Maple syrup', ingredient: 'brown-sugar', ml: 15, blend: 0.4 }, onSyrup, milk(120), foam(20)],
    topping: [{ name: 'Pumpkin spice', kind: 'dust', color: '#a8551f' }],
    surface: FOAM,
    sources: [`${COUPLE}pumpkin-spice-latte/`, 'https://downshiftology.com/recipes/pumpkin-spice-latte/'],
  },
  {
    id: 'dirty-chai', name: 'Dirty chai', tagline: 'Spiced milk tea with a shot of espresso in it.',
    vessel: 'latte-glass', hot: true, background: '#a65f38',
    // Home Grounds: 120 ml of strong chai, 30 ml of espresso and 180 ml of milk. A quarter smaller, to fit the glass.
    layers: [{ name: 'Strong spiced tea', ingredient: 'chai', ml: 90 }, { ...shot, blend: 1.2 }, milk(120, 0.8), foam(25)],
    surface: FOAM,
    sources: [`${HOME}dirty-chai-latte/`, `${COUPLE}dirty-chai-latte/`],
  },
  {
    id: 'cafe-con-miel', name: 'Café con miel', tagline: 'Espresso, honey, steamed milk and cinnamon.',
    vessel: 'latte-glass', hot: true, background: '#dda33a',
    // Morgan Drinks Coffee: 15 ml of honey and 240 ml of milk to a 60 ml double, with vanilla too. Fit Foodie Finds uses half as much milk.
    layers: [{ name: 'Honey', ingredient: 'honey', ml: 15 }, onSyrup, milk(155), foam(20)],
    topping: [{ name: 'Cinnamon', kind: 'dust', color: '#9a5426' }],
    surface: FOAM,
    sources: ['https://morgandrinkscoffee.com/blogs/recipes/cafe-miel', 'https://fitfoodiefinds.com/how-to-make-a-miel/'],
  },
  {
    id: 'toffee-nut-latte', name: 'Toffee nut latte', tagline: 'A buttery, nutty latte under whipped cream.',
    vessel: 'latte-glass', hot: true, background: '#976845',
    // 1 tablespoon of syrup, two shots and 240 ml of milk.
    layers: [{ name: 'Toffee nut syrup', ingredient: 'toffee', ml: 15 }, onSyrup, milk(175), whipped(25)],
    surface: WHITE,
    sources: ['https://tastingwithtina.com/toffee-nut-latte/', 'https://monin.us/products/toffee-nut-latte'],
  },
];
