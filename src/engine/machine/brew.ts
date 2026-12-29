// How an espresso shot runs, worked out from what you chose. No drawing in here.
// A teaching model: the directions and the usual ranges come from the sources below,
// and the numbers in between are tuned so that a standard shot behaves like a standard shot.
//
//   Standard shot, 18 g in and 36 g out in 25 to 30 s:
//     https://clivecoffee.com/blogs/learn/espresso-extraction-time-ratio-a-complete-guide-clive-coffee
//   Single shot, 7 g in and 25 ml out in 25 s, the Italian standard:
//     https://www.nespressoguide.com/files/File/istituzionale_inei_hq_en.pdf
//   Flow rises with pressure at first, then levels off from about 6 bar as the coffee is squeezed:
//     Waszkiewicz et al., Physics of Fluids 38, 063113 (2026), https://arxiv.org/abs/2512.21528
//     https://dailycoffeenews.com/2026/09/08/why-more-pressure-doesnt-necessarily-mean-faster-espresso/
//   18 to 22% taken out of the coffee tastes balanced, less is sour, more is bitter:
//     https://en.wikipedia.org/wiki/Coffee_extraction
//   Dark roasts dissolve more easily than light ones, and want cooler water:
//     https://clivecoffee.com/blogs/learn/how-water-temperature-affects-espresso-extraction-clive-coffee
//   How hard you tamp hardly matters, but a tilted tamp lets water break through:
//     https://sevenmiles.com.au/editorial/tamping-coffee
//   Light roasts and old beans make less crema:
//     https://clivecoffee.com/blogs/learn/why-your-espresso-crema-disappears-too-fast
import { clamp, lerp } from '../math';

export type Roast = 'light' | 'medium' | 'dark';
export type Age = 'fresh' | 'rested' | 'old';
/** Grams of coffee a basket is made for: 18 for a double shot, 7 for a single. */
export type Basket = 18 | 7;
export interface Recipe {
  roast: Roast;
  age: Age;
  /** 1 is coarse, 10 is fine. */
  grind: number;
  basket: Basket;
  /** Grams of coffee. */
  dose: number;
  /** 0 is a level tamp, 1 is badly tilted. */
  tilt: number;
  /** Bar. */
  pressure: number;
  /** Degrees Celsius. */
  heat: number;
}
export const LIMITS = { grind: [1, 10, 1], pressure: [3, 12, 0.5], heat: [86, 97, 1] } as const;
/** Least, most and step for the coffee in each basket, and the part that suits it. */
export const DOSES: Record<Basket, { range: [number, number, number]; good: [number, number] }> = { 18: { range: [14, 21, 0.5], good: [17, 19] }, 7: { range: [5, 9, 0.5], good: [6.5, 7.5] } };
/** Grams in the cup from a full basket. */
export const YIELD: Record<Basket, number> = { 18: 36, 7: 25 };
/** Grams in the cup to aim for. */
export const aim = (r: Recipe) => (r.dose * YIELD[r.basket]) / r.basket;
/** A single reaches its amount a little sooner: about 25 seconds, where a double takes 25 to 30. */
const PACE: Record<Basket, number> = { 18: 1, 7: 1.12 };
/** How big a basket's shot is, compared with the double. */
export const sizeOf = (r: Recipe) => YIELD[r.basket] / YIELD[18];
/** Water temperature that suits each roast. */
export const HEAT: Record<Roast, number> = { light: 96, medium: 93, dark: 90 };
/** A good place to start for a roast. */
export const start = (roast: Roast, basket: Basket = 18): Recipe => ({ roast, age: 'rested', grind: 6, basket, dose: basket, tilt: 0, pressure: 9, heat: HEAT[roast] });

const STEP = 0.1;           // seconds between calculated moments
export const LONGEST = 75;  // seconds
export const FULLEST = 58;  // grams from the double basket, so the glass never overflows
const TAIL = 0.55;          // seconds it keeps dripping after you stop

const MOST = 0.28;          // the part of a bean that can dissolve
const EASE = { light: 0.85, medium: 1, dark: 1.2 };

/** How fast water passes compared with 9 bar. Levels off, as the study found. */
export const push = (bar: number) => (1 - Math.exp(-((bar / 3.2) ** 1.5))) / (1 - Math.exp(-((9 / 3.2) ** 1.5)));
/** How much the coffee holds the water back. 1 is a standard shot. */
export const hold = (r: Recipe) => 1.28 ** (r.grind - 6) * (r.dose / r.basket) ** 2.2 * (1 - 0.35 * r.tilt);

export interface Moment {
  /** Grams per second. */
  flow: number;
  /** Grams in the cup. */
  grams: number;
  /** Grams of coffee dissolved in the cup. */
  solids: number;
  /** How rich the stream is right now: 1 at the start of a standard shot, falling towards 0. */
  rich: number;
}

export class Shot {
  /** When the first drops appear, and when the machine stops by itself. */
  readonly firstDrop: number;
  readonly end: number;
  /** Share of the drink that is coffee, compared with the double: a single shot is made a little thinner. */
  readonly thinner: number;
  private moments: Moment[] = [];

