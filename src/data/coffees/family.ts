// The family tree. It groups coffees by how they're made, not by which came first, because nobody knows that
// for most of them. Each coffee is what you get when you change one thing about the one above it.
/** The coffee, what changes, and the coffees that come from it. */
export type Relative = [id: string, how: string, children?: Relative[]];
export interface Branch { name: string; about: string; coffees: Relative[] }

export const espressoFamily: Branch[] = [
  { name: 'Change the water', about: 'Less, more, or added after.', coffees: [
    ['ristretto', 'Stop the shot early'],
    ['lungo', 'Let the shot run longer'],
    ['long-black', 'Pour it over hot water'],
    ['americano', 'Add hot water after', [['iced-americano', 'Cold water and ice']]],
    ['espresso-tonic', 'Pour it over tonic and ice'],
  ] },
  { name: 'Add something rich', about: 'Cream, sugar or chocolate.', coffees: [
    ['macchiato', 'A spoon of milk foam'],
    ['con-panna', 'Whipped cream', [['einspanner', 'A little water, more cream']]],
    ['cafe-bombon', 'Condensed milk'],
    ['cafe-cubano', 'Whipped sugar'],
    ['bicerin', 'Hot chocolate and cream'],
    ['affogato', 'Ice cream'],
  ] },
  { name: 'Add steamed milk', about: 'How much, and how foamy.', coffees: [
    ['cortado', 'A little milk, hardly any foam', [['piccolo', 'A shorter shot']]],
    ['flat-white', 'More milk, very thin foam'],
    ['cappuccino', 'Thick foam', [['breve', 'Half milk, half cream']]],
    ['latte', 'A lot more milk', [['mocha', 'Chocolate'], ['caramel-latte', 'Caramel'], ['vanilla-latte', 'Vanilla syrup']]],
    ['latte-macchiato', 'Milk first, espresso second'],
    ['galao', 'A longer shot, light foam'],
  ] },
  { name: 'Add cold milk', about: 'And plenty of ice.', coffees: [
    ['iced-latte', 'Cold milk and ice', [['iced-mocha', 'Chocolate'], ['iced-caramel', 'Caramel']]],
  ] },
];

export const otherFamilies: Branch[] = [
  { name: 'Dripped', about: 'Water runs through the coffee.', coffees: [
    ['pour-over', 'Poured by hand'],
    ['drip', 'Poured by a machine', [['red-eye', 'A shot of espresso'], ['cafe-au-lait', 'The same amount of hot milk'], ['irish-coffee', 'Whiskey, sugar and cream']]],
    ['south-indian', 'A metal filter, then hot milk'],
    ['vietnamese', 'A metal filter, condensed milk and ice'],
  ] },
  { name: 'Soaked', about: 'Coffee and water sit together.', coffees: [
    ['french-press', 'Then a metal filter is pushed down'],
    ['aeropress', 'Then it’s pushed through paper'],
    ['siphon', 'Then a vacuum pulls it through'],
    ['cold-brew', 'In cold water, for hours', [['nitro', 'Tiny gas bubbles']]],
  ] },
  { name: 'On the stove', about: 'Made in a pot, over heat.', coffees: [
    ['moka-pot', 'Steam pushes the water up'],
    ['turkish', 'Powder-fine, and never filtered'],
    ['qahwa', 'Light roast and cardamom'],
    ['cafe-de-olla', 'Cinnamon and dark sugar'],
  ] },
  { name: 'Instant', about: 'Already brewed, then dried.', coffees: [
    ['frappe', 'Shaken with cold water'],
    ['dalgona', 'Whipped, on cold milk'],
  ] },
];

const ids = (list: Relative[]): string[] => list.flatMap(([id, , children]) => [id, ...ids(children ?? [])]);
/** Every coffee in the tree, once. */
export const inFamily = ['espresso', ...[...espressoFamily, ...otherFamilies].flatMap((b) => ids(b.coffees))];
