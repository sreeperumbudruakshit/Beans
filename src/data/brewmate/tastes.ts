// What each coffee is like, for Brewmate's suggestions. It has to agree with the taste on the coffee's own page.
// What's in a coffee isn't here: that comes from the list in kitchen.ts, so the two can't disagree.
export type Like = 'chocolate' | 'caramel' | 'vanilla' | 'nutty' | 'fruity' | 'floral' | 'tangy' | 'salty' | 'creamy' | 'foamy' | 'fizzy' | 'spiced' | 'light' | 'smooth' | 'rich' | 'bitter' | 'small' | 'big' | 'dessert';

/** How sweet it is as the recipe makes it (0 not, 1 a little, or from milk, 2 sweet), and what it's like. */
export const traits: Record<string, [sweet: 0 | 1 | 2, likes: string]> = {
  // Espresso
  espresso: [0, 'small rich bitter'], ristretto: [0, 'small rich smooth'], lungo: [0, 'small bitter'], macchiato: [0, 'small foamy rich'], 'con-panna': [1, 'small creamy rich'], americano: [0, 'big'], 'long-black': [0, 'big rich bitter'], 'red-eye': [0, 'big rich bitter'],
  'espresso-romano': [0, 'small tangy'], aerocano: [0, 'smooth foamy light'],
  // With milk
  cappuccino: [1, 'foamy creamy'], latte: [1, 'creamy smooth big'], 'flat-white': [1, 'creamy smooth'], cortado: [0, 'small smooth creamy'], piccolo: [1, 'small creamy smooth'], 'latte-macchiato': [1, 'foamy big'], 'cafe-au-lait': [1, 'smooth big'], breve: [1, 'creamy rich dessert'], magic: [1, 'creamy smooth'],
  // Flavoured
  mocha: [2, 'chocolate creamy big dessert'], 'caramel-latte': [2, 'caramel creamy big dessert'], 'vanilla-latte': [2, 'vanilla creamy smooth big'],
  'white-mocha': [2, 'chocolate vanilla creamy rich big dessert'], mocaccino: [2, 'chocolate foamy creamy'], 'orange-mocha': [2, 'chocolate fruity creamy big dessert'], 'salted-mocha': [2, 'chocolate caramel salty creamy'], 'peppermint-mocha': [2, 'chocolate creamy big dessert'],
  'cherry-mocha': [2, 'chocolate fruity creamy big dessert'], 'raspberry-mocha': [2, 'chocolate fruity creamy big'], 'mexican-mocha': [2, 'chocolate spiced creamy big'], 'caramel-macchiato': [2, 'caramel vanilla creamy big'], 'hazelnut-latte': [2, 'nutty creamy smooth'],
  'pistachio-latte': [2, 'nutty creamy smooth big'], 'toffee-nut-latte': [2, 'nutty caramel creamy big dessert'], 'cinnamon-latte': [2, 'spiced creamy big'], 'pumpkin-spice-latte': [2, 'spiced creamy dessert'], 'dirty-chai': [2, 'spiced creamy big'], 'cafe-con-miel': [2, 'floral spiced creamy smooth big'],
  'spanish-latte': [2, 'creamy caramel smooth'], 'maple-macchiato': [2, 'caramel spiced'], 'chocolate-hazelnut-latte': [2, 'chocolate nutty creamy big dessert'], 'biscuit-latte': [2, 'caramel spiced big dessert'], 'peanut-butter-latte': [2, 'nutty salty creamy big dessert'],
  'tiramisu-latte': [2, 'chocolate vanilla creamy rich dessert'], 'popcorn-latte': [2, 'caramel salty creamy big'], 'lavender-latte': [2, 'floral creamy smooth'], 'rose-cardamom-latte': [2, 'floral spiced creamy'], 'saffron-latte': [2, 'floral spiced creamy big'], 'eggnog-latte': [2, 'spiced vanilla creamy rich big dessert'],
  // Iced
  'iced-latte': [1, 'creamy smooth big'], 'iced-americano': [0, 'big light'], 'cold-brew': [0, 'smooth big'], nitro: [0, 'creamy smooth foamy big'], 'iced-mocha': [2, 'chocolate creamy big dessert'], 'iced-caramel': [2, 'caramel creamy big dessert'],
  'iced-coffee': [0, 'light big'], 'japanese-iced': [0, 'light big'], 'cold-brew-latte': [1, 'smooth big'], 'sweet-cream-cold-brew': [1, 'vanilla smooth creamy big'], 'salted-caramel-cold-brew': [2, 'caramel salty smooth creamy foamy big'], 'iced-flat-white': [1, 'smooth'], 'iced-cappuccino': [1, 'foamy creamy'],
  'dirty-coffee': [1, 'creamy smooth big'], 'iced-white-mocha': [2, 'chocolate vanilla creamy big dessert'], 'iced-caramel-macchiato': [2, 'caramel vanilla big'], 'iced-vanilla-latte': [2, 'vanilla creamy smooth big'], 'iced-hazelnut-latte': [2, 'nutty creamy smooth big'], 'iced-spanish-latte': [2, 'creamy smooth'],
  'brown-sugar-shaken': [2, 'caramel spiced foamy light'], 'dirty-matcha': [1, 'creamy'], 'iced-honey-cinnamon-latte': [2, 'spiced floral smooth'], 'iced-coconut-latte': [1, 'nutty light smooth big'], 'iced-ube-latte': [2, 'nutty vanilla creamy big dessert'], 'iced-strawberry-latte': [2, 'fruity creamy'],
  'iced-blueberry-latte': [2, 'fruity creamy big'], 'iced-banana-latte': [2, 'fruity spiced'], 'iced-creme-brulee-latte': [2, 'caramel vanilla creamy big dessert'], 'pistachio-mocha': [2, 'chocolate nutty creamy big dessert'], 'black-sesame-latte': [2, 'nutty creamy big'], 'einspanner-latte': [1, 'creamy rich big'], 'coffee-boba': [2, 'caramel big'],
  // Blended
  dalgona: [2, 'foamy creamy big dessert'], 'cold-coffee': [2, 'creamy foamy big'], 'cold-coffee-ice-cream': [2, 'vanilla creamy rich big dessert'], 'mocha-frappe': [2, 'chocolate creamy big dessert'], 'caramel-frappe': [2, 'caramel creamy rich big dessert'], 'coffee-smoothie': [1, 'fruity nutty creamy rich big'],
  // Fruity and fizzy
  'espresso-tonic': [1, 'fizzy bitter light big'], 'mont-blanc': [2, 'fruity spiced creamy'], bumble: [2, 'fruity tangy caramel'], 'orange-cold-brew': [2, 'fruity vanilla light big'], 'cold-brew-tonic': [1, 'fizzy bitter light'], 'coconut-water-coffee': [1, 'nutty light big'], 'cranberry-coffee': [1, 'fruity tangy light big'],
  mazagran: [2, 'tangy light big'], 'espresso-lemonade': [2, 'fruity tangy bitter light big'], 'cold-brew-lemonade': [1, 'fizzy tangy light big'], 'pineapple-coffee': [2, 'fruity tangy light'], 'passion-fruit-coffee': [1, 'fruity tangy creamy'], 'pomegranate-coffee': [2, 'fruity tangy fizzy vanilla big'], 'cherry-cold-brew': [2, 'fruity fizzy bitter big'],
  'grapefruit-cold-brew': [1, 'fruity fizzy bitter tangy'], 'peach-tonic': [2, 'fruity fizzy bitter light big'], 'espresso-ginger-beer': [2, 'fizzy spiced tangy'], 'mint-espresso-soda': [2, 'fizzy light'], 'coffee-soda': [1, 'fizzy light'], 'cloud-coffee': [2, 'creamy foamy salty light big dessert'],
  // Brewed
  'pour-over': [0, 'light big'], 'french-press': [0, 'rich big'], aeropress: [0, 'smooth'], 'moka-pot': [0, 'small rich bitter'], drip: [0, 'smooth big'], siphon: [0, 'light big'], 'cowboy-coffee': [0, 'rich big'], 'scandinavian-egg-coffee': [0, 'light smooth big'], 'butter-coffee': [0, 'creamy rich big'],
  // Around the world
  'south-indian': [2, 'foamy rich small'], 'bellada-kaapi': [2, 'creamy foamy caramel'], 'karupatti-kaapi': [2, 'caramel spiced foamy big'], 'black-jaggery-coffee': [2, 'spiced big'], 'chukku-kaapi': [2, 'spiced big'], 'iced-filter-coffee': [1, 'creamy rich big'], 'beaten-coffee': [2, 'foamy creamy smooth big'],
  vietnamese: [2, 'creamy rich caramel'], 'vietnamese-hot': [2, 'small creamy rich caramel'], 'egg-coffee': [2, 'creamy rich foamy dessert'], 'salt-coffee': [2, 'small salty creamy rich'], 'coconut-coffee': [2, 'nutty creamy big dessert'], 'vietnamese-latte': [2, 'creamy smooth'], 'yogurt-coffee': [2, 'tangy creamy dessert'], 'avocado-coffee': [2, 'fruity creamy rich big dessert'],
  'thai-iced-coffee': [2, 'creamy rich big'], oliang: [2, 'bitter'], 'black-tie': [2, 'vanilla spiced creamy big'], 'singapore-kopi': [2, 'caramel creamy rich big'], 'kopi-tarik': [2, 'creamy foamy smooth'], 'ipoh-white-coffee': [2, 'caramel creamy smooth'], 'kopi-susu': [2, 'caramel creamy big'], 'kopi-tubruk': [0, 'rich bitter'], yuenyeung: [0, 'creamy smooth big'],
  'coffee-jelly': [1, 'bitter creamy dessert'], turkish: [0, 'small rich foamy'], mirra: [0, 'small rich bitter spiced'], qahwa: [0, 'spiced light small'], 'nous-nous': [0, 'small creamy foamy'], 'moroccan-spiced-coffee': [0, 'spiced big'], 'cafe-touba': [2, 'spiced big'],
  frappe: [1, 'foamy big'], 'freddo-espresso': [0, 'small foamy smooth'], 'freddo-cappuccino': [1, 'foamy creamy'], marocchino: [1, 'chocolate small foamy'], 'caffe-leccese': [2, 'nutty small'], 'caffe-padovano': [2, 'chocolate creamy small'], 'coffee-granita': [2, 'bitter creamy dessert'], melya: [1, 'chocolate small rich bitter'], bicerin: [2, 'chocolate creamy rich small dessert'], affogato: [2, 'vanilla creamy dessert small'], shakerato: [2, 'small foamy smooth'],
  einspanner: [1, 'creamy rich'], 'wiener-melange': [1, 'creamy smooth foamy'], eiskaffee: [2, 'vanilla creamy big dessert'], 'cafe-con-leche': [1, 'creamy smooth'], 'cafe-bombon': [2, 'small creamy dessert'], galao: [1, 'foamy smooth'], raf: [2, 'vanilla creamy smooth rich dessert'], 'flat-red': [1, 'fruity tangy'],
  'cafe-cubano': [2, 'small rich caramel'], cortadito: [2, 'small smooth creamy'], cafezinho: [2, 'small smooth'], 'cafe-lagrima': [1, 'creamy smooth big'], 'cafe-de-olla': [2, 'spiced caramel big'], 'coffee-milk': [2, 'smooth creamy big'],
  // With alcohol
  'irish-coffee': [2, 'creamy rich dessert'], 'espresso-martini': [2, 'foamy smooth small'], carajillo: [2, 'vanilla fruity small'], 'caffe-corretto': [0, 'small bitter'], barraquito: [2, 'vanilla spiced creamy small dessert'], 'spanish-coffee': [2, 'caramel fruity creamy big'], 'baileys-coffee': [2, 'chocolate creamy smooth big dessert'], 'amaretto-coffee': [2, 'nutty creamy big'],
  'calypso-coffee': [2, 'chocolate creamy big dessert'], 'mexican-coffee': [2, 'fruity spiced creamy big'], 'espresso-margarita': [2, 'fruity small'], asiatico: [2, 'vanilla spiced creamy small dessert'], 'ponce-livornese': [2, 'small rich'], pharisaer: [2, 'creamy rich big'], 'rudesheimer-kaffee': [2, 'caramel vanilla chocolate creamy rich big dessert'], 'cafe-brulot': [2, 'fruity spiced'],
};