  constructor(readonly recipe: Recipe) {
    const r = recipe, slow = hold(r), pushed = push(r.pressure);
    // A single is the same shot on a smaller scale, so everything is worked out as a double and then scaled.
    const size = sizeOf(r), part = r.basket / 18, dose = r.dose / part, pace = PACE[r.basket];
    this.thinner = part / size;
    this.firstDrop = (6.5 * slow ** 0.7) / pushed ** 0.6 / pace;
    const steady = (1.5 * pushed) / slow;
    // Hotter water and finer coffee give up their flavour sooner. A tilted tamp leaves some of it untouched.
    const ease = 0.6 * EASE[r.roast] * (1 + 0.022 * (r.heat - 93)) * (1 + 0.03 * (r.grind - 6)) * (1 - 0.22 * r.tilt);
    let grams = 0, solids = 0, t = 0;
    for (; t <= LONGEST && grams < FULLEST; t += STEP) {
      const since = (t - this.firstDrop) * pace;
      // Opens up over a few seconds, then speeds up a little as coffee dissolves and leaves gaps.
      const flow = since < 0 ? 0 : pace * steady * (1 - Math.exp(-since / 2)) * (1 + 0.45 * (1 - Math.exp(-grams / 25)));
      const left = 1 - solids / (MOST * dose);
      // Water that passes slowly has longer to dissolve the coffee.
      const leaving = MOST * left * ease * (1.5 / Math.max(steady, 0.05)) ** 0.45;
      this.moments.push({ flow: flow * size, grams: grams * size, solids: solids * part, rich: leaving / (MOST * 0.6) });
      grams += flow * STEP;
      solids += Math.min(leaving, 0.4) * flow * STEP;
    }
    this.end = t - STEP;
  }

  /** The shot after `t` seconds, if it was stopped at `stop`. Writes into `out`, so nothing is created while animating. */
  at(t: number, stop: number, out: Moment): Moment {
    const x = clamp(Math.min(t, stop) / STEP, 0, this.moments.length - 1), i = Math.min(Math.floor(x), this.moments.length - 2), k = x - i;
    const a = this.moments[i], b = this.moments[i + 1];
    out.flow = lerp(a.flow, b.flow, k); out.grams = lerp(a.grams, b.grams, k); out.solids = lerp(a.solids, b.solids, k); out.rich = lerp(a.rich, b.rich, k);
    const after = Math.min(t, 1e6) - Math.min(stop, this.end);
    if (after > 0) {
      const gone = Math.exp(-after / TAIL), extra = out.flow * TAIL * (1 - gone);
      out.solids += extra * Math.min(out.rich * MOST * 0.6, 0.4) * this.thinner;
      out.grams += extra;
      out.flow *= gone;
    }
    return out;
  }
  /** Seconds until this much is in the cup. */
  timeFor(grams: number) { const i = this.moments.findIndex((m) => m.grams >= grams); return i < 0 ? Infinity : i * STEP; }
}
export const emptyMoment = (): Moment => ({ flow: 0, grams: 0, solids: 0, rich: 1 });

/** Crema in ml when the shot ends. */
export function crema(r: Recipe, grams: number) {
  const gas = { fresh: 1.35, rested: 1, old: 0.3 }[r.age] * { light: 0.7, medium: 1, dark: 1.1 }[r.roast];
  return 6 * sizeOf(r) * gas * clamp(hold(r) ** 0.5, 0.35, 1.1) * clamp((r.pressure - 1.5) / 5, 0.2, 1) * clamp(grams / sizeOf(r) / 30, 0, 1.1);
}
/** How dark the crema is: 0 very pale, 0.5 hazelnut, 1 very dark. */
export const cremaShade = (r: Recipe) => clamp(0.5 + Math.log2(hold(r) / push(r.pressure)) * 0.32 + { light: -0.08, medium: 0, dark: 0.1 }[r.roast], 0, 1);

export interface Change { key: 'grind' | 'dose' | 'pressure' | 'heat' | 'tilt' | 'stop'; to: number; say: string; why: string }
export interface Result {
  recipe: Recipe; seconds: number; grams: number;
  /** Share of the coffee that ended up in the cup, in percent. */
  taken: number;
  /** Share of the drink that is coffee, in percent, on the double's scale. */
  strength: number;
  taste: 'sour' | 'balanced' | 'bitter';
  body: 'weak' | 'good' | 'strong';
  uneven: boolean;
  title: string; story: string;
  /** The one thing to change next. Nothing if the shot was good. */
  change?: Change;
}

export const TAKEN = [18, 22], STRENGTH = [7.5, 12.5];
/** Rounded, unless rounding would hide which side of the limit it is on: 22.3 is over, and must not read as 22. */
export const percent = (taken: number) => { const r = Math.round(taken); return (r === TAKEN[0] && taken < r) || (r === TAKEN[1] && taken > r) ? taken.toFixed(1) : String(r); };
const round = (x: number, to = 1) => Math.round(x / to) * to;

