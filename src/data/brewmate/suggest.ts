// Suggesting a coffee from what someone taps or types. Fixed rules: it knows coffee words, not every sentence.
import { can, inside, needs, things } from './kitchen';
import { ALSO, hasMilk, menu, plain, type Item } from '../coffees/menu';
import { mistakes, sound, split } from '../search';
import { moments, places, traits, type Like } from './tastes';

export type { Like };
export interface Wants {
  heat?: 'hot' | 'iced';
  milk?: 'milk' | 'black';
  strength?: ('mild' | 'medium' | 'strong')[];
  sweet?: 'sweet' | 'plain';
  likes: Like[];
  avoid: Like[];
  /** Things that should be in it, or must not be. These are the names in `stuff`. */
  has: string[];
  without: string[];
  /** One of the places in tastes.ts. */
  from?: string;
  /** One of the moments in tastes.ts: easy, for guests, pretty, famous or unusual. */
  moment?: string;
  /** For a child, so it’s kept mild and comes with a warning. */
  child?: boolean;
  /** Any number. It shuffles the unusual ones, so it isn’t the same coffee every time. */
  seed?: number;
  /** No dairy at all, but oat milk is fine. Vegan leaves out eggs, honey and gelatine too. */
  dairyFree?: boolean;
  vegan?: boolean;
  allergy?: boolean;
  /** The only thing they can brew with. */
  tool?: string;
  noMachine?: boolean;
  alcohol?: boolean;
  decaf?: boolean;
  /** "Like a mocha": the id of a coffee to stay close to. */
  same?: string;
  /** Words that are only in some coffees' names or nicknames, like "kopi" or "christmas". */
  hints: string[];
  /** Things people ask for that no coffee here has. */
  missing: string[];
}
export const STRENGTH = ['', 'mild', 'medium', 'strong'] as const;
export const likesOf = (id: string) => traits[id][1].split(' ') as Like[];
export const sweetness = (id: string) => traits[id][0];
const milky = (m: Item) => hasMilk(m.drink);
/** "Oat milk", if that's the milk in it and there's no dairy. */
export const plantMilk = (m: Item) => (milky(m) ? undefined : m.drink.layers.map((l) => /^(oat|almond|coconut) milk/i.exec(l.name)?.[0]).find(Boolean));
/** When two fit equally well, the better known one comes first. */
const FAMOUS = ['latte', 'cappuccino', 'iced-latte', 'flat-white', 'americano', 'mocha', 'espresso', 'cold-brew', 'iced-americano', 'pour-over', 'french-press', 'iced-caramel', 'cortado', 'iced-mocha', 'vanilla-latte', 'drip', 'macchiato', 'caramel-latte', 'cold-coffee', 'iced-coffee', 'south-indian', 'hazelnut-latte', 'iced-vanilla-latte', 'spanish-latte', 'caramel-macchiato', 'iced-caramel-macchiato', 'white-mocha', 'pumpkin-spice-latte', 'affogato', 'espresso-tonic', 'vietnamese', 'turkish', 'dalgona', 'iced-spanish-latte', 'mocha-frappe', 'caramel-frappe', 'irish-coffee', 'espresso-martini', 'pistachio-latte', 'dirty-chai', 'iced-strawberry-latte', 'cold-brew-latte', 'iced-hazelnut-latte', 'cafe-de-olla'];
/** 0 for the best known, and 1 for the rest. */
export const fame = (id: string) => { const at = FAMOUS.indexOf(id); return at < 0 ? 1 : at / (FAMOUS.length + 1); };

