// Questions about coffee, with short answers. Brewmate looks through these. No page code in here.
import { differences } from '../compare';
import { finder } from './find';
import { menu, plain, type Item } from '../coffees/menu';
import { split } from '../search';
import { newer } from './questions-more';
import type { Source } from './sources';
import { contents, small } from '../tweak';

export type Topic = 'basics' | 'foam' | 'espresso' | 'brewing' | 'beans' | 'grinding' | 'body' | 'keeping' | 'gear' | 'history' | 'drinks';
export const topics: { id: Topic; name: string }[] = [
  { id: 'basics', name: 'The basics' }, { id: 'foam', name: 'Milk and foam' }, { id: 'espresso', name: 'Espresso' }, { id: 'brewing', name: 'Brewing' },
  { id: 'beans', name: 'Beans and roasts' }, { id: 'grinding', name: 'Grinding' }, { id: 'body', name: 'Caffeine and you' }, { id: 'keeping', name: 'Buying and storing' },
  { id: 'gear', name: 'Gear' }, { id: 'history', name: 'History and the world' }, { id: 'drinks', name: 'Every coffee' },
];
export interface Question {
  id: string;
  topic: Topic;
  name: string;
  /** Other ways to ask it. Never shown. */
  also: string;
  answer: string;
  /** Where to go next. */
  link?: [label: string, to: string];
  /** The coffee to draw beside it. */
  drink?: string;
  from: Source[];
}

