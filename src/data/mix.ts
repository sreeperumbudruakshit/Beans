// Make your own: how much of each thing is in the cup, how much is usual, and what adding more would do.
import { ingredients } from './coffees/ingredients';
import type { Drink, Layer, Topping } from './types';
import { vessels } from './coffees/vessels';

export type PartGroup = 'coffee' | 'milk' | 'flavour' | 'sweet' | 'fruit' | 'fizz' | 'spirits';
interface Part {
  id: string; group: PartGroup; name: string; unit: string;
  /** For the button, when the whole name doesn't fit on one line of a phone. */
  short?: string;
  /** One tap of + or −. */
  step: number;
  /** The most the slider allows, if the cup has room. */
  most: number;
  /** Where it ends up: -1 lies on the bottom, 0 sinks, 1 stays in the middle in the order it was poured, 2 and 3 float. */
  rests: -1 | 0 | 0.5 | 1 | 2 | 3;
  about: string;
  /** What a little more does, and what it does past the usual amount. */
  more: string; tooMuch: string;
  /** The usual amount in the tall glass. Parts without it are worked out in `suggest`. */
  usual?: [low: number, high: number];
  /** How sweet and how creamy it is, compared with the others. */
  sweet?: number; creamy?: number;
  /** Straight from the fridge, so the drink isn't hot. */
  cold?: true;
  /** Drawn as this instead, when it has no colour of its own. */
  as?: string;
}
/** The tabs above the ingredients. What goes on top has its own list, `toppings`. */
export const partGroups: { id: PartGroup | 'top'; name: string }[] = [
  { id: 'coffee', name: 'Coffee' }, { id: 'milk', name: 'Milk' }, { id: 'flavour', name: 'Flavours' }, { id: 'sweet', name: 'Sweet' }, { id: 'fruit', name: 'Fruit' }, { id: 'fizz', name: 'Tea and fizz' }, { id: 'spirits', name: 'Spirits' }, { id: 'top', name: 'On top' },
];
const NUTS = 'Some brands contain nuts, so check the label if you’re allergic.', ADULTS = 'It’s alcohol, so it’s for adults.', SWEET = { more: 'Sweeter.', tooMuch: 'Very sweet. The coffee gets lost.' }, JUICE = { more: 'Fruitier and longer.', tooMuch: 'Mostly juice. The coffee gets lost.' };
export const parts: Part[] = [
  { id: 'espresso', group: 'coffee', name: 'Espresso', unit: 'ml', step: 6, most: 72, rests: 1, about: 'A small, strong shot. It’s the base of most coffees.', more: 'Stronger and bolder.', tooMuch: 'Very strong and bitter, with a lot of caffeine.' },
  { id: 'coffee', group: 'coffee', name: 'Cold brew', unit: 'ml', step: 10, most: 250, rests: 1, usual: [120, 180], cold: true, about: 'Coffee brewed in cold water for hours. Smooth, and best over ice.', more: 'More coffee, and a longer drink.', tooMuch: 'A lot of caffeine for one glass.' },
  { id: 'water', group: 'coffee', name: 'Hot water', unit: 'ml', step: 10, most: 300, rests: 1, about: 'Makes espresso longer and lighter without changing its flavour much.', more: 'Longer and milder.', tooMuch: 'Thin and watery.' },
  { id: 'steamed-milk', group: 'milk', name: 'Steamed milk', unit: 'ml', step: 10, most: 300, rests: 1, about: 'Milk heated with steam until it’s smooth and slightly sweet.', more: 'Softer and milder.', tooMuch: 'Very milky. The coffee gets hard to taste.' },
  { id: 'cold-milk', group: 'milk', name: 'Cold milk', unit: 'ml', step: 10, most: 300, rests: 1, about: 'Straight from the fridge, for iced drinks.', more: 'Softer and milder.', tooMuch: 'Very milky. The coffee gets hard to taste.' },
  { id: 'milk-foam', group: 'milk', name: 'Milk foam', unit: 'ml', step: 5, most: 100, rests: 3, about: 'Milk full of tiny air bubbles. It’s light, so it always rises to the top.', more: 'Lighter, with a thicker top.', tooMuch: 'Mostly air, so it drinks dry.' },
  { id: 'cream', group: 'milk', name: 'Cream', unit: 'ml', step: 5, most: 80, rests: 2, about: 'Rich, and light enough to float on coffee.', more: 'Richer and smoother.', tooMuch: 'Heavy. The cream covers the coffee.' },
  { id: 'chocolate', group: 'sweet', name: 'Chocolate', unit: 'ml', step: 5, most: 60, rests: 0, about: 'Heavy, so it sinks to the bottom until you stir.', more: 'Sweeter and richer.', tooMuch: 'The chocolate takes over from the coffee.' },
  { id: 'caramel', group: 'sweet', name: 'Caramel', unit: 'ml', step: 5, most: 50, rests: 0, about: 'Thick and sweet. It sinks to the bottom, like chocolate.', more: 'Sweeter.', tooMuch: 'Very sweet. The coffee gets lost.' },
  { id: 'oat-milk', group: 'milk', name: 'Oat milk', unit: 'ml', step: 10, most: 300, rests: 1, creamy: 0.9, sweet: 0.06, cold: true, about: 'Made from oats, with no dairy in it. Naturally a little sweet.', more: 'Softer and milder.', tooMuch: 'Very milky. The coffee gets hard to taste.' },
  { id: 'almond-milk', group: 'milk', name: 'Almond milk', unit: 'ml', step: 10, most: 300, rests: 1, creamy: 0.6, sweet: 0.03, cold: true, about: 'Made from almonds, so it’s not for anyone allergic to nuts. Thinner than oat milk.', more: 'Softer and milder.', tooMuch: 'Very milky. The coffee gets hard to taste.' },
  { id: 'eggnog', group: 'milk', name: 'Eggnog', unit: 'ml', step: 10, most: 200, rests: 1, usual: [80, 130], creamy: 1.6, sweet: 0.2, cold: true, about: 'Milk, cream, sugar and egg. Shops pasteurise theirs. At home, use pasteurised eggs.', more: 'Richer and sweeter.', tooMuch: 'Very rich. The coffee gets lost.' },
  { id: 'yogurt', group: 'milk', name: 'Yogurt', unit: 'ml', step: 10, most: 150, rests: 0, usual: [100, 120], creamy: 1.4, sweet: 0.05, cold: true, about: 'Plain yogurt. Hanoi eats it with coffee and condensed milk.', more: 'Thicker and tangier.', tooMuch: 'Closer to breakfast than coffee.' },
  { id: 'coconut', group: 'milk', name: 'Coconut milk', unit: 'ml', step: 10, most: 150, rests: 1, usual: [60, 80], creamy: 2, sweet: 0.05, cold: true, about: 'Thick and rich, the kind for cooking. Vietnam puts it in coffee.', more: 'Creamier, with more coconut.', tooMuch: 'All coconut. The coffee gets lost.' },
  { id: 'condensed-milk', group: 'milk', name: 'Condensed milk', short: 'Condensed', unit: 'ml', step: 5, most: 60, rests: 0, usual: [15, 30], creamy: 2, sweet: 0.55, about: 'Thick, sweet milk from a tin. It sinks until you stir.', ...SWEET },
  { id: 'ice-cream', group: 'milk', name: 'Ice cream', unit: 'ml', step: 10, most: 120, rests: 2, usual: [50, 60], creamy: 2.5, sweet: 0.25, cold: true, about: 'One scoop of vanilla is about 50 ml. It floats, then melts in.', more: 'Sweeter and colder.', tooMuch: 'More of a dessert than a drink.' },
  { id: 'syrup', group: 'flavour', name: 'Vanilla', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.7, about: 'A syrup, and the most common flavour in coffee. It sinks until you stir.', ...SWEET },
  { id: 'hazelnut', group: 'flavour', name: 'Hazelnut', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.7, about: `A nutty syrup, good with chocolate. ${NUTS}`, ...SWEET },
  { id: 'pistachio', group: 'flavour', name: 'Pistachio', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: `A green, nutty syrup with a soft taste. ${NUTS}`, ...SWEET },
  { id: 'toffee', group: 'flavour', name: 'Toffee nut', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.7, about: `A syrup that tastes of butter, sugar and nuts. ${NUTS}`, ...SWEET },
  { id: 'cinnamon', group: 'flavour', name: 'Cinnamon', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: 'A warm, spicy syrup. Good hot or iced.', ...SWEET },
  { id: 'peppermint', group: 'flavour', name: 'Peppermint', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: 'A cold, clean syrup. Made for chocolate.', ...SWEET },
  { id: 'lavender', group: 'flavour', name: 'Lavender', unit: 'ml', step: 5, most: 50, rests: 0, usual: [10, 20], sweet: 0.65, about: 'A flowery syrup. Too much of it tastes like soap.', ...SWEET },
  { id: 'rose', group: 'flavour', name: 'Rose', unit: 'ml', step: 5, most: 50, rests: 0, usual: [10, 20], sweet: 0.65, about: 'A flowery syrup, good with a little cardamom. Go gently.', ...SWEET },
  { id: 'almond', group: 'flavour', name: 'Almond', unit: 'ml', step: 5, most: 50, rests: 0, usual: [10, 20], sweet: 0.65, about: 'A sweet syrup made from almonds. Lecce, in Italy, pours espresso over it. Not for anyone allergic to nuts.', ...SWEET },
  { id: 'popcorn', group: 'flavour', name: 'Popcorn', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: 'A buttery, sweet syrup, popular in Korean cafés.', ...SWEET },
  { id: 'ube', group: 'flavour', name: 'Ube', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [130, 160], creamy: 1, sweet: 0.1, cold: true, about: 'Purple yam from the Philippines, stirred into coconut milk. It tastes a little of vanilla.', more: 'Creamier, with more ube.', tooMuch: 'Very sweet and thick. The coffee gets lost.' },
  { id: 'white-chocolate', group: 'sweet', name: 'White choc', unit: 'ml', step: 5, most: 60, rests: 0, usual: [25, 35], sweet: 0.65, creamy: 1, about: 'White chocolate, melted. Creamy and very sweet, with no bitterness.', ...SWEET },
  { id: 'chocolate-hazelnut', group: 'sweet', name: 'Hazelnut spread', short: 'Choc spread', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.55, creamy: 0.8, about: 'Chocolate and hazelnut. Stir it into the hot espresso. Not for anyone allergic to nuts.', more: 'Sweeter, richer and nuttier.', tooMuch: 'Very sweet. The coffee gets lost.' },
  { id: 'biscuit', group: 'sweet', name: 'Biscuit spread', short: 'Biscuit', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.5, creamy: 0.8, about: 'Speculoos biscuits, ground into a spread. Caramel and cinnamon.', ...SWEET },
  { id: 'peanut', group: 'sweet', name: 'Peanut butter', short: 'Peanut', unit: 'ml', step: 5, most: 40, rests: 0, usual: [10, 15], sweet: 0.08, creamy: 1.2, about: 'Smooth, and blended in while it’s hot. Not for anyone allergic to peanuts.', more: 'Nuttier, saltier and thicker.', tooMuch: 'So thick that the coffee gets lost.' },
  { id: 'black-sesame', group: 'sweet', name: 'Black sesame', short: 'Sesame', unit: 'ml', step: 5, most: 40, rests: 0, usual: [10, 15], sweet: 0.3, creamy: 0.6, about: 'A dark, toasty paste, loved in Korea and Japan. Not for anyone allergic to sesame.', more: 'Nuttier and thicker.', tooMuch: 'Thick and bitter. The coffee gets lost.' },
  { id: 'maple', group: 'sweet', name: 'Maple syrup', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 20], sweet: 0.65, about: 'The real one, boiled from the sap of maple trees. Woody and sweet.', ...SWEET },
  { id: 'pearls', group: 'sweet', name: 'Tapioca pearls', short: 'Pearls', unit: 'ml', step: 10, most: 80, rests: -1, usual: [40, 60], sweet: 0.12, about: 'Chewy balls of tapioca. They lie on the bottom, so you need a wide straw.', more: 'More to chew, and less room for the drink.', tooMuch: 'More of a snack than a drink.' },
  { id: 'brown-sugar', group: 'sweet', name: 'Brown sugar', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.7, about: 'As a syrup. Darker than white sugar, a little like toffee.', ...SWEET },
  { id: 'honey', group: 'sweet', name: 'Honey', unit: 'ml', step: 5, most: 40, rests: 0, usual: [10, 15], sweet: 0.85, about: 'It only melts in something hot, so stir it into the espresso.', ...SWEET },
  { id: 'jaggery', group: 'sweet', name: 'Jaggery', unit: 'ml', step: 5, most: 40, rests: 0, usual: [10, 15], sweet: 0.8, about: 'Unrefined cane sugar, melted. Karnataka sweetens filter coffee with it.', ...SWEET },
  { id: 'palm-sugar', group: 'sweet', name: 'Palm sugar', unit: 'ml', step: 5, most: 50, rests: 0, usual: [20, 30], sweet: 0.7, about: 'A dark, smoky syrup. Indonesia pours it under iced milk coffee.', ...SWEET },
  { id: 'pumpkin', group: 'flavour', name: 'Pumpkin', unit: 'ml', step: 5, most: 40, rests: 0, usual: [15, 20], sweet: 0.12, creamy: 0.6, about: 'Plain purée. It’s barely sweet, so it wants a syrup and some spice too.', more: 'Thicker, with more pumpkin.', tooMuch: 'Closer to soup than coffee.' },
  { id: 'orange', group: 'fruit', name: 'Orange juice', short: 'Orange', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [100, 130], sweet: 0.1, cold: true, about: 'Sharp and sweet. Best with ice, and without milk.', ...JUICE },
  { id: 'cranberry', group: 'fruit', name: 'Cranberry juice', short: 'Cranberry', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [100, 130], sweet: 0.09, cold: true, about: 'Very sharp and very red. A little water softens it.', ...JUICE },
  { id: 'strawberry', group: 'fruit', name: 'Strawberry', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: 'A syrup, or fruit cooked with sugar. Good under cold milk.', ...SWEET },
  { id: 'blueberry', group: 'fruit', name: 'Blueberry', unit: 'ml', step: 5, most: 50, rests: 0, usual: [20, 30], sweet: 0.65, about: 'A dark, sweet syrup made from the fruit. Good with cold milk.', ...SWEET },
  { id: 'raspberry', group: 'fruit', name: 'Raspberry', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: 'A sharp, sweet syrup. It goes very well with chocolate.', ...SWEET },
  { id: 'cherry', group: 'fruit', name: 'Cherry', unit: 'ml', step: 5, most: 50, rests: 0, usual: [20, 30], sweet: 0.65, about: 'A dark cherry syrup. Good with chocolate, or with cold brew.', ...SWEET },
  { id: 'peach', group: 'fruit', name: 'Peach', unit: 'ml', step: 5, most: 50, rests: 0, usual: [20, 30], sweet: 0.65, about: 'A soft, sweet syrup. It’s at its best with tonic and ice.', ...SWEET },
  { id: 'grapefruit', group: 'fruit', name: 'Grapefruit', unit: 'ml', step: 5, most: 50, rests: 0, usual: [5, 15], sweet: 0.65, about: 'A bitter, sweet syrup. A little goes a long way in cold brew.', ...SWEET },
  { id: 'banana', group: 'fruit', name: 'Banana', unit: 'ml', step: 5, most: 50, rests: 0, usual: [15, 25], sweet: 0.65, about: 'A sweet syrup. It tastes of banana bread with oat milk and coffee.', ...SWEET },
  { id: 'passion-fruit', group: 'fruit', name: 'Passion fruit', short: 'Passionfruit', unit: 'ml', step: 5, most: 60, rests: 0, usual: [25, 35], sweet: 0.15, about: 'The pulp, seeds and all. Very sharp, so add a little syrup.', more: 'Fruitier and sharper.', tooMuch: 'Very sour. The coffee gets lost.' },
  { id: 'avocado', group: 'fruit', name: 'Avocado', unit: 'ml', step: 10, most: 150, rests: 0, usual: [80, 100], creamy: 1.6, about: 'Blended until smooth. Vietnam and Indonesia drink it with coffee and condensed milk.', more: 'Thicker and more buttery.', tooMuch: 'So thick that you’ll need a spoon.' },
  { id: 'pineapple', group: 'fruit', name: 'Pineapple juice', short: 'Pineapple', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [120, 150], sweet: 0.1, cold: true, about: 'Sweet and sharp. Pour the espresso over it, with ice.', ...JUICE },
  { id: 'pomegranate', group: 'fruit', name: 'Pomegranate juice', short: 'Pomegranate', unit: 'ml', step: 10, most: 150, rests: 0.5, usual: [30, 60], sweet: 0.12, cold: true, about: 'Dark red, sweet and a little dry, like red wine without the alcohol.', ...JUICE },
  { id: 'lemon', group: 'fruit', name: 'Lemonade', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [150, 180], sweet: 0.1, cold: true, about: 'The still kind: lemon, sugar and water. Pour the coffee on top.', ...JUICE },
  { id: 'coconut-water', group: 'fruit', name: 'Coconut water', short: 'Coconut', unit: 'ml', step: 10, most: 250, rests: 0.5, usual: [150, 180], sweet: 0.05, cold: true, about: 'The clear juice of a young coconut. Light and a little sweet.', more: 'Longer and lighter.', tooMuch: 'Thin. The coffee gets lost.' },
  { id: 'tonic', group: 'fizz', name: 'Tonic water', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [100, 150], sweet: 0.07, cold: true, as: 'water', about: 'Fizzy and bitter. Pour the coffee in slowly, because it foams up.', more: 'Longer and fizzier.', tooMuch: 'Mostly tonic. The coffee gets lost.' },
  { id: 'soda', group: 'fizz', name: 'Soda water', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [90, 130], cold: true, as: 'water', about: 'Only bubbles, with no taste of its own. It wants a syrup too.', more: 'Longer and fizzier.', tooMuch: 'Mostly water. The coffee gets lost.' },
  { id: 'ginger-beer', group: 'fizz', name: 'Ginger beer', unit: 'ml', step: 10, most: 200, rests: 0.5, usual: [120, 150], sweet: 0.1, cold: true, about: 'Fizzy, sweet and hot from the ginger. Most kinds have no alcohol.', more: 'Longer, fizzier and spicier.', tooMuch: 'Mostly ginger. The coffee gets lost.' },
  { id: 'thai-tea', group: 'fizz', name: 'Thai tea', unit: 'ml', step: 10, most: 200, rests: 1, usual: [120, 160], sweet: 0.05, about: 'Black tea with spices, and orange from its colouring. Good with condensed milk.', more: 'More tea, and a softer coffee taste.', tooMuch: 'More tea than coffee.' },
  { id: 'chai', group: 'fizz', name: 'Spiced tea', unit: 'ml', step: 10, most: 200, rests: 1, usual: [80, 100], sweet: 0.05, about: 'Strong black tea with ginger, cardamom and cinnamon.', more: 'Spicier, with more tea.', tooMuch: 'More tea than coffee.' },
  { id: 'matcha', group: 'fizz', name: 'Matcha', unit: 'ml', step: 5, most: 80, rests: 0.5, usual: [30, 40], about: 'Powdered green tea, whisked with a little hot water.', more: 'Greener and grassier.', tooMuch: 'Very grassy. It hides the coffee.' },
  { id: 'irish-cream', group: 'spirits', name: 'Irish cream', unit: 'ml', step: 5, most: 60, rests: 1, usual: [30, 45], sweet: 0.25, creamy: 1.5, about: `Whiskey, cream and cocoa. ${ADULTS}`, more: 'Sweeter and creamier, with more alcohol.', tooMuch: 'That’s a strong one.' },
  { id: 'licor', group: 'spirits', name: 'Licor 43', unit: 'ml', step: 5, most: 60, rests: 0.5, usual: [30, 45], sweet: 0.35, about: `A Spanish liqueur with vanilla and citrus in it. ${ADULTS}`, more: 'Sweeter, with more alcohol.', tooMuch: 'That’s a strong one.' },
  { id: 'liqueur', group: 'spirits', name: 'Coffee liqueur', short: 'Liqueur', unit: 'ml', step: 5, most: 60, rests: 0.5, usual: [20, 30], sweet: 0.35, about: `Sweet, with coffee in it already. ${ADULTS}`, more: 'Sweeter, with more alcohol.', tooMuch: 'That’s a strong one.' },
  { id: 'rum', group: 'spirits', name: 'Rum', unit: 'ml', step: 5, most: 50, rests: 1, usual: [15, 30], about: `Warm, with a little caramel in it. ${ADULTS}`, more: 'Stronger, with more alcohol.', tooMuch: 'That’s a strong one.' },
  { id: 'brandy', group: 'spirits', name: 'Brandy', unit: 'ml', step: 5, most: 50, rests: 1, usual: [15, 35], about: `Warm and fruity, because it’s made from grapes. ${ADULTS}`, more: 'Stronger, with more alcohol.', tooMuch: 'That’s a strong one.' },
  { id: 'amaretto', group: 'spirits', name: 'Amaretto', unit: 'ml', step: 5, most: 60, rests: 0.5, usual: [20, 30], sweet: 0.35, about: `An Italian liqueur that tastes of almonds. ${ADULTS}`, more: 'Sweeter, with more alcohol.', tooMuch: 'That’s a strong one.' },
  { id: 'tequila', group: 'spirits', name: 'Tequila', unit: 'ml', step: 5, most: 50, rests: 1, usual: [15, 40], about: `Peppery and dry. Good with cinnamon and cream. ${ADULTS}`, more: 'Stronger, with more alcohol.', tooMuch: 'That’s a strong one.' },
  // Two cubes at a time.
  { id: 'ice', group: 'coffee', name: 'Ice', unit: 'g', step: 40, most: 120, rests: 1, about: 'It floats, and pushes the drink up the glass.', more: 'Colder, with less room for the drink.', tooMuch: '' },
];
/** What goes on top. One of each kind at a time, and two in all, so they don't hide each other. */
export const toppings: (Topping & { id: string; about: string })[] = [
  { id: 'cocoa', name: 'Cocoa', kind: 'dust', color: '#5a2c18', about: 'Unsweetened cocoa, dusted over the top.' },
  { id: 'cinnamon-dust', name: 'Cinnamon', kind: 'dust', color: '#9a5426', about: 'A pinch is enough. It smells stronger than it tastes.' },
  { id: 'nutmeg', name: 'Nutmeg', kind: 'dust', color: '#8a5527', about: 'Grate it fresh. Good on cream.' },
  { id: 'caramel-lines', name: 'Caramel', kind: 'drizzle', color: '#b0611a', about: 'Thin lines of caramel sauce. They sit best on foam.' },
  { id: 'orange-zest', name: 'Orange zest', kind: 'zest', color: '#f0861a', about: 'Only the orange part of the peel. The white part is bitter.' },
  { id: 'lemon-peel', name: 'Lemon peel', kind: 'peel', color: '#f2cf3a', about: 'Twist it over the cup first, so the oil lands on the coffee.' },
  { id: 'crumbs', name: 'Biscuit', kind: 'crumbs', color: '#b98a45', about: 'Crushed butter biscuits, for a little crunch.' },
  { id: 'grated-chocolate', name: 'Chocolate', kind: 'crumbs', color: '#4b2110', about: 'Dark chocolate, grated. It melts slowly into the foam.' },
  { id: 'beans', name: 'Coffee beans', kind: 'beans', color: '#2f170b', about: 'Three of them, like on an espresso martini. Mostly to look at.' },
  { id: 'mint-leaves', name: 'Mint', kind: 'leaves', color: '#3f9a46', about: 'Clap the leaves between your hands first. That wakes up the smell.' },
  { id: 'lemon-slice', name: 'Lemon slice', kind: 'slice', color: '#f2cf3a', about: 'Good on anything fizzy. Leave it off milk, because it curdles.' },
  { id: 'grapefruit-slice', name: 'Grapefruit', kind: 'slice', color: '#e9745a', about: 'A thin slice, for cold and bitter drinks.' },
  { id: 'candy-cane', name: 'Candy cane', kind: 'crumbs', color: '#d8475a', about: 'Crushed small, and best on whipped cream. It melts, so add it last.' },
  { id: 'popcorn-top', name: 'Popcorn', kind: 'popcorn', color: '#e3a63c', about: 'It goes soft quickly, so drop it on just before you drink.' },
];
export const partOf = (id: string) => parts.find((p) => p.id === id)!;
export const cups = [
  { id: 'small-glass', name: 'Small' }, { id: 'cappuccino-cup', name: 'Cup' }, { id: 'tall-glass', name: 'Tall' },
];
export const MIX_BACKGROUND = '#e2a94a';

