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
    ['americano', 'Add hot water after', [['iced-americano', 'Cold water and ice', [['aerocano', 'Steamed until it’s silky']]]]],
    ['espresso-tonic', 'Pour it over tonic and ice', [['peach-tonic', 'Peach syrup and basil']]],
    ['espresso-ginger-beer', 'Pour it over ginger beer and lime'],
    ['coconut-water-coffee', 'Pour it over coconut water', [['cloud-coffee', 'The coffee whipped into cream']]],
  ] },
  { name: 'Shake it with ice', about: 'Cold, and covered in foam.', coffees: [
    ['shakerato', 'A little sugar, no ice in the glass', [['espresso-martini', 'Vodka and coffee liqueur', [['espresso-margarita', 'Tequila and orange']]], ['mint-espresso-soda', 'Fresh mint and bubbles']]],
    ['freddo-espresso', 'Whipped, over fresh ice', [['freddo-cappuccino', 'Thick, cold milk foam']]],
    ['brown-sugar-shaken', 'Brown sugar and oat milk'],
  ] },
  { name: 'Add a flavour', about: 'Fruit, or something stronger.', coffees: [
    ['espresso-romano', 'A twist of lemon'],
    ['bumble', 'Orange juice and caramel'],
    ['cranberry-coffee', 'Cranberry juice'],
    ['pineapple-coffee', 'Pineapple juice'],
    ['espresso-lemonade', 'Lemonade'],
    ['flat-red', 'Warm orange and pomegranate juice'],
    ['caffe-leccese', 'Almond syrup and ice'],
    ['caffe-corretto', 'A splash of grappa', [['ponce-livornese', 'Hot rum, sugar and lemon']]],
    ['carajillo', 'Licor 43 and ice'],
  ] },
  { name: 'Add something rich', about: 'Cream, sugar or chocolate.', coffees: [
    ['macchiato', 'A spoon of milk foam'],
    ['con-panna', 'Whipped cream', [['einspanner', 'A little water, more cream'], ['caffe-padovano', 'Mint in the cream']]],
    ['melya', 'Cocoa and honey'],
    ['cafe-bombon', 'Condensed milk', [['barraquito', 'Licor 43, milk and cinnamon'], ['asiatico', 'Brandy and Licor 43'], ['black-tie', 'Thai tea, cream and ice']]],
    ['cafe-cubano', 'Whipped sugar', [['cortadito', 'The same amount of milk']]],
    ['bicerin', 'Hot chocolate and cream'],
    ['marocchino', 'Cocoa and milk foam'],
    ['raf', 'Cream and vanilla sugar, all steamed'],
    ['affogato', 'Ice cream'],
  ] },
  { name: 'Add steamed milk', about: 'How much, and how foamy.', coffees: [
    ['cortado', 'A little milk, hardly any foam', [['piccolo', 'A shorter shot'], ['nous-nous', 'A longer shot and more foam']]],
    ['flat-white', 'More milk, very thin foam', [['magic', 'A shorter, stronger shot']]],
    ['cappuccino', 'Thick foam', [['breve', 'Half milk, half cream']]],
    ['latte', 'A lot more milk', [['spanish-latte', 'Condensed milk'], ['dirty-chai', 'Strong spiced tea']]],
    ['latte-macchiato', 'Milk first, espresso second', [['caramel-macchiato', 'Vanilla, and caramel on top'], ['maple-macchiato', 'Maple, cinnamon and oat milk'], ['cafe-lagrima', 'Only a drop of coffee']]],
    ['galao', 'A longer shot, light foam'],
  ] },
  { name: 'Flavour the latte', about: 'One new thing in a latte.', coffees: [
    ['mocha', 'Chocolate', [['mocaccino', 'More chocolate, more foam'], ['orange-mocha', 'Orange zest'], ['peppermint-mocha', 'Peppermint and cream'], ['cherry-mocha', 'Cherry'], ['raspberry-mocha', 'Raspberry'], ['salted-mocha', 'Caramel and sea salt'], ['mexican-mocha', 'Cinnamon and chilli'], ['chocolate-hazelnut-latte', 'Hazelnut'], ['tiramisu-latte', 'Mascarpone cream'], ['white-mocha', 'White chocolate instead']]],
    ['vanilla-latte', 'Vanilla'],
    ['caramel-latte', 'Caramel'],
    ['hazelnut-latte', 'Hazelnut'],
    ['pistachio-latte', 'Pistachio'],
    ['toffee-nut-latte', 'Toffee and nuts'],
    ['cinnamon-latte', 'Cinnamon'],
    ['pumpkin-spice-latte', 'Pumpkin and spices'],
    ['cafe-con-miel', 'Honey'],
    ['biscuit-latte', 'Speculoos biscuit'],
    ['popcorn-latte', 'Popcorn'],
    ['lavender-latte', 'Lavender', [['rose-cardamom-latte', 'Rose and cardamom instead']]],
    ['saffron-latte', 'Saffron'],
    ['eggnog-latte', 'Eggnog'],
  ] },
  { name: 'Add cold milk', about: 'And plenty of ice.', coffees: [
    ['iced-latte', 'Cold milk and ice', [['iced-mocha', 'Chocolate', [['pistachio-mocha', 'Pistachio cream']]], ['iced-white-mocha', 'White chocolate'], ['iced-caramel', 'Caramel'], ['iced-vanilla-latte', 'Vanilla'], ['iced-hazelnut-latte', 'Hazelnut'], ['iced-spanish-latte', 'Condensed milk'], ['kopi-susu', 'Palm sugar'], ['dirty-matcha', 'Green tea'], ['iced-honey-cinnamon-latte', 'Honey and cinnamon'], ['iced-strawberry-latte', 'Strawberry'], ['iced-blueberry-latte', 'Blueberry'], ['iced-banana-latte', 'Banana and oat milk'], ['iced-coconut-latte', 'Coconut milk', [['iced-ube-latte', 'Purple yam']]], ['black-sesame-latte', 'Black sesame'], ['passion-fruit-coffee', 'Passion fruit']]],
    ['iced-flat-white', 'Less milk'],
    ['iced-cappuccino', 'Thick cold foam'],
    ['einspanner-latte', 'Soft cream on top', [['iced-creme-brulee-latte', 'Caramel, and burnt sugar']]],
    ['iced-caramel-macchiato', 'Milk first, caramel on top'],
    ['dirty-coffee', 'Very cold milk, no ice'],
    ['caramel-frappe', 'Blended with ice and caramel'],
  ] },
];