const asked: Question[] = [
  // ---------- the basics ----------
  { id: 'coffee', topic: 'basics', name: 'What is coffee?', also: 'define coffee bean drink meaning', answer: 'A drink made by running water through roasted, ground seeds. The seeds come from a small red fruit called a coffee cherry.', from: ['what'] },
  { id: 'start', topic: 'basics', name: 'I’m new to coffee. Where do I start?', also: 'beginner first coffee which one to try starting new to coffee easy recommend', answer: 'Start with something milky, like a latte or a cappuccino. If you’d rather drink it black, try cold brew, which is smooth. Then change one thing at a time.', link: ['Find one you’ll like', '#suggest'], drink: 'latte', from: [] },
  { id: 'easy-home', topic: 'basics', name: 'What’s the easiest way to make coffee at home?', also: 'simple no machine cheap without machine home brew beginner equipment easiest method', answer: 'A French press. Add coarse coffee and hot water, wait four minutes, then press. It needs no paper and no special skill.', link: ['See the steps', '/french-press/'], drink: 'french-press', from: [] },
  { id: 'black-coffee', topic: 'basics', name: 'What is black coffee?', also: 'without milk plain no milk no sugar', answer: 'Any coffee without milk or cream. An americano, a pour-over and an espresso are all black coffee.', drink: 'americano', from: [] },
  { id: 'bitter-why', topic: 'basics', name: 'Why is coffee bitter?', also: 'bitterness bitter taste reason natural', answer: 'Some of it is natural: roasting makes bitter flavours, and caffeine is bitter too. But very bitter coffee usually means the water took out too much.', link: ['Fix bitter coffee', '#problems/bitter'], from: ['taste'] },
  { id: 'extraction', topic: 'basics', name: 'What is extraction?', also: 'extract under extracted over extracted meaning underextracted overextracted', answer: 'It’s the water pulling flavour out of the coffee. Too little tastes sour and thin. Too much tastes bitter and dry. Good coffee sits in between.', link: ['Fix my espresso', '#espresso'], from: ['taste'] },
  { id: 'body-word', topic: 'basics', name: 'What does “body” mean in coffee?', also: 'mouthfeel full bodied light bodied thick heavy texture', answer: 'How heavy the coffee feels in your mouth. Skimmed milk has a light body, and full-fat milk has a heavy one. French press is heavy, and pour-over is light.', from: [] },
  { id: 'acidity-word', topic: 'basics', name: 'What does “acidity” mean in coffee?', also: 'bright brightness acidic sour difference tangy', answer: 'A fresh, fruity sharpness, like in an apple. It’s a good thing. Sour is when that sharpness is too much, and nothing sweet balances it.', from: [] },
  { id: 'notes', topic: 'basics', name: 'What are tasting notes?', also: 'flavour flavor notes chocolate berry fruity nutty on the bag added flavouring', answer: 'Words for what a coffee reminds people of, like chocolate or berries. Nothing has been added. They’re comparisons, not ingredients.', from: ['special'] },
  { id: 'sugar', topic: 'basics', name: 'Is it wrong to add sugar?', also: 'sugar in coffee sweeten bad honey sweetener okay', answer: 'Not at all. In Cuba and Italy, sugar in strong coffee is normal. Taste it first, though. A well-made one may need less than you think.', drink: 'cafe-cubano', from: [] },
  { id: 'cool-taste', topic: 'basics', name: 'Why does coffee taste different when it cools?', also: 'cold cooler temperature flavour changes hot sweeter', answer: 'Very hot coffee hides flavour. As it cools, you notice more sweetness and fruit. You notice mistakes more, too.', from: [] },
  { id: 'smell-taste', topic: 'basics', name: 'Why does coffee smell better than it tastes?', also: 'aroma smell nose fragrance', answer: 'Much of coffee’s flavour is in its smell, and the bitterness is only in its taste. Drink it fresh, and breathe in as you sip.', from: [] },

  // ---------- milk and foam ----------
  { id: 'foam', topic: 'foam', name: 'What is foam?', also: 'milk foam froth meaning define bubbles', answer: 'Milk with lots of tiny air bubbles in it. The protein in the milk wraps around each bubble and holds it. That’s why foam feels light and creamy.', drink: 'cappuccino', from: ['foam', 'foamHeat'] },
  { id: 'foam-made', topic: 'foam', name: 'How is foam made?', also: 'how to make foam milk froth steam create foaming steaming steps', answer: 'Put air into milk while you warm it. On a machine, hold the steam tip just under the surface for a few seconds, then push it deeper so the milk spins. Stop at about 60 to 65 °C.', link: ['Problems with foam', '#problems/no-foam'], drink: 'latte', from: ['milk', 'foamHeat'] },
  { id: 'foam-home', topic: 'foam', name: 'How do I make foam without a machine?', also: 'froth milk at home no steam wand french press jar whisk frother hand', answer: 'Warm the milk, then pump it in a French press for half a minute. A battery whisk works too. The foam is a little rougher than a machine’s.', link: ['More ways', '#problems/no-wand'], from: ['noWand'] },
  { id: 'microfoam', topic: 'foam', name: 'What is microfoam?', also: 'micro foam silky glossy wet paint velvet latte art milk', answer: 'Foam with bubbles too small to see. It looks like shiny wet paint and pours like cream. You need it for latte art and flat whites.', drink: 'flat-white', from: ['milk'] },
  { id: 'steam-froth', topic: 'foam', name: 'What’s the difference between steamed and frothed milk?', also: 'steaming frothing steamed milk foam frothed versus', answer: 'Steamed milk is hot and silky, with very little air. Frothed milk has much more air, so it’s light and stands up on its own.', from: [] },
  { id: 'foam-why', topic: 'foam', name: 'Why does milk foam?', also: 'science protein fat bubbles reason how does foam work', answer: 'Warm protein unwinds and wraps around air bubbles. Fat makes the foam creamier but weaker. That’s why skimmed milk gives stiff foam, and full-fat milk gives soft foam.', from: ['foam', 'foamHeat'] },
  { id: 'foam-falls', topic: 'foam', name: 'Why does foam disappear?', also: 'collapse foam goes away sinks flat how long does foam last', answer: 'Small bubbles join into big ones and pop, and the milk between them drains down. So pour it straight after you make it.', link: ['Make it last longer', '#problems/foam-goes'], from: ['foam'] },
  { id: 'best-milk', topic: 'foam', name: 'Which milk is best for coffee?', also: 'whole milk full fat skimmed semi best milk for latte foam cappuccino', answer: 'Full-fat milk. It tastes sweet and gives soft, creamy foam. Skimmed milk makes more foam, but it’s dry and thin.', drink: 'latte', from: ['foam'] },
  { id: 'plant-milk', topic: 'foam', name: 'Which plant milk is best for coffee?', also: 'oat almond soy soya coconut vegan dairy free lactose best non dairy alternative', answer: 'Oat milk, in the “barista” version. It’s creamy, a little sweet, and foams well. Almond and soy can split in sour or very hot coffee.', link: ['When milk splits', '#problems/milk-splits'], from: ['noWand', 'curdle'] },
  { id: 'milk-temp', topic: 'foam', name: 'How hot should the milk be?', also: 'temperature steamed milk degrees thermometer celsius', answer: 'About 60 to 65 °C. No thermometer? Stop when the jug is just too hot to hold. Past 70 °C it starts to taste cooked.', from: ['milk', 'milkHeat'] },
  { id: 'milk-sweet', topic: 'foam', name: 'Why does warm milk taste sweeter?', also: 'sweet steamed milk sugar lactose heat', answer: 'Milk has its own sugar, called lactose. Warmth makes it easier to taste. Too much heat spoils it again.', from: ['milkHeat'] },
  { id: 'latte-art', topic: 'foam', name: 'How do you make latte art?', also: 'heart rosetta tulip pour pattern drawing milk design', answer: 'You need silky milk and fresh espresso. Pour from high up first, so the milk sinks. Then bring the jug close and pour faster, and the white shows. Finish by pulling through it.', link: ['When it won’t work', '#problems/no-art'], drink: 'latte', from: ['milk'] },
  { id: 'reuse-milk', topic: 'foam', name: 'Can I steam the same milk twice?', also: 'resteam reuse reheat milk again leftover', answer: 'It’s better not to. It won’t foam well the second time, and it tastes cooked. Only pour what you need.', from: [] },
  { id: 'half-half', topic: 'foam', name: 'What is half and half?', also: 'half-and-half cream breve american', answer: 'Half milk and half cream, sold as one drink in the US. A breve is a latte made with it.', drink: 'breve', from: [] },
  { id: 'condensed', topic: 'foam', name: 'What is condensed milk?', also: 'sweetened condensed milk thick sweet tin can vietnamese', answer: 'Milk with most of its water removed and a lot of sugar added. It’s thick and very sweet, so it needs strong coffee.', drink: 'vietnamese', from: [] },
  { id: 'evaporated', topic: 'foam', name: 'What is evaporated milk?', also: 'tin can evaporated unsweetened thick milk kopi c thai', answer: 'Milk with more than half of its water removed. It’s thick and creamy, but not sweet. Condensed milk is the one with sugar.', drink: 'thai-iced-coffee', from: [] },
  { id: 'cold-foam', topic: 'foam', name: 'What is cold foam?', also: 'cold foam cream top sweet salted iced without heating froth cold milk', answer: 'Cold milk or cream, frothed without heat. It sits on top of iced coffee, where hot foam would melt the ice. A small hand frother makes it in about 30 seconds.', drink: 'salted-caramel-cold-brew', from: [] },
  { id: 'juice-milk', topic: 'foam', name: 'Can I put juice and milk in the same coffee?', also: 'lemon orange fruit acid curdle curdles split sour lemonade tonic together', answer: 'Better not. Juice, lemonade and tonic are sour, and sour things curdle milk. It’s harmless, but lumpy. Fruit syrup is much gentler.', link: ['When milk splits', '#problems/milk-splits'], from: ['curdle'] },

  // ---------- espresso ----------
  { id: 'espresso-what', topic: 'espresso', name: 'What is espresso?', also: 'expresso shot define meaning', answer: 'A small, strong coffee. Hot water is pushed through very fine coffee at about 9 bar of pressure, in about 25 to 30 seconds.', link: ['Make one step by step', '/machine/'], drink: 'espresso', from: ['dial'] },
  { id: 'crema', topic: 'espresso', name: 'What is crema?', also: 'krema golden foam on top layer brown espresso', answer: 'The golden foam on top of an espresso. It’s made of coffee oil and tiny gas bubbles from fresh beans. It looks good, but tastes a little bitter on its own.', link: ['No crema?', '#problems/no-crema'], drink: 'espresso', from: ['crema'] },
  { id: 'shot', topic: 'espresso', name: 'What is a shot of coffee?', also: 'single double shot how much ml doppio one shot size espresso', answer: 'One serving of espresso. Most cafés now pull a double: about 18 g of coffee makes about 36 g of espresso.', drink: 'espresso', from: ['dial'] },
  { id: 'ratio-espresso', topic: 'espresso', name: 'How much coffee goes in an espresso?', also: 'dose grams 18 ratio yield espresso basket 1:2', answer: 'About 18 g in, for about 36 g out. That’s twice as much espresso as coffee. Check your basket, because some are made for less.', link: ['Practise it', '/machine/'], from: ['dial'] },
  { id: 'dialling', topic: 'espresso', name: 'What does “dialling in” mean?', also: 'dial in dialing adjusting grind espresso new beans', answer: 'Changing the grind, a little at a time, until the espresso tastes right. You do it again for every new bag of beans.', link: ['Get help with it', '#espresso'], from: ['dial'] },
  { id: 'tamping', topic: 'espresso', name: 'What is tamping?', also: 'tamp tamper press pressing coffee flat hard how much pressure pack', answer: 'Pressing the ground coffee flat in the basket. It stops water rushing through one weak spot. Level matters much more than hard.', link: ['Try it on the machine', '/machine/'], from: ['channel'] },
  { id: 'portafilter', topic: 'espresso', name: 'What is a portafilter?', also: 'porta filter handle basket group head spouts holder', answer: 'The metal handle that holds the coffee. Its basket has tiny holes, and it locks into the machine.', link: ['See it on the machine', '/machine/'], from: [] },
  { id: 'puck', topic: 'espresso', name: 'What is a puck?', also: 'coffee cake used grounds disc basket after shot', answer: 'The flat round cake of coffee in the basket. It got its name from the ice hockey disc, because it looks like one.', link: ['When it’s wet', '#problems/wet-puck'], from: [] },
  { id: 'channelling', topic: 'espresso', name: 'What is channelling?', also: 'channeling channel water crack spray uneven', answer: 'When water finds a crack in the coffee and rushes through it. That part goes bitter, and the rest stays sour. It often sprays too.', link: ['How to stop it', '#problems/spraying'], from: ['channel', 'spray'] },
  { id: 'nine-bar', topic: 'espresso', name: 'What does 9 bar mean?', also: '9 bar pressure 15 bar 20 bar pump espresso how much pressure', answer: 'It’s how hard the water is pushed: about nine times the pressure of the air around you. A box that says 15 bar means what the pump could do. The coffee still wants about 9.', link: ['Change the pressure', '/machine/'], from: ['dial'] },
  { id: 'preinfusion', topic: 'espresso', name: 'What is pre-infusion?', also: 'preinfusion pre infusion soak wet gentle start', answer: 'Wetting the coffee gently for a few seconds before full pressure. The coffee swells evenly, so water finds fewer cracks.', from: ['channel'] },
  { id: 'no-machine-espresso', topic: 'espresso', name: 'Can I make espresso without a machine?', also: 'espresso at home no machine moka aeropress stovetop instead', answer: 'Not a true one, because it needs high pressure. A moka pot gets closest, and works well in milky drinks.', link: ['Moka pot steps', '/moka-pot/'], drink: 'moka-pot', from: [] },
  { id: 'espresso-beans', topic: 'espresso', name: 'Do I need special beans for espresso?', also: 'espresso beans vs coffee beans difference espresso roast same', answer: 'No. “Espresso” on a bag only means the roaster thinks it suits espresso. It’s often a little darker. Any bean works if you grind it fine.', from: ['roasts'] },
  { id: 'water-with-espresso', topic: 'espresso', name: 'Why is espresso served with water?', also: 'glass of water sparkling espresso cafe side', answer: 'To clean your mouth. Drink the water first, so you taste the espresso properly.', drink: 'espresso', from: [] },

  // ---------- brewing ----------
  { id: 'ratio', topic: 'brewing', name: 'How much coffee should I use?', also: 'ratio coffee to water golden ratio grams spoons tablespoons per cup measure amount scoop', answer: 'About 60 g for each litre of water. For one 250 ml mug that’s 15 g, or about three level tablespoons.', link: ['Measure it for me', '#measure'], from: ['brew'] },
  { id: 'water-temp', topic: 'brewing', name: 'How hot should the water be?', also: 'temperature water degrees boiling 93 celsius fahrenheit kettle', answer: 'About 90 to 96 °C. Without a thermometer, boil the kettle and wait a minute.', from: ['brew'] },
  { id: 'which-water', topic: 'brewing', name: 'What water is best for coffee?', also: 'tap bottled filtered distilled hard soft water minerals', answer: 'Filtered tap water is usually best. Coffee needs a few minerals to taste of anything, so don’t use distilled water. Very hard water makes it dull.', from: ['minerals'] },
  { id: 'bloom', topic: 'brewing', name: 'What is the bloom?', also: 'blooming bubbles pour over wet first 30 seconds gas', answer: 'Fresh coffee lets out gas when it first gets wet, so it swells and bubbles. Wet it with a little water and wait 30 to 45 seconds. Then the rest of the water can soak in evenly.', link: ['When there’s none', '#problems/no-bloom'], drink: 'pour-over', from: ['filterTaste'] },
  { id: 'filter-coffee', topic: 'brewing', name: 'What is filter coffee?', also: 'drip coffee brewed coffee meaning paper filter kaapi', answer: 'Coffee made by letting water drip through a filter, with no pressure. In India, “filter coffee” means a strong brew made in a metal filter, served with hot milk.', drink: 'drip', from: [] },
  { id: 'pour-over-what', topic: 'brewing', name: 'Is pour-over better than a filter machine?', also: 'v60 vs drip coffee maker hand brewed worth it', answer: 'It can be, because you control the water. But a good filter machine with fresh coffee beats a careless pour-over.', link: ['Compare them', '/compare/?a=pour-over&b=drip'], drink: 'pour-over', from: [] },
  { id: 'cold-iced', topic: 'brewing', name: 'What’s the difference between cold brew and iced coffee?', also: 'cold brew vs iced coffee versus', answer: 'Cold brew soaks in cold water for many hours, so it’s smooth. Iced coffee is made hot, then cooled with ice, so it’s sharper and brighter.', drink: 'cold-brew', from: ['cold'] },
  { id: 'cold-long', topic: 'brewing', name: 'How long does cold brew take?', also: 'steep hours soak overnight fridge cold brew time', answer: 'About 12 to 18 hours at room temperature, or up to 24 in the fridge. Start it in the evening and it’s ready the next day.', link: ['See the steps', '/cold-brew/'], drink: 'cold-brew', from: ['cold'] },
  { id: 'paper-metal', topic: 'brewing', name: 'Paper or metal filter?', also: 'paper vs metal cloth filter difference oil sediment', answer: 'Paper gives clean, light coffee, because it holds back oil and dust. Metal lets them through, so the coffee is heavier. Paper goes in the bin, and metal lasts for years.', from: ['lipids'] },
  { id: 'rinse-paper', topic: 'brewing', name: 'Why rinse a paper filter?', also: 'wet filter paper first rinsing before', answer: 'It washes out the papery taste and warms the cone. Tip that water away before you brew.', from: ['filterTaste'] },
  { id: 'boiling', topic: 'brewing', name: 'Does boiling water burn coffee?', also: 'boil burnt boiling water scald too hot', answer: 'It doesn’t really burn it, but it pulls out bitterness faster, most of all from dark roasts. Wait a minute after it boils.', from: ['brew'] },
  { id: 'reheat', topic: 'brewing', name: 'Can I reheat coffee?', also: 'microwave warm up again leftover old', answer: 'It’s safe if it’s black and fresh, but it tastes more bitter. Pour leftovers over ice instead.', link: ['Keep it hot instead', '#problems/goes-cold'], from: ['reheat'] },
  { id: 'reuse-grounds', topic: 'brewing', name: 'Can I use coffee grounds twice?', also: 'reuse rebrew second time used grounds again', answer: 'Not for coffee. The good flavours have gone, and only thin bitterness is left.', link: ['What to do with them', '#questions/used-grounds'], from: [] },
  { id: 'eat-grounds', topic: 'brewing', name: 'Why are there bits in my coffee?', also: 'sediment sludge mud grounds bottom of cup safe swallow grounds', answer: 'Fine dust slips through metal filters. It’s safe to swallow. Leave the last sip in the cup, or use paper.', link: ['Get less of it', '#problems/muddy'], drink: 'french-press', from: ['press'] },

  // ---------- beans and roasts ----------
  { id: 'bean', topic: 'beans', name: 'Is a coffee bean really a bean?', also: 'what is a coffee bean seed cherry fruit', answer: 'No. It’s the seed of a coffee cherry. Most cherries have two seeds, with their flat sides facing each other.', from: ['what'] },
  { id: 'arabica-robusta', topic: 'beans', name: 'What’s the difference between arabica and robusta?', also: 'arabica vs robusta types of beans species kinds coffee bean', answer: 'Arabica is smoother and sweeter, and grows high up. Robusta is stronger and more bitter, with nearly twice the caffeine. It also makes more crema.', from: ['species'] },
  { id: 'types', topic: 'beans', name: 'How many types of coffee beans are there?', also: 'kinds types varieties liberica excelsa arabica robusta', answer: 'Two that matter for most people: arabica, which is well over half of all coffee, and robusta, which is nearly all the rest. Liberica is a rare third.', from: ['species'] },
  { id: 'roasting', topic: 'beans', name: 'What is roasting?', also: 'roast roasted green beans how are beans roasted process brown', answer: 'Heating raw green beans until they turn brown and smell of coffee. Raw beans taste like grass. Roasting makes nearly all the flavour.', from: ['roasts'] },
  { id: 'roasts', topic: 'beans', name: 'What’s the difference between light, medium and dark roast?', also: 'light vs dark roast level colour medium which roast', answer: 'Light tastes bright and fruity. Medium is balanced and a little sweet. Dark is bitter and smoky. The longer the roast, the less you taste the bean itself.', from: ['roasts'] },
  { id: 'dark-stronger', topic: 'beans', name: 'Does dark roast have more caffeine?', also: 'dark roast stronger light roast caffeine which has more', answer: 'No. It tastes stronger, but light roast has slightly more caffeine. The amount of coffee you use matters far more.', from: ['roasts'] },
  { id: 'single-origin', topic: 'beans', name: 'What is single origin?', also: 'single origin vs blend one farm country difference', answer: 'Beans from one place: a country, an area, or one farm. A blend mixes several, to taste the same all year. Neither is better.', from: ['special'] },
  { id: 'specialty', topic: 'beans', name: 'What is specialty coffee?', also: 'speciality coffee third wave 80 points score quality', answer: 'Coffee that trained tasters score 80 or more out of 100. It should be clean, with no faults.', from: ['special'] },
  { id: 'peaberry', topic: 'beans', name: 'What is a peaberry?', also: 'pea berry round bean one seed', answer: 'One round seed in a cherry instead of two flat ones. About 5% of cherries have one.', from: ['what'] },
  { id: 'washed-natural', topic: 'beans', name: 'What do washed, natural and honey mean?', also: 'process processing washed natural honey pulped wet dry fermented label', answer: 'They’re ways to get the seed out of the fruit. Washed: the fruit comes off first, for a clean taste. Natural: it’s dried whole, so it’s fruitier. Honey is in between. There’s no honey in it.', from: ['growing'] },
  { id: 'decaf-made', topic: 'beans', name: 'How is decaf made?', also: 'decaffeinated caffeine removed swiss water process chemicals', answer: 'The caffeine is washed out of the green beans before they’re roasted. One way uses only water and a carbon filter. Others use a solvent that’s removed again.', from: ['decaf'] },
  { id: 'chicory', topic: 'beans', name: 'What is chicory?', also: 'chikori root south indian filter coffee blend new orleans', answer: 'A roasted root that’s mixed into some coffee. It has no caffeine. It adds body, a dark colour and a slightly bitter, sweet taste.', drink: 'south-indian', from: ['kaapi'] },
  { id: 'instant-made', topic: 'beans', name: 'How is instant coffee made?', also: 'nescafe powder granules freeze dried spray is instant real coffee', answer: 'It’s real coffee. It’s brewed very strong in a factory, then dried by freezing or with hot air. You only add the water back.', from: ['instant'] },
  { id: 'flavoured', topic: 'beans', name: 'How are flavoured beans made?', also: 'hazelnut vanilla flavored coffee beans syrup added', answer: 'Flavouring oil is mixed into the beans after roasting. It sticks to grinders, so buy them ready ground, or use plain beans and add syrup.', drink: 'vanilla-latte', from: [] },
  { id: 'home-syrup', topic: 'beans', name: 'How do I make coffee syrup at home?', also: 'homemade own syrup simple sugar fruit flavour vanilla lavender caramel recipe', answer: 'Heat equal amounts of sugar and water until the sugar has gone. For flavour, simmer fruit or a spice in it, then strain it. Cool it, and keep it in the fridge for about a week.', drink: 'lavender-latte', from: [] },
  { id: 'jaggery', topic: 'beans', name: 'What is jaggery?', also: 'gur vellam bella karupatti palm sugar unrefined cane instead of sugar', answer: 'Unrefined cane or palm sugar, sold in blocks. It tastes a little like toffee. Add it to the coffee, not to boiling milk, because it can make milk curdle.', drink: 'bellada-kaapi', from: [] },
  { id: 'decoction', topic: 'brewing', name: 'What is decoction?', also: 'south indian filter kaapi strong coffee drips first', answer: 'The strong coffee that drips slowly through a South Indian filter. A little of it is mixed with hot, frothy milk and sugar.', drink: 'south-indian', from: ['kaapi'] },
  { id: 'pearls', topic: 'beans', name: 'What are tapioca pearls?', also: 'boba bubble tea balls chewy black', answer: 'Chewy balls made from tapioca, a starch from the cassava root. They’re also called boba. Chew them well, and don’t give them to small children, who can choke on them.', drink: 'coffee-boba', from: [] },
  { id: 'fair-trade', topic: 'beans', name: 'What does Fairtrade mean?', also: 'fair trade organic label certified farmers ethical rainforest', answer: 'Farmers’ groups are promised a lowest price, plus extra money for their community. It’s about how farmers are paid, and not about taste.', from: [] },

  // ---------- grinding ----------
  { id: 'why-grind', topic: 'grinding', name: 'Why does grind size matter?', also: 'fine coarse grind importance surface', answer: 'Small pieces give up their flavour fast, and big ones slowly. So quick brews need fine coffee, and slow ones need coarse coffee.', from: ['filterTaste'] },
  { id: 'grind-which', topic: 'grinding', name: 'Which grind do I need?', also: 'what grind size chart for espresso french press v60 moka cold brew turkish fine medium coarse', answer: 'Turkish: like cocoa powder. Espresso: a little finer than table salt. Pour-over and moka pot: like table salt. Filter machine: like sand. French press: like sea salt. Cold brew: like raw sugar.', link: ['Help with grinding', '#problems/which-grind'], from: ['dial', 'filterTaste'] },
  { id: 'fresh-grind', topic: 'grinding', name: 'Is fresh ground coffee really better?', also: 'grind fresh pre ground vs whole bean worth it difference', answer: 'Yes, and it’s the change you’ll notice most. Ground coffee loses its smell within minutes, and whole beans keep it for weeks.', from: ['store'] },
  { id: 'burr-blade', topic: 'grinding', name: 'Burr or blade grinder?', also: 'burr vs blade grinder difference conical flat', answer: 'Burr. It crushes every bean to about the same size. A blade chops at random, so you get dust and lumps, and coffee that’s bitter and sour at once.', from: ['clump'] },
  { id: 'hand-grinder', topic: 'grinding', name: 'Is a hand grinder good enough?', also: 'manual grinder electric worth it cheap', answer: 'Yes. For the same money, it usually grinds better than an electric one. It takes about a minute for one cup, and longer for espresso.', from: [] },
  { id: 'blender', topic: 'grinding', name: 'Can I grind coffee in a blender?', also: 'mixer grinder without grinder mixie food processor spice', answer: 'In short bursts, for a French press or cold brew. Shake it between bursts. It’s too uneven for espresso.', link: ['No grinder?', '#problems/no-grinder'], from: [] },
  { id: 'fines', topic: 'grinding', name: 'What are fines?', also: 'dust powder fines boulders grind', answer: 'The dust that every grinder makes. It blocks filters and makes coffee bitter and muddy. Better grinders make less of it.', from: ['stall'] },

  // ---------- caffeine and you ----------
  { id: 'how-much', topic: 'body', name: 'How much coffee a day is too much?', also: 'how many cups a day safe limit caffeine 400 mg maximum daily overdose', answer: 'Up to 400 mg of caffeine a day is fine for most adults. That’s about four 240 ml mugs of filter coffee. If you feel shaky or sleep badly, that’s your limit.', from: ['fda', 'mayo'] },
  { id: 'caffeine-cup', topic: 'body', name: 'How much caffeine is in a cup?', also: 'caffeine content mg espresso instant filter coffee per cup amount latte', answer: 'Filter coffee: about 96 mg in a 240 ml mug. Espresso: about 64 mg in 30 ml. Instant: about 62 mg in a mug. A latte has the same as the espresso in it.', from: ['mayo'] },
  { id: 'most-caffeine', topic: 'body', name: 'Which coffee has the most caffeine?', also: 'strongest coffee highest caffeine wake up energy boost', answer: 'On our menu, a red eye, because it’s a mug of filter coffee with an espresso in it. A big mug of filter coffee has more than one small espresso.', drink: 'red-eye', from: ['mayo'] },
  { id: 'what-caffeine', topic: 'body', name: 'What is caffeine?', also: 'caffeine define how does it work wake up stimulant why does coffee keep you awake', answer: 'A natural substance that makes you feel more awake. It blocks the signal in your brain that says you’re tired.', from: ['sleep'] },
  { id: 'before-bed', topic: 'body', name: 'How late can I drink coffee?', also: 'before bed sleep hours evening afternoon cut off time night', answer: 'Stop at least 8 hours before bed. If you go to bed at 10, have your last one by 2.', link: ['Can’t sleep?', '#problems/cant-sleep'], from: ['sleep'] },
  { id: 'last', topic: 'body', name: 'How long does caffeine last?', also: 'half life wear off effects hours kick in how fast', answer: 'You feel it after about 30 minutes. Half of it is gone in 2 to 12 hours, depending on the person. That’s why coffee affects people so differently.', from: ['sleep'] },
  { id: 'decaf-caffeine', topic: 'body', name: 'Does decaf have caffeine?', also: 'decaffeinated caffeine free zero any', answer: 'A tiny bit: about 2 mg in a mug, where normal coffee has about 96 mg.', from: ['mayo'] },
  { id: 'pregnant', topic: 'body', name: 'Can I drink coffee when I’m pregnant?', also: 'pregnancy pregnant breastfeeding baby safe caffeine 200 mg', answer: 'European food safety advice is no more than 200 mg of caffeine a day, from everything you eat and drink. That’s about two mugs of filter coffee. Please ask your doctor or midwife what’s right for you.', from: ['efsa', 'mayo'] },
  { id: 'children', topic: 'body', name: 'Can children drink coffee?', also: 'kids child teenager teen age young stunt growth', answer: 'It’s best not to. Caffeine affects small bodies more, and can spoil sleep. Ask a doctor if you’re not sure. The old story that it stops you growing has no proof behind it.', from: ['harvard'] },
  { id: 'raw-egg', topic: 'body', name: 'Is the egg in egg coffee safe?', also: 'raw egg yolk uncooked pasteurised salmonella vietnamese', answer: 'It isn’t really cooked, so use pasteurised eggs. Skip it if you’re pregnant or unwell, and don’t give it to small children.', link: ['See egg coffee', '/egg-coffee/'], drink: 'egg-coffee', from: [] },
  { id: 'which-vegan', topic: 'body', name: 'Which coffees are vegan?', also: 'vegan dairy free no milk plant based lactose intolerant', answer: 'Black coffee is, and so are ones made with oat, almond or coconut milk. Look out for honey and egg too. Most milky coffees also work with oat milk.', link: ['Suggest one', '#suggest'], drink: 'iced-coconut-latte', from: [] },
  { id: 'which-nuts', topic: 'body', name: 'Which coffees have nuts in them?', also: 'nut allergy allergic almond hazelnut pistachio peanut sesame', answer: 'Anything with hazelnut, pistachio, almond, peanut butter or toffee nut syrup. Amaretto and some spreads can too. If you’re allergic, read every label, and ask in a café.', link: ['Suggest one without nuts', '#suggest'], from: [] },
  { id: 'which-alcohol', topic: 'body', name: 'Which coffees have alcohol in them?', also: 'alcoholic cocktail whiskey rum liqueur drunk adults boozy', answer: `We have ${menu.filter((m) => m.group === 'alcohol').length}, and they’re for adults. Irish coffee and the espresso martini are the best known. On our menu they have a group of their own.`, link: ['See the menu', '/menu/'], drink: 'irish-coffee', from: [] },
  { id: 'healthy', topic: 'body', name: 'Is coffee good or bad for you?', also: 'healthy health benefits unhealthy harmful heart antioxidants', answer: 'For most healthy adults, a few cups a day carries very little risk. What you add matters more, like sugar and cream. If you have a heart, stomach or sleep problem, ask your doctor.', from: ['harvard'] },
  { id: 'dehydrate', topic: 'body', name: 'Does coffee dehydrate you?', also: 'dehydration thirsty water pee diuretic', answer: 'Not in normal amounts. Caffeine makes you pee a little more, but coffee is mostly water.', from: ['water2'] },
  { id: 'calories', topic: 'body', name: 'How many calories are in coffee?', also: 'calorie diet lose weight fattening sugar milk kcal black', answer: 'Black coffee has almost none. The milk, cream, sugar and syrup are what add up. A plain latte has mostly the calories of its milk.', drink: 'americano', from: [] },
  { id: 'cholesterol', topic: 'body', name: 'Does coffee raise cholesterol?', also: 'cafestol unfiltered french press oil heart ldl', answer: 'Boiled coffee made without a filter can, because of its natural oil. In studies, coffee made through a paper filter didn’t. Ask your doctor if yours is high.', from: ['lipids'] },
  { id: 'empty-stomach', topic: 'body', name: 'Is coffee on an empty stomach bad?', also: 'morning before breakfast acid fasting', answer: 'Many people are fine with it. But coffee makes the stomach produce acid, so if yours feels sore, eat something first.', link: ['Upset stomach?', '#problems/stomach'], from: ['harvard'] },
  { id: 'sober', topic: 'body', name: 'Does coffee sober you up?', also: 'drunk alcohol hangover driving', answer: 'No. You feel more awake, but you’re just as drunk. Never drive after drinking because you’ve had a coffee.', from: ['harvard'] },
  { id: 'medicine', topic: 'body', name: 'Can I take medicine with coffee?', also: 'tablets pills medication antibiotics iron thyroid', answer: 'Use water. Coffee can change how some medicines work. Your pharmacist can tell you about yours.', from: [] },
  { id: 'tolerance', topic: 'body', name: 'Why doesn’t coffee wake me up any more?', also: 'tolerance no effect used to caffeine stopped working makes me sleepy', answer: 'Your body has got used to it. Cut down slowly for a week or two, and a normal cup will work again.', link: ['Tired after coffee?', '#problems/crash'], from: ['water2'] },

  // ---------- buying and storing ----------
  { id: 'store', topic: 'keeping', name: 'How do I store coffee?', also: 'keep beans fresh container jar airtight cupboard storage', answer: 'In a closed container, somewhere cool, dark and dry. Air, light, heat and damp are what spoil it.', link: ['More on storing', '#problems/store'], from: ['store'] },
  { id: 'fridge', topic: 'keeping', name: 'Can I keep coffee in the fridge or freezer?', also: 'refrigerator freeze freezing frozen beans', answer: 'Not in the fridge: it’s damp, and coffee picks up smells. The freezer is fine for beans you won’t open for a while. Seal small bags, and never freeze one twice.', from: ['store'] },
  { id: 'how-long', topic: 'keeping', name: 'How long do coffee beans stay fresh?', also: 'expire expiry shelf life go bad out of date old stale open bag weeks', answer: 'They’re best in the first few weeks after roasting. Ground coffee is best within a week or two of opening. Old, dry coffee is safe, but it tastes flat.', from: ['store'] },
  { id: 'too-fresh', topic: 'keeping', name: 'Can coffee be too fresh?', also: 'rest beans after roasting degas just roasted wait days', answer: 'Yes, for espresso. Beans full of gas pour unevenly and make huge bubbles. Wait about a week after the roast date.', from: ['crema'] },
  { id: 'buy', topic: 'keeping', name: 'How do I choose good beans?', also: 'buy buying which coffee bag label shop supermarket brand recommend roast date', answer: 'Look for a roast date from the last few weeks. Choose medium roast if you’re not sure, and light for fruity or dark for bitter. Buy a small bag first.', from: ['store', 'roasts'] },
  { id: 'valve', topic: 'keeping', name: 'What is the little hole in the coffee bag?', also: 'valve hole bag smell gas one way', answer: 'A one-way valve. Fresh beans give off gas, and it lets the gas out without letting air in.', from: [] },
  { id: 'strength-number', topic: 'keeping', name: 'What does the strength number on a bag mean?', also: 'strength 1 to 5 intensity 10 pods capsules nespresso number', answer: 'How strong it tastes, which mostly means how dark the roast is. It doesn’t tell you how much caffeine is in it, and every brand has its own scale.', from: [] },
  { id: 'used-grounds', topic: 'keeping', name: 'What can I do with used coffee grounds?', also: 'reuse old grounds plants garden compost fertiliser smell scrub throw away sink', answer: 'Put them in the compost, with plenty of leaves and other things. Use only a little around plants. Don’t wash them down the sink, because they can block it.', from: ['compost'] },
  { id: 'cheap', topic: 'keeping', name: 'How can I make cheap coffee taste better?', also: 'supermarket coffee improve better taste budget salt cinnamon', answer: 'Use clean gear, filtered water and the right amount. Don’t use boiling water. Cold brew is very kind to cheap beans.', link: ['Measure it for me', '#measure'], drink: 'cold-brew', from: [] },

  // ---------- gear ----------
  { id: 'what-gear', topic: 'gear', name: 'What do I need to make coffee at home?', also: 'equipment starter kit gear shopping list buy first setup', answer: 'A French press, a kettle and ground coffee. That’s enough. Next, buy a grinder, then a small scale. An espresso machine can wait.', link: ['What can I make?', '#make'], drink: 'french-press', from: [] },
  { id: 'scale', topic: 'gear', name: 'Do I need a scale?', also: 'scales weigh grams spoon measuring', answer: 'Not to start. But spoons of coffee can differ a lot, so a cheap kitchen scale is the easiest way to get the same good cup twice.', link: ['Grams and spoons', '#measure'], from: ['brew'] },
  { id: 'gooseneck', topic: 'gear', name: 'What is a gooseneck kettle?', also: 'goose neck thin spout kettle pour over need', answer: 'A kettle with a long thin spout, so you can pour slowly and exactly. It helps with pour-over, and makes no difference to a French press.', drink: 'pour-over', from: [] },
  { id: 'moka-espresso', topic: 'gear', name: 'Is moka pot coffee espresso?', also: 'moka vs espresso stovetop same bialetti pressure', answer: 'No, but it’s a close cousin. A moka pot uses far less pressure, so you get strong coffee with little or no crema.', link: ['Compare them', '/compare/?a=moka-pot&b=espresso'], drink: 'moka-pot', from: ['moka'] },
  { id: 'v60', topic: 'gear', name: 'What is a V60?', also: 'hario dripper cone chemex pour over', answer: 'A cone for pour-over coffee, made by Hario. The V is its shape, and 60 is the angle of its sides. A Chemex is a glass jug that does the same job with thicker paper.', drink: 'pour-over', from: [] },
  { id: 'phin', topic: 'gear', name: 'What is a phin?', also: 'vietnamese filter metal dripper', answer: 'A small metal filter from Vietnam that sits on top of the glass. Coffee drips through it slowly, with no paper.', drink: 'vietnamese', from: [] },
  { id: 'cezve', topic: 'gear', name: 'What is a cezve?', also: 'ibrik turkish coffee pot small long handle briki', answer: 'A small pot with a long handle, used for Turkish coffee. It’s also called an ibrik.', drink: 'turkish', from: [] },
  { id: 'descale', topic: 'gear', name: 'What is descaling?', also: 'limescale scale remove clean machine vinegar citric acid how often', answer: 'Removing the white chalk that hard water leaves inside a machine. Do it every one to six months. Use a descaler your machine’s maker allows.', link: ['Cleaning steps', '/care/'], from: ['problems'] },
  { id: 'soap', topic: 'gear', name: 'Can I wash a moka pot with soap?', also: 'dishwasher moka wash clean aluminium soap french press', answer: 'Hot water is enough, and then dry it. A little mild soap does no harm if you rinse it well. Never put an aluminium one in the dishwasher.', link: ['Cleaning steps', '/care/'], drink: 'moka-pot', from: ['moka'] },
  { id: 'pods', topic: 'gear', name: 'Are coffee pods any good?', also: 'capsules nespresso keurig worth it pods vs beans expensive', answer: 'They’re quick, clean and the same every time. Fresh beans taste better and cost less for each cup. Pods also make more waste, so recycle them if you can.', from: [] },

  // ---------- history and the world ----------
  { id: 'where-from', topic: 'history', name: 'Where does coffee come from?', also: 'origin first country ethiopia yemen born started', answer: 'The arabica plant grows wild in the forests of Ethiopia. The first good records of people drinking it are from Yemen, in the 1400s.', from: ['history'] },
  { id: 'who-found', topic: 'history', name: 'Who invented coffee?', also: 'discovered kaldi goat goats legend invented coffee found first person', answer: 'Nobody knows who drank it first. The famous story is about Kaldi, a goat herder in Ethiopia whose goats danced after eating the berries. It was written down centuries later, so it’s probably only a story.', from: ['kaldi'] },
  { id: 'word', topic: 'history', name: 'Where does the word “coffee” come from?', also: 'name meaning etymology arabic qahwa turkish kahve', answer: 'From the Arabic “qahwa”, which became “kahve” in Turkish, and then “coffee” in English.', drink: 'qahwa', from: ['history'] },
  { id: 'who-espresso', topic: 'history', name: 'Who invented espresso?', also: 'espresso machine inventor moriondo bezzera gaggia italy invented', answer: 'Angelo Moriondo, from Turin, patented the first machine in 1884. Luigi Bezzera made it work for single cups in the early 1900s. Gaggia added the high pressure, after the Second World War.', drink: 'espresso', from: ['machines'] },
  { id: 'who-filter', topic: 'history', name: 'Who invented the paper filter?', also: 'melitta bentz germany 1908 inventor', answer: 'Melitta Bentz, in Dresden, in 1908. She used blotting paper and a brass pot with holes in it, because she was tired of bitter coffee.', drink: 'pour-over', from: ['bentz'] },
  { id: 'who-aeropress', topic: 'history', name: 'Who invented the AeroPress?', also: 'alan adler 2005 aerobie inventor', answer: 'Alan Adler, an American engineer, in 2005.', drink: 'aeropress', from: ['inventions'] },
  { id: 'most-grown', topic: 'history', name: 'Which country grows the most coffee?', also: 'biggest producer brazil vietnam largest coffee producing countries india', answer: 'Brazil, with about 31% of the world’s coffee in 2023. Vietnam is second, with about 18%, and most of it is robusta.', from: ['countries'] },
  { id: 'most-drunk', topic: 'history', name: 'Which country drinks the most coffee?', also: 'finland consumption per person biggest coffee drinkers', answer: 'For each person, Finland is at or near the top, with around 10 to 12 kg of coffee a year. That’s several cups a day.', from: ['finland'] },
  { id: 'where-grows', topic: 'history', name: 'Where does coffee grow?', also: 'coffee belt tropics climate plant tree countries mountains grow at home', answer: 'In a band around the middle of the world, between the two tropics. It likes warm days, no frost, and rain. The best arabica often grows high in the mountains.', from: ['belt'] },
  { id: 'why-italian', topic: 'history', name: 'Why are so many coffee names Italian?', also: 'italian words names espresso latte cappuccino macchiato meaning translate', answer: 'Because espresso comes from Italy. “Latte” means milk, “macchiato” means marked, “ristretto” means shortened, and “lungo” means long.', drink: 'macchiato', from: ['machines'] },
  { id: 'latte-italy', topic: 'history', name: 'Why do I get milk if I order a latte in Italy?', also: 'order latte italy caffe latte plain milk cappuccino after 11', answer: '“Latte” only means milk. Ask for a “caffè latte”. And many Italians drink cappuccino only in the morning.', drink: 'latte', from: [] },
  { id: 'barista', topic: 'history', name: 'What is a barista?', also: 'job person who makes coffee become learn', answer: 'Someone who makes and serves coffee for a living. It’s the Italian word for a bartender.', link: ['Practise on our machine', '/machine/'], from: [] },
];