/** `layers` is in the order things were first poured. Ice is kept apart, in grams. */
export interface Mix { vessel: string; ice: number; layers: { id: string; ml: number }[]; /** Toppings, the newest last. */ top?: string[] }
/** More than this and nobody could taste, or see, what's in it. */
export const MOST_PARTS = 7;
export const emptyMix = (vessel = 'cappuccino-cup'): Mix => ({ vessel, ice: 0, layers: [] });
export const amount = (mix: Mix) => mix.layers.reduce((sum, l) => sum + l.ml, 0);
export const amountOf = (mix: Mix, id: string) => (id === 'ice' ? mix.ice : mix.layers.find((l) => l.id === id)?.ml ?? 0);
/** All the coffee in it. Cold brew is about a third as strong as espresso. */
const coffeeIn = (mix: Mix) => amountOf(mix, 'espresso') + amountOf(mix, 'coffee') / 3;
/** Whether there are already so many things in the cup that a new one can't join. */
export const crowded = (mix: Mix, id: string) => id !== 'ice' && mix.layers.length >= MOST_PARTS && !amountOf(mix, id);
export const isEmpty = (mix: Mix) => !mix.layers.length && !mix.ice;

/** How full a cup should get, keeping a finger's width free at the top. */
export const usable = (vessel: string) => Math.floor(vessels[vessel].capacityMl * 0.93);
/** Floating ice pushes aside its own weight, so 1 g takes up 1 ml. */
export const room = (mix: Mix) => usable(mix.vessel) - amount(mix) - mix.ice;