// ---------- understanding what was typed ----------
type Say = [field: 'heat' | 'moment' | 'child' | 'milk' | 'sweet' | 'strength' | 'like' | 'alcohol' | 'decaf' | 'has' | 'from' | 'diet', value: string];
const meanings: [string, Say[]][] = [
  ['hot warm warming cosy cozy winter steaming chilly rainy rain raining monsoon snow snowing blanket fireplace', [['heat', 'hot']]],
  ['iced ice cold chilled cool cooling refreshing refresh summer icy sweaty', [['heat', 'iced']]],
  ['milk milky', [['milk', 'milk']]], ['dairy lactose', [['milk', 'milk']]],
  ['black', [['milk', 'black']]],
  ['mild weak gentle beginner delicate soft', [['strength', 'mild']]],
  ['medium balanced normal', [['strength', 'medium']]],
  ['strong intense bold powerful strongest kick energy tired sleepy awake wake punchy exam exams study studying focus concentrate alert deadline driving workout gym', [['strength', 'strong']]],
  ['sweet sugary sugar sweetened syrupy', [['sweet', 'sweet']]],
  ['bitter', [['like', 'bitter']]],
  ['chocolate chocolatey chocolaty chocolates cocoa cacao choco', [['like', 'chocolate']]], ['caramel toffee butterscotch', [['like', 'caramel']]], ['vanilla', [['like', 'vanilla']]],
  ['creamy cream velvety silky', [['like', 'creamy']]], ['foamy foam frothy froth fluffy whipped', [['like', 'foamy']]], ['fizzy sparkling bubbly bubbles soda fizz', [['like', 'fizzy']]],
  ['spiced spicy spice spices', [['like', 'spiced']]], ['light bright clean crisp', [['like', 'light']]], ['fruity fruit fruits', [['like', 'fruity']]], ['nutty', [['like', 'nutty']]], ['floral flowery flower flowers', [['like', 'floral']]], ['tangy sour tart sharp', [['like', 'tangy']]], ['salty salted salt savoury savory', [['like', 'salty']]], ['smooth mellow', [['like', 'smooth']]],
  ['rich thick heavy full', [['like', 'rich']]], ['small short little tiny', [['like', 'small']]], ['big large long tall huge', [['like', 'big']]],
  ['dessert pudding treat indulgent', [['like', 'dessert'], ['sweet', 'sweet']]],
  ['alcohol alcoholic boozy booze cocktail cocktails liquor spirits', [['alcohol', 'yes']]],
  ['frozen slushy slush slushie frosty', [['has', 'blended'], ['heat', 'iced']]],
  // Black and without sugar is the one that’s nearly nothing but coffee.
  ['diet dieting healthy health diabetic diabetes', [['milk', 'black'], ['sweet', 'plain']]],
  ['kids kid child children toddler son daughter', [['child', 'yes']]],
  ['vegan', [['diet', 'vegan']]], ['allergy', [['diet', 'allergy']]],
  ['decaf decaffeinated caffeine sleep bedtime night evening', [['decaf', 'yes']]],
];
/** What someone can ask for by name, or ask to leave out: the words for it, where it's found on the kitchen list, and how to say it. */
interface Stuff { words: string; in: string; say?: string; /** Also kept away from someone who can't have it. */ risk?: string; spirit?: true }
export const stuff: Record<string, Stuff> = {
  nuts: { words: 'nut nuts', in: 'hazelnut hazelspread pistachio almond almondmilk almondbutter peanut toffeenut amaretto' }, hazelnut: { words: 'hazelnut hazelnuts nutella', in: 'hazelnut hazelspread' }, pistachio: { words: 'pistachio pistachios pista', in: 'pistachio' }, almond: { words: 'almond almonds badam', in: 'almond almondmilk amaretto', risk: 'almondbutter' }, peanut: { words: 'peanut peanuts', in: 'peanut', say: 'peanut butter' },
  sesame: { words: 'sesame', in: 'sesame' }, gluten: { words: 'gluten wheat', in: 'wheat' }, soya: { words: 'soy soya', in: 'soy', risk: 'oliang biscuit chocolate whitechocolate hazelspread' }, egg: { words: 'egg eggs eggy', in: 'egg' }, eggnog: { words: 'eggnog', in: 'eggnog' },
  honey: { words: 'honey', in: 'honey' }, maple: { words: 'maple', in: 'maple' }, jaggery: { words: 'jaggery gur vellam karupatti', in: 'jaggery', say: 'jaggery or palm sugar' }, condensed: { words: 'condensed milkmaid', in: 'condensed', say: 'condensed milk' }, icecream: { words: 'icecream', in: 'icecream', say: 'ice cream' }, biscuit: { words: 'biscuit biscuits cookie cookies biscoff lotus speculoos', in: 'biscuit' }, popcorn: { words: 'popcorn', in: 'popcorn' },
  cinnamon: { words: 'cinnamon dalchini', in: 'cinnamon' }, cardamom: { words: 'cardamom elaichi', in: 'cardamom' }, ginger: { words: 'ginger adrak', in: 'ginger gingerbeer' }, saffron: { words: 'saffron kesar', in: 'saffron' }, nutmeg: { words: 'nutmeg', in: 'nutmeg' }, chilli: { words: 'chilli chili cayenne', in: 'chilli' }, pumpkin: { words: 'pumpkin psl', in: 'pumpkin' }, mint: { words: 'mint minty peppermint', in: 'mint' }, rose: { words: 'rose roses', in: 'rose' }, lavender: { words: 'lavender', in: 'lavender' }, basil: { words: 'basil tulsi', in: 'basil tulsi' },
  coconut: { words: 'coconut coconutty', in: 'coconutmilk coconutwater coconutsyrup', risk: 'butter' }, coconutwater: { words: 'coconutwater', in: 'coconutwater', say: 'coconut water' }, oatmilk: { words: 'oatmilk oat', in: 'oatmilk', say: 'oat milk' }, almondmilk: { words: 'almondmilk', in: 'almondmilk', say: 'almond milk' }, plantmilk: { words: 'plantmilk soymilk soyamilk', in: 'oatmilk almondmilk coconutmilk', say: 'plant milk' }, cream: { words: '', in: 'cream', risk: 'icecream irishcream eggnog mascarpone' }, butter: { words: 'butter bulletproof keto', in: 'butter' }, yogurt: { words: 'yogurt yoghurt curd', in: 'yogurt' }, boba: { words: 'boba tapioca pearls', in: 'pearls', say: 'tapioca pearls' }, jelly: { words: 'jelly gelatine gelatin', in: 'gelatine', say: 'jelly' }, mascarpone: { words: 'mascarpone tiramisu', in: 'mascarpone' },
  tea: { words: 'tea', in: 'tea chai thaitea matcha' }, chai: { words: 'chai masala', in: 'chai', say: 'chai' }, matcha: { words: 'matcha', in: 'matcha' }, ube: { words: 'ube yam', in: 'ube' },
  berries: { words: 'berry berries', in: 'strawberry blueberry raspberry cranberry' }, strawberry: { words: 'strawberry strawberries', in: 'strawberry' }, blueberry: { words: 'blueberry blueberries', in: 'blueberry' }, raspberry: { words: 'raspberry raspberries', in: 'raspberry' }, cherry: { words: 'cherry cherries', in: 'cherry' }, cranberry: { words: 'cranberry cranberries', in: 'cranberry' }, citrus: { words: 'citrus citrusy zesty', in: 'orange lemon lime grapefruit lemonade lemonlime' }, orange: { words: 'orange oranges orangey', in: 'orange orangeliqueur' }, lemon: { words: 'lemon lemony lemons nimbu', in: 'lemon lemonade lemonlime' }, lime: { words: 'lime limes', in: 'lime lemonlime' }, grapefruit: { words: 'grapefruit', in: 'grapefruit' },
  banana: { words: 'banana bananas', in: 'banana' }, avocado: { words: 'avocado avocados', in: 'avocado' }, peach: { words: 'peach peaches peachy', in: 'peach' }, passionfruit: { words: 'passionfruit', in: 'passionfruit', say: 'passion fruit' }, pineapple: { words: 'pineapple', in: 'pineapple' }, pomegranate: { words: 'pomegranate pomegranates anar', in: 'pomegranate' }, tonic: { words: 'tonic', in: 'tonic', say: 'tonic water' }, gingerbeer: { words: 'gingerbeer', in: 'gingerbeer', say: 'ginger beer' }, lemonade: { words: 'lemonade', in: 'lemonade' },
  blended: { words: 'blended blender milkshake milkshakes shake smoothie smoothies', in: 'blender' },
  whiskey: { words: 'whiskey whisky bourbon', in: 'whiskey irishcream', spirit: true }, rum: { words: 'rum', in: 'rum', spirit: true }, vodka: { words: 'vodka', in: 'vodka', spirit: true }, tequila: { words: 'tequila', in: 'tequila', spirit: true }, brandy: { words: 'brandy cognac', in: 'brandy', spirit: true }, grappa: { words: 'grappa', in: 'grappa', spirit: true }, amaretto: { words: 'amaretto', in: 'amaretto', spirit: true }, irishcream: { words: 'baileys irishcream', in: 'irishcream', say: 'Irish cream', spirit: true }, kahlua: { words: 'kahlua', in: 'coffeeliqueur', say: 'coffee liqueur', spirit: true }, liqueur: { words: 'liqueur liqueurs', in: 'coffeeliqueur orangeliqueur chocolateliqueur irishcream licor43 amaretto', say: 'a liqueur', spirit: true },
};
/** The ones that make people ill, so they're never bent, and an answer without them says to read the label. */
export const RISKY = new Set(['nuts', 'hazelnut', 'pistachio', 'almond', 'peanut', 'sesame', 'gluten', 'soya', 'egg']);
export const sayStuff = (key: string) => stuff[key].say ?? key;
/** With `careful`, things that are only on top or might be in it count too. */
const isIn = (id: string, key: string, careful = false) => { const list = careful ? inside(id) : new Set(needs[id].flat()), { in: where, risk } = stuff[key]; return `${where} ${careful ? risk ?? '' : ''}`.trim().split(/\s+/).some((t) => list.has(t)); };
/** Things people ask for that aren't in anything here, so it can say so. */
const MISSING = new Set('apple mango melon watermelon lychee kiwi pear plum apricot guava papaya grape grapes fig dates marshmallow marshmallows oreo turmeric haldi hemp protein collagen gin wine beer champagne'.split(' '));

