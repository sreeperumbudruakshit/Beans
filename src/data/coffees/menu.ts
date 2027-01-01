// The menu: which group each drink is in, and how strong it is. The amounts are in drinks.ts.
import { drinks } from './drinks';
import { kindOf } from './kinds';
import { traits } from '../brewmate/tastes';
import type { Drink } from '../types';

export interface Item { drink: Drink; group: GroupId; strength: 1 | 2 | 3 }
export type GroupId = 'espresso' | 'milk' | 'flavoured' | 'iced' | 'blended' | 'fruity' | 'brewed' | 'world' | 'alcohol';

export const groups: { id: GroupId; name: string; about: string }[] = [
  { id: 'espresso', name: 'Espresso', about: 'Hot water pushed through fine coffee under pressure. Small and strong.' },
  { id: 'milk', name: 'With milk', about: 'Espresso and steamed milk. How much milk and foam you add changes the name.' },
  { id: 'flavoured', name: 'Flavoured', about: 'Milky coffees with a syrup, a spice or chocolate in them.' },
  { id: 'iced', name: 'Iced', about: 'Poured over ice, or brewed cold from the start.' },
  { id: 'blended', name: 'Blended', about: 'Everything goes in the blender. Thick, cold and sweet.' },
  { id: 'fruity', name: 'Fruity and fizzy', about: 'Coffee with juice, zest or bubbles. Stranger than it sounds, and better.' },
  { id: 'brewed', name: 'Brewed', about: 'Water soaks or drips through the coffee with little or no pressure. Lighter and longer.' },
  { id: 'world', name: 'Around the world', about: 'How other places make theirs.' },
  { id: 'alcohol', name: 'With alcohol', about: 'For adults. Coffee with a spirit or a liqueur in it.' },
];

