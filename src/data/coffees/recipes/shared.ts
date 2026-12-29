// What every recipe is made of, and the steps many of them share.
export interface Need { amount: string; what: string; why?: string }
export interface Step {
  do: string;
  /** Said instead when making two cups. */
  two?: string;
  why?: string;
  /** How many layers are in the cup once this step is done. */
  fill?: number;
}
export interface Recipe {
  id: string;
  time: string;
  needs: Need[];
  steps: Step[];
  roast: 'light' | 'medium' | 'dark';
  beans: string;
  grind: string;
  grindWhy: string;
  taste: string;
  /** Similar drinks, and how each one differs from this. */
  near: { id: string; how: string }[];
  story: string[];
  /** Said when the history is uncertain. */
  unsure?: string;
  storySources: string[];
}

export const coffee: Need = { amount: '{18} g', what: 'ground coffee', why: 'About 3 level tablespoons, but a scale is far more reliable.' };
export const pull = (fill: number): Step => ({
  do: 'Pull a double espresso: 18 g of coffee in, [36|e] g out, in about [25 to 30|time] seconds.',
  two: 'Pull two double espressos, one for each cup: 18 g of coffee in, [36|e] g out, in about [25 to 30|time] seconds.',
  why: 'Too fast tastes sour. Too slow tastes bitter.', fill,
});
export const FINE = 'Fine, a little finer than table salt.', FINE_WHY = 'Espresso water rushes through in seconds, so the coffee has to slow it down.';
export const swirl = 'Swirling mixes the bubbles back in, so the milk pours like wet paint.';


/** For drinks where the shot goes onto something already in the cup. */
export const pullOnto = (fill: number, onto = 'it', each = 'each'): Step => ({
  ...pull(fill),
  do: `Pull a double espresso onto ${onto}: 18 g of coffee in, [36|e] g out, in about [25 to 30|time] seconds.`,
  two: `Pull a double espresso onto ${each}: 18 g of coffee in, [36|e] g out, in about [25 to 30|time] seconds.`,
});
export const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