export const otherFamilies: Branch[] = [
  { name: 'Dripped', about: 'Water runs through the coffee.', coffees: [
    ['pour-over', 'Poured by hand'],
    ['drip', 'Poured by a machine', [['red-eye', 'A shot of espresso'], ['cafe-au-lait', 'The same amount of hot milk'], ['irish-coffee', 'Whiskey, sugar and cream'], ['spanish-coffee', 'Rum, two liqueurs and cream'], ['baileys-coffee', 'Irish cream liqueur'], ['amaretto-coffee', 'Almond liqueur and cream'], ['calypso-coffee', 'Rum, two liqueurs and cream'], ['mexican-coffee', 'Tequila, two liqueurs and cream'], ['pharisaer', 'Rum, sugar and cream'], ['rudesheimer-kaffee', 'Brandy, sugar and cream'], ['cafe-brulot', 'Brandy, orange and cloves']]],
    ['iced-coffee', 'Left to cool, then iced', [['eiskaffee', 'Ice cream instead of ice'], ['mazagran', 'Lemon and honey'], ['pomegranate-coffee', 'Pomegranate and soda']]],
    ['coffee-jelly', 'Set with gelatine', [['coffee-granita', 'Frozen instead of set']]],
    ['coffee-milk', 'Cooked into a syrup, then cold milk'],
    ['butter-coffee', 'Blended with butter', [['peanut-butter-latte', 'Peanut butter and milk'], ['coffee-smoothie', 'Banana, oats and ice']]],
    ['japanese-iced', 'Dripped straight onto ice'],
    ['wiener-melange', 'Hot milk and foam'],
    ['yuenyeung', 'Strong milk tea'],
  ] },
  { name: 'Through metal or cloth', about: 'Slower, darker and stronger.', coffees: [
    ['south-indian', 'A metal filter, then hot milk', [['bellada-kaapi', 'Jaggery', [['black-jaggery-coffee', 'Ginger and pepper, no milk']]], ['iced-filter-coffee', 'Cold milk and ice']]],
    ['vietnamese-hot', 'A metal filter and condensed milk', [['vietnamese', 'Ice'], ['egg-coffee', 'Whipped egg yolk'], ['salt-coffee', 'Salted cream'], ['coconut-coffee', 'Frozen coconut milk'], ['vietnamese-latte', 'Mostly milk, over ice'], ['yogurt-coffee', 'Yogurt and crushed ice'], ['avocado-coffee', 'Blended avocado']]],
    ['singapore-kopi', 'A cloth filter and condensed milk', [['ipoh-white-coffee', 'A lighter roast, no sugar in it']]],
    ['oliang', 'A cloth filter, roasted grains and ice', [['thai-iced-coffee', 'Two tinned milks']]],
    ['cafe-touba', 'A cloth filter and smoky pepper'],
    ['cafezinho', 'Sugar in the water, then a cloth filter'],
  ] },
  { name: 'Soaked', about: 'Coffee and water sit together.', coffees: [
    ['french-press', 'Then a metal filter is pushed down', [['moroccan-spiced-coffee', 'Seven spices']]],
    ['kopi-tubruk', 'Straight in the cup, never filtered'],
    ['cowboy-coffee', 'In a pot, until the grounds sink'],
    ['aeropress', 'Then it’s pushed through paper'],
    ['siphon', 'Then a vacuum pulls it through'],
    ['cold-brew', 'In cold water, for hours', [['nitro', 'Tiny gas bubbles'], ['cold-brew-latte', 'Cold milk'], ['sweet-cream-cold-brew', 'Vanilla cream'], ['salted-caramel-cold-brew', 'Caramel and salted cream'], ['mont-blanc', 'Orange cream and nutmeg'], ['orange-cold-brew', 'Orange juice'], ['cold-brew-tonic', 'Tonic water', [['cherry-cold-brew', 'Cherry juice'], ['grapefruit-cold-brew', 'Grapefruit and basil']]], ['cold-brew-lemonade', 'Lemonade'], ['coffee-soda', 'Soda water'], ['coffee-boba', 'Tapioca pearls and milk']]],
  ] },
  { name: 'On the stove', about: 'Made in a pot, over heat.', coffees: [
    ['moka-pot', 'Steam pushes the water up', [['cafe-con-leche', 'The same amount of hot milk']]],
    ['turkish', 'Powder-fine, and never filtered'],
    ['qahwa', 'Light roast and cardamom'],
    ['mirra', 'Boiled for hours, until it’s thick'],
    ['karupatti-kaapi', 'Palm jaggery, then hot milk'],
    ['scandinavian-egg-coffee', 'Boiled with an egg'],
    ['cafe-de-olla', 'Cinnamon and dark sugar'],
  ] },
  { name: 'Instant', about: 'Already brewed, then dried.', coffees: [
    ['frappe', 'Shaken with cold water'],
    ['dalgona', 'Whipped, on cold milk'],
    ['beaten-coffee', 'Beaten with sugar, then hot milk'],
    ['kopi-tarik', 'Pulled from cup to cup'],
    ['chukku-kaapi', 'Boiled with ginger, pepper and basil'],
    ['cold-coffee', 'Blended with cold milk', [['cold-coffee-ice-cream', 'Vanilla ice cream']]],
    ['mocha-frappe', 'Blended with cocoa and ice'],
  ] },
];

const ids = (list: Relative[]): string[] => list.flatMap(([id, , children]) => [id, ...ids(children ?? [])]);
/** Every coffee in the tree, once. */
export const inFamily = ['espresso', ...[...espressoFamily, ...otherFamilies].flatMap((b) => ids(b.coffees))];
