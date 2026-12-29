// Brewmate: the questions it asks about a real espresso, and the rules that pick the one thing to change.
// Fixed rules, not an AI model, so the same answers always get the same advice. No drawing in here.
//
//   18 g in, 36 g out, 25 to 30 s. Sour: finer. Bitter: coarser. Watery: a shorter shot, more coffee or fresher
//   beans. Sour and bitter together: leave the grind alone, and prepare the coffee more evenly:
//     https://beanbox.com/blog/espresso-sour-bitter-watery-fix
//   Change one thing at a time: grind first, then the amount in the cup, and temperature last, by 1 or 2 degrees.
//   Half a gram of coffee at a time. After a new grind setting, some old grounds are still in the grinder:
//     https://www.klatchcoffee.com/blogs/knowledgebase/how-to-dial-in-your-espresso
//   A good shot can take anywhere from 20 to 40 seconds:
//     https://www.breville.com/en-us/blog/coffee-and-espresso/how-to-dial-in-espresso
//   Single shot, 7 g in and 25 ml out in about 25 s:
//     https://www.nespressoguide.com/files/File/istituzionale_inei_hq_en.pdf
import { DOSES, HEAT, LIMITS as DIALS, Shot as Brew, YIELD, type Basket, type Roast, start } from '../../engine/machine/brew';
import { clamp } from '../../engine/math';

export type Taste = 'sour' | 'bitter' | 'both' | 'weak' | 'strong' | 'good';
export const tastes: { id: Taste; name: string; like: string }[] = [
  { id: 'sour', name: 'Sour', like: 'Sharp, like lemon' },
  { id: 'bitter', name: 'Bitter', like: 'Harsh and dry, like burnt toast' },
  { id: 'both', name: 'Sour and bitter', like: 'Both in the same sip' },
  { id: 'weak', name: 'Weak', like: 'Thin and watery' },
  { id: 'strong', name: 'Too strong', like: 'Heavy, hard to finish' },
  { id: 'good', name: 'Just right', like: 'Sweet and smooth' },
];

/** One real shot. `null` means the visitor didn't know. */
export interface Shot { taste: Taste; dose: number | null; out: number | null; seconds: number | null; roast: Roast | null }
export type Fix = 'finer' | 'coarser' | 'longer' | 'shorter' | 'hotter' | 'cooler' | 'level' | 'more' | 'less' | 'keep';
/** A shot that has been answered, as it's remembered. */
export interface Tried extends Shot { fix: Fix; said: string }
export interface Advice {
  fix: Fix;
  title: string;
  why: string;
  /** What to do if that isn't possible, or doesn't help. */
  or?: string;
  /** The answers don't point one way, and Brewmate says so. */
  unsure?: string;
  /** Grams in the cup to aim for next time. */
  aim: number;
}

export const LIMITS = { dose: [6, 22, 0.5], out: [4, 80, 1], seconds: [5, 70, 1] } as const;
/** Seconds a normal shot takes, and the wider range that can still taste good. */
export const TIME = [25, 30] as const, FINE = [22, 36] as const;

export const basketOf = (dose: number | null): Basket => (dose !== null && dose <= 10 ? 7 : 18);
/** Grams in the cup a dose usually makes. */
export const usual = (dose: number | null) => { const basket = basketOf(dose); return Math.round(((dose ?? basket) * YIELD[basket]) / basket); };

/** Seconds the shot would take to reach its usual amount, so a shot stopped early can still be called slow. */
export function pace({ dose, out, seconds }: Pick<Shot, 'dose' | 'out' | 'seconds'>) {
  if (seconds === null) return undefined;
  // About the first quarter passes before any coffee comes out.
  return seconds * (0.25 + (0.75 * usual(dose)) / (out ?? usual(dose)));
}
export type Speed = 'fast' | 'right' | 'slow';
export const speed = (s: Pick<Shot, 'dose' | 'out' | 'seconds'>): Speed | undefined => { const p = pace(s); return p === undefined ? undefined : p < FINE[0] ? 'fast' : p > FINE[1] ? 'slow' : 'right'; };

const OLD = 'If the beans are more than a month old, try a fresh bag. Old beans make thin coffee whatever you do.';
const CLEAN = 'Still bitter? Clean the machine. Old coffee oil tastes bitter too.';

