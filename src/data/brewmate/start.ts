// The first box on Brewmate's page, where people type anything at all. This works out what kind of thing it is:
// a coffee's name, a wish, a question, a problem, or just hello. No page code in here.
import { ALSO, menu, plain, type Item } from '../coffees/menu';
import { mistakes, sound, split } from '../search';
import { methods, MOST_CUPS } from './measure';
import { lookUp, type Problem } from './problems';
import { ask, versus, type Question } from './questions';
import { fame, nothing, rank, understand } from './suggest';

export type Section =
  | { kind: 'coffees'; list: Item[] }
  | { kind: 'problems'; list: Problem[] }
  | { kind: 'questions'; list: Question[] }
  /** A way into one of the other modes, already filled in with what they typed. */
  | { kind: 'go'; to: string; name: string; line: string };
export interface Reply {
  /** The most likely first. Enter opens the first one. */
  sections: Section[];
  /** Said back, when there's nothing to look up. */
  say?: string;
  /** What it searched for, if it corrected the spelling. */
  read?: string;
  /** Nothing really fits, so these are only the nearest things. */
  unsure?: boolean;
}

// ---------- small talk ----------
const talk: [RegExp, string][] = [
  [/^(hi+|hello+|hey+|hiya|yo|namaste|hola|good (morning|afternoon|evening)|whats up|how are you)( there| brewmate| bro| everyone)*$/, 'Hello! Tell me what went wrong, ask me something, or say what you feel like drinking.'],
  [/^(ok |okay )?(thanks?( you)?|thank u|thankyou|thx|ty|cheers|dhanyavaad|shukriya)( so much| a lot| very much| brewmate| bro)*$/, 'You’re welcome. Enjoy your coffee!'],
  [/^(bye|goodbye|see you|good night|ok|okay|cool|nice|great|awesome|perfect|yes|no)( bye| brewmate)*$/, 'I’m here whenever you need me.'],
  [/^(help|help me|i need help|please help|can you help( me)?|what can you do|who are you|what are you|what is brewmate)$/, 'I can fix a bad cup, answer a question or find you a coffee. Type it in your own words, or pick something below.'],
];