/** The most of one thing the cup can take right now, in whole steps. */
export function limit(mix: Mix, id: string) {
  const { step, most } = partOf(id), now = amountOf(mix, id);
  if ((id === 'ice' && mix.vessel !== 'tall-glass') || crowded(mix, id)) return 0;
  return Math.max(now, Math.min(most, now + Math.floor(Math.max(0, room(mix)) / step) * step));
}

/** The mix with a new amount of one thing, or as close to it as fits. */
export function setAmount(mix: Mix, id: string, wanted: number): Mix {
  const ml = Math.max(0, Math.min(wanted, limit(mix, id)));
  if (id === 'ice') return { ...mix, ice: ml };
  if (!ml) return { ...mix, layers: mix.layers.filter((l) => l.id !== id) };
  if (mix.layers.some((l) => l.id === id)) return { ...mix, layers: mix.layers.map((l) => (l.id === id ? { id, ml } : l)) };
  return { ...mix, layers: [...mix.layers, { id, ml }] };
}

/** Adds something on top, or takes it off again. */
export function setTop(mix: Mix, id: string): Mix {
  const top = mix.top ?? [], kind = (t: string) => toppings.find((x) => x.id === t)!.kind;
  return { ...mix, top: top.includes(id) ? top.filter((t) => t !== id) : [...top.filter((t) => kind(t) !== kind(id)), id].slice(-2) };
}

