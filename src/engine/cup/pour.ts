// What has been poured after t seconds. No drawing in here.
import type { Drink } from '../../data/types';
import { ingredients } from '../../data/coffees/ingredients';
import { clamp, lerp, smooth } from '../math';

const START = 0.35;   // pause before anything happens
const GAP = 0.35;     // pause between pours
export const FALL = 0.22; // time a stream takes to reach the cup
export const ICE_TIME = 1.25;

export interface LayerState { ml: number; amount: number; local: number }
export interface PourState {
  layers: LayerState[];
  /** Index of the layer being poured, or -1. */
  pouring: number;
  local: number;
  duration: number;
  /** 1 while crema is still churning, easing to 0 as it settles. */
  churn: number;
  /** Seconds since the last pour ended. Negative before that. */
  since: number;
  end: number;
}

export const emptyState = (drink: Drink): PourState => ({
  layers: drink.layers.map(() => ({ ml: 0, amount: 0, local: -1 })),
  pouring: -1, local: 0, duration: 0, churn: 0, since: -1, end: 0,
});

/** A pour that opens up, runs steadily, then tails off. */
export function poured(p: number) {
  const ramp = 0.16, x = clamp(p), full = 1 - ramp;
  if (x < ramp) return (x * x) / (2 * ramp) / full;
  if (x > 1 - ramp) return 1 - ((1 - x) * (1 - x)) / (2 * ramp) / full;
  return (x - ramp / 2) / full;
}

export const pourSeconds = (ingredient: string, ml: number) => 0.45 + ingredients[ingredient].pace * Math.sqrt(ml);

const ENOUGH = 4; // seconds of pouring that nobody minds
/** How much of its usual time each pour takes. A coffee with five things in it would take 15 seconds, so the longer it is, the more it hurries. */
export function hurry(drink: Drink) {
  let all = 0;
  for (const l of drink.layers) if (!l.rises) all += pourSeconds(l.ingredient, l.ml) + GAP;
  return all > ENOUGH ? (ENOUGH + (all - ENOUGH) * 0.35) / all : 1;
}

/** The moment in the pour when layer `index` holds `ml`. Lets a drink carry on from where it was. */
export function timeOf(drink: Drink, index: number, ml: number) {
  const pace = hurry(drink);
  let begin = START + (drink.ice ? ICE_TIME : 0);
  for (let i = 0; i < index; i++) if (!drink.layers[i].rises) begin += (pourSeconds(drink.layers[i].ingredient, drink.layers[i].ml) + GAP) * pace;
  const layer = drink.layers[index];
  // A hair earlier, or a rounding error could let the next pour begin while the cup waits.
  if (!layer || ml <= 0) return begin - FALL - 0.001;
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (poured(mid) * layer.ml < ml) lo = mid; else hi = mid; }
  return begin + lo * pourSeconds(layer.ingredient, layer.ml) * pace;
}

/** Writes into `out`, so nothing is created while animating. */
export function pourAt(drink: Drink, t: number, out: PourState) {
  const pace = hurry(drink);
  let begin = START + (drink.ice ? ICE_TIME : 0);
  let lastEnd = begin;
  out.pouring = -1;
  out.churn = 0;
  for (let i = 0; i < drink.layers.length; i++) {
    const layer = drink.layers[i], state = out.layers[i];
    if (layer.rises && i > 0) {
      const after = t - lastEnd;
      const churn = after < 0 ? 1 : Math.exp(-after / 2.4);
      const fade = lerp(1, 0.55, smooth((after - 20) / 100));
      state.amount = out.layers[i - 1].amount;
      state.local = out.layers[i - 1].local - 0.5;
      state.ml = layer.ml * state.amount * (1 + 1.1 * churn) * fade;
      out.churn = churn * clamp(state.amount * 8);
      continue;
    }
    const duration = pourSeconds(layer.ingredient, layer.ml) * pace;
    state.local = t - begin;
    state.amount = poured(state.local / duration);
    state.ml = layer.ml * state.amount;
    if (state.local > -FALL && state.local < duration + FALL) {
      out.pouring = i; out.local = state.local; out.duration = duration;
    }
    lastEnd = begin + duration;
    begin = lastEnd + GAP * pace;
  }
  out.end = lastEnd;
  out.since = t - lastEnd;
  return out;
}
