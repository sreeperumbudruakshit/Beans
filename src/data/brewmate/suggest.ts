// Suggesting a coffee from what someone taps or types. Fixed rules: it knows coffee words, not every sentence.
import { can, things } from './kitchen';
import { hasMilk, menu, plain, type Item } from '../coffees/menu';
import { mistakes, sound, split } from '../search';

export type Like = 'chocolate' | 'caramel' | 'vanilla' | 'creamy' | 'foamy' | 'fizzy' | 'spiced' | 'light' | 'smooth' | 'rich' | 'bitter' | 'small' | 'big' | 'dessert';
export interface Wants {
  heat?: 'hot' | 'iced';
  milk?: 'milk' | 'black';
  strength?: ('mild' | 'medium' | 'strong')[];
  sweet?: 'sweet' | 'plain';
  likes: Like[];
  avoid: Like[];
  /** The only thing they can brew with. */
  tool?: string;
  noMachine?: boolean;
  alcohol?: boolean;
  decaf?: boolean;
  /** "Like a mocha": the id of a coffee to stay close to. */
  same?: string;
}
export const STRENGTH = ['', 'mild', 'medium', 'strong'] as const;
/** How sweet it is as the recipe makes it (0 not, 1 a little, from milk, 2 sweet), and what it's like. */
const traits: Record<string, [sweet: 0 | 1 | 2, likes: string]> = {
  espresso: [0, 'small rich bitter'], ristretto: [0, 'small rich smooth'], lungo: [0, 'small bitter'], macchiato: [0, 'small foamy rich'], 'con-panna': [1, 'small creamy rich'], americano: [0, 'big'], 'long-black': [0, 'big rich bitter'], 'red-eye': [0, 'big rich bitter'],
  cappuccino: [1, 'foamy creamy'], latte: [1, 'creamy smooth big'], 'flat-white': [1, 'creamy smooth'], cortado: [0, 'small smooth creamy'], piccolo: [1, 'small creamy smooth'], mocha: [2, 'chocolate creamy big dessert'], 'latte-macchiato': [1, 'foamy big'],
  'cafe-au-lait': [1, 'smooth big'], breve: [1, 'creamy rich dessert'], 'caramel-latte': [2, 'caramel creamy big dessert'], 'vanilla-latte': [2, 'vanilla creamy smooth big'],
  'iced-latte': [1, 'creamy smooth big'], 'iced-americano': [0, 'big light'], 'cold-brew': [0, 'smooth big'], nitro: [0, 'creamy smooth foamy big'], 'iced-mocha': [2, 'chocolate big dessert'], 'iced-caramel': [2, 'caramel big dessert'], 'espresso-tonic': [1, 'fizzy bitter light big'],
  affogato: [2, 'vanilla creamy dessert small'], dalgona: [2, 'foamy creamy big dessert'],
  'pour-over': [0, 'light big'], 'french-press': [0, 'rich big'], aeropress: [0, 'smooth'], 'moka-pot': [0, 'small rich bitter'], drip: [0, 'smooth big'], siphon: [0, 'light big'],
  'south-indian': [2, 'foamy rich small'], turkish: [0, 'small rich foamy'], vietnamese: [2, 'creamy rich caramel'], 'cafe-bombon': [2, 'small creamy dessert'], 'cafe-cubano': [2, 'small rich caramel'], galao: [1, 'foamy smooth'], bicerin: [2, 'chocolate creamy rich small dessert'],
  einspanner: [1, 'creamy rich'], 'irish-coffee': [2, 'creamy rich dessert'], frappe: [1, 'foamy big'], 'cafe-de-olla': [2, 'spiced caramel big'], qahwa: [0, 'spiced light small'],
};
/** The coffees Brewmate can suggest. The newer ones join when it has learned what they're like. */
export const known = menu.filter((m) => traits[m.drink.id]);
export const likesOf = (id: string) => traits[id][1].split(' ') as Like[];
export const sweetness = (id: string) => traits[id][0];
const milky = (m: Item) => hasMilk(m.drink);
/** When two fit equally well, the better known one comes first. */
const FAMOUS = ['latte', 'cappuccino', 'iced-latte', 'flat-white', 'americano', 'mocha', 'espresso', 'cold-brew', 'iced-americano', 'pour-over', 'french-press', 'iced-caramel', 'cortado', 'iced-mocha', 'vanilla-latte', 'drip', 'macchiato', 'caramel-latte'];
const fame = (id: string) => { const at = FAMOUS.indexOf(id); return at < 0 ? 1 : at / (FAMOUS.length + 1); };