/** What a coffee is good for. "Famous" has no list, because it comes from the order in suggest.ts. */
export const moments: { id: string; name: string; words: string; yes: string; no: string; coffees?: string }[] = [
  // Each takes 8 minutes or less, with nothing to make the day before.
  { id: 'easy', name: 'quick and easy', words: 'easy easiest simple simplest lazy effortless quick quickly fast hurry rush', yes: 'Quick and easy', no: 'Takes a bit more work', coffees: 'americano cold-coffee frappe kopi-tubruk cowboy-coffee cafe-au-lait cafe-con-leche cafezinho mocha-frappe caramel-frappe kopi-tarik cold-coffee-ice-cream iced-americano iced-latte affogato cafe-bombon shakerato espresso-tonic iced-coconut-latte coconut-water-coffee wiener-melange' },
  // Made in one big pot or jar, or put together in seconds.
  { id: 'guests', name: 'good for guests', words: 'guests guest party parties crowd gathering friends family group', yes: 'Good for guests', no: 'Made one cup at a time', coffees: 'french-press drip cold-brew cafe-de-olla qahwa scandinavian-egg-coffee affogato cafe-brulot moroccan-spiced-coffee' },
  { id: 'pretty', name: 'nice to look at', words: 'pretty beautiful instagram insta photo photos picture colourful colorful colour layered layers layer stripes aesthetic impress impressive', yes: 'Lovely in the glass', no: 'Plainer to look at', coffees: 'latte-macchiato cafe-bombon barraquito espresso-tonic bumble iced-strawberry-latte iced-blueberry-latte iced-ube-latte dirty-matcha dirty-coffee iced-caramel-macchiato peach-tonic cranberry-coffee pineapple-coffee espresso-lemonade iced-latte dalgona einspanner cloud-coffee flat-red irish-coffee asiatico' },
  { id: 'famous', name: 'a well-known one', words: 'famous popular classic classics traditional bestseller common', yes: 'One of the famous ones', no: 'Less well known' },
  { id: 'rare', name: 'something unusual', words: 'unusual weird strange unique adventurous rare uncommon exotic surprise surprising odd', yes: 'Not many people know it', no: 'Not so unusual', coffees: 'scandinavian-egg-coffee cowboy-coffee butter-coffee karupatti-kaapi black-jaggery-coffee chukku-kaapi egg-coffee salt-coffee coconut-coffee yogurt-coffee avocado-coffee oliang black-tie ipoh-white-coffee kopi-tubruk yuenyeung coffee-jelly mirra cafe-touba caffe-leccese caffe-padovano melya bicerin raf flat-red bumble mazagran cloud-coffee pineapple-coffee passion-fruit-coffee pomegranate-coffee cranberry-coffee coconut-water-coffee espresso-ginger-beer black-sesame-latte popcorn-latte saffron-latte iced-ube-latte moroccan-spiced-coffee mont-blanc espresso-romano coffee-milk siphon ponce-livornese asiatico' },
];