/** The same drink in another cup. If there's too much, everything shrinks equally, so it tastes the same. */
export function moveTo(mix: Mix, vessel: string): Mix {
  const ice = vessel === 'tall-glass' ? mix.ice : 0, share = Math.min(1, (usable(vessel) - ice) / (amount(mix) || 1));
  if (share === 1) return { ...mix, vessel, ice };
  const layers = mix.layers.map(({ id, ml }) => ({ id, ml: Math.max(partOf(id).step, Math.round((ml * share) / partOf(id).step) * partOf(id).step) }));
  // Some amounts were rounded up, so take any overflow from the biggest one.
  for (let over = layers.reduce((sum, l) => sum + l.ml, 0) + ice - usable(vessel); over > 0;) {
    const biggest = layers.reduce((a, b) => (b.ml > a.ml ? b : a)), { step } = partOf(biggest.id);
    biggest.ml -= step; over -= step;
  }
  return { ...mix, vessel, ice, layers };
}

// ---------- suggested amounts ----------
// Milk, water, foam and chocolate follow the checked recipes in coffees/drinks.ts. Caramel: 1 to 2 tablespoons in most
// latte recipes (Torani, Whole Latte Love). Cream: about 2 tablespoons on a double shot (A Couple Cooks).
// The rest follow the recipes of the coffees they're in: syrups 15 to 25 ml, orange juice 100 to 130 ml, and so on.
// Smaller amounts for the smaller cups, and where each range ends, are ours.
const SHOT = 36;
/** Usual parts of milk or water to one part espresso. Small is a cortado (1 to 1.5), the cup is a flat
    white (about 3), and the tall glass is a latte (4 to 5). Water follows an americano (3 to 4). */