export function judge(shot: Shot, stop: number): Result {
  const r = shot.recipe, end = Math.min(stop, shot.end), m = shot.at(end + 60, end, emptyMoment());
  const taken = m.grams > 0.5 ? (100 * m.solids) / r.dose : 0, strength = m.grams > 0.5 ? (100 * m.solids) / m.grams / shot.thinner : 0, usual = aim(r);
  const taste = taken < TAKEN[0] ? 'sour' : taken > TAKEN[1] ? 'bitter' : 'balanced';
  const body = strength < STRENGTH[0] ? 'weak' : strength > STRENGTH[1] ? 'strong' : 'good';
  const uneven = r.tilt > 0.3, seconds = end;
  const result: Result = { recipe: r, seconds, grams: m.grams, taken, strength, taste, body, uneven, title: '', story: '' };
  result.change = advise(result);

  if (m.grams < 4 * sizeOf(r)) {
    result.title = 'Hardly any coffee';
    result.story = shot.firstDrop > 14 ? 'The coffee is packed so tightly that water can barely get through.' : 'You stopped just as it was getting started.';
    return result;
  }
  const middle = body === 'good' ? '' : body === 'weak' ? ' and thin' : ' and very strong';
  result.title = taste === 'balanced' ? (uneven ? 'Good, but uneven' : body === 'good' ? 'Balanced' : body === 'weak' ? 'A bit thin' : 'Very strong') : taste === 'sour' ? `Sour${middle}` : `Bitter${middle}`;
  const by = PACE[r.basket], pace = seconds * by < 21 && m.grams > usual * 0.75 ? 'The water rushed through' : shot.timeFor(usual) * by > 36 ? 'The water struggled to get through' : 'The water passed at a good speed';
  result.story = uneven ? 'The coffee was pressed at an angle, so water broke through the thin side. Part of the coffee gave too much, and the rest too little.'
    : taste === 'sour' ? `${pace}${pace.includes('good') ? ', but' : ', so'} it only took ${percent(taken)}% out of the coffee. The sharp flavours come out first, and the sweet ones never caught up.`
    : taste === 'bitter' ? `${pace}${pace.includes('good') ? ', but' : ', so'} it took ${percent(taken)}% out of the coffee. After the sweetness come harsh, bitter flavours.`
    : `${pace} and took ${percent(taken)}% out of the coffee: enough for sweetness, not enough for harshness.`;
  return result;
}

/** The single most useful thing to change, in the order a barista would check. */
function advise(x: Result): Change | undefined {
  const r = x.recipe, target = aim(r), limit = (key: 'grind' | 'heat', to: number) => clamp(to, LIMITS[key][0], LIMITS[key][1]);
  if (x.uneven) return { key: 'tilt', to: 0, say: 'Press when the tamper is level', why: 'A flat surface makes the water pass evenly.' };
  if (r.pressure < 6) return { key: 'pressure', to: 9, say: 'Set the pressure to 9 bar', why: 'Below about 6 bar, water moves slowly and makes little crema.' };
  if (Math.abs(r.dose - r.basket) > r.basket / 9) return { key: 'dose', to: r.basket, say: `Use ${r.basket} g of coffee`, why: `This basket is made for about ${r.basket} g.` };
  const good = x.taste === 'balanced' && x.body === 'good';
  if (good) return undefined;
  const finer = (n: number): Change => ({ key: 'grind', to: limit('grind', r.grind + n), say: n > 1 ? 'Grind two steps finer' : 'Grind one step finer', why: 'Finer coffee slows the water, so it takes more flavour with it.' });
  const coarser = (n: number): Change => ({ key: 'grind', to: limit('grind', r.grind - n), say: n > 1 ? 'Grind two steps coarser' : 'Grind one step coarser', why: 'Coarser coffee lets the water through sooner, so it takes less.' });
  // How long it takes to reach the usual amount says whether the grind is right.
  const usual = new Shot(r).timeFor(target) * PACE[r.basket];
  if (usual < 17) return finer(2);
  if (usual < 23) return finer(1);
  if (usual > 48) return coarser(2);
  if (usual > 36) return coarser(1);
  const share = x.grams / target;
  if (share < 0.875) return { key: 'stop', to: target, say: `Let it run to about ${round(target)} g`, why: 'The first part is the sharpest. The sweetness follows.' };
  if (share > 1.15) return { key: 'stop', to: target, say: `Stop at about ${round(target)} g`, why: 'The last part is mostly water and bitter flavours.' };
  if (x.taste === 'sour') return r.heat < HEAT[r.roast] ? { key: 'heat', to: HEAT[r.roast], say: `Heat the water to ${HEAT[r.roast]} °C`, why: 'Hotter water takes flavour out faster.' } : finer(1);
  if (x.taste === 'bitter') return r.heat > HEAT[r.roast] ? { key: 'heat', to: HEAT[r.roast], say: `Cool the water to ${HEAT[r.roast]} °C`, why: 'Cooler water is gentler on the coffee.' } : coarser(1);
  return x.body === 'weak' ? finer(1) : coarser(1);
}