// ---------- understanding what was typed ----------
type Say = [field: 'heat' | 'milk' | 'sweet' | 'strength' | 'like' | 'alcohol' | 'decaf', value: string];
const meanings: [string, Say[]][] = [
  ['hot warm warming cosy cozy winter steaming', [['heat', 'hot']]],
  ['iced ice cold chilled cool cooling refreshing summer icy', [['heat', 'iced']]],
  ['milk milky dairy', [['milk', 'milk']]],
  ['black', [['milk', 'black']]],
  ['mild weak gentle easy beginner delicate soft', [['strength', 'mild']]],
  ['medium balanced normal', [['strength', 'medium']]],
  ['strong intense bold powerful strongest kick energy tired sleepy awake wake punchy', [['strength', 'strong']]],
  ['sweet sugary sugar sweetened syrupy', [['sweet', 'sweet']]],
  ['bitter', [['like', 'bitter']]],
  ['chocolate chocolatey chocolaty cocoa choco', [['like', 'chocolate']]], ['caramel toffee butterscotch', [['like', 'caramel']]], ['vanilla', [['like', 'vanilla']]],
  ['creamy cream velvety silky', [['like', 'creamy']]], ['foamy foam frothy froth fluffy whipped', [['like', 'foamy']]], ['fizzy sparkling bubbly bubbles soda fizz', [['like', 'fizzy']]],
  ['spiced spicy spice spices cinnamon cardamom', [['like', 'spiced']]], ['fruity fruit floral flowery tea bright clean light', [['like', 'light']]], ['smooth mellow', [['like', 'smooth']]],
  ['rich thick heavy full', [['like', 'rich']]], ['small short little tiny quick', [['like', 'small']]], ['big large long tall huge', [['like', 'big']]],
  ['dessert pudding treat indulgent', [['like', 'dessert'], ['sweet', 'sweet']]],
  ['whiskey whisky alcohol alcoholic boozy booze', [['alcohol', 'yes']]],
  ['decaf decaffeinated caffeine sleep bedtime night evening', [['decaf', 'yes']]],
];
const dictionary = new Map(meanings.flatMap(([list, says]) => list.split(' ').map((w) => [w, says] as const)));
/** Whole phrases first, because their words mean something else alone: a hot day wants a cold coffee. */
const phrases: [RegExp, string][] = [
  [/\b(hot|warm|sunny) (day|weather|afternoon|outside|morning)s?\b|\b(hot|warm|sunny) (and \w+ )?outside\b/g, ' iced '], [/\b(cold|chilly|rainy|snowy|freezing) (day|weather|morning|evening|night|outside)s?\b/g, ' hot '],
  [/\bice cream\b/g, ' vanilla dessert '], [/\bnew to coffee\b|\bfirst (coffee|time)\b|\b(dont|do not) (really )?(like|drink) coffee\b/g, ' mild sweet '], [/\bwake me up\b|\bneed to wake\b/g, ' strong '],
  [/\bafter (dinner|lunch|food)\b/g, ' small '], [/\bbefore bed\b|\bcant sleep\b/g, ' decaf '], [/\bcaffeine free\b|\b(no|less|low|without|little) caffeine\b/g, ' decaf '], [/\b(lots|plenty|full) of caffeine\b|\bmore caffeine\b/g, ' strong '],
  [/\b(dairy|lactose|milk) free\b|\bvegan\b|\blactose intolerant\b/g, ' black '], [/\bsugar free\b/g, ' not sweet '],
  [/\b(no|without|dont have|dont own|havent got|not got|have no) (a |an |any |my )?(espresso |coffee )?(machine|equipment)\b/g, ' nomachine '],
  [/\b(french press|cafetiere|plunger)\b/g, ' tool-press '], [/\bmoka( pot)?\b|\bstovetop\b|\bbialetti\b/g, ' tool-moka '], [/\baero ?press\b/g, ' tool-aeropress '], [/\bpour ?over\b|\bv60\b|\bchemex\b/g, ' tool-cone '],
  [/\b(filter|drip) machine\b/g, ' tool-drip '], [/\binstant( coffee)?\b/g, ' tool-instant '], [/\bespresso machine\b/g, ' tool-machine '],
];
const NOT = new Set(['no', 'not', 'without', 'less', 'never', 'nothing', 'dont', 'isnt', 'hate', 'avoid', 'doesnt', 'cant', 'nor']), THROUGH = new Set('too very so much any a an the really want like to be that is really overly or with taste tastes it of have'.split(' '));