// ---------- one for every coffee ----------
/** These aren't "a" something. */
const PLAIN = /coffee|brew|espresso|café|dalgona|bicerin|aeropress|qahwa/i, HOW: Record<string, string> = { 'pour-over': 'pour-over coffee', 'french-press': 'French press coffee', aeropress: 'AeroPress coffee', 'moka-pot': 'moka pot coffee', siphon: 'siphon coffee' };
export const called = ({ drink }: Item) => {
  const name = HOW[drink.id] ?? (/^(Bicerin|Einspänner|Dalgona)$/.test(drink.name) ? drink.name.toLowerCase() : small(drink.name));
  return PLAIN.test(name) ? name : `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
};
const OTHER: Record<string, string> = { 'south-indian': 'kaapi', turkish: 'greek', vietnamese: 'ca phe sua da', cortado: 'gibraltar', 'pour-over': 'v60 chemex', 'french-press': 'cafetiere', 'moka-pot': 'stovetop bialetti', dalgona: 'whipped', 'coffee-boba': 'bubble tea', 'butter-coffee': 'bulletproof', 'biscuit-latte': 'biscoff', 'pistachio-mocha': 'dubai', 'dirty-chai': 'masala', 'maple-macchiato': 'oat', 'chocolate-hazelnut-latte': 'nutella', qahwa: 'qahwa gahwa', drip: 'filter machine' };
const drinks: Question[] = menu.filter(({ drink }) => drink.id !== 'espresso').map((item) => {
  const { drink } = item, name = called(item);
  return {
    id: `about-${drink.id}`, topic: 'drinks', name: `What is ${name}?`, also: `how to make ${drink.name} recipe ingredients what is in contain ${OTHER[drink.id] ?? ''}`,
    // "Spain. Espresso on condensed milk" starts with where it's from.
    answer: `${drink.tagline.replace(/^(Spain|Cuba|Portugal|Turin|Vienna|Mexico)\. /, 'From $1. ')} One has ${contents(drink)}.`,
    link: ['How to make it', `/${drink.id}/`], drink: drink.id, from: [],
  };
});
export const questions: Question[] = topics.flatMap((t) => [...asked, ...newer, ...drinks].filter((q) => q.topic === t.id));
export const question = (id: string) => questions.find((q) => q.id === id) ?? pair(id);
/** The ones to show first, before anything is typed. */
export const popular = ['foam', 'foam-made', 'how-much', 'arabica-robusta', 'crema', 'ratio', 'caffeine-cup', 'cold-iced'];

// ---------- "latte vs cappuccino" ----------
/** The coffee named here, if it's nothing but its name. */
function named(text: string): Item | undefined {
  const words = split(text).filter((w) => !/^(a|an|the|and|coffee|between|difference|is|whats|what)$/.test(w)).join('');
  return words ? byName.get(words) : undefined;
}
/** Every name of every coffee, run together. The first coffee with a name keeps it. */
const byName = new Map<string, Item>();
for (const item of menu) for (const n of [item.drink.name, item.drink.id, ...(OTHER[item.drink.id] ?? '').split(' ')]) {
  const words = n && split(plain(n)).filter((w) => w !== 'coffee').join('');
  if (words && !byName.has(words)) byName.set(words, item);
}
const between = (a: Item, b: Item): Question => ({
  id: `vs-${a.drink.id}-${b.drink.id}`, topic: 'drinks', name: `What’s the difference between ${called(a)} and ${called(b)}?`, also: '',
  answer: differences(a, b).join(' '), link: ['See them side by side', `/compare/?a=${a.drink.id}&b=${b.drink.id}`], drink: a.drink.id, from: [],
});
/** "vs-latte-cappuccino", from an address. Coffee ids have dashes in them too, so every way to split it is tried. */
function pair(id: string): Question | undefined {
  const [, rest = ''] = id.split(/^vs-/), a = menu.find((m) => rest.startsWith(`${m.drink.id}-`) && menu.some((o) => o !== m && rest === `${m.drink.id}-${o.drink.id}`));
  return a && between(a, menu.find((o) => rest === `${a.drink.id}-${o.drink.id}`)!);
}
/** Answers any two coffees, so there's no need to write thousands of answers. */
export function versus(typed: string): Question | undefined {
  const t = ` ${plain(typed).replace(/[?.!“”"']/g, '')} `, asks = /differen|compare| vs | versus | or /.test(t);
  if (!asks) return;
  const rest = t.replace(/^.*(between|compare)/, '');
  // Some names have “with” in them, so that only splits when nothing else does.
  for (const words of [/ (?:vs|versus|and|or|from|to) /, / with /]) {
    const [a, b] = rest.split(words).map(named);
    if (a && b && a !== b) return between(a, b);
  }
}

// ---------- finding one ----------
const find = finder(questions, (q) => ({ name: q.name, also: q.also, group: topics.find((t) => t.id === q.topic)!.name, text: q.answer }));
export function ask(typed: string, topic?: Topic) {
  const both = versus(typed), result = find(typed, (q) => !topic || q.topic === topic);
  return both ? { found: [both, ...result.found.filter((q) => q.id !== both.id)].slice(0, 6), read: undefined } : result;
}
/** Questions close to this one: the ones that share its words, then its own topic. */
export function related(q: Question, most = 4) {
  const near = find(`${q.name} ${q.also}`, (o) => o.id !== q.id && (o.topic === q.topic || o.topic !== 'drinks'), most).found;
  return [...new Set([...near, ...questions.filter((o) => o.topic === q.topic && o.id !== q.id)])].slice(0, most);
}