const dictionary = new Map<string, Say[]>([
  ...moments.flatMap((m) => m.words.split(' ').map((w) => [w, [['moment', m.id]]] as [string, Say[]])),
  ...meanings.flatMap(([list, says]) => list.split(' ').map((w) => [w, says] as [string, Say[]])),
  ...Object.entries(stuff).flatMap(([key, s]) => s.words.split(' ').filter(Boolean).map((w) => [w, [['has', key], ...(s.spirit ? [['alcohol', 'yes']] : [])] as Say[]] as [string, Say[]])),
  ...places.flatMap((p) => p.words.split(' ').map((w) => [w, [['from', p.id]]] as [string, Say[]])),
]);
/** Words from names and nicknames that belong to only a few coffees. Everyday words are left out. */
const COMMON = new Set('new and the con with for hot red two del like easy make made coffee caffe cafe drink water free beer sea half order spread over coming'.split(' '));
const hints = new Map<string, { name: string[]; also: string[] }>();
for (const { drink } of menu) for (const [kind, text] of [['name', drink.name], ['also', ALSO[drink.id] ?? '']] as const) for (const w of new Set(split(text))) {
  if (w.length < 3 || COMMON.has(w)) continue;
  const h = hints.get(w) ?? { name: [], also: [] };
  h[kind].push(drink.id); hints.set(w, h);
}
for (const [w, h] of hints) if (new Set([...h.name, ...h.also]).size > 9) hints.delete(w);
/** The nearest word to one that's spelled wrong. People nearly always get the first letter right. */
function nearest(w: string, list: Iterable<string>) {
  const heard = sound(w);
  let best: string | undefined, least = 2;
  for (const k of list) if (k.length > 4) { const s = sound(k); if (s[0] !== heard[0]) continue; const by = mistakes(heard, s, false); if (by < least) { least = by; best = k; } }
  return best;
}
/** Whole phrases first, because their words mean something else alone: a hot day wants a cold coffee. */
const phrases: [RegExp, string][] = [
  [/\b(hot|warm|sunny) (day|weather|afternoon|outside|morning)s?\b|\b(hot|warm|sunny) (and \w+ )?outside\b/g, ' iced '], [/\b(cold|chilly|rainy|snowy|freezing) (day|weather|morning|evening|night|outside)s?\b/g, ' hot '],
  [/\bwhipped coffee\b/g, ' dalgona '], [/\bice cream\b/g, ' icecream dessert '], [/\bpassion fruit\b/g, ' passionfruit '], [/\bginger beer\b/g, ' gingerbeer '], [/\bbubble tea\b/g, ' boba '], [/\birish cream\b/g, ' irishcream '], [/\bhong kong\b/g, ' hongkong '], [/\b(oat|almond) milk\b/g, ' $1milk '], [/\b(soy|soya|plant|plant based|non dairy|nut) milk\b/g, ' plantmilk '], [/\bcoconut milk\b/g, ' coconut '], [/\bcoconut water\b/g, ' coconutwater '], [/\b(double|single) (espresso|shot)\b/g, ' espresso '], [/\bcondensed milk\b/g, ' condensed '], [/\bnew to coffee\b|\bfirst (coffee|time)\b|\b(dont|do not) (really )?(like|drink) coffee\b/g, ' mild sweet '], [/\bwake me up\b|\bneed to wake\b/g, ' strong '],
  // Taste words that say the opposite of what they name.
  [/\b(doesnt|dont|does not|not|without|hides?|hate) (really )?(tast(e|es|ing)|the taste|like|the flavou?r)? ?(of |like |the taste of )?(too )?coffee( tasting| taste| flavou?r)?\b/g, ' mild sweet '],
  [/\b(no|low|lower|less|zero|fewer|without|few) (in )?(calories|calorie|carbs?|fat)\b/g, ' diet '],
  [/\b(something|anything|try) (new|different|else)\b/g, ' unusual '], [/\b(not|less) (famous|popular|common|well known)\b/g, ' unusual '], [/\bcoming (over|round)\b/g, ' '], [/\bwell known\b|\bmost (popular|famous)\b/g, ' famous '],
  [/\bafter (dinner|lunch|food)\b/g, ' small '], [/\bbefore bed\b|\bcant sleep\b/g, ' decaf '], [/\bcaffeine free\b|\b(no|less|low|without|little) caffeine\b/g, ' decaf '], [/\b(lots|plenty|full) of caffeine\b|\bmore caffeine\b/g, ' strong '],
  [/\b(dairy|lactose|milk) free\b/g, ' no dairy '], [/\blactose intoleran(t|ce)\b/g, ' allergy no dairy '], [/\bplant based\b/g, ' vegan '], [/\bsugar free\b/g, ' not sweet '],
  [/\ballergic to\b|\ballergy to\b|\bcant (have|eat|drink)\b/g, ' allergy no '], [/\b(\w+) (allergy|allergies|allergic|intolerant|intolerance)\b/g, ' allergy no $1 '], [/\b(\w+) free\b/g, ' no $1 '],
  [/\b(no|without|dont have|dont own|havent got|not got|have no) (a |an |any |my )?(espresso |coffee )?(machine|equipment)\b/g, ' nomachine '],
  [/\b(french press|cafetiere|plunger)\b/g, ' tool-press '], [/\bmoka( pot)?\b|\bstovetop\b|\bbialetti\b/g, ' tool-moka '], [/\baero ?press\b/g, ' tool-aeropress '], [/\bpour ?over\b|\bv60\b|\bchemex\b/g, ' tool-cone '],
  [/\b(filter|drip) machine\b/g, ' tool-drip '], [/\binstant( coffee)?\b/g, ' tool-instant '], [/\bespresso machine\b/g, ' tool-machine '],
];
const NOT = new Set(['no', 'not', 'without', 'less', 'never', 'nothing', 'dont', 'isnt', 'hate', 'avoid', 'doesnt', 'cant', 'nor']), THROUGH = new Set('too very so much any a an the really want like to be that is really overly or with taste tastes it of have'.split(' '));

