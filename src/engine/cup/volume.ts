// Turns millilitres into a height inside a real cup. No drawing in here.
import type { Vessel } from '../../data/types';
import { clamp, monotoneCurve } from '../math';

const STEPS = 400;
export const ICE_DENSITY = 0.917; // g per ml

export class CupShape {
  readonly height: number;
  /** How much the drawn shape had to be scaled to hold exactly its stated amount. */
  readonly fit: number;
  private readonly radii = new Float64Array(STEPS + 1);
  private readonly volume = new Float64Array(STEPS + 1);

  constructor(readonly vessel: Vessel) {
    this.height = vessel.height;
    const curve = monotoneCurve(vessel.profile);
    for (let i = 0; i <= STEPS; i++) this.radii[i] = curve(i / STEPS);
    this.measure();
    this.fit = Math.sqrt(vessel.capacityMl / this.volume[STEPS]);
    for (let i = 0; i <= STEPS; i++) this.radii[i] *= this.fit;
    this.measure();
  }

  private measure() {
    const slice = (Math.PI * this.height) / STEPS;
    for (let i = 1; i <= STEPS; i++) {
      const a = this.radii[i - 1], b = this.radii[i];
      this.volume[i] = this.volume[i - 1] + (slice * (a * a + a * b + b * b)) / 3;
    }
  }

  private at(table: Float64Array, h: number) {
    const x = clamp(h / this.height) * STEPS, i = Math.min(STEPS - 1, Math.floor(x));
    return table[i] + (table[i + 1] - table[i]) * (x - i);
  }

  /** Inside radius at a height, in cm. */
  radiusAt(h: number) { return this.at(this.radii, h); }

  /** Millilitres the cup holds up to a height. */
  volumeBelow(h: number) { return this.at(this.volume, h); }

  /** Height the liquid reaches, counting any ice that pushes it up. */
  heightFor(ml: number, ice?: IcePile) {
    let lo = 0, hi = this.height;
    for (let i = 0; i < 26; i++) {
      const mid = (lo + hi) / 2;
      const liquid = this.volumeBelow(mid) - (ice ? ice.displacedBelow(mid) : 0);
      if (liquid < ml) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
}

/**
 * A pile of ice in a cup. It sits on the bottom until there is enough liquid, then floats.
 * Floating ice pushes aside its own weight in liquid (Archimedes), so 120 g displaces 120 ml.
 */
export class IcePile {
  readonly volumeMl: number;
  readonly afloatMl: number;
  readonly floatHeight: number;
  /** Share of the cup taken up by ice, up to the top of the pile. */
  private readonly packing: number;

  constructor(private readonly cup: CupShape, grams: number, readonly top: number) {
    this.volumeMl = grams / ICE_DENSITY;
    this.afloatMl = grams;
    this.packing = this.volumeMl / cup.volumeBelow(top);
    this.floatHeight = cup.heightFor(this.afloatMl / this.packing);
  }

  displacedBelow(h: number) {
    return Math.min(this.packing * this.cup.volumeBelow(Math.min(h, this.top)), this.afloatMl);
  }

  /** How far the pile has lifted off the bottom. */
  lift(level: number) { return Math.max(0, level - this.floatHeight); }
}