/** In the order they appear, with 1 for mild, 2 for medium and 3 for strong. */
const list: Record<GroupId, [id: string, strength: 1 | 2 | 3][]> = {
  espresso: [['espresso', 3], ['ristretto', 3], ['lungo', 3], ['macchiato', 3], ['con-panna', 3], ['americano', 2], ['long-black', 3], ['red-eye', 3], ['espresso-romano', 3], ['aerocano', 2]],
  milk: [['cappuccino', 2], ['latte', 1], ['flat-white', 2], ['magic', 3], ['cortado', 3], ['piccolo', 2], ['latte-macchiato', 1], ['cafe-au-lait', 1], ['breve', 2]],
  flavoured: [['mocha', 1], ['white-mocha', 1], ['mocaccino', 2], ['orange-mocha', 1], ['salted-mocha', 1], ['peppermint-mocha', 1], ['cherry-mocha', 1], ['raspberry-mocha', 1], ['mexican-mocha', 1], ['caramel-latte', 1], ['caramel-macchiato', 1], ['vanilla-latte', 1], ['hazelnut-latte', 1], ['pistachio-latte', 1], ['toffee-nut-latte', 1], ['cinnamon-latte', 1], ['pumpkin-spice-latte', 1], ['dirty-chai', 1], ['cafe-con-miel', 1], ['spanish-latte', 2], ['maple-macchiato', 2], ['chocolate-hazelnut-latte', 1], ['biscuit-latte', 1], ['peanut-butter-latte', 1], ['tiramisu-latte', 1], ['popcorn-latte', 1], ['lavender-latte', 1], ['rose-cardamom-latte', 1], ['saffron-latte', 1], ['eggnog-latte', 1]],
  iced: [['iced-latte', 2], ['iced-americano', 2], ['iced-coffee', 2], ['japanese-iced', 2], ['cold-brew', 3], ['nitro', 3], ['cold-brew-latte', 2], ['sweet-cream-cold-brew', 3], ['salted-caramel-cold-brew', 2], ['iced-flat-white', 2], ['iced-cappuccino', 2], ['dirty-coffee', 2], ['iced-mocha', 1], ['iced-white-mocha', 1], ['iced-caramel', 1], ['iced-caramel-macchiato', 1], ['iced-vanilla-latte', 1], ['iced-hazelnut-latte', 1], ['iced-spanish-latte', 2], ['brown-sugar-shaken', 2], ['dirty-matcha', 2], ['iced-honey-cinnamon-latte', 2], ['iced-coconut-latte', 1], ['iced-ube-latte', 1], ['iced-strawberry-latte', 1], ['iced-blueberry-latte', 1], ['iced-banana-latte', 2], ['iced-creme-brulee-latte', 1], ['pistachio-mocha', 1], ['black-sesame-latte', 1], ['einspanner-latte', 2], ['coffee-boba', 2], ['shakerato', 3], ['affogato', 2], ['dalgona', 1]],
  blended: [['cold-coffee', 1], ['cold-coffee-ice-cream', 1], ['mocha-frappe', 1], ['caramel-frappe', 1], ['coffee-smoothie', 1]],
  fruity: [['mont-blanc', 2], ['bumble', 2], ['orange-cold-brew', 2], ['espresso-tonic', 2], ['cold-brew-tonic', 2], ['coconut-water-coffee', 2], ['cranberry-coffee', 2], ['mazagran', 2], ['espresso-lemonade', 2], ['cold-brew-lemonade', 2], ['pineapple-coffee', 2], ['passion-fruit-coffee', 1], ['pomegranate-coffee', 1], ['cherry-cold-brew', 2], ['grapefruit-cold-brew', 3], ['peach-tonic', 2], ['espresso-ginger-beer', 2], ['mint-espresso-soda', 2], ['coffee-soda', 2], ['cloud-coffee', 1]],
  brewed: [['pour-over', 2], ['french-press', 2], ['aeropress', 2], ['moka-pot', 3], ['drip', 2], ['siphon', 2], ['cowboy-coffee', 2], ['scandinavian-egg-coffee', 1], ['butter-coffee', 2]],
  world: [['south-indian', 2], ['bellada-kaapi', 2], ['karupatti-kaapi', 1], ['black-jaggery-coffee', 1], ['chukku-kaapi', 1], ['iced-filter-coffee', 2], ['beaten-coffee', 1], ['vietnamese', 3], ['vietnamese-hot', 3], ['egg-coffee', 3], ['salt-coffee', 3], ['coconut-coffee', 2], ['vietnamese-latte', 1], ['yogurt-coffee', 1], ['avocado-coffee', 1], ['thai-iced-coffee', 2], ['oliang', 2], ['black-tie', 1], ['singapore-kopi', 3], ['kopi-tarik', 2], ['ipoh-white-coffee', 2], ['kopi-susu', 2], ['kopi-tubruk', 3], ['yuenyeung', 2], ['coffee-jelly', 2], ['turkish', 3], ['mirra', 3], ['qahwa', 1], ['nous-nous', 3], ['moroccan-spiced-coffee', 2], ['cafe-touba', 2], ['frappe', 2], ['freddo-espresso', 3], ['freddo-cappuccino', 2], ['marocchino', 3], ['caffe-leccese', 3], ['caffe-padovano', 3], ['coffee-granita', 2], ['melya', 3], ['bicerin', 2], ['einspanner', 3], ['wiener-melange', 2], ['eiskaffee', 2], ['cafe-con-leche', 2], ['cafe-bombon', 3], ['galao', 2], ['raf', 2], ['flat-red', 2], ['cafe-cubano', 3], ['cortadito', 3], ['cafezinho', 3], ['cafe-lagrima', 1], ['cafe-de-olla', 2], ['coffee-milk', 1]],
  alcohol: [['irish-coffee', 2], ['espresso-martini', 2], ['carajillo', 2], ['caffe-corretto', 3], ['barraquito', 2], ['spanish-coffee', 1], ['baileys-coffee', 2], ['amaretto-coffee', 2], ['calypso-coffee', 2], ['mexican-coffee', 2], ['espresso-margarita', 2], ['asiatico', 3], ['ponce-livornese', 3], ['pharisaer', 2], ['rudesheimer-kaffee', 2], ['cafe-brulot', 2]],
};
export const menu: Item[] = groups.flatMap(({ id: group }) => list[group].map(([id, strength]) => ({ group, strength, drink: drinks.find((d) => d.id === id)! })));

