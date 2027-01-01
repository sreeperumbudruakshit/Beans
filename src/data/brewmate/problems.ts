// Everything that goes wrong with coffee at home: why it happens, what to do first, and what to try after that.
// `near` is chosen by hand: other problems that feel the same, or have the same cause. A test checks they all exist.
import type { Gear } from '../care';
import { split } from '../search';
import { finder } from './find';
import { more } from './problems-more';
import { treats } from './problems-treats';
import type { Source } from './sources';
import type { Taste } from './espresso';

export type Area = 'taste' | 'espresso' | 'milk' | 'filter' | 'press' | 'aeropress' | 'moka' | 'cold' | 'treats' | 'fruity' | 'grinder' | 'machine' | 'beans' | 'cup' | 'more' | 'you';
export const areas: { id: Area; name: string }[] = [
  { id: 'taste', name: 'Taste' }, { id: 'espresso', name: 'Espresso' }, { id: 'milk', name: 'Milk' }, { id: 'filter', name: 'Pour-over and filter' }, { id: 'press', name: 'French press' },
  { id: 'aeropress', name: 'AeroPress' }, { id: 'moka', name: 'Moka pot' }, { id: 'cold', name: 'Cold coffee' }, { id: 'fruity', name: 'Fruity, fizzy and blended' }, { id: 'treats', name: 'Syrups, cream and toppings' },
  { id: 'grinder', name: 'Grinder' }, { id: 'machine', name: 'Espresso machine' }, { id: 'beans', name: 'Beans' },
  { id: 'cup', name: 'In the cup' }, { id: 'more', name: 'Instant, pods and small pots' }, { id: 'you', name: 'How it makes you feel' },
];

export interface Problem {
  id: string;
  area: Area;
  name: string;
  /** Other ways people say it. Only used for searching. */
  also: string;
  why: string;
  /** The one thing to do first. */
  first: string;
  /** What to try if that isn't enough, in order. */
  then: string[];
  careful?: string;
  near: string[];
  /** Brewmate's five questions give an exact answer for this taste. */
  ask?: Taste;
  /** The cleaning job that fixes it is on the care page. */
  care?: boolean;
  /** What the picture shows: a machine with parts lit up, or a coffee. */
  show: { gear: Gear; parts: string[] } | { drink: string };
  from: Source[];
}

