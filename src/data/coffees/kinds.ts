// What each thing in a cup is, so tasting, comparing and searching all agree. Some layers are coloured like what
// they're mixed with, so the name is looked at first.
import type { Layer } from '../types';

export type Kind = 'espresso' | 'coffee' | 'milk' | 'foam' | 'cream' | 'sweet' | 'fruit' | 'tea' | 'spirit' | 'water' | 'ice cream' | 'ice' | 'whipped';
const BY_NAME: [RegExp, Kind][] = [
  [/whiskey|vodka|liqueur|licor|\brum\b|grappa|irish cream|brandy|tequila|amaretto|curaçao/i, 'spirit'],
  [/ice cream/i, 'ice cream'],
  [/crushed ice/i, 'ice'],
  [/juice|coconut water|lemonade|pulp|^(banana|avocado)$/i, 'fruit'],
  [/\btea\b|matcha/i, 'tea'],
  [/water$/i, 'water'],
  [/condensed milk|syrup|jaggery (?!coffee)|purée|chocolate(?! milk)|sugar/i, 'sweet'],
  [/milk foam|cold foam/i, 'foam'],
  [/milk|yogurt/i, 'milk'],
  [/cream|half and half|^butter$|coconut oil/i, 'cream'],
];
const BY_INGREDIENT: [RegExp, Kind][] = [
  [/^espresso$/, 'espresso'],
  [/^whipped$/, 'whipped'],
  [/^(milk-foam|cold-foam)$/, 'foam'],
  [/^(steamed-milk|cold-milk|oat-milk|evaporated-milk)$/, 'milk'],
  [/^(cream|orange-cream|egg-cream)$/, 'cream'],
  [/^water$/, 'water'],
  [/coffee$|^kopi$/, 'coffee'],
];
export const kindOf = ({ name, ingredient }: Layer): Kind => (BY_NAME.find(([test]) => test.test(name)) ?? BY_INGREDIENT.find(([test]) => test.test(ingredient)))?.[1] ?? 'sweet';
/** Whether it brings coffee with it. Coffee liqueur does a little, but nobody drinks it for that. */
export const isCoffee = (l: Layer) => /^(espresso|coffee|light-coffee|kopi)$/.test(l.ingredient) && ['espresso', 'coffee'].includes(kindOf(l)) || (/coffee/i.test(l.name) && kindOf(l) !== 'spirit');

/** A name in the middle of a sentence. */
export const small = (name: string) => (/^(AeroPress|Arabic|Asbach|Asiático|Biscoff|Calypso|Baileys|Einspänner|French|Greek|Hong Kong|Ipoh|Irish|Japanese|Licor|Mexican|Mont Blanc|Moroccan|Pharisäer|Raf|Rüdesheimer|Scandinavian|Singapore|South|Spanish|Thai|Turkish|Vietnamese|Wiener)/.test(name) ? name : name.toLowerCase());
