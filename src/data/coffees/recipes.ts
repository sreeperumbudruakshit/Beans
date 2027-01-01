// The words on each drink page, one file per menu group. The amounts in the cup come from drinks.ts,
// and a test checks they agree. A number in braces, like {18}, is for one cup and is multiplied when
// someone picks two cups. A number that follows the visitor's own amounts says what it follows after a line:
//   {165|1+2}  cold milk for layers 1 and 2, where foam counts half, because it's mostly air
//   {125|1&2}  the same, but as it looks in the jug
//   [36|e]     the espresso, for each cup, however many there are
//   {15|0g}    ground coffee for layer 0, which also changes with the strength
//   {120|ice}  the ice, and [25 to 30|time] is how long the shot runs
//   {Two tablespoons|0}  the same rules in words, which become "Four tablespoons" for two cups
import { alcohol } from './recipes/alcohol';
import { brewed } from './recipes/brewed';
import { cafe } from './recipes/cafe';
import { espresso } from './recipes/espresso';
import { fizzy } from './recipes/fizzy';
import { flavoured } from './recipes/flavoured';
import { cold } from './recipes/cold';
import { fruity } from './recipes/fruity';
import { hot } from './recipes/hot';
import { iced } from './recipes/iced';
import { milk } from './recipes/milk';
import { moreNames } from './recipes/names';
import { places } from './recipes/places';
import { wiki, type Recipe } from './recipes/shared';
import { spirits } from './recipes/spirits';
import { traditions } from './recipes/traditions';
import { world } from './recipes/world';

export type { Need, Recipe, Step } from './recipes/shared';
export const recipes: Recipe[] = [...espresso, ...milk, ...iced, ...brewed, ...world, ...hot, ...cold, ...fruity, ...places, ...alcohol, ...cafe, ...fizzy, ...flavoured, ...traditions, ...spirits];

