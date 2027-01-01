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

export const coffee: Need = { amount: '{18} g', what: 'ground coffee', why: 'About {3} level tablespoons, but a scale is far more reliable.' };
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

/** For drinks where the shot goes over ice, last or nearly last. */
export const pullOver = (fill: number, how = 'over the top', each = 'over each glass'): Step => ({
  ...pull(fill),
  do: `Pull a double espresso and pour it ${how}: 18 g of coffee in, [36|e] g out, in about [25 to 30|time] seconds.`,
  two: `Pull two double espressos and pour one ${each}: 18 g of coffee in, [36|e] g out, in about [25 to 30|time] seconds.`,
});
/** The first thing in the glass: a syrup or a sauce, for hot drinks. */
export const sweeten = (ml: number, what: string, why?: string): Step => ({ do: `Put [${ml}|0] ml of ${what} in the glass.`, two: `Put [${ml}|0] ml of ${what} in each glass.`, why, fill: 1 });
/** The same for iced drinks, where the ice goes in with it. */
export const sweetenIced = (ml: number, what: string, why?: string): Step => ({ do: `Put [${ml}|0] ml of ${what} in a tall glass, and fill it with ice.`, two: `Put [${ml}|0] ml of ${what} in each tall glass, and fill them with ice.`, why, fill: 1 });
export const coldMilk = (ml: number, layer: number, what = 'cold milk'): Step => ({ do: `Pour in [${ml}|${layer}] ml of ${what}.`, two: `Pour [${ml}|${layer}] ml of ${what} into each.`, fill: layer + 1 });
export const fillWithIce: Step = { do: 'Fill a tall glass with ice.', two: 'Fill two tall glasses with ice.', fill: 0 };
export const steamed = 'It grows as you steam it.';
/** Said on drinks that every café makes its own way. */
export const NO_ORIGINAL = 'There’s no single original recipe for a flavoured latte. This one follows published recipes, and every café has its own.';
export const TORANI = 'The first flavoured latte is usually credited to Torani, a syrup company from San Francisco, in 1982.';