/** Coffees that belong to one place. Only the ones whose own page says so. */
export const places: { id: string; name: string; words: string; coffees: string }[] = [
  { id: 'india', name: 'India', words: 'india indian desi kerala tamil karnataka chennai bangalore madras', coffees: 'south-indian bellada-kaapi karupatti-kaapi black-jaggery-coffee chukku-kaapi iced-filter-coffee beaten-coffee cold-coffee cold-coffee-ice-cream' },
  { id: 'vietnam', name: 'Vietnam', words: 'vietnam vietnamese hanoi saigon', coffees: 'vietnamese vietnamese-hot egg-coffee salt-coffee coconut-coffee vietnamese-latte yogurt-coffee avocado-coffee' },
  { id: 'thailand', name: 'Thailand', words: 'thai thailand bangkok', coffees: 'thai-iced-coffee oliang black-tie' },
  { id: 'malaysia', name: 'Malaysia and Singapore', words: 'malaysia malaysian singapore singaporean', coffees: 'singapore-kopi kopi-tarik ipoh-white-coffee' },
  { id: 'indonesia', name: 'Indonesia', words: 'indonesia indonesian java bali', coffees: 'kopi-susu kopi-tubruk avocado-coffee' },
  { id: 'hong-kong', name: 'Hong Kong', words: 'hongkong cantonese', coffees: 'yuenyeung' },
  { id: 'japan', name: 'Japan', words: 'japan japanese tokyo', coffees: 'coffee-jelly japanese-iced' },
  { id: 'korea', name: 'Korea', words: 'korea korean seoul', coffees: 'dalgona einspanner-latte popcorn-latte' },
  { id: 'turkey', name: 'Turkey', words: 'turkey turkish istanbul', coffees: 'turkish mirra' },
  { id: 'arab', name: 'the Arab world', words: 'arab arabic arabian saudi gulf', coffees: 'qahwa mirra' },
  { id: 'morocco', name: 'Morocco', words: 'morocco moroccan', coffees: 'nous-nous moroccan-spiced-coffee' },
  { id: 'senegal', name: 'Senegal', words: 'senegal senegalese african africa', coffees: 'cafe-touba' },
  { id: 'greece', name: 'Greece', words: 'greece greek athens', coffees: 'freddo-espresso freddo-cappuccino frappe' },
  { id: 'italy', name: 'Italy', words: 'italy italian rome milan turin sicily sicilian', coffees: 'espresso cappuccino macchiato ristretto affogato marocchino bicerin shakerato caffe-leccese caffe-padovano coffee-granita caffe-corretto ponce-livornese moka-pot con-panna' },
  { id: 'austria', name: 'Austria', words: 'austria austrian vienna viennese', coffees: 'einspanner wiener-melange' },
  { id: 'germany', name: 'Germany', words: 'germany german', coffees: 'eiskaffee pharisaer rudesheimer-kaffee' },
  { id: 'spain', name: 'Spain', words: 'spain spanish', coffees: 'cortado cafe-con-leche cafe-bombon carajillo barraquito asiatico' },
  { id: 'france', name: 'France', words: 'france french paris', coffees: 'cafe-au-lait' },
  { id: 'portugal', name: 'Portugal', words: 'portugal portuguese lisbon', coffees: 'galao mazagran' },
  { id: 'russia', name: 'Russia', words: 'russia russian moscow', coffees: 'raf bumble' },
  { id: 'ukraine', name: 'Ukraine', words: 'ukraine ukrainian', coffees: 'flat-red' },
  { id: 'cuba', name: 'Cuba', words: 'cuba cuban havana', coffees: 'cafe-cubano cortadito' },
  { id: 'mexico', name: 'Mexico', words: 'mexico mexican', coffees: 'cafe-de-olla' },
  { id: 'argentina', name: 'Argentina', words: 'argentina argentinian argentine', coffees: 'cafe-lagrima' },
  { id: 'brazil', name: 'Brazil', words: 'brazil brazilian', coffees: 'cafezinho' },
  { id: 'australia', name: 'Australia', words: 'australia australian melbourne aussie', coffees: 'flat-white magic mont-blanc piccolo' },
  { id: 'america', name: 'America', words: 'america american usa', coffees: 'cowboy-coffee coffee-milk scandinavian-egg-coffee cafe-brulot breve red-eye' },
];