/** What to call each source. */
export const names: Record<string, string> = {
  ...moreNames,
  'https://thecoffeelocator.com/guide/how-to-make-iced-latte/': 'The Coffee Locator',
  'https://completehomebarista.com/recipes/iced-latte/': 'Complete Home Barista',
  'https://www.nespressoguide.com/files/File/istituzionale_inei_hq_en.pdf': 'Italian Espresso National Institute',
  'https://www.arlafoods.co.uk/brands/arla-barista/articles/how-to-make-a-latte': 'Arla',
  'https://perfectdailygrind.com/2020/10/what-is-a-mocha/': 'Perfect Daily Grind',
  'https://perfectdailygrind.com/2024/06/a-history-of-the-espresso-machine/': 'Perfect Daily Grind',
  'https://www.homegrounds.co/what-is-mocha/': 'Home Grounds',
  'https://alternativebrewing.com.au/brew-tips/v60-brewing': 'Alternative Brewing',
  'https://crema.co/workplace/guides/hario-v60-pour-over': 'Crema',
  'https://global.hario.com/sp_v60series.html': 'Hario',
  'https://www.bigbasket.com/media/uploads/groot/html/sidapur-south-indian-filter-coffee-15-04-2020.html': 'Sidapur coffee',
  'https://www.onmanorama.com/food/recipe/2024/05/24/how-to-make-the-perfect-filter-kaapi-like-a-true-south-indian.html': 'Onmanorama',
  [wiki('Caff%C3%A8_americano')]: 'Wikipedia: Americano',
  [wiki('Caff%C3%A8_mocha')]: 'Wikipedia: Mocha',
  [wiki('Cappuccino')]: 'Wikipedia: Cappuccino',
  [wiki('Latte')]: 'Wikipedia: Latte',
  [wiki('Flat_white')]: 'Wikipedia: Flat white',
  [wiki('Cortado')]: 'Wikipedia: Cortado',
  [wiki('Iced_coffee')]: 'Wikipedia: Iced coffee',
  [wiki('Melitta_Bentz')]: 'Wikipedia: Melitta Bentz',
  [wiki('Indian_filter_coffee')]: 'Wikipedia: Indian filter coffee',
  'https://theculturetrip.com/pacific/new-zealand/articles/the-contentious-history-of-the-flat-white': 'Culture Trip',
  'https://barista-essentials.de/en/blogs/blog/espresso-vs-ristretto': 'Barista Essentials',
  'https://www.coffeegeek.com/guides/modern-macchiato-how-to/': 'CoffeeGeek',
  'https://coffeegeek.com/guides/siphoncoffee/': 'CoffeeGeek',
  'https://coffeegeek.com/guides/howtos/how-to-make-vietnamese-iced-coffee/': 'CoffeeGeek',
  'https://perfectdailygrind.com/2020/08/what-is-a-long-black/': 'Perfect Daily Grind',
  'https://perfectdailygrind.com/2021/08/what-is-espresso-tonic/': 'Perfect Daily Grind',
  'https://www.homegrounds.co/red-eye-coffee/': 'Home Grounds',
  'https://www.homegrounds.co/how-to-make-nitro-cold-brew/': 'Home Grounds',
  'https://homegrounds.co/how-to-make-turkish-coffee/': 'Home Grounds',
  'https://www.homegrounds.co/galao-portuguese-coffee/': 'Home Grounds',
  'https://honestcoffeeguide.com/what-is-a-red-eye-coffee/': 'Honest Coffee Guide',
  'https://tastingtable.com/1458889/piccolo-latte-different-coffee-drink-explained': 'Tasting Table',
  'https://www.sbs.com.au/food/article/2017/06/06/flat-white-leaving-you-flat-try': 'SBS Food',
  'https://arlafoods.co.uk/recipes/latte-macchiato': 'Arla',
  'https://www.kitchenaid.co.uk/recipes/latte-macchiato': 'KitchenAid',
  'https://en.wikibooks.org/wiki/Cookbook:Caf%C3%A9_au_lait': 'Wikibooks',
  'https://www.sugarandsoul.co/breve-latte/': 'Sugar and Soul',
  'https://www.webstaurantstore.com/documents/pdf/caramel_latte___torani.pdf': 'Torani',
  'https://www.torani.com/recipes/torani-vanilla-latte': 'Torani',
  'https://www.starbucksathome.com/au/recipes/vanilla-latte': 'Starbucks at Home',
  'https://completehomebarista.com/recipes/iced-americano/': 'Complete Home Barista',
  'https://pactcoffee.com/brew-guides/coldbrew': 'Pact Coffee',
  'https://www.texanerin.com/iced-mocha-latte': 'Texanerin',
  'https://starbucksathome.com/gb/recipes/iced-mocha-recipe': 'Starbucks at Home',
  'https://www.wholelattelove.com/blogs/recipes/caramel-iced-latte': 'Whole Latte Love',
  'https://driftaway.coffee/french-press-coffee-ratio/': 'Driftaway Coffee',
  'https://store.driftaway.coffee/brew-guide-scaa-approved-drip-coffee-makers/': 'Driftaway Coffee',
  'https://counterculturecoffee.com/learn/brewing-guides/aeropress': 'Counter Culture Coffee',
  'https://www.stumptowncoffee.com/blogs/news/how-to-brew-in-a-moka-pot': 'Stumptown Coffee',
  'https://www.hario-europe.com/blogs/hario-community/an-introduction-to-brewing-with-siphons': 'Hario',
  'https://foodal.com/drinks-2/coffee/recipes-java/make-a-cafe-bombon/': 'Foodal',
  'https://foodal.com/recipe/cafe-cubano-coffee/print-recipe': 'Foodal',
  'https://athome.starbucks.com/recipe/cafe-cubano': 'Starbucks at Home',
  'https://www.foodrepublic.com/1736275/spain-coffee-bombon-sweetened-condensed-milk': 'Food Republic',
  'https://www.eataly.com/us_en/magazine/recipes/dessert-recipes/bicerin-recipe': 'Eataly',
  'https://www.nationalgeographic.com/travel/article/what-is-bicerin-turins-winter-drink-you-should-know': 'National Geographic',
  'https://tarasmulticulturaltable.com/einspanner-viennese-coffee/': 'Tara’s Multicultural Table',
  'https://combinegoodflavors.com/einspanner/': 'Combine Good Flavors',
  'https://iba-world.com/iba-cocktail/irish-coffee/': 'International Bartenders Association',
  'https://www.jamesonwhiskey.com/en-ie/our-world/origin-of-irish-coffee/': 'Jameson',
  'https://youngandfoodish.substack.com/p/the-greek-style-frappe': 'Young and Foodish',
  'https://www.foodnetwork.com/recipes/food-network-kitchen/cafe-de-olla-22117335': 'Food Network',
  'https://patijinich.com/cafe_de_olla/': 'Pati Jinich',
  'https://www.linsfood.com/arabic-qahwa-coffee/': 'LinsFood',
  [wiki('Ristretto')]: 'Wikipedia: Ristretto',
  [wiki('Lungo')]: 'Wikipedia: Lungo',
  [wiki('Caff%C3%A8_macchiato')]: 'Wikipedia: Caffè macchiato',
  [wiki('Espresso_con_panna')]: 'Wikipedia: Espresso con panna',
  [wiki('Long_black')]: 'Wikipedia: Long black',
  [wiki('Latte_macchiato')]: 'Wikipedia: Latte macchiato',
  [wiki('Caf%C3%A9_au_lait')]: 'Wikipedia: Café au lait',
  [wiki('Milk_coffee')]: 'Wikipedia: Milk coffee',
  [wiki('Torani')]: 'Wikipedia: Torani',
  [wiki('Cold_brew_coffee')]: 'Wikipedia: Cold brew coffee',
  [wiki('Affogato')]: 'Wikipedia: Affogato',
  [wiki('Dalgona_coffee')]: 'Wikipedia: Dalgona coffee',
  [wiki('French_press')]: 'Wikipedia: French press',
  [wiki('AeroPress')]: 'Wikipedia: AeroPress',
  [wiki('Moka_pot')]: 'Wikipedia: Moka pot',
  [wiki('Drip_coffee')]: 'Wikipedia: Drip coffee',
  [wiki('Vacuum_coffee_maker')]: 'Wikipedia: Vacuum coffee maker',
  [wiki('Turkish_coffee')]: 'Wikipedia: Turkish coffee',
  [wiki('Vietnamese_iced_coffee')]: 'Wikipedia: Vietnamese iced coffee',
  [wiki('Cuban_espresso')]: 'Wikipedia: Cuban espresso',
  [wiki('Gal%C3%A3o')]: 'Wikipedia: Galão',
  [wiki('Bicerin')]: 'Wikipedia: Bicerin',
  [wiki('Einsp%C3%A4nner')]: 'Wikipedia: Einspänner',
  [wiki('Irish_coffee')]: 'Wikipedia: Irish coffee',
  [wiki('Frapp%C3%A9_coffee')]: 'Wikipedia: Frappé coffee',
  [wiki('Caf%C3%A9_de_olla')]: 'Wikipedia: Café de olla',
  [wiki('Arabic_coffee')]: 'Wikipedia: Arabic coffee',
};

export interface Piece { text: string; amount?: boolean; /** Multiplied by the number of cups. */ per?: boolean; rule?: string }
/** Splits text at its {amounts} and [amounts], for showing the ones that change. */
export const pieces = (text: string): Piece[] => text.split(/(\{[^}]+\}|\[[^\]]+\])/).map((t, i) => {
  if (!(i % 2)) return { text: t };
  const [amount, rule] = t.slice(1, -1).split('|');
  return { text: amount, amount: true, per: t[0] === '{', rule };
});