const main: Problem[] = [
  // ---------- taste ----------
  {
    id: 'sour', area: 'taste', name: 'Tastes sour', also: 'bad acidic acid sharp lemon lemony tart vinegar tangy under extracted', ask: 'sour',
    why: 'The water didn’t take enough out of the coffee. The sharp flavours come out first, and the sweet ones later.',
    first: 'Grind one step finer.',
    then: ['Use hotter water: about 93 to 96 °C for most brewing.', 'Give it longer, if your method lets you.', 'Light roasts are naturally brighter. Try a medium roast if you don’t like that.'],
    near: ['weak', 'sour-and-bitter', 'shot-fast', 'drains-fast'], show: { drink: 'espresso' }, from: ['taste', 'filterTaste'],
  },
  {
    id: 'bitter', area: 'taste', name: 'Tastes bitter', also: 'bad awful nasty harsh dry astringent over extracted horrible aftertaste too bitter', ask: 'bitter',
    why: 'The water took too much out of the coffee. The harsh flavours come out last.',
    first: 'Grind one step coarser.',
    then: ['Stop sooner, so the water has less time.', 'Let boiling water cool for about a minute before you pour.', 'Clean your equipment. Old coffee oil tastes bitter too.', 'Dark roasts are naturally more bitter. Try a medium roast.'],
    near: ['burnt', 'sour-and-bitter', 'shot-slow', 'too-strong'], care: true, show: { drink: 'espresso' }, from: ['taste', 'filterTaste'],
  },
  {
    id: 'sour-and-bitter', area: 'taste', name: 'Sour and bitter at once', also: 'both same time mixed uneven extraction confusing', ask: 'both',
    why: 'Some of the coffee gave too much and some gave too little. Water found an easy path, or the grounds are different sizes.',
    first: 'Level the coffee before you add water, and break up any clumps.',
    then: ['Pour water gently and evenly, so it doesn’t dig a hole.', 'Check your grinder. A blade grinder makes dust and big pieces together.'],
    near: ['spraying', 'grind-uneven', 'sour', 'bitter'], show: { drink: 'espresso' }, from: ['taste', 'channel'],
  },
  {
    id: 'weak', area: 'taste', name: 'Weak or watery', also: 'thin light no flavour flavor flavourless diluted tasteless bland like water watery', ask: 'weak',
    why: 'There’s too much water for the coffee, or the water ran through too fast to pick up flavour.',
    first: 'Use more coffee. For most brewing, that’s 60 g for each litre of water.',
    then: ['Grind one step finer.', 'Weigh the coffee and the water once. Spoons are easy to get wrong.', 'If the bag is old, try a fresh one.'],
    near: ['flat', 'sour', 'press-weak', 'cold-weak', 'machine-weak'], show: { drink: 'drip' }, from: ['taste', 'filterTaste'],
  },
  {
    id: 'too-strong', area: 'taste', name: 'Too strong', also: 'heavy intense overpowering thick hard to drink less strong', ask: 'strong',
    why: 'There’s a lot of coffee for the amount of water.',
    first: 'Add a little hot water to the cup. It thins the coffee without making it bitter.',
    then: ['Next time, use a little less coffee.', 'Don’t just stop brewing sooner. That makes it sour, not milder.'],
    near: ['bitter', 'shot-slow', 'cold-bitter'], show: { drink: 'long-black' }, from: ['taste'],
  },
  {
    id: 'burnt', area: 'taste', name: 'Tastes burnt', also: 'burned ashy ash smoky smoke char charred scorched rubber',
    why: 'It’s usually a very dark roast, or coffee that stayed on the heat after it was made.',
    first: 'Take the coffee off the heat as soon as it’s ready. A hot plate goes on cooking it.',
    then: ['Try a medium roast.', 'Clean the machine or pot. Old coffee oil burns.', 'If only the milky drinks taste burnt, the milk got too hot.'],
    near: ['bitter', 'milk-burnt', 'moka-burnt'], care: true, show: { gear: 'drip', parts: ['jug'] }, from: ['filterTaste', 'mokaMore'],
  },
  {
    id: 'flat', area: 'taste', name: 'Tastes flat or stale', also: 'old dull boring cardboard no smell lifeless tasteless dusty',
    why: 'Air slowly takes the smell and flavour out of coffee, and it’s much faster once it’s ground.',
    first: 'Try a fresh bag with a roast date on it, and use it within about a month.',
    then: ['Buy whole beans, and grind just before you brew.', 'Keep them in an airtight tin, away from light and heat.'],
    near: ['store', 'no-crema', 'no-bloom', 'weak'], show: { drink: 'americano' }, from: ['store', 'crema'],
  },
  {
    id: 'different', area: 'taste', name: 'Different every time', also: 'inconsistent consistency changes sometimes good sometimes bad not the same unpredictable random',
    why: 'Something small changes each time. It’s usually the amount of coffee or water.',
    first: 'Weigh the coffee and the water, and write down what worked.',
    then: ['Change only one thing at a time.', 'After changing the grind, throw away the first few grams. Old grounds stay in the grinder.', 'Beans change as they get older, so you may need to grind a little finer near the end of a bag.'],
    near: ['grind-uneven', 'shot-fast', 'flat'], show: { gear: 'grinder', parts: ['burrs', 'chute'] }, from: ['dial', 'clump'],
  },
  // ---------- espresso ----------
  {
    id: 'shot-fast', area: 'espresso', name: 'The shot runs too fast', also: 'quick gushing gushes under 20 seconds rushes pours fast espresso', ask: 'sour',
    why: 'Water isn’t being slowed down enough. A normal shot takes about 25 to 30 seconds.',
    first: 'Grind one step finer.',
    then: ['Check the amount: about 18 g for a double basket.', 'Level the coffee, then press it flat.', 'If the beans are old, they let water through faster. Try a fresh bag.'],
    near: ['sour', 'no-crema', 'spraying', 'low-pressure'], show: { gear: 'espresso', parts: ['basket'] }, from: ['dial', 'taste'],
  },
  {
    id: 'shot-slow', area: 'espresso', name: 'The shot runs too slowly', also: 'long takes ages dripping drips over 40 seconds slow espresso', ask: 'bitter',
    why: 'The coffee is packed too tightly for the water to get through at a normal speed.',
    first: 'Grind one step coarser.',
    then: ['Weigh the coffee. Too much in the basket slows it down.', 'Clean the basket, and check that its holes are clear.', 'If it’s slow with no coffee in, the machine probably needs descaling.'],
    near: ['nothing-comes-out', 'bitter', 'no-water'], show: { gear: 'espresso', parts: ['basket'] }, from: ['dial', 'problems'],
  },
  {
    id: 'nothing-comes-out', area: 'espresso', name: 'No coffee comes out', also: 'nothing choked choking blocked stuck pump humming espresso few drops',
    why: 'The water can’t get through the coffee. The grind is probably far too fine, or there’s too much in the basket.',
    first: 'Grind two or three steps coarser, and weigh the coffee.',
    then: ['Run the machine with no coffee in it. If water flows, the machine is fine.', 'If no water flows, look at “No water comes out”.', 'Clean the basket. Its tiny holes can block.'],
    careful: 'Switch it off and wait a minute before you take the handle out. There can still be pressure behind it.',
    near: ['shot-slow', 'no-water', 'grinder-stuck'], show: { gear: 'espresso', parts: ['basket', 'group'] }, from: ['problems', 'water'],
  },
  {
    id: 'no-crema', area: 'espresso', name: 'No crema on top', also: 'without golden foam layer thin pale crema disappears missing espresso',
    why: 'Crema is gas from fresh beans, trapped by pressure. Old or ready-ground coffee has very little gas left.',
    first: 'Use beans roasted in the last month, and grind them just before you pull the shot.',
    then: ['Grind a little finer if the shot also runs fast.', 'Make sure the machine is fully hot.', 'Try a darker roast. Light roasts make less crema.'],
    near: ['flat', 'shot-fast', 'low-pressure', 'store'], show: { drink: 'espresso' }, from: ['crema', 'problems'],
  },
  {
    id: 'spraying', area: 'espresso', name: 'It sprays or squirts', also: 'spray spurting spurts squirting channeling channelling messy naked bottomless portafilter jets',
    why: 'Water found a weak spot in the coffee and is rushing through it. This is called channelling.',
    first: 'Break up clumps, spread the coffee evenly, then press it straight down.',
    then: ['Don’t knock the handle after pressing. It can crack the coffee.', 'Use the amount your basket is made for.', 'If it still sprays, grind slightly coarser.'],
    near: ['sour-and-bitter', 'one-side', 'grinder-clumps', 'shot-fast'], show: { gear: 'espresso', parts: ['basket'] }, from: ['channel', 'spray'],
  },
  {
    id: 'one-side', area: 'espresso', name: 'It pours from one side', also: 'uneven spout only one unequal cups more in one cup tilted espresso',
    why: 'The coffee is thicker on one side, or pressed at an angle, so water takes the easier side.',
    first: 'Spread the coffee flat before you press, and keep the tamper level.',
    then: ['Check that the machine itself stands level.', 'Clean the two spouts. One may be partly blocked.'],
    near: ['spraying', 'sour-and-bitter'], show: { gear: 'espresso', parts: ['basket'] }, from: ['channel'],
  },
  {
    id: 'wet-puck', area: 'espresso', name: 'The used coffee is wet and soggy', also: 'puck soupy watery muddy sludge pool of water in basket portafilter',
    why: 'Usually nothing is wrong. Many home machines leave water on top. It can also mean there’s too little coffee in the basket.',
    first: 'Taste the coffee. If it’s good, change nothing.',
    then: ['Weigh the coffee, and use the amount your basket is made for.', 'If the shot also runs fast, grind finer.'],
    near: ['shot-fast', 'one-side', 'weak'], show: { gear: 'espresso', parts: ['basket', 'group'] }, from: ['puck'],
  },
  // ---------- milk ----------
  {
    id: 'big-bubbles', area: 'milk', name: 'Milk has big bubbles', also: 'bubbly foam rough stiff dry foam like soap froth frothy airy',
    why: 'Too much air went in, or it went in too fast.',
    first: 'Add air only for the first few seconds, while the milk is cold. Then push the tip a little deeper.',
    then: ['Listen for a soft, paper-tearing sound. Loud splashing means the tip is too high.', 'Tap the jug on the table, then swirl it until the milk shines.'],
    near: ['no-foam', 'no-art', 'milk-screams'], show: { gear: 'espresso', parts: ['wand'] }, from: ['milk', 'milkHeat'],
  },
  {
    id: 'no-foam', area: 'milk', name: 'Milk won’t foam', also: 'no foam froth not frothing flat milk thin steamed microfoam wont froth',
    why: 'Not enough air is getting in, or the milk was already warm when you started.',
    first: 'Start with cold milk, and keep the tip just under the surface until you hear a soft hiss.',
    then: ['Let out a little steam first, to clear water from the wand.', 'Use whole milk or a “barista” oat milk. They’re the easiest.', 'Clean the wand. Dried milk blocks the holes.'],
    near: ['milk-screams', 'no-steam', 'big-bubbles', 'no-art'], show: { gear: 'espresso', parts: ['wand'] }, from: ['milk', 'milkHeat'],
  },
  {
    id: 'milk-screams', area: 'milk', name: 'Milk screams while steaming', also: 'screech screeching squeal squealing loud noise high pitched whistle steam wand',
    why: 'The tip is usually too deep, so no air is getting in.',
    first: 'Lower the jug slightly, until the scream turns into a soft hiss.',
    then: ['Use enough milk: about a third to half of the jug.', 'Clean the tip. A blocked hole can whistle.'],
    near: ['no-foam', 'milk-burnt', 'no-steam'], show: { gear: 'espresso', parts: ['wand'] }, from: ['milk'],
  },
  {
    id: 'milk-burnt', area: 'milk', name: 'Milk tastes burnt', also: 'scalded boiled eggy cooked too hot milk smell overheated burned not sweet',
    why: 'Milk loses its sweetness when it gets too hot, at about 70 °C.',
    first: 'Stop at 60 to 65 °C. That’s when the jug is just too hot to hold.',
    then: ['Use a thermometer until your hand learns the feeling.', 'Never steam the same milk twice.'],
    near: ['burnt', 'milk-screams', 'milk-splits'], show: { gear: 'espresso', parts: ['wand'] }, from: ['milkHeat', 'milk'],
  },
  {
    id: 'milk-splits', area: 'milk', name: 'Milk splits or curdles', also: 'curdled lumps lumpy bits separates separating oat almond soy soya plant milk floating',
    why: 'Coffee is a little acidic, and hot. Together they can make milk clump, most of all soy and almond milk.',
    first: 'Let the coffee cool for a minute, and warm the milk before they meet.',
    then: ['Use a “barista” version of plant milk. It’s made to resist this.', 'Try a darker roast. It’s less acidic.'],
    careful: 'If cow’s milk splits, smell it first. It may have gone off.',
    near: ['milk-burnt', 'no-foam', 'sour'], show: { drink: 'cafe-au-lait' }, from: ['curdle'],
  },
  {
    id: 'no-art', area: 'milk', name: 'Latte art won’t show', also: 'heart rosetta pattern blob white design pour picture disappears',
    why: 'The foam is too thick and sits in a lump, or the milk and foam have separated.',
    first: 'Swirl the jug until the milk looks like wet paint, then pour straight away.',
    then: ['Start pouring from high up, then bring the jug close to the surface to draw.', 'Add less air next time.', 'You also need crema. If there’s none, use fresher beans.'],
    near: ['big-bubbles', 'no-crema', 'no-foam'], show: { drink: 'flat-white' }, from: ['milk'],
  },
  // ---------- pour-over and filter machines ----------
  {
    id: 'drains-slow', area: 'filter', name: 'Water drains too slowly', also: 'stalls stalling stuck clogged pour over v60 chemex takes too long dripping slow blocked filter',
    why: 'Very fine grounds are blocking the paper.',
    first: 'Grind one or two steps coarser.',
    then: ['Pour more gently, and in fewer pours. Stirring things up pushes dust into the paper.', 'Make sure the paper isn’t stuck flat over the hole.'],
    near: ['bitter', 'drains-fast', 'grind-uneven'], show: { drink: 'pour-over' }, from: ['stall', 'filterTaste'],
  },
  {
    id: 'drains-fast', area: 'filter', name: 'Water drains too fast', also: 'quick runs through pour over v60 chemex short time',
    why: 'The coffee is too coarse to hold the water back. One cup should take about 2½ to 3 minutes.',
    first: 'Grind one step finer.',
    then: ['Pour slowly, in small circles.', 'Check the amount: about 15 g of coffee for a mug.'],
    near: ['sour', 'weak', 'drains-slow'], show: { drink: 'pour-over' }, from: ['filterTaste'],
  },
  {
    id: 'no-bloom', area: 'filter', name: 'Coffee doesn’t bloom', also: 'no bubbles puff rise swell gas pour over first pour flat bed',
    why: 'The bloom is gas leaving fresh coffee. Older or ready-ground coffee has already lost it.',
    first: 'Try beans roasted in the last few weeks.',
    then: ['Grind just before you brew.', 'Very light roasts bloom less, and that’s normal.'],
    near: ['flat', 'store', 'no-crema'], show: { drink: 'pour-over' }, from: ['filterTaste'],
  },
  {
    id: 'papery', area: 'filter', name: 'Tastes like paper', also: 'papery cardboard filter taste woody',
    why: 'Dry paper filters give a little of their own taste to the first water through them.',
    first: 'Rinse the paper with hot water, and throw that water away.',
    then: ['Use white filters. Brown ones taste stronger.', 'Keep filters in a closed bag. They pick up kitchen smells.'],
    near: ['flat', 'drains-slow'], show: { drink: 'drip' }, from: ['filterTaste'],
  },
  {
    id: 'machine-weak', area: 'filter', name: 'Filter machine coffee is weak', also: 'drip coffee maker watery thin tasteless pot jug',
    why: 'There’s usually too little coffee for the water. Limescale can also make the water too cool.',
    first: 'Use 60 g of coffee for each litre of water. That’s about 10 level tablespoons.',
    then: ['Use a medium grind, like sand.', 'Remove the limescale.', 'Don’t make only one cup in a big machine. Many need at least half a pot.'],
    near: ['weak', 'machine-slow', 'flat'], care: true, show: { gear: 'drip', parts: ['basket'] }, from: ['drip', 'filterTaste'],
  },
  {
    id: 'machine-slow', area: 'filter', name: 'Filter machine is slow', also: 'drip coffee maker takes long forever limescale scale noisy steaming not hot enough lukewarm',
    why: 'Chalk from hard water builds up inside and narrows the pipes. It also makes the water cooler.',
    first: 'Remove the limescale.',
    then: ['Wipe the part the water sprays from, and check for blocked holes.', 'Grind a little coarser.'],
    near: ['machine-weak', 'overflows', 'no-water'], care: true, show: { gear: 'drip', parts: ['tank', 'body'] }, from: ['drip'],
  },
  {
    id: 'overflows', area: 'filter', name: 'Filter basket overflows', also: 'overflowing spills floods grounds in cup in jug mess drip coffee maker leaking',
    why: 'Water arrives faster than it can drain, so it goes over the top and takes the grounds with it.',
    first: 'Use a coarser grind, and less coffee.',
    then: ['Check that the paper hasn’t folded over.', 'Push the basket and the jug fully in. Many machines only drip when the jug is in place.', 'Use one paper, not two.'],
    near: ['machine-slow', 'drains-slow', 'muddy'], show: { gear: 'drip', parts: ['basket', 'jug'] }, from: ['drip'],
  },
  // ---------- French press ----------
  {
    id: 'muddy', area: 'press', name: 'Gritty or muddy cup', also: 'grounds sediment dust sludge bits grit silt cafetiere plunger bottom of cup french press',
    why: 'A metal filter lets fine dust through. A little at the bottom is normal.',
    first: 'Wait a minute after pressing, then pour gently and leave the last sip behind.',
    then: ['Grind coarser, like sea salt.', 'Press slowly. Pushing hard stirs the dust up.', 'Check that the filter isn’t bent, and that its parts are screwed tight.'],
    near: ['press-hard', 'grind-uneven', 'cold-cloudy'], show: { gear: 'press', parts: ['filter'] }, from: ['press', 'plunger'],
  },
  {
    id: 'press-hard', area: 'press', name: 'Plunger is hard to push', also: 'stuck wont go down press down french press cafetiere resistance force',
    why: 'The coffee is too fine, so it packs together and blocks the filter.',
    first: 'Stop pushing. Lift the plunger a little, then press again slowly.',
    then: ['Grind coarser next time.', 'Take the filter apart and wash it. Old coffee blocks it too.'],
    careful: 'Never force it. The glass can break, or hot coffee can jump out.',
    near: ['muddy', 'aero-hard', 'press-bitter'], care: true, show: { gear: 'press', parts: ['filter'] }, from: ['plunger', 'press'],
  },
  {
    id: 'press-weak', area: 'press', name: 'French press coffee is weak', also: 'watery thin cafetiere plunger no flavour',
    why: 'The coffee is very coarse, or it didn’t soak for long enough.',
    first: 'Use 15 g of coffee for each mug, and wait the full 4 minutes.',
    then: ['Stir once after you pour, so all of the coffee gets wet.', 'Grind a little finer.', 'Wait up to 5 minutes.'],
    near: ['weak', 'sour', 'press-bitter'], show: { gear: 'press', parts: ['glass'] }, from: ['press'],
  },
  {
    id: 'press-bitter', area: 'press', name: 'French press coffee is bitter', also: 'harsh cafetiere plunger strong second cup',
    why: 'Coffee keeps brewing for as long as it sits with the grounds.',
    first: 'Pour it all out as soon as you’ve pressed it.',
    then: ['Grind coarser.', 'Let boiling water cool for a minute first.', 'Wash the filter well. Oil hides between its layers.'],
    near: ['bitter', 'muddy', 'press-weak'], care: true, show: { gear: 'press', parts: ['glass'] }, from: ['press'],
  },
  // ---------- AeroPress ----------
  {
    id: 'aero-hard', area: 'aeropress', name: 'AeroPress is hard to press', also: 'stuck wont push plunger too much force',
    why: 'The grind is too fine, or you’re pressing too hard. Pressing hard packs the coffee into a wall.',
    first: 'Press more gently, for about 30 seconds. Rest your weight on it, and let it sink.',
    then: ['Grind a little coarser.', 'Use one paper, not two.'],
    careful: 'Stand it on a strong mug, never on thin glass.',
    near: ['press-hard', 'aero-drips', 'bitter'], show: { drink: 'aeropress' }, from: ['aero'],
  },
  {
    id: 'aero-drips', area: 'aeropress', name: 'AeroPress drips before you press', also: 'leaks leaking runs through early too fast',
    why: 'The coffee is too coarse to hold the water. A few drops are normal.',
    first: 'Put the plunger in straight after stirring. The seal holds the water up.',
    then: ['Grind a little finer. Medium-fine is about right.', 'With a metal filter, more drips are normal.'],
    near: ['drains-fast', 'aero-hard', 'weak'], show: { drink: 'aeropress' }, from: ['aeroGrind', 'aero'],
  },
  // ---------- moka pot ----------
  {
    id: 'moka-burnt', area: 'moka', name: 'Moka coffee tastes burnt', also: 'bitter burned harsh stovetop bialetti metallic',
    why: 'The heat is too high, or the pot stayed on the stove too long.',
    first: 'Take it off the heat as soon as it starts to hiss.',
    then: ['Start with hot water in the bottom, so the coffee spends less time on the stove.', 'Use medium-low heat.', 'Grind a little coarser. It should be coarser than for espresso.'],
    near: ['burnt', 'bitter', 'moka-sputters'], show: { gear: 'moka', parts: ['base'] }, from: ['moka', 'mokaMore'],
  },
  {
    id: 'moka-sputters', area: 'moka', name: 'Moka pot spits and sputters', also: 'sputtering splashing spraying explode hissing stovetop bialetti',
    why: 'A little at the very end is normal: the water has run out, and it’s only steam. Sooner than that, the heat is too high.',
    first: 'Turn the heat down, and take the pot off when the hissing starts.',
    then: ['Fill the water only to just below the valve.', 'Wipe loose grounds off the rim, and screw it closed firmly.'],
    near: ['moka-leaks', 'moka-burnt', 'moka-nothing'], show: { gear: 'moka', parts: ['top'] }, from: ['mokaMore', 'moka'],
  },
  {
    id: 'moka-leaks', area: 'moka', name: 'Moka pot leaks from the middle', also: 'leaking side seam water steam escaping gasket rubber ring seal stovetop bialetti',
    why: 'The two halves aren’t sealing. It’s usually coffee on the rim, or an old rubber ring.',
    first: 'Take it off the heat and let it cool. Then wipe the rim and the rubber ring, and close it firmly by hand.',
    then: ['If the ring is hard or cracked, buy a new one in the right size.', 'Don’t fill the basket above its edge.'],
    careful: 'Never open or tighten it while it’s hot. There’s pressure inside.',
    near: ['moka-nothing', 'moka-sputters', 'leaks'], show: { gear: 'moka', parts: ['funnel'] }, from: ['mokaLeak', 'mokaMore'],
  },
  {
    id: 'moka-nothing', area: 'moka', name: 'No coffee comes up in the moka pot', also: 'nothing happens empty top wont rise stovetop bialetti blocked not working',
    why: 'Steam is escaping, or the coffee is packed too tightly for the water to pass.',
    first: 'Take it off the heat and let it cool completely before you open it.',
    then: ['Grind coarser, and don’t press the coffee down.', 'Check the rubber ring, and that the pot is closed firmly.', 'Look for a dent or a blockage in the funnel.'],
    careful: 'If the valve on the side is blocked, don’t use the pot. The valve is what keeps it safe.',
    near: ['moka-leaks', 'nothing-comes-out', 'moka-sputters'], show: { gear: 'moka', parts: ['funnel', 'base'] }, from: ['mokaMore', 'moka'],
  },
  // ---------- cold coffee ----------
  {
    id: 'cold-weak', area: 'cold', name: 'Cold brew is weak', also: 'watery thin iced coldbrew no flavour',
    why: 'There’s almost always too little coffee. Cold water needs much more than hot water does.',
    first: 'Use 90 g of coffee for each litre of water.',
    then: ['Give it the full time: 18 hours on the counter, or 24 in the fridge.', 'Stir at the start, so no coffee stays dry.', 'Remember that ice adds water as it melts.'],
    near: ['iced-watery', 'weak', 'cold-bitter'], show: { drink: 'cold-brew' }, from: ['cold'],
  },
  {
    id: 'cold-bitter', area: 'cold', name: 'Cold brew is bitter', also: 'woody harsh too long steeped iced coldbrew strong',
    why: 'It soaked for too long, or the coffee was too fine.',
    first: 'Strain it about 2 hours sooner next time.',
    then: ['Grind coarser, like raw sugar.', 'Don’t squeeze the grounds when you strain them.', 'To save this batch, add cold water or milk.'],
    near: ['bitter', 'cold-cloudy', 'cold-weak'], show: { drink: 'cold-brew' }, from: ['cold'],
  },
  {
    id: 'cold-cloudy', area: 'cold', name: 'Cold brew is cloudy or muddy', also: 'sediment dust murky grounds strain iced coldbrew gritty',
    why: 'Fine dust got through the strainer.',
    first: 'Pour it through a paper filter once more, slowly.',
    then: ['Grind coarser.', 'Don’t squeeze the grounds.', 'Let it stand in the fridge, then leave the last muddy part behind.'],
    near: ['muddy', 'cold-bitter', 'grind-uneven'], show: { drink: 'cold-brew' }, from: ['cold'],
  },
  {
    id: 'iced-watery', area: 'cold', name: 'Iced coffee goes watery', also: 'melts melting ice diluted weak cold coffee iced latte',
    why: 'Hot coffee melts the ice, and that water has to go somewhere.',
    first: 'Fill the glass right up with ice. A lot of ice melts more slowly than a little.',
    then: ['Use big cubes, straight from the freezer.', 'Make the coffee stronger than usual.', 'Freeze leftover coffee into cubes, and use those.'],
    near: ['cold-weak', 'weak'], show: { drink: 'iced-latte' }, from: ['cold'],
  },
  // ---------- grinder ----------
  {
    id: 'grinder-clumps', area: 'grinder', name: 'Grounds clump or fly everywhere', also: 'static sticks sticking messy mess clumpy clumps lumps chute electricity cling',
    why: 'Grinding makes static electricity, which sticks the grounds to each other and to everything else.',
    first: 'Stir one drop of water into the beans just before you grind.',
    then: ['Break up clumps with a thin needle or a toothpick.', 'Clean the grinder. Old oil makes it worse, above all with dark roasts.'],
    careful: 'One drop is enough. Too much water can harm the grinder, so check that your manual allows it.',
    near: ['spraying', 'grind-uneven', 'grinder-stuck'], care: true, show: { gear: 'grinder', parts: ['chute'] }, from: ['static', 'clump'],
  },
  {
    id: 'grind-uneven', area: 'grinder', name: 'Grounds are different sizes', also: 'uneven inconsistent dust powder boulders fines chunks blade grinder big pieces',
    why: 'Small pieces turn bitter while big ones stay sour. Blade grinders always do this, and so do worn or dirty burrs.',
    first: 'Clean the grinder. Old oil and grounds stop it from cutting evenly.',
    then: ['With a blade grinder, use short bursts and shake it in between.', 'If it’s old, the burrs may need replacing.', 'A hand grinder with burrs is the cheapest big upgrade.'],
    near: ['sour-and-bitter', 'muddy', 'grinder-clumps', 'different'], care: true, show: { gear: 'grinder', parts: ['burrs'] }, from: ['clump'],
  },
  {
    id: 'grinder-stuck', area: 'grinder', name: 'Grinder is stuck', also: 'jammed jam not working wont grind blocked humming nothing comes out beans stopped',
    why: 'Beans or old grounds are packed between the burrs, usually on a very fine setting.',
    first: 'Unplug it and empty out the beans. Then set it much coarser, plug it in, and try again.',
    then: ['Unplug it again, take out the top burr, and brush both clean.', 'Look for a small stone. You’d hear a hard clicking sound.'],
    careful: 'Always unplug it before you put your fingers near the burrs. They’re sharp.',
    near: ['grinder-clumps', 'nothing-comes-out', 'grind-uneven'], care: true, show: { gear: 'grinder', parts: ['burrs', 'hopper'] }, from: ['jam'],
  },
  // ---------- espresso machine ----------
  {
    id: 'no-water', area: 'machine', name: 'No water comes out', also: 'nothing pump dry empty airlock air lock broken not working machine loud',
    why: 'There may be air in the pipes, the tank may not be sitting right, or limescale may be blocking the way.',
    first: 'Fill the tank, push it firmly into place, and try again with no coffee in the machine.',
    then: ['Open the steam or hot water tap until a steady stream comes. That pushes the air out.', 'Remove the limescale.', 'Still nothing? It needs a repair.'],
    near: ['nothing-comes-out', 'low-pressure', 'no-steam'], care: true, show: { gear: 'espresso', parts: ['tank', 'group'] }, from: ['water', 'problems'],
  },
  {
    id: 'leaks', area: 'machine', name: 'Water leaks around the handle', also: 'leaking drips portafilter group head gasket seal sides machine',
    why: 'The rubber seal above the handle is dirty or worn. Heat makes it hard over time.',
    first: 'Wipe loose coffee off the rim and the seal, then lock the handle in firmly.',
    then: ['Don’t overfill the basket.', 'Change the seal if it’s hard or cracked. Most need it about once a year.'],
    careful: 'Let the machine cool, and unplug it, before you touch the seal.',
    near: ['low-pressure', 'moka-leaks', 'spraying'], care: true, show: { gear: 'espresso', parts: ['group'] }, from: ['five', 'problems'],
  },
  {
    id: 'no-steam', area: 'machine', name: 'Steam is weak or missing', also: 'no steam wand blocked frother not working water from wand low steam',
    why: 'Dried milk is blocking the holes, or the machine isn’t hot enough yet.',
    first: 'Soak the tip in hot water, then clear each hole with a pin.',
    then: ['Wait for the steam light, then let out a little steam before you use it.', 'Remove the limescale.'],
    careful: 'Switch the machine off and let the wand cool before you clean it.',
    near: ['no-foam', 'milk-screams', 'no-water'], care: true, show: { gear: 'espresso', parts: ['wand'] }, from: ['five', 'problems'],
  },
  {
    id: 'low-pressure', area: 'machine', name: 'Pressure is too low', also: 'gauge bar bars needle 9 bar doesnt reach weak pump',
    why: 'It’s usually the coffee, not the machine. Coarse coffee doesn’t push back, so the pressure can’t build.',
    first: 'Grind finer, and check that you’re using enough coffee.',
    then: ['Press the coffee firmly and level.', 'If it’s still low, remove the limescale.', 'If that doesn’t help, the pump may need a repair.'],
    near: ['shot-fast', 'no-crema', 'no-water', 'leaks'], care: true, show: { gear: 'espresso', parts: ['body', 'group'] }, from: ['five', 'dial'],
  },
  // ---------- beans ----------
  {
    id: 'store', area: 'beans', name: 'Beans go stale quickly', also: 'store storing storage keep fresh freshness fridge freezer container how long last old bag',
    why: 'Air, light, heat and damp all take the flavour away.',
    first: 'Keep them in an airtight tin, in a cool, dark cupboard.',
    then: ['Not in the fridge. They pick up damp and smells.', 'The freezer works for longer storage, in small airtight bags. Don’t freeze the same beans twice.', 'Buy less at a time.'],
    near: ['flat', 'no-crema', 'no-bloom'], show: { gear: 'grinder', parts: ['hopper'] }, from: ['store'],
  },
];
/** In the order of the areas, so each area reads from its commonest problem to its rarest. */
export const problems: Problem[] = areas.flatMap((a) => [...main, ...more, ...treats].filter((p) => p.area === a.id));
export const problem = (id: string) => problems.find((p) => p.id === id);

