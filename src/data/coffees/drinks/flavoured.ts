// More hot, milky coffees, most of them with something sweet in them. The words are in recipes/flavoured.ts.
// Most sources use a 60 ml double. Ours is 36 ml, so there's a little less syrup and milk to go with it.
import type { Drink } from '../../types';
import { ART, FOAM, shot, WHITE, wiki } from './shared';

const HOME = 'https://www.homegrounds.co/', COPYCAT = 'https://coffeecopycat.com/', STARBUCKS = 'https://athome.starbucks.com/recipe/';
const milk = (ml: number, blend = 0.5) => ({ name: 'Steamed milk', ingredient: 'steamed-milk', ml, blend }), foam = (ml: number) => ({ name: 'Milk foam', ingredient: 'milk-foam', ml });
const onSyrup = { ...shot, blend: 0.4 }, whipped = (ml: number) => ({ name: 'Whipped cream', ingredient: 'cream', ml });
// Coffee Copycat melts chocolate chips and cocoa. Together they come to about this much sauce.
const chocolate = (ml: number) => ({ name: 'Chocolate', ingredient: 'chocolate', ml });

export const flavoured: Drink[] = [
  {
    id: 'magic', name: 'Magic', tagline: 'Melbourne’s small, strong cup of silky milk.',
    vessel: 'cappuccino-cup', hot: true, background: '#4d6b8a',
    // A double ristretto in a cup of 120 to 150 ml, topped up with milk and hardly any foam. The split is ours.
    layers: [{ ...shot, ml: 30 }, milk(105), foam(8)],
    surface: ART,
    sources: [`${HOME}coffee-drinks/`, 'https://homecoffeeexpert.com/what-is-magic-coffee/', wiki('Magic_(coffee)')],
  },
  {
    id: 'salted-mocha', name: 'Sea salt mocha', tagline: 'Dark chocolate, caramel and a pinch of salt.',
    vessel: 'latte-glass', hot: true, background: '#7b5542',
    // Little Sugar Snaps: 20 ml of caramel syrup and 150 ml of milk to a 75 ml coffee. The chocolate is 5 g and half a teaspoon of cocoa.
    layers: [{ name: 'Caramel syrup', ingredient: 'caramel', ml: 15 }, onSyrup, milk(135), foam(15)],
    surface: ART,
    sources: ['https://www.littlesugarsnaps.com/?p=33741', 'https://www.crateandbarrel.com/crate-kitchen/salted-mocha-coffee-recipe/1'],
  },
  {
    id: 'peppermint-mocha', name: 'Peppermint mocha', tagline: 'Chocolate and peppermint under whipped cream.',
    vessel: 'latte-glass', hot: true, background: '#a8323c',
    // Coffee Copycat: 240 ml of milk, 30 ml of syrup, 2 tablespoons of chocolate chips and 1 of cocoa.
    layers: [chocolate(20), { name: 'Peppermint syrup', ingredient: 'peppermint', ml: 20 }, onSyrup, milk(145), whipped(30)],
    topping: [{ name: 'Crushed candy cane', kind: 'crumbs', color: '#d8475a' }],
    surface: WHITE,
    sources: [`${COPYCAT}peppermint-mocha-starbucks-copycat/`],
  },
  {
    id: 'cherry-mocha', name: 'Cherry mocha', tagline: 'Dark cherry and chocolate, like a Black Forest cake.',
    vessel: 'latte-glass', hot: true, background: '#7f2836',
    // Coffee Copycat: 240 ml of milk, 45 ml of syrup, and a tablespoon each of chocolate chips and cocoa.
    layers: [chocolate(15), { name: 'Cherry syrup', ingredient: 'cherry', ml: 25 }, onSyrup, milk(160), foam(20)],
    surface: ART,
    sources: [`${COPYCAT}cherry-mocha-latte/`],
  },
  {
    id: 'raspberry-mocha', name: 'Raspberry mocha', tagline: 'A mocha with sharp, sweet raspberry.',
    vessel: 'latte-glass', hot: true, background: '#b33a58',
    // Seattle Coffee Gear: a tablespoon each of chocolate sauce and raspberry syrup, and 180 ml of milk.
    layers: [chocolate(15), { name: 'Raspberry syrup', ingredient: 'raspberry', ml: 15 }, onSyrup, milk(155), foam(20)],
    surface: ART,
    sources: ['https://www.seattlecoffeegear.com/blogs/scg-blog/cupids-chocolate-raspberry-mocha-recipe', `${COPYCAT}raspberry-mocha-latte/`, 'https://monin.us/products/raspberry-mocha'],
  },
  {
    id: 'mexican-mocha', name: 'Mexican mocha', tagline: 'Chocolate, cinnamon and a pinch of chilli.',
    vessel: 'latte-glass', hot: true, background: '#a5452b',
    // Coffee Copycat: 240 ml of milk, 45 ml of mocha sauce and a tablespoon of cocoa.
    layers: [chocolate(30), onSyrup, milk(165), foam(20)],
    surface: ART,
    sources: [`${COPYCAT}mexican-mocha/`, 'https://www.aspicyperspective.com/mexican-mocha-recipe/'],
  },
  {
    id: 'chocolate-hazelnut-latte', name: 'Chocolate hazelnut latte', tagline: 'Espresso melted into chocolate hazelnut spread.',
    vessel: 'latte-glass', hot: true, background: '#8b5a3c',
    layers: [{ name: 'Chocolate hazelnut spread', ingredient: 'chocolate-hazelnut', ml: 15 }, onSyrup, milk(155), foam(20)],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5b2f1a' }],
    surface: FOAM,
    sources: ['https://tarasmulticulturaltable.com/northern-virginia-nutella-latte/'],
  },
  {
    id: 'biscuit-latte', name: 'Biscuit spread latte', tagline: 'Spiced caramel biscuit, melted into almond milk.',
    vessel: 'latte-glass', hot: true, background: '#b4713c',
    layers: [{ name: 'Biscuit spread', ingredient: 'biscuit', ml: 15 }, onSyrup, { name: 'Almond milk', ingredient: 'almond-milk', ml: 180, blend: 0.6 }],
    topping: [{ name: 'Biscuit crumbs', kind: 'crumbs', color: '#a9642c' }],
    surface: FOAM,
    sources: ['https://pickyeaterblog.com/biscoff-latte/', 'https://www.nutmegnanny.com/cookie-butter-latte-biscoff-latte/'],
  },
  {
    id: 'peanut-butter-latte', name: 'Peanut butter latte', tagline: 'Coffee, milk and peanut butter from the blender.',
    vessel: 'latte-glass', hot: true, background: '#bd8443',
    // Home Grounds: 180 ml of coffee, 120 ml of milk, and a tablespoon each of maple syrup and peanut butter. We use about 75%.
    layers: [{ name: 'Strong coffee', ingredient: 'butter-coffee', ml: 135 }, { name: 'Hot milk', ingredient: 'butter-coffee', ml: 90 }, { name: 'Maple syrup', ingredient: 'butter-coffee', ml: 12 }, { name: 'Peanut butter', ingredient: 'butter-coffee', ml: 12 }],
    surface: { look: 'foam', color: '#dcb98c' },
    sources: [`${HOME}peanut-butter-coffee-recipe/`, `${COPYCAT}iced-peanut-butter-latte/`],
  },
  {
    id: 'maple-macchiato', name: 'Maple cinnamon macchiato', tagline: 'A long shot, maple syrup and frothy oat milk.',
    vessel: 'latte-glass', hot: true, background: '#ad5c27',
    // Starbucks: a lungo, a tablespoon of maple syrup and 120 ml of oat milk. How much turns to foam is an estimate.
    layers: [{ name: 'Maple syrup', ingredient: 'maple', ml: 15 }, { ...onSyrup, ml: 54 }, { name: 'Oat milk', ingredient: 'oat-milk', ml: 105, blend: 0.7 }, { name: 'Oat milk foam', ingredient: 'cold-foam', ml: 25 }],
    topping: [{ name: 'Cinnamon', kind: 'dust', color: '#a4552a' }],
    surface: FOAM,
    sources: [`${STARBUCKS}maple-cinnamon-macchiato`, 'https://www.thechunkychef.com/maple-cinnamon-latte'],
  },
  {
    id: 'lavender-latte', name: 'Lavender latte', tagline: 'A latte with a light smell of flowers.',
    vessel: 'latte-glass', hot: true, background: '#7a689f',
    // A Couple Cooks: 15 ml of syrup and 120 ml of milk. Coffee Copycat: 45 and 240 ml.
    layers: [{ name: 'Lavender syrup', ingredient: 'lavender', ml: 15 }, onSyrup, milk(120), foam(20)],
    surface: ART,
    sources: ['https://www.acouplecooks.com/lavender-latte/', `${COPYCAT}easy-lavender-latte-recipe-starbucks-copycat/`],
  },
  {
    id: 'rose-cardamom-latte', name: 'Rose cardamom latte', tagline: 'Rose petals, cardamom and honey.',
    vessel: 'latte-glass', hot: true, background: '#c26a78',
    // Lively Table: 15 to 30 ml of syrup and 60 to 120 ml of milk.
    layers: [{ name: 'Rose cardamom syrup', ingredient: 'rose', ml: 20 }, onSyrup, milk(115), foam(18)],
    surface: ART,
    sources: ['https://livelytable.com/cardamom-rose-latte-hot-or-iced/', 'https://apinchofadventure.com/cardamom-rose-latte'],
  },
  {
    id: 'saffron-latte', name: 'Saffron latte', tagline: 'Golden, spiced milk under soft cream.',
    vessel: 'latte-glass', hot: true, background: '#d39a2c',
    // Arla, for two: 500 ml of milk, 100 ml of espresso and 100 ml of cream. The same shares, for our shorter shot.
    layers: [shot, { name: 'Saffron milk', ingredient: 'saffron-milk', ml: 180, blend: 0.6 }, whipped(36)],
    topping: [{ name: 'Cinnamon', kind: 'dust', color: '#a4552a' }],
    surface: WHITE,
    sources: ['https://www.arlafoods.co.uk/recipes/saffron-latte/', 'https://www.nescafe.com/recipes/saffron-latte'],
  },
  {
    id: 'tiramisu-latte', name: 'Tiramisu latte', tagline: 'Cocoa milk and espresso under mascarpone cream.',
    vessel: 'latte-glass', hot: true, background: '#9f7957',
    // Coffee Copycat: 180 ml of milk with syrup and cocoa, and 75 ml of cream for the top. We use about two thirds.
    layers: [shot, { name: 'Cocoa milk', ingredient: 'chocolate-milk', ml: 135, blend: 0.8 }, { name: 'Mascarpone cream', ingredient: 'cream', ml: 50 }],
    topping: [{ name: 'Cocoa', kind: 'dust', color: '#5b2f1a' }],
    surface: WHITE,
    sources: [`${COPYCAT}perfectly-creamy-tiramisu-latte/`, 'https://feastandwest.com/tiramisu-latte/'],
  },
  {
    id: 'eggnog-latte', name: 'Eggnog latte', tagline: 'Christmas eggnog, milk and nutmeg.',
    vessel: 'latte-glass', hot: true, background: '#c4a24e',
    // Coffee Copycat: 180 ml of eggnog, 60 ml of milk and 2 teaspoons of syrup. We use about 70%.
    layers: [{ name: 'Vanilla syrup', ingredient: 'syrup', ml: 6 }, onSyrup, { name: 'Eggnog', ingredient: 'eggnog', ml: 130, blend: 0.6 }, milk(35), foam(20)],
    topping: [{ name: 'Nutmeg', kind: 'dust', color: '#8a5a30' }],
    surface: FOAM,
    sources: [`${COPYCAT}eggnog-latte-starbucks-copycat/`, 'https://feastandwest.com/eggnog-latte/'],
  },
  {
    id: 'popcorn-latte', name: 'Popcorn latte', tagline: 'A sweet, buttery latte with popcorn on top.',
    vessel: 'latte-glass', hot: true, background: '#cf9f38',
    // Home Grounds: 20 ml of syrup and 150 ml of milk.
    layers: [{ name: 'Popcorn syrup', ingredient: 'popcorn', ml: 18 }, onSyrup, milk(140), foam(25)],
    topping: [{ name: 'Popcorn', kind: 'popcorn', color: '#e3a63c' }],
    surface: FOAM,
    sources: [`${HOME}popcorn-latte/`, 'https://eatbook.sg/korean-home-cafe-drink-recipes/'],
  },
];