export const none = (): Wants => ({ likes: [], avoid: [], has: [], without: [], hints: [], missing: [] });
export const nothing = (w: Wants) => !w.heat && !w.milk && !w.strength && !w.sweet && !w.likes.length && !w.avoid.length && !w.tool && !w.noMachine && !w.alcohol && !w.decaf && !w.same && !w.has.length && !w.without.length && !w.hints.length && !w.from && !w.dairyFree && !w.vegan && !w.moment && !w.child;
/** Every coffee's name, the longest first, so "iced latte" isn't read as "latte". */
const named = menu.map((m) => ({ id: m.drink.id, name: split(m.drink.name).join(' ') })).sort((a, b) => b.name.length - a.name.length);
/** Names that are also ordinary words. They only count alone, or after "like a". */
const ORDINARY = new Set(['espresso', 'aeropress', 'cold-coffee', 'iced-coffee', 'coffee-milk', 'magic', 'drip', 'cold-brew']);

/** Turns a sentence into what it asks for. Words it doesn't know are left alone. */
export function understand(typed: string): Wants {
  const want = none();
  let text = ` ${split(plain(typed).replace(/[’']/g, '')).join(' ')} `;
  for (const [find, put] of phrases) text = text.replace(find, put);
  for (const { id, name } of named) {
    if (ORDINARY.has(id) && !text.trim().match(new RegExp(`^(an? )?${name}$|(like|similar to) (an? )?${name}`))) continue;
    if (text.includes(` ${name} `) && !new RegExp(` (no|not|without) (an? )?${name} `).test(text)) { want.same = id; text = text.replace(` ${name} `, ' . '); break; }
  }
  let off = false;
  const words = text.trim().split(/\s+/);
  const add = <T>(list: T[], x: T) => { if (!list.includes(x)) list.push(x); };
  /** Things people have to avoid. A list like "no eggs, nuts and dairy" has to be heard to its end. */
  const allergen = (w = '') => /^(dairy|lactose)$/.test(w) || (!!want.allergy && w === 'milk') || !!dictionary.get(w)?.some(([field, key]) => field === 'has' && (want.allergy || RISKY.has(key)));
  for (const [at, w] of words.entries()) {
    if (/^(coffees?|drinks?|cups?)$/.test(w)) { off = false; continue; }
    if (off && /^(and|or)$/.test(w) && allergen(words[at + 1])) continue;
    if (w === 'nomachine') { want.noMachine = true; off = false; continue; }
    if (w.startsWith('tool-')) { if (off && w === 'tool-machine') want.noMachine = true; else if (!off) want.tool = w.slice(5); off = false; continue; }
    if (NOT.has(w)) { off = true; continue; }
    let says = dictionary.get(w);
    // "sweeter", "strongest", "coldest". Then spelling, for longer words only.
    if (!says) says = dictionary.get(w.replace(/(er|est|ish)$/, '')) ?? dictionary.get(w.replace(/(er|est)$/, 'e'));
    if (!says && MISSING.has(w)) { if (!off) add(want.missing, w); off = false; continue; }
    // A word from a coffee's name or nickname, like "kopi". Then spelling, for longer words only.
    if (!says && !THROUGH.has(w)) {
      let hint = hints.has(w) ? w : undefined;
      if (!hint && w.length > 4) { const near = nearest(w, dictionary.keys()); if (near) says = dictionary.get(near); else hint = nearest(w, hints.keys()); }
      if (hint) { if (!off) add(want.hints, hint); off = false; continue; }
    }
    if (!says) { if (!THROUGH.has(w)) off = false; continue; }
    for (const [field, value] of says) {
      if (off && field === 'milk' && (want.allergy || /^(dairy|lactose)$/.test(w))) want.dairyFree = true;
      // "No cream" is about what's in it. "Not creamy" is about the taste.
      else if (off && w === 'cream') add(want.without, 'cream');
      else if (field === 'heat') want.heat = (value === 'hot') !== off ? 'hot' : 'iced';
      else if (field === 'milk') want.milk = (value === 'milk') !== off ? 'milk' : 'black';
      else if (field === 'sweet') want.sweet = off !== (value === 'plain') ? 'plain' : 'sweet';
      else if (field === 'strength') want.strength = off ? (['mild', 'medium', 'strong'] as const).filter((s) => s !== value && !(value === 'medium')) : [value as 'mild'];
      else if (field === 'alcohol') want.alcohol = !off;
      else if (field === 'has') add(off ? want.without : want.has, value);
      else if (field === 'from') { if (!off) want.from = value; }
      // “Not weird” and “nothing fancy” want one that people know.
      else if (field === 'moment') { if (!off) want.moment = value; else if (value === 'rare') want.moment = 'famous'; }
      else if (field === 'child') { if (!off) want.child = true; }
      else if (field === 'diet') { if (value === 'allergy') want.allergy = true; else { want.dairyFree = true; if (value === 'vegan') want.vegan = true; } }
      else if (field === 'decaf') want.decaf = true;
      else add(off ? want.avoid : want.likes, value as Like);
    }
    // "No milk or sugar" keeps going, because "or" is one of the words it carries through. "Not sweet but cold" stops here.
    if (!off) continue;
    off = /^n?or$/.test(words[at + 1] ?? '') || ((want.allergy || allergen(w)) && allergen(words[at + 1] === 'and' ? words[at + 2] : words[at + 1]));
  }
  // "Irish" or "kahlua" can only mean a coffee with alcohol in it.
  if (want.alcohol === undefined && want.hints.some((h) => { const { name, also } = hints.get(h)!; return [...name, ...also].every((id) => menu.find((m) => m.drink.id === id)!.group === 'alcohol'); })) want.alcohol = true;
  want.likes = want.likes.filter((l) => !want.avoid.includes(l));
  want.has = want.has.filter((h) => !want.without.includes(h));
  return want;
}