export const none = (): Wants => ({ likes: [], avoid: [] });
export const nothing = (w: Wants) => !w.heat && !w.milk && !w.strength && !w.sweet && !w.likes.length && !w.avoid.length && !w.tool && !w.noMachine && !w.alcohol && !w.decaf && !w.same;

/** Turns a sentence into what it asks for. Words it doesn't know are left alone. */
export function understand(typed: string): Wants {
  const want = none();
  let text = ` ${split(plain(typed).replace(/[’']/g, '')).join(' ')} `;
  const named = known.map((m) => ({ id: m.drink.id, name: split(m.drink.name).join(' ') })).sort((a, b) => b.name.length - a.name.length);
  for (const [find, put] of phrases) text = text.replace(find, put);
  for (const { id, name } of named) {
    if (['espresso', 'aeropress'].includes(id) && !text.trim().match(new RegExp(`^(an? )?${name}$|(like|similar to) (an? )?${name}`))) continue;
    if (text.includes(` ${name} `) && !new RegExp(` (no|not|without) (an? )?${name} `).test(text)) { want.same = id; text = text.replace(` ${name} `, ' . '); break; }
  }
  let off = false;
  const add = (list: Like[], x: Like) => { if (!list.includes(x)) list.push(x); };
  for (const w of text.trim().split(/\s+/)) {
    if (w === 'nomachine') { want.noMachine = true; off = false; continue; }
    if (w.startsWith('tool-')) { if (off && w === 'tool-machine') want.noMachine = true; else if (!off) want.tool = w.slice(5); off = false; continue; }
    if (NOT.has(w)) { off = true; continue; }
    let says = dictionary.get(w);
    // "sweeter", "strongest", "coldest". Then spelling, for longer words only.
    if (!says) says = dictionary.get(w.replace(/(er|est|ish)$/, '')) ?? dictionary.get(w.replace(/(er|est)$/, 'e'));
    if (!says && w.length > 4 && !THROUGH.has(w)) { const near = [...dictionary.keys()].filter((k) => k.length > 4 && mistakes(sound(w), sound(k), false) <= 1); if (near.length) says = dictionary.get(near[0]); }
    if (!says) { if (!THROUGH.has(w)) off = false; continue; }
    for (const [field, value] of says) {
      if (field === 'heat') want.heat = (value === 'hot') !== off ? 'hot' : 'iced';
      else if (field === 'milk') want.milk = (value === 'milk') !== off ? 'milk' : 'black';
      else if (field === 'sweet') want.sweet = off ? 'plain' : 'sweet';
      else if (field === 'strength') want.strength = off ? (['mild', 'medium', 'strong'] as const).filter((s) => s !== value && !(value === 'medium')) : [value as 'mild'];
      else if (field === 'alcohol') want.alcohol = !off;
      else if (field === 'decaf') want.decaf = true;
      else add(off ? want.avoid : want.likes, value as Like);
    }
    // "No milk or sugar" keeps going, because "or" is one of the words it carries through. "Not sweet but cold" stops here.
    if (!off) continue;
    off = new RegExp(` ${w} (or|nor) `).test(text);
  }
  want.likes = want.likes.filter((l) => !want.avoid.includes(l));
  return want;
}