export function advise(s: Shot, last?: Tried): Advice {
  const target = usual(s.dose), share = s.out === null ? 1 : s.out / target, p = pace(s), flow = speed(s), shot = s.seconds === null ? 'Your shot' : `${s.seconds} seconds`;
  const amount = `${s.out} g`, few = share < 0.8, many = share > 1.2;
  /** Said when the time is missing, because then the grind is a good guess and no more. */
  const guess = p === undefined ? 'You didn’t time it, so this is my best guess. Time the next one and I can be surer.' : undefined;
  const make = (fix: Fix, title: string, why: string, more: Partial<Advice> = {}): Advice => ({ fix, title, why, aim: target, unsure: guess, ...more });

  const grind = (way: 'finer' | 'coarser', why: string, more: Partial<Advice> = {}) => {
    // Going back on yourself means the right setting is in between.
    const back = last && (last.fix === 'finer' || last.fix === 'coarser') && last.fix !== way;
    const far = p !== undefined && (way === 'finer' ? p < 15 : p > 55);
    return make(way, back ? `Go back half a step, a little ${way}` : `Grind ${far ? 'two steps' : 'one step'} ${way}`, back ? `${why} The right setting is between this one and the last.` : why, more);
  };
  const run = (way: 'longer' | 'shorter', to: number, why: string, more: Partial<Advice> = {}) => { const aim = Math.round(to); return make(way, `${way === 'longer' ? 'Let it run to' : 'Stop at'} about ${aim} g`, why, { aim, ...more }); };
  const most = `Your shot took ${shot}, and most take ${TIME[0]} to ${TIME[1]}.`;
  /** A shot can take a normal time and still be fast, if a lot came out. */
  const fast = s.seconds !== null && s.seconds < TIME[0] ? most : `${amount} in ${shot} is fast.`, slow = s.seconds !== null && s.seconds > TIME[1] ? most : `${amount} in ${shot} is slow.`;
  const level = (why: string, more: Partial<Advice> = {}) => make('level', 'Level the coffee before you press', why, { or: 'Break up any clumps, spread the coffee flat, then press straight down. Leave the grind where it is.', unsure: undefined, ...more });
  const best = s.roast ? HEAT[s.roast] : undefined;
  const heat = (way: 'hotter' | 'cooler', why: string, or: string) => make(way, `Try water 1 or 2 °C ${way}`, `${why}${best ? ` A ${s.roast} roast likes about ${best} °C.` : ''}`, { or });

  if (s.taste === 'good') return make('keep', 'Change nothing', flow === 'right' || flow === undefined ? 'You found it. Use the same numbers next time.' : `${shot} is unusual, but taste comes first. Use the same numbers next time.`, { aim: s.out ?? target, unsure: undefined });
  if (s.taste === 'both') return level('Sour and bitter together usually means water found a weak spot and rushed through it. That part of the coffee gave too much, and the rest too little.');

  // Hardly anything came out in the time it had: nothing else matters until water can get through.
  if (flow === 'slow' && few) return grind('coarser', `Only ${amount} in ${shot} means water can barely get through the coffee.`);

  if (s.taste === 'sour') {
    if (flow === 'fast' && !(few && p! >= 17)) return grind('finer', `${fast} The water ran through too fast to pick up the sweet flavours.`);
    if (few) return run('longer', target, `You stopped at ${amount}. The sharp flavours come out first, and the sweet ones follow.`);
    if (flow === 'slow') return level('Slow shots usually taste bitter, not sour. Water may be finding a weak spot instead of passing through all the coffee.', { unsure: 'Your time and your taste point different ways, so I’m less sure about this one.' });
    if (flow === undefined) return grind('finer', 'Sour usually means the water ran through too fast to pick up the sweet flavours.');
    if (s.roast === 'light') return heat('hotter', 'Your time is right. Light beans give up their flavour slowly, and hotter water helps.', `Can’t change the temperature? Let it run to about ${Math.round((s.out ?? target) * 1.12)} g instead.`);
    if (share <= 1.08) return run('longer', (s.out ?? target) * 1.12, 'Your time is right, so the grind is close. A little more water picks up more of the sweet flavours.');
    return heat('hotter', 'Your time and amount are fine. Hotter water picks up more flavour.', 'Can’t change the temperature? Grind one step finer instead.');
  }
  if (s.taste === 'bitter') {
    if (flow === 'slow') return grind('coarser', `${slow} The water stayed too long and picked up harsh flavours.`, { or: CLEAN });
    if (many) return run('shorter', target, `${amount} is a lot from ${s.dose ?? 18} g of coffee. The last part is mostly water and bitter flavours.`, { or: CLEAN });
    if (flow === 'fast') return level('Fast shots usually taste sour, not bitter. Water may be rushing through one weak spot and taking too much from it.', { or: CLEAN, unsure: 'Your time and your taste point different ways, so I’m less sure about this one.' });
    if (flow === undefined) return grind('coarser', 'Bitter usually means the water stayed too long and picked up harsh flavours.', { or: CLEAN });
    if (s.roast === 'dark') return heat('cooler', 'Your time is right. Dark beans give up their flavour easily, and cooler water is gentler.', `Can’t change the temperature? Stop at about ${Math.round((s.out ?? target) * 0.88)} g instead.`);
    if (share >= 0.92) return run('shorter', (s.out ?? target) * 0.88, 'Your time is right, so the grind is close. The bitter flavours come out last, so stop a little sooner.', { or: CLEAN });
    return heat('cooler', 'Your time and amount are fine. Cooler water is gentler on the coffee.', CLEAN);
  }
  if (s.taste === 'weak') {
    if (flow === 'fast' && !few) return grind('finer', `${fast} The water ran through too fast to pick up much flavour.`, { or: OLD });
    if (many) return run('shorter', target, `${amount} is a lot from ${s.dose ?? 18} g of coffee. Less water makes it richer.`, { or: OLD });
    if (share >= 0.86) return run('shorter', (s.out ?? target) * 0.84, 'The same coffee with less water tastes richer.', { or: OLD, unsure: undefined });
    return make('more', 'Use half a gram more coffee', 'You already stop early, so the next step is more coffee. Only do this if it still fits your basket.', { or: OLD, aim: s.out ?? target, unsure: undefined });
  }
  // Too strong
  if (flow === 'slow') return grind('coarser', `${slow} Slow shots come out thick and heavy.`, { or: 'Or add a little hot water. That’s an americano.' });
  if (share <= 1.2) return run('longer', share < 0.92 ? target : (s.out ?? target) * 1.15, 'More water with the same coffee makes it lighter.', { or: 'Or add a little hot water. That’s an americano.', unsure: undefined });
  return make('less', 'Use half a gram less coffee', 'You already let it run long, so the next step is less coffee.', { or: 'Or add a little hot water. That’s an americano.', aim: s.out ?? target, unsure: undefined });
}