/** Anything with milk or cream in it, tinned milk, ice cream and white chocolate too. */
export const hasMilk = (d: Drink) => d.layers.some((l) => /condensed milk|irish cream|white chocolate/i.test(l.name) || (['milk', 'foam', 'cream', 'ice cream'].includes(kindOf(l)) && !/^(coconut|oat|almond)/i.test(l.name)) || l.ingredient === 'milk-tea');
/** Text for searching: small letters, no accents. */
export const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Other words people look for. These aren't shown anywhere. */
export const ALSO: Record<string, string> = {
  espresso: 'short black', americano: 'black coffee', cortado: 'gibraltar', drip: 'filter black coffee', 'pour-over': 'v60 hario chemex filter black coffee', 'french-press': 'cafetiere plunger press pot',
  'moka-pot': 'stovetop espresso bialetti percolator', siphon: 'syphon vacuum pot', turkish: 'greek coffee cezve ibrik', 'south-indian': 'filter kaapi madras kumbakonam', vietnamese: 'ca phe sua da phin',
  qahwa: 'gahwa', frappe: 'cold coffee', 'iced-latte': 'cold coffee', dalgona: 'whipped', 'cafe-cubano': 'cuban', 'cold-brew': 'black coffee',
  'cold-coffee': 'indian milkshake shake', 'cold-coffee-ice-cream': 'indian milkshake shake', 'mocha-frappe': 'frappuccino java chip chocolate', 'caramel-frappe': 'frappuccino', 'iced-coffee': 'black coffee',
  'japanese-iced': 'flash brew black coffee v60', 'dirty-coffee': 'dirty latte', 'brown-sugar-shaken': 'oatmilk', 'iced-filter-coffee': 'cold kaapi', 'cold-brew-latte': 'milk', 'mont-blanc': 'montblanc orange',
  bumble: 'bumblebee orange juice', 'cranberry-coffee': 'americano', shakerato: 'shaken', 'pumpkin-spice-latte': 'psl', 'cafe-con-miel': 'cafe miel honey latte', 'white-mocha': 'white mocha', mocaccino: 'mochaccino',
  'cinnamon-latte': 'cinnamon dolce', 'toffee-nut-latte': 'christmas', 'dirty-chai': 'masala chai tea latte', 'dirty-matcha': 'matcha latte green tea', 'beaten-coffee': 'phenti hui whipped indian cappuccino',
  'bellada-kaapi': 'jaggery filter coffee kannada', 'egg-coffee': 'ca phe trung', 'salt-coffee': 'ca phe muoi', 'coconut-coffee': 'ca phe cot dua', 'vietnamese-hot': 'ca phe sua nong phin',
  yuenyeung: 'yuanyang coffee tea', 'singapore-kopi': 'nanyang', 'thai-iced-coffee': 'oliang oleang', 'kopi-susu': 'es kopi palm sugar', 'freddo-espresso': 'fredo', 'freddo-cappuccino': 'fredo',
  'wiener-melange': 'viennese', eiskaffee: 'german ice cream coffee', raf: 'raf coffee russian', cortadito: 'cuban', cafezinho: 'brazilian', carajillo: '43', 'espresso-martini': 'cocktail vodka espresso',
  'caffe-corretto': 'sambuca brandy', barraquito: 'canary islands zaperoco', 'spanish-coffee': 'cocktail', 'baileys-coffee': 'irish cream bailey',
  'iced-strawberry-latte': 'pink fruit korean', 'iced-ube-latte': 'purple yam filipino', 'iced-banana-latte': 'banana bread oatmilk', 'black-sesame-latte': 'heugimja', 'pistachio-mocha': 'dubai chocolate kunafa knafeh',
  'einspanner-latte': 'cream latte korean ainspanner', 'coffee-boba': 'bubble tea tapioca', 'coffee-smoothie': 'breakfast shake oats almond', 'iced-creme-brulee-latte': 'burnt sugar caramel', 'iced-coconut-latte': 'coconutmilk dairy free',
  'espresso-lemonade': 'lemon coffee', mazagran: 'masagran portuguese lemon coffee', 'cold-brew-lemonade': 'lemon coffee', 'espresso-ginger-beer': 'mule moscow', 'mint-espresso-soda': 'mojito sparkling', 'coffee-soda': 'sparkling fizzy cola', 'peach-tonic': 'basil', 'cloud-coffee': 'coconut cloud tiktok',
  aerocano: 'iced americano foam steamed', magic: 'melbourne australian ristretto flat white', 'salted-mocha': 'salt', 'peppermint-mocha': 'christmas candy cane mint', 'cherry-mocha': 'black forest', 'mexican-mocha': 'chilli cayenne spicy hot chocolate',
  'chocolate-hazelnut-latte': 'nutella gianduja', 'biscuit-latte': 'biscoff speculoos lotus cookie butter', 'peanut-butter-latte': 'pb reese', 'maple-macchiato': 'oatmilk autumn', 'lavender-latte': 'flower floral', 'rose-cardamom-latte': 'flower floral elaichi', 'saffron-latte': 'kesar', 'eggnog-latte': 'christmas egg nog', 'popcorn-latte': 'korean',
  'karupatti-kaapi': 'palm jaggery filter coffee tamil', 'black-jaggery-coffee': 'bella kattan kaapi ginger sukku', 'chukku-kaapi': 'sukku coffee dry ginger kerala', 'vietnamese-latte': 'bac xiu bac siu', 'yogurt-coffee': 'ca phe sua chua yoghurt curd', 'avocado-coffee': 'ca phe bo es alpukat',
  'ipoh-white-coffee': 'malaysian kopi', 'kopi-tubruk': 'javanese bali indonesian mud', oliang: 'oleang olieng thai black coffee', 'black-tie': 'thai tea', 'coffee-jelly': 'japanese jello dessert', mirra: 'mirra murra bitter arabic turkish urfa', 'nous-nous': 'noss noss moroccan half', 'moroccan-spiced-coffee': 'ras el hanout', 'cafe-touba': 'senegal djar selim',
  'caffe-leccese': 'salento iced almond latte di mandorla', 'caffe-padovano': 'pedrocchi mint', 'coffee-granita': 'sicilian ice dessert', 'flat-red': 'ukrainian juice', 'scandinavian-egg-coffee': 'swedish norwegian church', 'cafe-lagrima': 'argentinian tear', 'coffee-milk': 'autocrat rhode island syrup', 'cowboy-coffee': 'camping campfire boiled', 'butter-coffee': 'bulletproof keto mct',
  asiatico: 'cartagena', 'cafe-brulot': 'new orleans diabolique', 'calypso-coffee': 'tia maria jamaican', pharisaer: 'pharisee pharisaeer german rum', 'rudesheimer-kaffee': 'ruedesheimer german brandy asbach', 'amaretto-coffee': 'italian coffee almond', 'mexican-coffee': 'kahlua', 'ponce-livornese': 'punch tuscan', 'espresso-margarita': 'cocktail tequila',
};
/** What it's like, as words to search for. They come from the drink itself, so "sweet" doesn't find a ristretto because its line says "sweeter". */
const LIKE = /\b(sweet(er|est|ened)?|strong(er|est)?|mild(er|est)?|hot|cold|iced|milky)\b/gi;
const feel = (d: Drink) => [d.hot ? 'hot warm' : 'iced cold', ['mild', 'mild', 'medium', 'strong'][menu.find((m) => m.drink === d)?.strength ?? 0], traits[d.id]?.[0] === 2 ? 'sweet' : '', hasMilk(d) ? 'milk milky' : 'black'];
/** Everything a search can find a drink by. */
export const findable = (d: Drink) => plain([d.name, [d.tagline, ...d.layers.map((l) => l.name)].join(' ').replace(LIKE, ''), ...feel(d), ...(d.topping ?? []).map((t) => t.name), d.layers.some((l) => /chocolate/i.test(l.name)) ? 'cocoa' : '', /mocha/i.test(d.name) ? 'moca' : '', ALSO[d.id] ?? ''].join(' '));
export const size = (d: Drink) => Math.round(d.layers.reduce((sum, l) => sum + (l.rises ? 0 : l.ml), 0));
