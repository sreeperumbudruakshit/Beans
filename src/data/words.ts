// Quotes, facts and small explanations. Anything stated as fact has a source.

/** Checked against the text they come from. */
export const quotes = [
  { text: 'I have measured out my life with coffee spoons.', by: 'T. S. Eliot', where: 'The Love Song of J. Alfred Prufrock, 1915', source: 'https://poets.org/poem/love-song-j-alfred-prufrock' },
  // Our own translation of Picander's German words.
  { text: 'How sweet coffee tastes, lovelier than a thousand kisses.', by: 'From Bach’s Coffee Cantata', where: 'Words by Picander, about 1734', source: 'https://uvm.edu/~classics/faculty/bach/BWV211.html' },
];

const NCA = { name: 'National Coffee Association', url: 'https://www.ncausa.org/About-Coffee/What-is-Coffee' };
const ROASTS = { name: 'National Coffee Association', url: 'https://www.aboutcoffee.org/beans/roasts/' };
export const facts = [
  { text: 'A coffee bean isn’t a bean. It’s the seed of a small fruit called a coffee cherry.', source: NCA },
  { text: 'About 5% of coffee cherries hold one round seed instead of two. It’s called a peaberry.', source: NCA },
  { text: 'After a coffee tree flowers, its fruit takes nearly a year to ripen.', source: NCA },
  { text: 'Dark roast tastes stronger, but light roast has slightly more caffeine.', source: ROASTS },
  { text: 'A new coffee tree needs about five years before it gives a full crop.', source: NCA },
];

export const roasts = [
  { id: 'light', name: 'Light', color: '#8f5427', oil: 0, background: '#dfa953', about: 'Roasted for the shortest time. Light brown and dry.', taste: 'Bright and more acidic. You taste the bean more than the roast.', use: 'pour-over and black coffee.' },
  { id: 'medium', name: 'Medium', color: '#532a12', oil: 0.12, background: '#a9592d', about: 'Roasted a little longer. Medium brown, with no oil on the surface.', taste: 'Balanced: less sharp, with a fuller flavour.', use: 'almost anything. Start here if you’re not sure.' },
  { id: 'dark', name: 'Dark', color: '#241008', oil: 1, background: '#5d3a34', about: 'Roasted the longest. Nearly black, and shiny with oil.', taste: 'Bitter and smoky, with very little acidity.', use: 'espresso with plenty of milk.' },
];

export const machineSteps = [
  { name: 'Grind', about: 'Finer coffee slows the water down. Coarser coffee lets it rush through.' },
  { name: 'Tamp', about: 'Pressing the coffee flat, so water can’t sneak through one weak spot.' },
  { name: 'Pressure', about: 'Most machines push at about 9 bar. That’s what makes espresso thick.' },
  { name: 'Colour', about: 'A good shot starts dark and turns golden. Very pale means it ran too long.' },
];

export const fixes = [
  { id: 'sour', name: 'Too sour', why: 'The water didn’t take enough out of the coffee.', fix: 'Grind one step finer.' },
  { id: 'bitter', name: 'Too bitter', why: 'The water took too much out of the coffee.', fix: 'Grind one step coarser.' },
  { id: 'weak', name: 'Too weak', why: 'There’s too much water for the amount of coffee.', fix: 'Use a little more coffee, or stop the shot sooner.' },
];
export const fixTip = 'Change one thing at a time, then taste again.';

// ---------- the machine page ----------
export const brewSteps = [
  { id: 'beans', name: 'Beans' }, { id: 'grind', name: 'Grind' }, { id: 'dose', name: 'Weigh' }, { id: 'tamp', name: 'Press' },
  { id: 'settings', name: 'Set' }, { id: 'pull', name: 'Pull' }, { id: 'result', name: 'Taste' },
];
/** Freshness: https://clivecoffee.com/blogs/learn/is-your-coffee-too-fresh */
export const ages = [
  { id: 'fresh', name: 'Today', short: 'Today', about: 'Too fresh. It’s still full of gas, so you get a lot of loose, bubbly crema.' },
  { id: 'rested', name: 'A week ago', short: 'A week ago', about: 'Just right. The coffee has settled, with enough gas left for good crema.' },
  { id: 'old', name: 'Months ago', short: 'Months ago', about: 'The gas has escaped, so there’s hardly any crema, and the flavour has faded.' },
];