// ---------- a coffee's name ----------
/** Words around a name: "how do I make a latte at home", "latte recipe". */
const AROUND = new Set('how do does i you to make making made brew prepare a an the my me please recipe recipes for of at home with show steps ingredients is what whats in can want some one cup good best perfect proper'.split(' '));
/** Too ordinary to be a coffee's name alone. "Milk" isn't asking for Coffee milk. */
const ORDINARY = new Set('coffee coffees milk cold hot iced ice black white strong sweet cream foam water sugar red salt salted egg tea chocolate caramel vanilla half'.split(' '));
/** Real words that are one letter away from a coffee's name. Bitter coffee isn't butter coffee. */
const REAL = new Set('caffeine bitter better batter filter filtered water watery master matter tasted toasted'.split(' '));
const names = menu.map((item) => ({ item, name: split(item.drink.name), also: split(ALSO[item.drink.id] ?? '') }));
/** Coffees called this, and whether it's the whole name of one. */
export function called(typed: string): { list: Item[]; whole: boolean } {
  const all = split(plain(typed).replace(/[’']/g, '')), full = names.filter(({ name }) => name.join('') === all.join('')), words = all.filter((w) => !AROUND.has(w));
  const exact = full.length ? full : names.filter(({ name }) => words.length && name.filter((w) => !AROUND.has(w)).join('') === words.join(''));
  // "Lattes" and "kapuchino" are still those coffees. A short word has to be right, or "late" and "tea" become something else.
  const same = (w: string, n: string) => n === w || (w.length > 3 && n === w.replace(/s$/, '')), like = (w: string, n: string) => same(w, n) || (w.length > 5 && !REAL.has(w) && mistakes(sound(w), sound(n), false) <= (w.length > 7 ? 2 : 1));
  const real = words.filter((w) => !ORDINARY.has(w)), fits = real.length ? names.filter(({ name, also }) => words.every((w) => name.some((n) => like(w, n)) || also.some((n) => same(w, n)))) : [];
  const close = fits.filter(({ name }) => name.length === words.length && words.every((w, i) => like(w, name[i])));
  // The best known first: Latte, then Iced latte.
  const rest = [...fits].sort((a, b) => fame(a.item.drink.id) - fame(b.item.drink.id) || a.name.length - b.name.length);
  return { list: [...new Set([...exact, ...close, ...rest].map(({ item }) => item))], whole: exact.length + close.length > 0 };
}

// ---------- an amount ----------
const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const WAYS: [RegExp, string][] = [[/\binstant\b|nescafe/, 'instant'], [/french press|cafetiere|plunger/, 'french-press'], [/pour ?over|v60|chemex/, 'pour-over'], [/south indian|kaapi|decoction/, 'south-indian'], [/filter|drip/, 'drip'], [/aero ?press/, 'aeropress'], [/cold brew/, 'cold-brew'], [/turkish|ibrik|cezve/, 'turkish'], [/vietnamese|phin/, 'vietnamese'], [/siphon|syphon/, 'siphon'], [/\bpan\b|cowboy/, 'cowboy-coffee'], [/moka/, 'moka-pot']];
/** "How much coffee for 2 cups", but not "how much coffee is safe" or "how much caffeine". */
export function amount(text: string): { method: string; cups: number } | undefined {
  const asks = /\bhow (much|many) (ground |instant |nescafe |grams of |g of |spoons? of |teaspoons? of |tablespoons? of |scoops? of )*(coffee|grounds|beans|powder|water|grams|spoons?|tablespoons?|scoops?)\b/.test(text) || /\b(ratio|measure)\b/.test(text) || /^(coffee|water|amount).* for \w+ (cups?|people|persons?)$/.test(text);
  if (!asks || /caffeine|safe|day|daily|healthy|cost|price|too (much|many)|calorie|drink|temperature|hot|kind|type|should i buy|espresso/.test(text)) return;
  const said = /\b(\d+|one|two|three|four|five|six|seven|eight) (big |small |large )?(cups?|people|persons?|mugs?|glasses)\b/.exec(text)?.[1], cups = said ? NUMBERS.indexOf(said) + 1 || +said : 2;
  return { method: WAYS.find(([words]) => words.test(text))?.[1] ?? 'french-press', cups: Math.min(MOST_CUPS, Math.max(1, cups)) };
}

// ---------- a wish ----------
const WISH = /^(i (really )?(want|need|would like|feel like|fancy|love|like|prefer|am in the mood for)|id like|im in the mood for|give me|get me|suggest|recommend|pick|choose|find me|something|anything|surprise me|best (coffee|drink) (for|to|if|when|after|before)|(which|what) (coffee|drink) (is best|is good|should|would|do you|can i (have|drink|order|get))|what (should|shall|can|could|do) i (drink|have|order|try|get))\b/;
/** Wanting one of these is a problem, a question, or a shop. */
const NOT_WISH = /\b(fix|help|know|learn|understand|clean|buy|machine|grinder|beans?|sleep|stop|less (sour|bitter)|store|why|how|difference)\b/;
/** Short wishes that are nothing but tastes: "no milk", "strong coffee", "cold and sweet". */
const TASTE = new Set('hot cold iced warm strong mild light black sweet creamy chocolate chocolatey caramel vanilla nutty fruity spiced spicy fizzy refreshing small big with without no not too very and or but coffee coffees drink drinks milk milky sugar cocoa hazelnut pistachio honey coconut cinnamon cardamom tea chai matcha orange banana strawberry whiskey rum vodka boozy summer winter dessert blended shake smoothie icecream ice cream a an the in of for thats that is'.split(' '));
function wish(text: string) {
  if (NOT_WISH.test(text)) return false;
  if (WISH.test(text)) return true;
  const words = text.split(' ');
  return !/^(is|are|does|do|can|what|why)\b|\btoo\b/.test(text.replace(/\bnot too\b/g, 'not')) && !/^(milk|coffee|drinks?|ice|sugar|the|is)$/.test(text) && !/^(coffee|milk) is\b/.test(text) && words.every((w) => TASTE.has(w)) && !nothing(understand(text));
}
function suggestion(text: string): Section[] {
  const w = understand(text), empty = nothing(w), found = empty ? [] : rank(w).slice(0, 4), fits = found[0]?.points.filter((p) => p.good).map((p, i) => (i ? p.text[0].toLowerCase() + p.text.slice(1) : p.text)) ?? [];
  return [{ kind: 'go', to: empty ? '#suggest' : `#suggest/${encodeURIComponent(text)}`, name: 'Suggest a coffee', line: fits.length ? `${fits.slice(0, 3).join(', ')}.` : 'Tell me what you like, and I’ll pick one.' }, ...(found.length ? [{ kind: 'coffees' as const, list: found.map((p) => p.item) }] : [])];
}

// ---------- the answer ----------
/** A question starts like one. Anything else is more likely a problem. */
const QUESTION = /^(what|whats|why|how|who|where|when|which|can|is|are|does|do|should)\b/, WRONG = /\b(my|too|without|makes me|i feel|i get|i cant|wont|doesnt|didnt|isnt|keeps?|not working|stuck|bad|problem|wrong)\b/;
/** Below this, the closest answer is usually about something else. */
const SURE = 0.46;
export function reply(typed: string): Reply {
  const text = split(plain(typed).replace(/[’']/g, '')).join(' ');
  if (!text) return { sections: [] };
  const small = talk.find(([words]) => words.test(text));
  if (small) return { sections: [], say: small[1] };

  const problems = lookUp(typed), questions = ask(typed), both = versus(typed), out: Section[] = [], best = Math.max(problems.fit, questions.fit);
  /** The other list is only shown when it has something to say too. */
  const worthSaying = (fit: number) => fit >= best * 0.45;
  const lists: Section[] = [
    ...(questions.found.length && worthSaying(questions.fit) ? [{ kind: 'questions' as const, list: questions.found.slice(0, 4) }] : []),
    ...(problems.found.length && worthSaying(problems.fit) ? [{ kind: 'problems' as const, list: problems.found.slice(0, 4) }] : []),
  ];
  // Whichever list fits what they said better, leaning towards how they said it. What a coffee is made of only answers "what is".
  const lean = (WRONG.test(text) || !QUESTION.test(text) ? 1.3 : 0.75) * (/^about-/.test(questions.found[0]?.id) && !/^whats?\b/.test(text) ? 1.8 : 1);
  if (problems.fit * lean > questions.fit) lists.reverse();

  const much = amount(text), coffees = called(typed), named = coffees.list.length > 0 && { kind: 'coffees' as const, list: coffees.list.slice(0, 4) };
  if (both) { const at = lists.findIndex((l) => l.kind === 'questions'); lists.unshift(...lists.splice(at, 1)); }
  else if (/^what can i (make|brew|cook)\b|^what (coffee )?can i make\b/.test(text)) out.push({ kind: 'go', to: '#make', name: 'What can I make?', line: 'Tick what’s in your kitchen, and see every coffee you can make.' });
  else if (much) { const m = methods.find((x) => x.id === much.method)!; out.push({ kind: 'go', to: `#measure/${much.method}/${much.cups}`, name: 'Measure for me', line: `${m.name}, ${much.cups} ${m.cup[much.cups === 1 ? 0 : 1]}. You can change both.` }); }
  // "What is a latte" has a short answer. "Latte" and "how to make a latte" want the recipe.
  else if (named && !/^(what|whats)\b/.test(text) && (coffees.whole || !(QUESTION.test(text) || WRONG.test(text)))) out.push(named);
  else if (wish(text)) out.push(...suggestion(text));
  else if (named) { if (/^(how|recipe|make)\b|\brecipe\b/.test(text) || !lists.length) out.push(named); else lists.push(named); }
  const sections = [...out, ...lists.filter((l) => !out.some((o) => o.kind === l.kind))];
  // Only a correction to the list they'll look at first is worth saying.
  const first = sections[0]?.kind, fit = first === 'problems' ? problems.fit : first === 'questions' && !both ? questions.fit : 1, read = first === 'problems' ? problems.read : first === 'questions' && !both ? questions.read : undefined;
  return { sections, read, unsure: sections.length > 0 && fit < SURE };
}