// ---------- choosing ----------
export interface Point { good: boolean; text: string }
export interface Pick { item: Item; score: number; points: Point[] }
export const WORD: Record<Like, string> = { chocolate: 'Chocolate', caramel: 'Caramel', vanilla: 'Vanilla', nutty: 'Nutty', fruity: 'Fruity', floral: 'Flowery', tangy: 'Tangy', salty: 'A little salty', creamy: 'Creamy', foamy: 'Foamy', fizzy: 'Fizzy', spiced: 'Spiced', light: 'Light and clear', smooth: 'Smooth', rich: 'Rich', bitter: 'Bitter', small: 'Small', big: 'A big cup', dessert: 'Like a dessert' };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** What it must not have in it, for a taste or an allergy. These coffees are left out completely. */
function safe(m: Item, w: Wants) {
  const { id } = m.drink;
  return !w.without.some((key) => isIn(id, key, true)) && !((w.dairyFree || w.vegan) && milky(m)) && !(w.vegan && ['egg', 'honey', 'jelly'].some((key) => isIn(id, key, true)));
}
/** Things they can brew with. Everything in the cupboard counts as there, because they only told us about the tool. */
function reach(m: Item, w: Wants) {
  if (!w.tool && !w.noMachine) return true;
  const tools = ['machine', 'moka', 'press', 'cone', 'drip', 'aeropress', 'indian', 'phin', 'cezve', 'siphon', 'whipper', 'blender'], all = things.map((t) => t.id);
  if (w.tool === 'instant') return !can(m.drink.id, new Set(all.filter((t) => t !== 'instant'))) ;
  return can(m.drink.id, new Set(all.filter((t) => t !== 'instant' && (w.tool ? !tools.includes(t) || t === w.tool || t === 'blender' : t !== 'machine')))) || (!w.tool && can(m.drink.id, new Set(all.filter((t) => t !== 'machine'))));
}