const MILK_PARTS: Record<string, [number, number]> = { 'small-glass': [1, 1.5], 'cappuccino-cup': [2.5, 3.5], 'tall-glass': [4.2, 5] };
const WATER_PARTS: Record<string, [number, number]> = { 'small-glass': [1.7, 2.3], 'cappuccino-cup': [3, 3.6], 'tall-glass': [3.5, 5] };
/** Foam: 5 to 15 on a cortado, 20 on a flat white up to 60 on a cappuccino, 20 to 35 on a latte. */
const FOAM: Record<string, [number, number]> = { 'small-glass': [5, 15], 'cappuccino-cup': [20, 60], 'tall-glass': [20, 35] };

/** Everything except milk and water, compared with the tall glass. */
const SMALLER: Record<string, number> = { 'small-glass': 0.5, 'cappuccino-cup': 0.75, 'tall-glass': 1 };
const MILKS = ['steamed-milk', 'cold-milk', 'oat-milk', 'almond-milk'], SHARP = ['orange', 'cranberry', 'pineapple', 'pomegranate', 'lemon', 'tonic', 'ginger-beer'], LONG = [...SHARP, 'soda', 'coconut-water'];
/** Milky things, which a sour drink would curdle or spoil. */
const MILKY = [...MILKS, 'milk-foam', 'coconut', 'ube', 'eggnog', 'yogurt', 'condensed-milk', 'irish-cream'];

