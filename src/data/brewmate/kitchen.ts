// What can be made with what someone has. Water, a hob, salt, pepper, a strainer and a jar to shake in are taken for granted.
// Things that only go on top, like a pinch of cocoa, don't count: nobody should miss a coffee because of those.
import { menu, type Item } from '../coffees/menu';

export interface Thing { id: string; name: string; /** How it reads after "Get" or "With". */ as: string }
/** Most are simply called what they are. */
const t = (id: string, name: string, as = name.toLowerCase()): Thing => ({ id, name, as });
/** `shut` shelves start closed, because most people have little on them. */
export const shelves: { id: string; name: string; shut?: boolean; things: Thing[] }[] = [
  {
    id: 'brew', name: 'To brew with', things: [
      t('machine', 'Espresso machine', 'an espresso machine'), t('moka', 'Moka pot', 'a moka pot'), t('press', 'French press', 'a French press'), t('cone', 'Pour-over cone', 'a pour-over cone'), t('drip', 'Filter machine', 'a filter machine'), t('aeropress', 'AeroPress', 'an AeroPress'),
      t('indian', 'South Indian filter', 'a South Indian filter'), t('phin', 'Vietnamese phin', 'a Vietnamese phin'), t('cezve', 'Turkish coffee pot', 'a Turkish coffee pot'), t('siphon', 'Siphon', 'a siphon'), t('blender', 'Blender', 'a blender'), t('whipper', 'Cream dispenser', 'a cream dispenser'),
    ],
  },
  { id: 'coffee', name: 'Coffee', things: [t('beans', 'Beans or ground coffee', 'ground coffee'), t('instant', 'Instant coffee')] },
  {
    id: 'basics', name: 'In the kitchen', things: [
      t('milk', 'Milk'), t('ice', 'Ice'), t('sugar', 'Sugar'), t('cream', 'Cream'), t('chocolate', 'Chocolate or cocoa'), t('honey', 'Honey'), t('vanilla', 'Vanilla syrup or sugar'), t('caramel', 'Caramel sauce or syrup'), t('condensed', 'Condensed milk'), t('icecream', 'Vanilla ice cream'),
      t('cinnamon', 'Cinnamon'), t('cardamom', 'Cardamom'), t('ginger', 'Dry ginger'), t('jaggery', 'Jaggery or palm sugar'), t('lemon', 'Lemon'), t('egg', 'Eggs'), t('oatmilk', 'Oat milk'),
    ],
  },
  {
    id: 'sweet', name: 'Syrups, nuts and spices', shut: true, things: [
      t('maple', 'Maple syrup'), t('hazelnut', 'Hazelnut syrup'), t('hazelspread', 'Chocolate hazelnut spread'), t('pistachio', 'Pistachio syrup or sauce'), t('peanut', 'Peanut butter'), t('almond', 'Almond syrup'), t('toffeenut', 'Toffee nut syrup'), t('biscuit', 'Speculoos biscuit spread'), t('popcorn', 'Popcorn syrup'), t('sesame', 'Black sesame'),
      t('mint', 'Mint, fresh or syrup', 'mint'), t('lavender', 'Lavender'), t('rose', 'Rose petals'), t('nutmeg', 'Nutmeg'), t('saffron', 'Saffron'), t('chilli', 'Chilli powder'), t('cloves', 'Cloves and star anise'), t('cumin', 'Cumin and coriander'), t('pumpkin', 'Pumpkin purée and spice'), t('selim', 'Selim pepper'), t('agave', 'Agave syrup'),
    ],
  },
  {
    id: 'creamy', name: 'Other milks and creamy things', shut: true, things: [
      t('evaporated', 'Evaporated milk'), t('coconutmilk', 'Coconut milk'), t('almondmilk', 'Almond milk'), t('whitechocolate', 'White chocolate'), t('mascarpone', 'Mascarpone'), t('yogurt', 'Plain yogurt'), t('butter', 'Butter and coconut oil'), t('eggnog', 'Eggnog'), t('gelatine', 'Gelatine'), t('pearls', 'Tapioca pearls'), t('oats', 'Oats'), t('almondbutter', 'Almond butter'),
    ],
  },
  {
    id: 'fruit', name: 'Fruit, tea and fizz', shut: true, things: [
      t('orange', 'Orange'), t('lime', 'Lime'), t('grapefruit', 'Grapefruit'), t('banana', 'Banana'), t('avocado', 'Avocado'), t('strawberry', 'Strawberries or syrup'), t('blueberry', 'Blueberries or syrup'), t('raspberry', 'Raspberry syrup'), t('cherry', 'Cherry syrup or juice'), t('peach', 'Peach syrup or juice'), t('passionfruit', 'Passion fruit'),
      t('pineapple', 'Pineapple juice'), t('cranberry', 'Cranberry juice'), t('pomegranate', 'Pomegranate juice'), t('coconutsyrup', 'Coconut syrup'), t('ube', 'Ube extract'), t('basil', 'Basil'), t('tulsi', 'Holy basil'), t('tea', 'Black tea'), t('chai', 'Masala chai'), t('thaitea', 'Thai tea mix', 'Thai tea mix'), t('matcha', 'Matcha'),
      t('tonic', 'Tonic water'), t('soda', 'Soda water'), t('gingerbeer', 'Ginger beer'), t('lemonade', 'Lemonade'), t('lemonlime', 'Lemon-lime soda'), t('coconutwater', 'Coconut water'),
    ],
  },
  { id: 'special', name: 'Special coffee powders', shut: true, things: [t('kopi', 'Singapore kopi', 'Singapore kopi'), t('ipoh', 'Ipoh white coffee', 'Ipoh white coffee'), t('oliang', 'Thai coffee mix (oliang)', 'Thai coffee mix')] },
  {
    id: 'spirits', name: 'Spirits, for adults', shut: true, things: [
      t('whiskey', 'Irish whiskey', 'Irish whiskey'), t('irishcream', 'Irish cream', 'Irish cream'), t('coffeeliqueur', 'Coffee liqueur'), t('orangeliqueur', 'Orange liqueur'), t('chocolateliqueur', 'Chocolate liqueur'), t('amaretto', 'Amaretto'), t('licor43', 'Licor 43', 'Licor 43'), t('rum', 'Rum'), t('vodka', 'Vodka'), t('tequila', 'Tequila'), t('brandy', 'Brandy'), t('grappa', 'Grappa'),
    ],
  },
];
export const things = shelves.flatMap((s) => s.things);
export const thing = (id: string) => things.find((t) => t.id === id)!;