// ---------- choosing ----------
export interface Point { good: boolean; text: string }
export interface Pick { item: Item; score: number; points: Point[] }
const WORD: Record<Like, string> = { chocolate: 'Chocolate', caramel: 'Caramel', vanilla: 'Vanilla', creamy: 'Creamy', foamy: 'Foamy', fizzy: 'Fizzy', spiced: 'Spiced', light: 'Light and clear', smooth: 'Smooth', rich: 'Rich', bitter: 'Bitter', small: 'Small', big: 'A big cup', dessert: 'Like a dessert' };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Things they can brew with. Everything in the cupboard counts as there, because they only told us about the tool. */
function reach(m: Item, w: Wants) {
  if (!w.tool && !w.noMachine) return true;
  const tools = ['machine', 'moka', 'press', 'cone', 'drip', 'aeropress', 'indian', 'phin', 'cezve', 'siphon', 'whipper'], all = things.map((t) => t.id);
  if (w.tool === 'instant') return !can(m.drink.id, new Set(all.filter((t) => t !== 'instant'))) ;
  return can(m.drink.id, new Set(all.filter((t) => t !== 'instant' && (w.tool ? !tools.includes(t) || t === w.tool : t !== 'machine')))) || (!w.tool && can(m.drink.id, new Set(all.filter((t) => t !== 'machine'))));
}

/** Every coffee, the best match first. `points` says what fits and, honestly, what doesn't. */
export function rank(w: Wants, skip: Set<string> = new Set()): Pick[] {
  const base = w.same ? known.find((m) => m.drink.id === w.same) : undefined, changed = !nothing({ ...w, same: undefined });
  return known.filter((m) => !skip.has(m.drink.id) && reach(m, w) && (w.alcohol || w.same === 'irish-coffee' || m.drink.id !== 'irish-coffee') && !(base === m && changed)).map((item) => {
    const { drink, strength } = item, points: Point[] = [], likes = likesOf(drink.id), sweet = sweetness(drink.id);
    let score = 1 - fame(drink.id);
    const judge = (good: boolean, weight: number, yes: string, no: string) => { score += good ? weight : -weight; points.push({ good, text: good ? yes : no }); };
    if (w.heat) judge(drink.hot === (w.heat === 'hot'), 12, w.heat === 'hot' ? 'Hot' : 'Cold', drink.hot ? 'Hot, not cold' : 'Cold, not hot');
    if (w.milk) judge(milky(item) === (w.milk === 'milk'), 12, w.milk === 'milk' ? 'With milk' : 'No milk', milky(item) ? 'Has milk or cream' : 'No milk in it');
    if (w.strength) { const s = STRENGTH[strength], ok = (w.strength as string[]).includes(s), off = Math.min(...w.strength.map((x) => Math.abs(STRENGTH.indexOf(x) - strength))); judge(ok, 7, cap(s), cap(s)); if (off > 1) score -= 5; }
    if (w.sweet) { const ok = w.sweet === 'sweet' ? sweet === 2 : sweet < 2; judge(ok, 9, w.sweet === 'sweet' ? 'Sweet' : 'Not sweet', w.sweet === 'sweet' ? 'Not very sweet, but you can add sugar' : 'Sweet'); if (w.sweet === 'plain' && !sweet) score += 1; if (w.sweet === 'sweet' && sweet) score += 1; }
    for (const l of w.likes) judge(likes.includes(l), 8, WORD[l], `Not ${WORD[l].toLowerCase()}`);
    for (const l of w.avoid) judge(!likes.includes(l), 8, `Not ${WORD[l].toLowerCase()}`, WORD[l]);
    if (w.alcohol) judge(drink.id === 'irish-coffee', 30, 'With whiskey', 'No alcohol in it');
    if (base) {
      if (base === item) score += 50;
      if (!w.heat && base.drink.hot === drink.hot) score += 4;
      if (!w.milk && milky(base) === milky(item)) score += 4;
      if (!w.strength) score -= 2 * Math.abs(base.strength - strength);
      if (!w.sweet) score -= 2 * Math.abs(sweetness(base.drink.id) - sweet);
      score += likesOf(base.drink.id).filter((l) => likes.includes(l) && !w.avoid.includes(l)).length * 2 + (base.group === item.group ? 1 : 0);
    }
    return { item, score, points };
  }).sort((a, b) => b.score - a.score);
}