export interface Suggestion {
  low: number; high: number; best: number;
  /** False when the cup can't take even the low amount any more. */
  fits: boolean;
}
/** The usual amount of one thing, for this cup and what's already in it. Undefined if it isn't usually added. */
export function suggest(mix: Mix, id: string): Suggestion | undefined {
  const { step, usual } = partOf(id), has = (other: string) => amountOf(mix, other), coffee = has('espresso') || SHOT;
  const scaled = ([a, b]: [number, number]): [number, number] => [a * coffee, b * coffee];
  const any = (list: string[]) => list.some((other) => other !== id && has(other));
  // Juice and tonic curdle milk, and two long, cold things are one too many.
  if (LONG.includes(id) && any([...MILKY, 'chai', 'matcha', 'thai-tea', ...LONG])) return;
  if ([...MILKY, 'chai', 'matcha', 'thai-tea'].includes(id) && any(LONG)) return;
  let range: [number, number], best: number | undefined;
  switch (id) {
    case 'espresso': range = [24, 36]; best = SHOT; break;
    case 'water':
      if (any([...MILKS, 'coffee', ...LONG.filter((l) => l !== 'cranberry')])) return;
      range = has('cranberry') ? [80, 100] : scaled(WATER_PARTS[mix.vessel]); break;
    case 'steamed-milk': case 'cold-milk': case 'oat-milk': case 'almond-milk':
      if (any(MILKS)) return;
      range = has('water') || has('coffee') ? [20, 40] : scaled(MILK_PARTS[mix.vessel]); break;
    case 'milk-foam': range = FOAM[mix.vessel]; best = range[0] + (mix.vessel === 'tall-glass' ? 5 : 0); break;
    case 'cream': range = [20, 30]; break;
    case 'chocolate': range = mix.vessel === 'small-glass' ? [10, 20] : [20, 30]; best = range[0]; break;
    case 'caramel': range = mix.vessel === 'small-glass' ? [10, 15] : [15, 30]; best = range[0]; break;
    case 'ice': range = [80, 120]; best = 120; break;
    default: range = usual!.map((n) => n * SMALLER[mix.vessel]) as [number, number];
  }
  // Leave room for the coffee, if there isn't any yet.
  const spare = id === 'ice' ? Infinity : has(id) + room(mix) - (id !== 'espresso' && id !== 'coffee' && !coffeeIn(mix) ? SHOT : 0);
  const whole = (n: number, round: (x: number) => number) => round(n / step + (round === Math.floor ? 1e-6 : 0)) * step;
  const low = Math.max(step, whole(range[0], Math.round)), high = Math.max(low, whole(Math.min(range[1], Math.max(spare, range[0])), Math.floor));
  return { low, high, best: best === undefined ? whole((low + high) / 2, Math.floor) : Math.min(best, high), fits: spare >= low && !crowded(mix, id) };
}

