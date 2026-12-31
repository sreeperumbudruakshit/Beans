// Coffees with alcohol, for adults. The words for them are in recipes/alcohol.ts.
import type { Drink } from '../../types';
import { CREMA, FOAM, over, plain, shot, WHITE, wiki } from './shared';

const HOME = 'https://www.homegrounds.co/', COUPLE = 'https://www.acouplecooks.com/';

export const alcohol: Drink[] = [
  {
    id: 'espresso-martini', name: 'Espresso martini', tagline: 'London. Vodka, coffee liqueur and espresso, shaken until it foams.',
    vessel: 'martini-glass', hot: false, background: '#8c3f52',
    // The International Bartenders Association: 50 ml vodka, 30 ml coffee liqueur, 10 ml sugar syrup and one strong espresso. The foam is our estimate.
    layers: [{ name: 'Vodka', ingredient: 'liqueur', ml: 50 }, { name: 'Coffee liqueur', ingredient: 'liqueur', ml: 30 }, { name: 'Sugar syrup', ingredient: 'liqueur', ml: 10 }, { ...shot, ml: 30 }, { name: 'Coffee foam', ingredient: 'whipped', ml: 14, rises: true, blend: 0.15, note: 'forms by itself' }],
    topping: [{ name: 'Three coffee beans', kind: 'beans', color: '#2f170b' }],
    surface: { look: 'foam', color: '#c69663' },
    sources: ['https://iba-world.com/iba-cocktail/espresso-martini/', `${COUPLE}espresso-martini/`, wiki('Espresso_martini')],
  },
  {
    id: 'carajillo', name: 'Carajillo', tagline: 'Mexico’s version. Licor 43 and espresso over ice, half and half.',
    vessel: 'rocks-glass', hot: false, background: '#d5a03a', ice: { grams: 80 },
    // Equal parts: 45 ml of each in both recipes. That's a double shot, run a little long.
    layers: [{ name: 'Licor 43', ingredient: 'licor', ml: 45 }, { ...over(0.7), ml: 45 }],
    surface: plain('#4a2110'),
    sources: ['https://www.diffordsguide.com/cocktails/recipe/4848/carajillo', `${HOME}carajillo-recipe/`],
  },
  {
    id: 'caffe-corretto', name: 'Caffè corretto', tagline: 'Italy. Espresso “corrected” with a splash of grappa.',
    vessel: 'espresso-glass', hot: true, background: '#54606b',
    // 5 ml of grappa to a single shot, so 10 ml to a double.
    layers: [shot, { name: 'Grappa', ingredient: 'liqueur', ml: 10, mixed: 'espresso' }],
    surface: CREMA,
    sources: [`${HOME}caffe-corretto-recipe/`, wiki('Caff%C3%A8_corretto')],
  },
  {
    id: 'barraquito', name: 'Barraquito', tagline: 'Tenerife. Five layers, from condensed milk up to cinnamon foam.',
    vessel: 'small-glass', hot: true, background: '#dca23f',
    // Foodal: condensed milk, Licor 43, coffee and milk in shares of 1 to 1.5 to 6 to 6, for a 60 ml shooter glass. A little more of the first two here, so each layer shows.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 10 }, { name: 'Licor 43', ingredient: 'licor', ml: 15 }, shot, { name: 'Steamed milk', ingredient: 'steamed-milk', ml: 25 }, { name: 'Milk foam', ingredient: 'milk-foam', ml: 20 }],
    topping: [{ name: 'Cinnamon', kind: 'dust', color: '#9a5426' }, { name: 'Lemon peel', kind: 'peel', color: '#f2cf3a' }],
    surface: FOAM,
    sources: ['https://foodal.com/drinks-2/coffee/recipes-java/barraquito/', 'https://www.webtenerife.co.uk/blog/2019/12/how-to-prepare-a-barraquito-coffee-tenerifes-star-drink/', wiki('Barraquito')],
  },
  {
    id: 'spanish-coffee', name: 'Spanish coffee', tagline: 'Portland, Oregon. Rum, orange liqueur and coffee under cream.',
    vessel: 'glass-mug', hot: true, background: '#a8413a',
    // A Couple Cooks: 90 ml coffee, 60 ml coffee liqueur, and 15 ml each of rum and triple sec. The cream is ours.
    layers: [{ name: 'Rum', ingredient: 'rum', ml: 15 }, { name: 'Orange liqueur', ingredient: 'rum', ml: 15 }, { name: 'Coffee liqueur', ingredient: 'liqueur', ml: 60, blend: 0.6 }, { name: 'Hot coffee', ingredient: 'coffee', ml: 90, blend: 1 }, { name: 'Whipped cream', ingredient: 'cream', ml: 30 }],
    topping: [{ name: 'Nutmeg', kind: 'dust', color: '#8a5527' }],
    surface: WHITE,
    sources: [`${COUPLE}spanish-coffee/`, `${HOME}spanish-coffee-recipe/`],
  },
  {
    id: 'baileys-coffee', name: 'Baileys coffee', tagline: 'Hot coffee with Irish cream liqueur.',
    vessel: 'glass-mug', hot: true, background: '#667756',
    // 180 ml of coffee and 45 ml of Irish cream.
    layers: [{ name: 'Hot coffee', ingredient: 'coffee', ml: 180 }, { name: 'Irish cream', ingredient: 'irish-cream', ml: 45, blend: 1.8 }, { name: 'Whipped cream', ingredient: 'cream', ml: 20 }],
    surface: WHITE,
    sources: [`${COUPLE}baileys-coffee/`, `${HOME}baileys-coffee-recipe/`],
  },
];