/** What changed since the last try, in a line. Nothing if there's nothing useful to say. */
export function compare(last: Tried, now: Shot): string | undefined {
  const a = pace(last), b = pace(now);
  if (now.taste === 'good') return last.taste === 'good' ? undefined : 'That did it.';
  if ((last.fix === 'finer' || last.fix === 'coarser') && a !== undefined && b !== undefined && last.seconds !== null && now.seconds !== null) {
    const times = `Last time ${last.seconds} seconds, now ${now.seconds}.`, slower = b - a, moved = last.fix === 'finer' ? slower : -slower;
    if (moved < 1.5) return `${times} The new grind hasn’t shown up yet. Old grounds stay in the grinder, so grind a little and throw it away first.`;
    const there = speed(now);
    if (there === 'right') return `${times} That’s a normal speed now.`;
    if ((there === 'fast') === (last.fix === 'finer')) return `${times} The right way, so keep going.`;
    return `${times} That went a bit too far.`;
  }
  if (last.taste !== now.taste) return `Last time it was ${tastes.find((t) => t.id === last.taste)!.name.toLowerCase()}, now it’s ${tastes.find((t) => t.id === now.taste)!.name.toLowerCase()}.`;
  return undefined;
}

/** The link that opens the machine set like this shot. Its grind is the one whose shot runs closest to the real time. */
export function machineLink(s: Shot) {
  const basket = basketOf(s.dose), [lo, hi] = DOSES[basket].range, base = { ...start(s.roast ?? 'medium', basket), dose: clamp(s.dose ?? basket, lo, hi) };
  const grams = Math.min(s.out ?? usual(s.dose), basket === 7 ? 38 : 55), grinds = Array.from({ length: DIALS.grind[1] }, (_, i) => i + 1);
  const off = (grind: number) => { const t = new Brew({ ...base, grind }).timeFor(grams); return Math.abs(Math.min(t, 90) - s.seconds!); };
  const grind = s.seconds === null ? base.grind : grinds.reduce((best, g) => (off(g) < off(best) ? g : best));
  return `/machine/?from=brewmate&roast=${base.roast}&dose=${base.dose}&grind=${grind}`;
}

// ---------- remembering ----------
export const KEY = 'beans-shots';
const near = (x: unknown, [lo, hi]: readonly [number, number, number]) => (typeof x === 'number' && Number.isFinite(x) ? clamp(x, lo, hi) : null);
/** The last shot from this browser. Anything damaged is ignored. */
export function read(saved: string | null): Tried | undefined {
  try {
    const x = JSON.parse(saved!) as Partial<Tried> | null;
    if (!x || !tastes.some((t) => t.id === x.taste)) return undefined;
    const shot: Shot = { taste: x.taste!, dose: near(x.dose, LIMITS.dose), out: near(x.out, LIMITS.out), seconds: near(x.seconds, LIMITS.seconds), roast: x.roast && Object.hasOwn(HEAT, x.roast) ? x.roast : null };
    const fixes: Fix[] = ['finer', 'coarser', 'longer', 'shorter', 'hotter', 'cooler', 'level', 'more', 'less', 'keep'];
    const again = advise(shot), whole = fixes.includes(x.fix!) && typeof x.said === 'string' && x.said.length < 80;
    return { ...shot, fix: whole ? x.fix! : again.fix, said: whole ? x.said! : again.title };
  } catch { return undefined; }
}

export const sources = [
  { name: 'Bean Box', url: 'https://beanbox.com/blog/espresso-sour-bitter-watery-fix' },
  { name: 'Klatch Coffee', url: 'https://www.klatchcoffee.com/blogs/knowledgebase/how-to-dial-in-your-espresso' },
  { name: 'Breville', url: 'https://www.breville.com/en-us/blog/coffee-and-espresso/how-to-dial-in-espresso' },
  { name: 'Istituto Nazionale Espresso Italiano', url: 'https://www.nespressoguide.com/files/File/istituzionale_inei_hq_en.pdf' },
];