/** Any one of these will do. The first is what the recipe uses. */
type Need = string | string[];
/** Moka coffee is strong enough to stand in for espresso once milk, ice or water is added, but it has no crema. */
const SHOT = ['machine', 'moka'], BREWED = ['drip', 'cone', 'press', 'aeropress'], ANY = [...BREWED, ...SHOT];
const WITH = (...more: Need[]): Need[] => ['beans', SHOT, ...more], BLACK = (...more: Need[]): Need[] => ['beans', ANY, ...more], COLD = (...more: Need[]): Need[] => ['beans', 'ice', ...more];
export const needs: Record<string, Need[]> = {
  // Espresso
  espresso: ['beans', 'machine'], ristretto: ['beans', 'machine'], lungo: ['beans', 'machine'], 'long-black': ['beans', 'machine'], macchiato: WITH('milk'), 'con-panna': WITH('cream'), americano: WITH(), 'red-eye': WITH(BREWED), 'espresso-romano': ['beans', 'machine', 'lemon'], aerocano: ['beans', 'machine', 'ice'],
  // With milk
  cappuccino: WITH('milk'), latte: WITH('milk'), 'flat-white': WITH('milk'), cortado: WITH('milk'), piccolo: WITH('milk'), 'latte-macchiato': WITH('milk'), 'cafe-au-lait': ['beans', BREWED, 'milk'], breve: WITH('milk', 'cream'), magic: WITH('milk'),
  // Flavoured
  mocha: WITH('milk', 'chocolate'), 'caramel-latte': WITH('milk', 'caramel'), 'vanilla-latte': WITH('milk', 'vanilla'), 'white-mocha': WITH('milk', 'whitechocolate', 'cream'), mocaccino: WITH('milk', 'chocolate'), 'orange-mocha': WITH('milk', 'chocolate', 'orange', 'cream'), 'salted-mocha': WITH('milk', 'chocolate', 'caramel'),
  'peppermint-mocha': WITH('milk', 'chocolate', 'mint', 'cream'), 'cherry-mocha': WITH('milk', 'chocolate', 'cherry'), 'raspberry-mocha': WITH('milk', 'chocolate', 'raspberry'), 'mexican-mocha': WITH('milk', 'chocolate', 'cinnamon', 'nutmeg', 'chilli'), 'caramel-macchiato': WITH('milk', 'vanilla', 'caramel'),
  'hazelnut-latte': WITH('milk', 'hazelnut'), 'pistachio-latte': WITH('milk', 'pistachio'), 'toffee-nut-latte': WITH('milk', 'toffeenut', 'cream'), 'cinnamon-latte': WITH('milk', 'cinnamon', 'sugar'), 'pumpkin-spice-latte': WITH('milk', 'pumpkin', 'maple'), 'dirty-chai': WITH('milk', 'chai', 'sugar'), 'cafe-con-miel': WITH('milk', 'honey', 'cinnamon'),
  'spanish-latte': WITH('milk', 'condensed'), 'maple-macchiato': WITH('oatmilk', 'maple', 'cinnamon'), 'chocolate-hazelnut-latte': WITH('milk', 'hazelspread'), 'biscuit-latte': WITH('almondmilk', 'biscuit'), 'peanut-butter-latte': BLACK('milk', 'maple', 'peanut', 'blender'), 'tiramisu-latte': WITH('milk', 'vanilla', 'chocolate', 'mascarpone', 'cream'),
  'popcorn-latte': WITH('milk', 'popcorn'), 'lavender-latte': WITH('milk', 'lavender', 'sugar'), 'rose-cardamom-latte': WITH('milk', 'rose', 'cardamom', 'honey'), 'saffron-latte': WITH('milk', 'saffron', 'cinnamon', 'cardamom', 'vanilla', 'ginger', 'sugar', 'cream'), 'eggnog-latte': WITH('milk', 'eggnog', 'vanilla'),
  // Iced
  'iced-latte': WITH('milk', 'ice'), 'iced-americano': WITH('ice'), 'cold-brew': COLD(), nitro: ['beans', 'whipper'], 'iced-mocha': WITH('milk', 'chocolate', 'ice'), 'iced-caramel': WITH('milk', 'caramel', 'ice'), 'iced-coffee': BLACK('ice'), 'japanese-iced': ['beans', 'cone', 'ice'], 'cold-brew-latte': COLD('milk'),
  'sweet-cream-cold-brew': COLD('cream', 'vanilla'), 'salted-caramel-cold-brew': COLD('caramel', 'cream', 'milk'), 'iced-flat-white': WITH('milk', 'ice'), 'iced-cappuccino': WITH('milk', 'ice', 'sugar'), 'dirty-coffee': WITH('milk'), 'iced-white-mocha': WITH('milk', 'whitechocolate', 'ice'), 'iced-caramel-macchiato': WITH('milk', 'vanilla', 'caramel', 'ice'),
  'iced-vanilla-latte': WITH('milk', 'vanilla', 'ice'), 'iced-hazelnut-latte': WITH('milk', 'hazelnut', 'ice'), 'iced-spanish-latte': WITH('milk', 'condensed', 'ice'), 'brown-sugar-shaken': WITH('oatmilk', 'sugar', 'cinnamon', 'ice'), 'dirty-matcha': WITH('milk', 'matcha', 'ice'), 'iced-honey-cinnamon-latte': WITH('milk', 'honey', 'cinnamon', 'ice'),
  'iced-coconut-latte': WITH('coconutmilk', 'ice'), 'iced-ube-latte': WITH('coconutmilk', 'coconutsyrup', 'ube', 'ice'), 'iced-strawberry-latte': WITH('milk', 'strawberry', 'ice'), 'iced-blueberry-latte': WITH('milk', 'blueberry', 'ice'), 'iced-banana-latte': WITH('oatmilk', 'banana', 'sugar', 'cinnamon', 'ice'),
  'iced-creme-brulee-latte': WITH('milk', 'vanilla', 'caramel', 'cream', 'sugar', 'ice'), 'pistachio-mocha': WITH('milk', 'chocolate', 'pistachio', 'cream', 'ice'), 'black-sesame-latte': WITH('milk', 'sesame', 'cream', 'sugar', 'ice'), 'einspanner-latte': WITH('milk', 'cream', 'sugar', 'ice'), 'coffee-boba': COLD('milk', 'pearls', 'sugar'),
  // Blended
  dalgona: ['instant', 'sugar', 'milk', 'ice'], 'cold-coffee': ['instant', 'sugar', 'milk', 'ice', 'blender'], 'cold-coffee-ice-cream': ['instant', 'sugar', 'milk', 'icecream', 'blender'], 'mocha-frappe': ['instant', 'chocolate', 'sugar', 'milk', 'ice', 'cream', 'blender'], 'caramel-frappe': BLACK('milk', 'condensed', 'caramel', 'ice', 'blender'),
  'coffee-smoothie': BLACK('milk', 'banana', 'oats', 'almondbutter', 'honey', 'ice', 'blender'),
  // Fruity and fizzy
  'espresso-tonic': WITH('tonic', 'ice'), 'mont-blanc': COLD('cream', 'orange', 'sugar'), bumble: WITH('orange', 'caramel', 'ice'), 'orange-cold-brew': COLD('orange', 'vanilla'), 'cold-brew-tonic': COLD('tonic'), 'coconut-water-coffee': WITH('coconutwater', 'ice'), 'cranberry-coffee': WITH('cranberry', 'ice'), mazagran: BLACK('honey', 'lemon', 'ice'),
  'espresso-lemonade': WITH('lemonade', 'ice'), 'cold-brew-lemonade': COLD('soda', 'lemonade'), 'pineapple-coffee': WITH('pineapple', 'ice'), 'passion-fruit-coffee': WITH('milk', 'passionfruit', 'sugar', 'ice'), 'pomegranate-coffee': BLACK('pomegranate', 'vanilla', 'lemonlime', 'ice'), 'cherry-cold-brew': COLD('cherry', 'tonic'),
  'grapefruit-cold-brew': COLD('grapefruit', 'basil', 'sugar', 'tonic'), 'peach-tonic': WITH('peach', 'sugar', 'tonic', 'basil', 'ice'), 'espresso-ginger-beer': WITH('gingerbeer', 'lime', 'ice'), 'mint-espresso-soda': WITH('mint', 'sugar', 'soda', 'ice'), 'coffee-soda': BLACK(['maple', 'sugar'], 'soda', 'ice'), 'cloud-coffee': WITH('coconutwater', 'cream', 'agave', 'ice'),
  // Brewed
  'pour-over': ['beans', 'cone'], 'french-press': ['beans', 'press'], aeropress: ['beans', 'aeropress'], 'moka-pot': ['beans', 'moka'], drip: ['beans', 'drip'], siphon: ['beans', 'siphon'], 'cowboy-coffee': ['beans'], 'scandinavian-egg-coffee': ['beans', 'egg'], 'butter-coffee': BLACK('butter', 'blender'),
  // Around the world
  'south-indian': ['beans', 'indian', 'milk', 'sugar'], 'bellada-kaapi': ['beans', 'indian', 'milk', 'jaggery'], 'karupatti-kaapi': ['beans', 'milk', 'jaggery', 'ginger', 'cumin'], 'black-jaggery-coffee': ['beans', 'indian', 'jaggery', 'ginger'], 'chukku-kaapi': ['instant', 'jaggery', 'ginger', 'cumin', 'cardamom', 'tulsi'],
  'iced-filter-coffee': ['beans', 'indian', 'milk', 'sugar', 'ice'], 'beaten-coffee': ['instant', 'sugar', 'milk'],
  vietnamese: ['beans', 'phin', 'condensed', 'ice'], 'vietnamese-hot': ['beans', 'phin', 'condensed'], 'egg-coffee': ['beans', 'phin', 'egg', 'condensed', 'sugar'], 'salt-coffee': ['beans', 'phin', 'condensed', 'cream'], 'coconut-coffee': ['beans', 'phin', 'coconutmilk', 'condensed', 'ice', 'blender'],
  'vietnamese-latte': ['beans', 'phin', 'condensed', 'milk', 'ice'], 'yogurt-coffee': ['beans', 'phin', 'yogurt', 'condensed', 'ice'], 'avocado-coffee': ['beans', ['phin', 'moka'], 'avocado', 'condensed', 'milk', 'ice', 'blender'],
  'thai-iced-coffee': [['oliang', 'beans'], 'condensed', 'evaporated', 'ice'], oliang: ['oliang', 'sugar', 'ice'], 'black-tie': WITH('thaitea', 'sugar', 'condensed', 'cream', 'ice'), 'singapore-kopi': ['kopi', 'condensed'], 'kopi-tarik': ['instant', 'condensed', 'evaporated'], 'ipoh-white-coffee': ['ipoh', 'condensed'],
  'kopi-susu': WITH('jaggery', 'milk', 'ice'), 'kopi-tubruk': ['beans'], yuenyeung: BLACK('tea', 'evaporated'), 'coffee-jelly': BLACK('sugar', 'gelatine', 'cream'),
  turkish: ['beans', 'cezve'], mirra: ['beans', 'cardamom'], qahwa: ['beans', 'cardamom'], 'nous-nous': WITH('milk'), 'moroccan-spiced-coffee': ['beans', BREWED, 'cinnamon', 'ginger', 'nutmeg', 'cardamom', 'cloves'], 'cafe-touba': ['beans', 'selim'],
  frappe: ['instant', 'ice'], 'freddo-espresso': WITH('ice'), 'freddo-cappuccino': WITH('milk', 'ice'), marocchino: WITH('chocolate', 'milk'), 'caffe-leccese': WITH('almond', 'ice'), 'caffe-padovano': WITH('cream', 'milk', 'mint'), 'coffee-granita': BLACK('sugar', 'cream'), melya: WITH('chocolate', 'honey'), bicerin: WITH('chocolate', 'milk', 'cream'), affogato: WITH('icecream'), shakerato: WITH('sugar', 'ice'),
  einspanner: WITH('cream'), 'wiener-melange': BLACK('milk'), eiskaffee: BLACK('icecream', 'cream'), 'cafe-con-leche': BLACK('milk'), 'cafe-bombon': WITH('condensed'), galao: WITH('milk'), raf: WITH('cream', 'vanilla'), 'flat-red': ['beans', 'machine', 'orange', 'pomegranate'],
  'cafe-cubano': WITH('sugar'), cortadito: WITH('sugar', 'milk'), cafezinho: ['beans', 'sugar'], 'cafe-lagrima': WITH('milk'), 'cafe-de-olla': ['beans', 'cinnamon', 'sugar'], 'coffee-milk': BLACK('sugar', 'milk'),
  // With alcohol
  'irish-coffee': BLACK('whiskey', 'sugar', 'cream'), 'espresso-martini': WITH('vodka', 'coffeeliqueur', 'sugar', 'ice'), carajillo: WITH('licor43', 'ice'), 'caffe-corretto': WITH('grappa'), barraquito: WITH('condensed', 'licor43', 'milk', 'cinnamon', 'lemon'), 'spanish-coffee': BLACK('coffeeliqueur', 'rum', 'orangeliqueur', 'cream'),
  'baileys-coffee': BLACK('irishcream', 'cream'), 'amaretto-coffee': BLACK('amaretto', 'cream'), 'calypso-coffee': BLACK('rum', 'coffeeliqueur', 'chocolateliqueur', 'cream'), 'mexican-coffee': BLACK('tequila', 'orangeliqueur', 'coffeeliqueur', 'vanilla', 'cream'), 'espresso-margarita': WITH('tequila', 'orangeliqueur', 'coffeeliqueur', 'ice'),
  asiatico: WITH('condensed', 'brandy', 'licor43', 'cinnamon', 'lemon'), 'ponce-livornese': WITH('rum', 'sugar', 'lemon'), pharisaer: BLACK('rum', 'sugar', 'cream'), 'rudesheimer-kaffee': BLACK('brandy', 'sugar', 'cream', 'vanilla', 'chocolate'), 'cafe-brulot': BLACK('orangeliqueur', 'brandy', 'cloves', 'cinnamon', 'sugar', 'orange', 'lemon'),
};
/** In or on it, but it can be left out. Only used to keep it away from someone who can't have it. */
export const extras: Record<string, string[]> = {
  'pistachio-latte': ['wheat'], 'biscuit-latte': ['wheat'], 'pistachio-mocha': ['wheat'], 'iced-banana-latte': ['wheat'], 'maple-macchiato': ['wheat'], 'brown-sugar-shaken': ['wheat'], 'coffee-smoothie': ['wheat'], eiskaffee: ['egg', 'soy'], 'calypso-coffee': ['soy'], 'avocado-coffee': ['soy'], oliang: ['wheat', 'sesame', 'soy'], 'thai-iced-coffee': ['wheat', 'sesame', 'soy'], 'ipoh-white-coffee': ['wheat'], 'singapore-kopi': ['wheat'], 'eggnog-latte': ['egg'], affogato: ['egg'], 'cold-coffee-ice-cream': ['egg'], 'espresso-lemonade': ['mint', 'lemon'], 'cold-brew-tonic': ['lime'], 'mont-blanc': ['nutmeg'], 'cherry-cold-brew': ['cherry'],
};
/** Everything that's in a coffee, without what it's brewed with. */
export const inside = (id: string) => new Set([...needs[id].flat(), ...(extras[id] ?? [])]);