// ---------- finding one ----------
const find = finder(problems, (p) => ({ name: p.name, also: p.also, group: areas.find((a) => a.id === p.area)!.name, text: `${p.why} ${p.first}` }), true);
/** Everyday sentences whose words say little alone, and the problem they nearly always mean. */
const PLAINLY: [RegExp, string[]][] = [
  [/\b(anxious|anxiety|shaky|shaking|jittery|jitters)\b/, ['jitters']],
  [/\bcant sleep\b|\b(keeps|kept) me (awake|up)\b/, ['cant-sleep']],
  [/\b(gives?|gave|causes?|get|getting|have) (me )?(acidity|gas|acid reflux|reflux|heartburn)\b/, ['stomach']],
  [/\bcoffee (is|gets|got|goes|went|turns)( always| too| already)* cold\b/, ['goes-cold']],
  [/\b(weak|watery)\b/, ['weak']],
  [/\b(tastes?|tasted|tasting|is|taste is) (so |really |very |just )?(bad|awful|horrible|terrible|nasty|disgusting|gross|weird|off)\b/, ['bitter', 'sour', 'flat']],
  [/\b(no|without any) (foam|froth)\b/, ['no-foam']],
  [/\bmachine (is |has )?(broken|dead|not working|stopped( working)?|broke)\b|\bmachine (wont|doesnt|isnt) (work|start|turn on|working)\b/, ['machine-dead']],
];
/** Ways of making it that have their own weak, sour and flat problems. */
const WAY = /\b(cold ?brew|iced?|moka|aero ?press|french|press|pods?|nespresso|capsules?|filter|drip|instant|turkish|kaapi|decoction|phin|dalgona|martini|shaken|tonic|milk|machine coffee|reheated|microwaved?)\b/;
/** Problems that fit what was typed, the closest first. It doesn't need every word, so whole sentences work. */
export function lookUp(typed: string, area?: Area) {
  const result = find(typed, (p) => !area || p.area === area), text = split(typed.replace(/[’']/g, '')).join(' ');
  const plainly = area || WAY.test(text) ? undefined : PLAINLY.find(([words]) => words.test(text));
  if (!plainly) return result;
  const first = plainly[1].map((id) => problem(id)!);
  return { ...result, fit: 2, found: [...first, ...result.found.filter((p) => !first.includes(p))].slice(0, 8) };
}
export const findProblems = (typed: string, area?: Area) => lookUp(typed, area).found;
/** Problems like these ones that aren't already in the list, the most often mentioned first. */
export function similar(list: Problem[], most = 4): Problem[] {
  const count = new Map<string, number>(), shown = new Set(list.map((p) => p.id));
  list.slice(0, 3).forEach((p, i) => p.near.forEach((id, j) => { if (!shown.has(id)) count.set(id, (count.get(id) ?? 0) + 3 - i - j * 0.1); }));
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, most).map(([id]) => problem(id)!);
}