// ---------- what adding more would do ----------
/** A rough guide from 0 to 1, by share of the cup. Good for comparing, not for measuring. */
export function taste(mix: Mix) {
  const total = amount(mix) || 1, ml = (id: string) => amountOf(mix, id);
  const milk = ml('steamed-milk') + ml('cold-milk') + ml('milk-foam'), all = (what: 'sweet' | 'creamy') => mix.layers.reduce((sum, l) => sum + l.ml * (partOf(l.id)[what] ?? 0), 0);
  return {
    strength: Math.sqrt(coffeeIn(mix) / total),
    sweetness: Math.min(1, Math.sqrt((ml('caramel') * 0.7 + ml('chocolate') * 0.55 + milk * 0.05 + all('sweet')) / total)),
    creaminess: Math.min(1, ((milk + ml('cream') * 4 + all('creamy')) / total) * 0.72),
  };
}
export type Taste = ReturnType<typeof taste>;

export interface Forecast {
  /** fine: go ahead. over: it fits, but it's well past the usual amount. full: it won't fit. most: the slider ends here. */
  kind: 'fine' | 'over' | 'full' | 'most';
  add: string; text: string;
  /** The mix after one more step, when it fits. */
  next?: Mix;
}
const article = (name: string) => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
/** What one more step of an ingredient would do. */
export function forecast(mix: Mix, id: string): Forecast {
  const part = partOf(id), now = amountOf(mix, id), add = `${part.step} ${part.unit} more`;
  if (now >= part.most) return { kind: 'most', add, text: id === 'ice' ? 'That’s all the ice this glass can take.' : 'That’s the most you can add here.' };
  if (now + part.step > limit(mix, id)) return { kind: 'full', add, text: crowded(mix, id) ? 'Seven things in one cup is plenty. Take something out first.' : 'There’s no room for it. The cup would spill when you pick it up.' };
  const next = setAmount(mix, id, now + part.step), usual = suggest(mix, id), name = nameFor(next);
  const past = usual ? (now + part.step) / usual.high : 0, over = past > 1.35;
  const words = [id !== 'espresso' && id !== 'coffee' && id !== 'ice' && !coffeeIn(mix) ? 'A fuller cup, but still no coffee in it.' : over && part.tooMuch ? part.tooMuch : part.more];
  if (past > 1 && !over) words.push('A little past the usual amount.');
  if (name && name !== nameFor(mix)) words.push(`It becomes ${article(name)}.`);
  if (room(next) < 5) words.push('That fills the cup.');
  return { kind: over ? 'over' : 'fine', add, text: words.join(' '), next };
}

/** Something worth knowing about two things that don't go well together. */
export function warning(mix: Mix, id: string): string | undefined {
  const hotMilk = amountOf(mix, 'steamed-milk') > 0, has = (list: string[]) => list.some((other) => amountOf(mix, other));
  const milks = MILKY.filter((m) => !['coconut', 'ube', 'yogurt'].includes(m)), sour = SHARP.includes(id) ? id : SHARP.find((s) => amountOf(mix, s))!;
  if ((SHARP.includes(id) && has(milks)) || (milks.includes(id) && has(SHARP))) return `${({ tonic: 'Tonic', 'ginger-beer': 'Ginger beer', lemon: 'Lemonade' } as Record<string, string>)[sour] ?? 'Juice'} is sour enough to curdle milk. Leave one of them out.`;
  if (id === 'honey' && mix.ice) return 'Honey turns hard in a cold drink. Stir it into hot espresso first.';
  if (mix.ice && hotMilk && (id === 'ice' || id === 'steamed-milk')) return 'Hot milk melts ice quickly and thins the drink. Cold milk works better here.';
  if (hotMilk && id === 'cold-milk') return 'Cold milk cools the hot milk down, so the drink ends up lukewarm.';
}

/** Hot water would melt the ice, so it's cold water in an iced drink. */
/** What the button says. */
export const shortOf = (mix: Mix, id: string) => partOf(id).short ?? nameOf(mix, id);
export const nameOf = (mix: Mix, id: string) => (id === 'water' && mix.ice ? 'Cold water' : partOf(id).name);

// ---------- the drink ----------
const COFFEE = new Set(['espresso', 'coffee']), MILK = new Set([...MILKS, 'coconut', 'eggnog', 'irish-cream']);

export function toDrink(mix: Mix): Drink {
  // Heavy things sink and light things float, whenever they were poured.
  const order = [-1, 0, 0.5, 1, 2, 3].flatMap((rank) => mix.layers.filter((l) => partOf(l.id).rests === rank));
  const coffee = coffeeIn(mix) > 0, cold = mix.layers.some((l) => l.id === 'cold-milk' || partOf(l.id).cold);
  const layers = order.map((l, i): Layer => ({
    key: l.id, name: nameOf(mix, l.id), ml: l.ml,
    // Water and espresso become one thin coffee, not a clear layer.
    ingredient: l.id === 'water' && coffee ? 'long-coffee' : partOf(l.id).as ?? l.id,
    blend: l.id === 'water' ? 1.6 : partOf(l.id).rests === 0.5 || l.id === 'chai' || l.id === 'thai-tea' ? 0.4 : MILK.has(l.id) ? 0.5 : COFFEE.has(l.id) && i > 0 ? 0.9 : 0.14,
  }));
  const top = layers.at(-1), color = top ? ingredients[top.ingredient].color : '#2b1109';
  // Where milk and coffee meet, the surface turns tan.
  const last = order.at(-1)?.id ?? '', below = (ids: Set<string>) => order.slice(0, -1).some((l) => ids.has(l.id));
  const surface = MILK.has(last) && below(COFFEE) ? '#b98455' : COFFEE.has(last) && below(MILK) ? '#6b391d' : color;
  const foamy = top && ingredients[top.ingredient].foam;
  return {
    id: 'mix', custom: true, name: 'Your coffee', tagline: '', vessel: mix.vessel, hot: !mix.ice && !cold,
    background: MIX_BACKGROUND, ice: mix.ice ? { grams: mix.ice } : undefined, layers, sources: [],
    topping: layers.length && mix.top?.length ? mix.top.map((id) => toppings.find((t) => t.id === id)!).map(({ name, kind, color }) => ({ name, kind, color })) : undefined,
    surface: foamy ? { look: 'foam', color } : { look: 'plain', color: surface },
  };
}