const met = (need: Need, own: Set<string>) => (typeof need === 'string' ? own.has(need) : need.some((n) => own.has(n)));
export const can = (id: string, own: Set<string>) => needs[id].every((n) => met(n, own));
/** Said when it works, but not quite like the recipe. */
export function instead(id: string, own: Set<string>) {
  return needs[id].includes(SHOT) && !own.has('machine') && own.has('moka') ? 'Moka coffee instead of espresso' : undefined;
}
export interface Shopping { thing: Thing; items: Item[] }
/** What can be made now, and what one more thing would add, the most useful thing first. */
export function cook(own: Set<string>): { now: Item[]; next: Shopping[] } {
  const now = menu.filter((m) => can(m.drink.id, own));
  const next = things.filter((t) => !own.has(t.id)).map((t) => { const more = new Set(own).add(t.id); return { thing: t, items: menu.filter((m) => !can(m.drink.id, own) && can(m.drink.id, more)) }; }).filter((s) => s.items.length);
  return { now, next: next.sort((a, b) => b.items.length - a.items.length) };
}

export const KEY = 'beans-kitchen';
/** Most people looking for a coffee recipe have coffee, milk, sugar and ice. The rest is theirs to tick. */
export const START = ['beans', 'milk', 'sugar', 'ice'];
/** What this browser remembers. Anything that isn't on the shelves any more is ignored. */
export function owned(saved: string | null): Set<string> {
  try { const list = JSON.parse(saved ?? 'null') as unknown; if (Array.isArray(list)) return new Set(list.filter((id) => things.some((t) => t.id === id))); } catch { /* damaged */ }
  return new Set(START);
}