/** 0 to 4, different for each coffee and each seed. */
const shuffle = (id: string, seed = 0) => { let n = seed; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 9973; return (n % 100) / 25; };

/** Every coffee, the best match first. `points` says what fits and, honestly, what doesn't. */
export function rank(w: Wants, skip: Set<string> = new Set()): Pick[] {
  const base = w.same ? menu.find((m) => m.drink.id === w.same) : undefined;
  return menu.filter((m) => !skip.has(m.drink.id) && safe(m, w) && reach(m, w) && (w.alcohol || base?.group === 'alcohol' || m.group !== 'alcohol')).map((item) => {
    const { drink, strength } = item, points: Point[] = [], likes = likesOf(drink.id), sweet = sweetness(drink.id), plant = plantMilk(item);
    let score = 1 - fame(drink.id);
    const judge = (good: boolean, weight: number, yes: string, no: string) => { score += good ? weight : -weight; points.push({ good, text: good ? yes : no }); };
    for (const h of w.has) judge(isIn(drink.id, h), 16, h === 'blended' ? 'Blended' : `With ${sayStuff(h)}`, h === 'blended' ? 'Not blended' : `No ${sayStuff(h).replace(/^a /, '')} in it`);
    for (const h of w.hints) { const { name, also } = hints.get(h)!; judge(name.includes(drink.id) || also.includes(drink.id), name.includes(drink.id) ? 15 : 13, `Goes with “${h}”`, `Not “${h}”`); }
    if (w.from) { const place = places.find((p) => p.id === w.from)!; judge(place.coffees.split(' ').includes(drink.id), 16, `From ${place.name}`, `Not from ${place.name}`); }
    if (w.vegan) points.push({ good: true, text: 'No dairy, egg or honey' }); else if (w.dairyFree) points.push({ good: true, text: 'No dairy' });
    for (const h of w.without) points.push({ good: true, text: `No ${sayStuff(h).replace(/^a /, '')}` });
    if (w.heat) judge(drink.hot === (w.heat === 'hot'), 12, w.heat === 'hot' ? 'Hot' : 'Cold', drink.hot ? 'Hot, not cold' : 'Cold, not hot');
    // Oat milk is milk to someone who wants a milky coffee, but it isn't a black coffee.
    if (w.milk) judge((milky(item) || !!plant) === (w.milk === 'milk'), 12, w.milk === 'milk' ? `With ${plant?.toLowerCase() ?? 'milk'}` : 'No milk', plant ? `Has ${plant.toLowerCase()}` : milky(item) ? 'Has milk or cream' : 'No milk in it');
    if (w.strength) { const s = STRENGTH[strength], ok = (w.strength as string[]).includes(s), off = Math.min(...w.strength.map((x) => Math.abs(STRENGTH.indexOf(x) - strength))); judge(ok, 7, cap(s), cap(s)); if (off > 1) score -= 5; }
    if (w.sweet) { const ok = w.sweet === 'sweet' ? sweet === 2 : sweet < 2; judge(ok, 9, w.sweet === 'sweet' ? 'Sweet' : 'Not sweet', w.sweet === 'sweet' ? 'Not very sweet, but you can add sugar' : 'Sweet'); if (w.sweet === 'plain' && !sweet) score += 1; if (w.sweet === 'sweet' && sweet) score += 1; }
    if (w.moment) {
      const { id, yes, no, coffees } = moments.find((x) => x.id === w.moment)!;
      judge(coffees ? coffees.split(' ').includes(drink.id) : fame(drink.id) < 0.5, 14, yes, no);
      if (id === 'rare') score += shuffle(drink.id, w.seed);
    }
    if (w.child && strength > 1) score -= 9;
    for (const l of w.likes) judge(likes.includes(l), 8, WORD[l], `Not ${WORD[l].toLowerCase()}`);
    for (const l of w.avoid) judge(!likes.includes(l), 8, `Not ${WORD[l].toLowerCase()}`, WORD[l]);
    // Juice, bubbles and salt surprise people who didn't ask for them.
    score -= likes.filter((l) => ['fruity', 'fizzy', 'tangy', 'salty'].includes(l) && !w.likes.includes(l)).length;
    if (w.tool && needs[drink.id].flat().includes(w.tool)) score += 3;
    if (w.alcohol) judge(item.group === 'alcohol', 30, 'With alcohol, for adults', 'No alcohol in it');
    if (base) {
      // The coffee they named, unless they asked for something it isn't.
      if (base === item) score += points.every((p) => p.good) ? 50 : -50;
      if (drink.id === `iced-${base.drink.id}`) score += 3;
      if (!w.heat && base.drink.hot === drink.hot) score += 4;
      if (!w.milk && (milky(base) || !!plantMilk(base)) === (milky(item) || !!plant)) score += 4;
      if (!w.strength) score -= 2 * Math.abs(base.strength - strength);
      if (!w.sweet) score -= 2 * Math.abs(sweetness(base.drink.id) - sweet);
      score += likesOf(base.drink.id).filter((l) => likes.includes(l) && !w.avoid.includes(l)).length * 2 + (base.group === item.group ? 1 : 0);
    }
    return { item, score, points };
  }).sort((a, b) => b.score - a.score);
}
