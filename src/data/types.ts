/** All lengths are centimetres, so 1 cubic centimetre is 1 ml. */
export interface Vessel {
  id: string;
  name: string;
  /** How much it holds filled to the brim. The shape is scaled to match this exactly. */
  capacityMl: number;
  /** Inside depth. */
  height: number;
  /** Inside shape, bottom to top: [height 0–1, radius in cm]. */
  profile: [number, number][];
  wall: number;
  base: number;
  /** Handle path, as [cm out from the wall, height 0–1]. */
  handle?: { path: [number, number][]; thickness: number };
  /** Flat panels cut into the outside: how many, how deep (0–1), and how far up they reach (0–1). */
  panels?: { count: number; depth: number; top: number };
  /** How big its saucer is, compared with the cappuccino cup's. 0 for none. */
  saucer: number;
  /** Centimetres of table across the picture. Smaller means closer. */
  span: number;
  source: string;
}

export interface Ingredient {
  color: string;
  /** Seconds to pour, per square root of ml. Thick or slow things are higher. */
  pace: number;
  /** Falling stream: how many, and how thick in cm. */
  streams: number;
  thickness: number;
  foam?: boolean;
}

export interface Layer {
  /** Tells layers apart while a visitor changes them. */
  key?: string;
  name: string;
  ingredient: string;
  ml: number;
  /** Forms out of the layer below instead of being poured, like crema. */
  rises?: boolean;
  /** Centimetres over which it mixes into the layer below. */
  blend?: number;
  /** Mixes completely with the layer below: once poured, both take this ingredient's colour. */
  mixed?: string;
  /** Shown instead of an amount when the amount is only an estimate. */
  note?: string;
}

export interface Drink {
  id: string;
  name: string;
  tagline: string;
  vessel: string;
  hot: boolean;
  background: string;
  ice?: { grams: number };
  /** Bottom to top, in the order they are poured. */
  layers: Layer[];
  /** What the surface looks like from above. */
  surface: { look: 'crema' | 'art' | 'foam' | 'marbled' | 'plain'; color: string };
  sources: string[];
  /** Mixed by the visitor, so it can change while it is in the cup. */
  custom?: boolean;
}
