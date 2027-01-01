// What's really different between two coffees, worked out from their amounts.
import type { Item } from './coffees/menu';
import { kindOf, small } from './coffees/kinds';
import type { Layer } from './types';

type Kind = 'espresso' | 'coffee' | 'milk' | 'foam' | 'cream' | 'other';
const kind = (l: Layer): Kind => {
  const k = kindOf(l);
  // Coconut and oat milk have no milk in them, and egg cream has no cream.
  if (/^(coconut|oat|almond) milk|^egg|coconut oil/i.test(l.name)) return 'other';
  return k === 'espresso' || k === 'coffee' || k === 'foam' || k === 'milk' || k === 'cream' ? k : 'other';
};
export const contents = (layers: Layer[]) => {
  const sum: Record<Kind, number> = { espresso: 0, coffee: 0, milk: 0, foam: 0, cream: 0, other: 0 };
  for (const l of layers) if (!l.rises) {
    // Half milk, half cream.
    if (/^half and half/i.test(l.name)) { sum.milk += l.ml / 2; sum.cream += l.ml / 2; } else sum[kind(l)] += l.ml;
  }
  return sum;
};
/** Everything that isn't coffee, milk or cream, by its name. */
const extras = (layers: Layer[]) => layers.filter((l) => !l.rises && kind(l) === 'other').map((l) => small(l.name));
const list = (words: string[]) => words.join(', ').replace(/, ([^,]*)$/, ' and $1');

export function differences(a: Item, b: Item): string[] {
  if (a.drink.id === b.drink.id) return ['That’s the same coffee twice. Choose another one.'];
  const A = a.drink.name, B = b.drink.name, x = contents(a.drink.layers), y = contents(b.drink.layers), out: string[] = [];

  // The coffee in it.
  if (x.espresso && y.espresso && !x.coffee && !y.coffee) out.push(x.espresso === y.espresso ? `Both have the same ${x.espresso} ml of espresso.` : `${A} has ${x.espresso} ml of espresso, and ${B} has ${y.espresso} ml.`);
  else if (!!x.espresso !== !!y.espresso) out.push(`Only ${x.espresso ? A : B} uses a shot of espresso.`);

  // Milk, foam and cream, the same numbers as in the table. Up to 5 ml apart is the same for anyone drinking it.
  const milky = x.milk + x.foam > 0, other = y.milk + y.foam > 0;
  if (milky && other && (x.milk || y.milk)) out.push(Math.abs(x.milk - y.milk) <= 5 ? 'They have about the same amount of milk.' : `${x.milk > y.milk ? A : B} has ${Math.round(Math.abs(x.milk - y.milk))} ml more milk.`);
  else if (milky !== other) out.push(`Only ${milky ? A : B} has ${[...a.drink.layers, ...b.drink.layers].some((l) => l.ingredient === 'condensed-milk') ? 'fresh ' : ''}milk.`);
  if (milky && other && Math.abs(x.foam - y.foam) > 5) out.push(x.foam && y.foam ? `${x.foam > y.foam ? A : B} has ${Math.round(Math.abs(x.foam - y.foam))} ml more foam.` : `Only ${x.foam ? A : B} has foam.`);
  if (!!x.cream !== !!y.cream) out.push(`Only ${x.cream ? A : B} has cream.`);

  // Anything else that one has and the other doesn't.
  const mine = extras(a.drink.layers), theirs = extras(b.drink.layers);
  for (const [name, has, not] of [[A, mine, theirs], [B, theirs, mine]] as const) {
    const only = has.filter((e) => !not.includes(e));
    if (only.length) out.push(`${name} has ${list(only)} in it.`);
  }
  if (a.drink.hot !== b.drink.hot) out.push(`${a.drink.hot ? A : B} is hot, and ${a.drink.hot ? B : A} is iced.`);
  if (a.strength !== b.strength) out.push(`${a.strength > b.strength ? A : B} tastes stronger.`);
  // Two black coffees can be the same on paper, so say where the difference is.
  if (!out.length) out.push('The amounts are nearly the same. The difference is in how they’re made.');
  return out.slice(0, 4);
}
