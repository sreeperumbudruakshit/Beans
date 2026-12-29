// Pouring for Make your own: every amount can change at any moment, and the cup catches up. No drawing in here.
import { ingredients } from '../../data/coffees/ingredients';
import type { Drink } from '../../data/types';
import { approach, smooth } from '../math';
import { emptyState, FALL, type PourState } from './pour';

const REST = 0.12; // pause between two pours

export class LivePour {
  state: PourState;
  private wait: number;
  private active = -1;
  private local = 0;
  private ending = 0;

  /** `from` is a pour that has already started, so it can carry on without emptying the cup. */
  constructor(public drink: Drink, wait = 0, from?: PourState) {
    this.state = emptyState(drink); this.wait = wait;
    if (from) { this.state.layers = from.layers.map((l) => ({ ...l })); this.state.churn = from.churn; }
  }

  /** Changes the amounts. Things that were taken out stay in the list at 0 ml until they have drained away. */
  change(to: Drink) {
    const old = this.drink.layers, was = new Map(old.map((l, i) => [l.key, this.state.layers[i]])), pouring = old[this.active]?.key;
    const layers = [...to.layers];
    old.forEach((l, i) => {
      if (layers.some((n) => n.key === l.key) || this.state.layers[i].ml < 0.05) return;
      // Stay just above whatever it was sitting on.
      let at = 0;
      for (let k = i - 1; k >= 0 && !at; k--) at = layers.findIndex((n) => n.key === old[k].key) + 1;
      layers.splice(at, 0, { ...l, ml: 0 });
    });
    this.drink = { ...to, layers };
    this.state.layers = layers.map((l) => was.get(l.key) ?? { ml: 0, amount: 0, local: -1 });
    this.active = this.ending ? -1 : layers.findIndex((l) => l.key === pouring);
    this.state.pouring = this.active;
  }
  /** Something that was taken out has now drained away. */
  get spent() { return this.drink.layers.some((l, i) => l.ml === 0 && this.state.layers[i].ml < 0.05); }
  get settled() { return this.active < 0 && this.drink.layers.every((l, i) => l.rises || Math.abs(l.ml - this.state.layers[i].ml) < 0.05); }

  step(dt: number, instant = false) {
    const { state, drink } = this, { layers } = state;
    if (instant) { layers.forEach((s, i) => { s.ml = drink.layers[i].ml; }); this.active = -1; this.wait = 0; }
    state.churn *= Math.exp(-dt / 2.4);
    for (let i = 0; i < layers.length; i++) {
      const { rises, ml } = drink.layers[i];
      // Crema grows and shrinks with the espresso under it.
      if (rises && i > 0 && !instant) layers[i].ml += ((ml * layers[i - 1].ml) / (drink.layers[i - 1].ml || Infinity) - layers[i].ml) * approach(2, dt);
      const s = layers[i], less = drink.layers[i].ml - s.ml;
      if (!rises && less < 0 && (i !== this.active || this.ending)) s.ml = less > -0.05 ? drink.layers[i].ml : s.ml + less * approach(9, dt);
      s.amount = s.ml > 0.2 ? 1 : 0;
      s.local = s.ml > 0.2 ? Math.max(0, s.local) + dt : -1;
    }
    state.pouring = -1;
    if (this.active < 0 && (this.wait -= dt) <= 0) {
      this.active = drink.layers.findIndex((l, i) => !l.rises && l.ml - layers[i].ml > 0.05);
      this.local = -FALL; this.ending = 0;
    }
    if (this.active >= 0) {
      const s = layers[this.active], part = drink.layers[this.active], left = part.ml - s.ml;
      this.local += dt;
      if (this.local > 0 && !this.ending) {
        // Hurries when more things are waiting to be poured.
        const waiting = drink.layers.filter((l, i) => !l.rises && i !== this.active && l.ml - layers[i].ml > 0.05).length;
        // The amount may have been turned down while it was pouring.
        if (left <= 0.05) this.ending = this.local;
        // Fast while there's a lot to go, then slower, so a small change is quick and a big one isn't slow.
        else {
          s.ml = Math.min(part.ml, s.ml + ((left + 4) / (ingredients[part.ingredient].pace * 2)) * (1 + waiting * 0.6) * smooth(this.local / 0.25) * dt);
          if (s.ml >= part.ml) this.ending = this.local;
        }
      }
      state.pouring = this.active;
      state.local = this.local;
      state.duration = this.ending || this.local + 1;
      if (this.ending && this.local > this.ending + FALL) { this.active = -1; this.ending = 0; this.wait = REST; state.pouring = -1; }
    }
    state.since = this.settled ? Math.max(0, state.since) + dt : -1;
    if (instant) state.since = 40;
    return state;
  }
}
