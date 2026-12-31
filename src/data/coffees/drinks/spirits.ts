// More coffees with a spirit or a liqueur in them. The words for them are in recipes/spirits.ts.
import type { Drink } from '../../types';
import { CREMA, crema, shot, WHIPPED, WHITE, wiki } from './shared';

const HOME = 'https://www.homegrounds.co/', LIST = `${HOME}coffee-drinks/`, COUPLE = 'https://www.acouplecooks.com/';
const whipped = (ml: number) => ({ name: 'Whipped cream', ingredient: 'cream', ml });
const black = (ml: number) => ({ name: 'Strong black coffee', ingredient: 'coffee', ml, blend: 1 });
const cinnamon = { name: 'Cinnamon', kind: 'dust', color: '#a4552a' } as const, chocolate = { name: 'Grated chocolate', kind: 'crumbs', color: '#4a2513' } as const;

export const spirits: Drink[] = [
  {
    id: 'asiatico', name: 'Asiático', tagline: 'Condensed milk, brandy, Licor 43 and espresso from Cartagena.',
    vessel: 'small-glass', hot: true, background: '#b5762f',
    // Home Grounds and European Bartender School: 50, 20, 10 and 45 ml. We use 80%, to fit our 36 ml shot.
    layers: [{ name: 'Condensed milk', ingredient: 'condensed-milk', ml: 40 }, { name: 'Brandy', ingredient: 'brandy', ml: 16, blend: 0.4 }, { name: 'Licor 43', ingredient: 'licor', ml: 8, blend: 0.8 }, { ...shot, blend: 0.7 }, crema(6)],
    topping: [cinnamon, { name: 'Lemon peel', kind: 'peel', color: '#f2cf3a' }],
    surface: CREMA,
    sources: [LIST, 'https://www.barschool.net/blog/classic-cocktails-cafe-asiatico', 'https://licor43.com/cocktails/asiatico-43/'],
  },
  {
    id: 'cafe-brulot', name: 'Café brûlot', tagline: 'New Orleans coffee with brandy, orange and cloves.',
    vessel: 'cappuccino-cup', hot: true, background: '#9a4428',
    // Arnaud's, for four to six: 720 ml of coffee, 80 ml of curaçao and 60 ml of brandy. One small cup of it.
    layers: [{ name: 'Brandy', ingredient: 'brandy', ml: 12 }, { name: 'Orange curaçao', ingredient: 'rum', ml: 16, blend: 1 }, black(130)],
    topping: [{ name: 'Orange peel', kind: 'peel', color: '#e8862a' }],
    surface: { look: 'plain', color: '#35170b' },
    sources: ['https://www.saveur.com/article/recipes/arnauds-cafe-brulot-diabolique', 'https://punchdrink.com/articles/best-cafe-brulot-cocktail-recipe-dale-degroff/', LIST],
  },
  {
    id: 'calypso-coffee', name: 'Calypso coffee', tagline: 'Rum, coffee liqueur and chocolate under cream.',
    vessel: 'glass-mug', hot: true, background: '#467988',
    // Home Grounds: 180, 30, 30, 15 and 30 ml. We use about 80%, to fit the glass.
    layers: [{ name: 'Dark rum', ingredient: 'rum', ml: 25 }, { name: 'Coffee liqueur', ingredient: 'liqueur', ml: 25, blend: 0.6 }, { name: 'Chocolate liqueur', ingredient: 'liqueur', ml: 12, blend: 2 }, black(145), { name: 'Cream', ingredient: 'cream', ml: 25 }],
    topping: [chocolate],
    surface: WHITE,
    sources: [`${HOME}calypso-coffee-recipe/`],
  },
  {
    id: 'pharisaer', name: 'Pharisäer', tagline: 'Rum hidden from the pastor under whipped cream.',
    vessel: 'glass-mug', hot: true, background: '#3f5f86',
    // Home Grounds: 245 ml of coffee, 40 ml of rum and 50 ml of cream. We use about two thirds.
    layers: [{ name: 'Dark rum', ingredient: 'rum', ml: 27 }, black(160), whipped(35)],
    surface: WHITE,
    sources: [LIST, 'https://foodal.com/drinks-2/coffee/recipes-java/pharisee-rum/'],
  },
  {
    id: 'rudesheimer-kaffee', name: 'Rüdesheimer Kaffee', tagline: 'Warm brandy, coffee, vanilla cream and chocolate.',
    vessel: 'glass-mug', hot: true, background: '#9c3b3f',
    // Tara's Multicultural Table: 44 ml of brandy, 180 ml of coffee and 44 ml of cream. We use 80%.
    layers: [{ name: 'Asbach brandy', ingredient: 'brandy', ml: 35 }, black(145), { ...whipped(35), name: 'Vanilla cream' }],
    topping: [chocolate],
    surface: WHITE,
    sources: ['https://tarasmulticulturaltable.com/rudesheimer-kaffee-rudesheim-style-coffee/', wiki('R%C3%BCdesheimer_Kaffee')],
  },
  {
    id: 'amaretto-coffee', name: 'Amaretto coffee', tagline: 'Black coffee with almond liqueur and cream.',
    vessel: 'glass-mug', hot: true, background: '#ae743e',
    // A Couple Cooks: 240 ml of coffee and 30 ml of amaretto. The cream is an estimate.
    layers: [{ name: 'Amaretto', ingredient: 'amaretto', ml: 22 }, black(180), whipped(25)],
    topping: [cinnamon],
    surface: WHITE,
    sources: [`${COUPLE}amaretto-coffee/`],
  },
  {
    id: 'mexican-coffee', name: 'Mexican coffee', tagline: 'Coffee with tequila, coffee liqueur and orange.',
    vessel: 'glass-mug', hot: true, background: '#4d7d50',
    // A Couple Cooks: 180 ml of coffee, and 15 ml of each of the others. The cream is an estimate.
    layers: [{ name: 'Tequila', ingredient: 'tequila', ml: 15 }, { name: 'Orange liqueur', ingredient: 'rum', ml: 15, blend: 0.6 }, { name: 'Coffee liqueur', ingredient: 'liqueur', ml: 15, blend: 0.6 }, black(160), whipped(25)],
    topping: [cinnamon],
    surface: WHITE,
    sources: [`${COUPLE}mexican-coffee/`],
  },
  {
    id: 'ponce-livornese', name: 'Ponce livornese', tagline: 'Livorno’s hot rum, sugar and espresso, with lemon.',
    vessel: 'espresso-glass', hot: true, background: '#8c5a2b',
    layers: [{ name: 'Rum', ingredient: 'rum', ml: 28 }, { ...shot, blend: 0.8 }, crema(5)],
    topping: [{ name: 'Lemon peel', kind: 'peel', color: '#f2cf3a' }],
    surface: CREMA,
    sources: ['https://www.dissapore.com/bere/ce-solo-un-ponce-livornese-fatto-a-livorno-come-ma-de/', 'https://punchdrink.com/recipes/livorno-punch/'],
  },
  {
    id: 'espresso-margarita', name: 'Espresso margarita', tagline: 'Tequila, orange liqueur and espresso, shaken.',
    vessel: 'rocks-glass', hot: false, background: '#5b8a80', ice: { grams: 70 },
    // A Couple Cooks: 30 ml of espresso. Ours is a whole 36 ml shot. The foam is an estimate.
    layers: [{ name: 'Tequila', ingredient: 'tequila', ml: 45 }, { name: 'Orange liqueur', ingredient: 'rum', ml: 22, blend: 1 }, { name: 'Coffee liqueur', ingredient: 'liqueur', ml: 15, blend: 1 }, { ...shot, blend: 1.6 }, { name: 'Coffee foam', ingredient: 'whipped', ml: 12, rises: true, note: 'forms by itself' }],
    surface: WHIPPED,
    sources: [`${COUPLE}espresso-margarita/`],
  },
];