/** What has a name without anything else in it. The rest need `namedFor`. */
const USUAL = new Set(['espresso', 'water', 'steamed-milk', 'cold-milk', 'milk-foam', 'cream', 'chocolate', 'caramel']);
const FLAVOURS: Record<string, string> = { syrup: 'vanilla latte', hazelnut: 'hazelnut latte', pistachio: 'pistachio latte', toffee: 'toffee nut latte', cinnamon: 'cinnamon latte', 'brown-sugar': 'brown sugar latte', honey: 'honey latte', jaggery: 'jaggery latte', 'palm-sugar': 'kopi susu', 'white-chocolate': 'white chocolate mocha', pumpkin: 'pumpkin latte', 'condensed-milk': 'Spanish latte', strawberry: 'strawberry latte', blueberry: 'blueberry latte', raspberry: 'raspberry latte', cherry: 'cherry latte', banana: 'banana latte', maple: 'maple latte', lavender: 'lavender latte', rose: 'rose latte', almond: 'almond latte', popcorn: 'popcorn latte', peppermint: 'peppermint latte', peanut: 'peanut butter latte', biscuit: 'biscuit latte', 'chocolate-hazelnut': 'chocolate hazelnut latte', 'black-sesame': 'black sesame latte', eggnog: 'eggnog latte', chai: 'dirty chai', matcha: 'dirty matcha' };
/** Coffees with exactly one thing in them that isn't in the usual list. */
function namedFor(mix: Mix, id: string): string | undefined {
  const has = (...ids: string[]) => ids.some((other) => amountOf(mix, other)), iced = mix.ice ? 'iced ' : '', milk = has('steamed-milk', 'cold-milk');
  if (has('chocolate', 'caramel')) return;
  const only = !has('water', 'cream', 'milk-foam') && !milk;
  if (id === 'coffee') return has('espresso', 'water') ? undefined : only ? 'cold brew' : milk && !has('cream') ? 'cold brew with milk' : has('cream') && !milk ? 'cold brew with cream' : undefined;
  if (!has('espresso')) return;
  if (only) return ({ 'condensed-milk': mix.ice ? undefined : 'café bombón', 'ice-cream': 'affogato', orange: 'orange espresso', tonic: 'espresso tonic', 'coconut-water': 'coconut water coffee', cranberry: 'cranberry coffee', licor: 'carajillo', lemon: 'espresso lemonade', pineapple: 'pineapple coffee', soda: 'coffee soda', 'ginger-beer': 'espresso ginger beer', brandy: 'caffè corretto', almond: mix.ice ? 'caffè leccese' : undefined, ube: mix.ice ? 'ube latte' : undefined } as Record<string, string | undefined>)[id];
  if (id === 'cranberry' && !milk && !has('cream')) return 'cranberry coffee';
  return milk && !has('water', 'cream') && FLAVOURS[id] ? `${id === 'palm-sugar' ? '' : iced}${FLAVOURS[id]}` : undefined;
}
/** What a barista would call it. */
export function nameFor(mix: Mix): string | undefined {
  if (!amount(mix)) return;
  const oats = amountOf(mix, 'oat-milk'), almonds = amountOf(mix, 'almond-milk'), plant = oats + almonds;
  // Oat and almond milk work like any other milk, and the name says so.
  if (plant) {
    const milk = amountOf(mix, 'cold-milk') + plant, name = nameFor({ ...mix, layers: [...mix.layers.filter((l) => !['oat-milk', 'almond-milk', 'cold-milk'].includes(l.id)), { id: 'cold-milk', ml: milk }] });
    return name && /latte$/.test(name) ? name.replace(/latte$/, oats >= almonds ? 'oat latte' : 'almond milk latte') : name;
  }
  const others = mix.layers.filter((l) => !USUAL.has(l.id)).map((l) => l.id);
  if (others.length) return others.length === 1 ? namedFor(mix, others[0]) : undefined;
  const ml = (...ids: string[]) => ids.reduce((sum, id) => sum + amountOf(mix, id), 0);
  const coffee = ml('espresso'), milk = ml('steamed-milk', 'cold-milk'), foam = ml('milk-foam'), water = ml('water'), choc = ml('chocolate'), caramel = ml('caramel'), cream = ml('cream');
  if (!coffee) return choc && milk ? (mix.ice ? 'iced chocolate' : 'hot chocolate') : undefined;
  const iced = mix.ice ? 'iced ' : '', white = milk + foam;
  if (choc && white) return `${iced}mocha`;
  if (choc && cream) return 'bicerin';
  if (choc || (caramel && !white)) return undefined;
  if (caramel) return `${iced}caramel latte`;
  if (cream && !white) return `${iced}${water ? 'Vienna coffee' : 'espresso con panna'}`;
  if (cream) return `${iced}breve`;
  if (!white) return water ? `${iced}americano` : mix.ice ? 'iced espresso' : 'espresso';
  if (water) return `${iced}white americano`;
  if (mix.ice) return 'iced latte';
  if (!milk) return foam <= coffee ? 'macchiato' : 'dry cappuccino';
  if (foam >= milk * 0.5) return 'cappuccino';
  if (white <= coffee * 1.5) return 'cortado';
  return white <= coffee * 4 ? 'flat white' : 'latte';
}
/** The line under the ingredients. */
export function verdict(mix: Mix) {
  const name = nameFor(mix);
  if (name) return `That’s ${article(name)}.`;
  if (!amount(mix)) return '';
  return coffeeIn(mix) ? 'That’s your own invention.' : 'No coffee in it yet.';
}
