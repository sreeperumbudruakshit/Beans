// The guides: Brewmate's problems and questions, gathered into pages people can find with a search. A test checks that
// every problem and question is in exactly one of them. The ones about single coffees are on the coffees' own pages.
import { problems, type Area, type Problem } from './brewmate/problems';
import { questions, type Question, type Topic } from './brewmate/questions';

export interface Guide {
  id: string;
  /** For the search results. Short, and in the words people type. */
  title: string;
  name: string;
  lead: string;
  about: string;
  topics: Topic[];
  areas: Area[];
}
export const guides: Guide[] = [
  { id: 'why-coffee-tastes-bad', title: 'Why does my coffee taste bad? Sour, bitter or weak, fixed', name: 'Why does my coffee taste bad?', lead: 'Sour, bitter, weak or just strange: most bad coffee has a simple cause. Find yours below, then change one thing at a time.', about: 'Coffee tastes sour, bitter, weak, burnt or salty? Here’s why, and the one thing to change first.', topics: [], areas: ['taste'] },
  { id: 'espresso-problems', title: 'Espresso problems and how to fix them', name: 'Espresso problems, fixed', lead: 'Too fast, too slow, no crema, or water going everywhere. Here’s what each one means, and what to do about it first.', about: 'Espresso too fast, too slow, spraying or without crema? What each problem means and how to fix it.', topics: [], areas: ['espresso', 'machine'] },
  { id: 'how-to-foam-milk', title: 'How to foam milk for coffee, with or without a machine', name: 'How to foam milk', lead: 'What foam really is, how to make it at home, and what to do when it goes wrong.', about: 'How to foam and steam milk for coffee, which milk works best, and how to fix big bubbles, thin foam and burnt milk.', topics: ['foam'], areas: ['milk'] },
  { id: 'filter-coffee', title: 'How to brew better filter coffee: amounts, water and time', name: 'Better filter coffee', lead: 'How much coffee to use, how hot the water should be, and what to do when it drips too slowly.', about: 'How much coffee per cup, the right water temperature, and fixes for pour-over and filter machines.', topics: ['brewing'], areas: ['filter'] },
  { id: 'coffee-grind-size', title: 'Coffee grind size: which grind do I need?', name: 'Which grind do I need?', lead: 'Grind size changes the taste more than almost anything else. Here’s how to choose it, and what to do when the grinder won’t help.', about: 'Which grind size for espresso, pour-over, French press and moka pot, and how to fix grinder problems.', topics: ['grinding'], areas: ['grinder'] },
  { id: 'espresso-explained', title: 'What is espresso? Crema, shots and pressure explained', name: 'Espresso, in plain words', lead: 'Crema, tamping, dialling in, 9 bar. All the espresso words you keep hearing, without the fog.', about: 'What espresso is, and what crema, tamping, channelling, dialling in and 9 bar really mean.', topics: ['espresso'], areas: [] },
  { id: 'french-press-aeropress-moka-pot', title: 'French press, AeroPress and moka pot problems, fixed', name: 'French press, AeroPress and moka pot', lead: 'Three simple ways to make good coffee without a big machine, and how to fix them when they fight back.', about: 'Gritty French press, an AeroPress that’s hard to push, or a moka pot that spits? Quick fixes for each.', topics: [], areas: ['press', 'aeropress', 'moka'] },
  { id: 'cold-brew-and-iced-coffee', title: 'Cold brew and iced coffee problems, fixed', name: 'Cold brew and iced coffee', lead: 'Weak, bitter, cloudy or watery. Cold coffee is easy once you know these few things.', about: 'Why cold brew turns out weak, bitter or cloudy, how to stop iced coffee going watery, and how long cold brew lasts.', topics: [], areas: ['cold'] },
  { id: 'syrups-cream-and-toppings', title: 'Coffee syrup, cream, boba and jelly problems, fixed', name: 'Syrups, cream and toppings', lead: 'Grainy syrup, cream that sinks, lumpy cocoa, hard boba. The extras are where home coffee goes wrong, and most of it is easy to fix.', about: 'Fixes for grainy syrup, sinking or overwhipped cream, lumpy cocoa and matcha, hard boba, egg coffee and coffee jelly.', topics: [], areas: ['treats'] },
  { id: 'fruity-fizzy-and-blended-coffee', title: 'Coffee tonic, fruit coffee and frappé problems, fixed', name: 'Fruity, fizzy and blended coffee', lead: 'Tonic that spills over, milk that curdles with fruit, a watery frappé. Here’s how to get each one right.', about: 'Stop tonic foaming over and fruit curdling milk, and fix a thin frappé, icy granita or a flat espresso martini.', topics: [], areas: ['fruity'] },
  { id: 'coffee-beans', title: 'Coffee beans: types, roasts and how to store them', name: 'All about the beans', lead: 'Arabica or robusta, light or dark, fresh or too fresh. What’s in the bag, and how to keep it good.', about: 'Arabica and robusta, light and dark roasts, decaf, and how to choose and store coffee beans so they stay fresh.', topics: ['beans', 'keeping'], areas: ['beans'] },
  { id: 'caffeine', title: 'How much caffeine is in coffee, and how it makes you feel', name: 'Caffeine and you', lead: 'How much is in your cup, how late is too late, and why coffee sometimes makes you shaky or sleepy.', about: 'How much caffeine is in a cup of coffee, how long it lasts, how much is too much, and why coffee can upset you.', topics: ['body'], areas: ['you'] },
  { id: 'coffee-for-beginners', title: 'Coffee for beginners: where to start and what you need', name: 'New to coffee? Start here', lead: 'What the words mean, what to try first, and what you really need to buy. It’s less than you think.', about: 'New to coffee? What to order first, what the words mean, and the few things you need to make it at home.', topics: ['basics', 'gear'], areas: [] },
  { id: 'everyday-coffee-problems', title: 'Everyday coffee problems: instant, pods, stains and more', name: 'Everyday coffee problems', lead: 'Lumpy instant coffee, weak pods, a cold cup, or a stain on your shirt. Small problems, quick fixes.', about: 'Fixes for instant coffee, pods, dalgona, Turkish and Vietnamese coffee, cold cups and coffee stains.', topics: [], areas: ['cup', 'more'] },
  { id: 'coffee-history', title: 'Where does coffee come from? A short history of coffee', name: 'Where coffee comes from', lead: 'Who found it, who drinks the most of it, and why so many of its names are Italian.', about: 'Where coffee comes from, who invented espresso and the paper filter, and which countries grow and drink the most.', topics: ['history'], areas: [] },
];
/** Questions come first where a page is mostly about learning, and problems where it's about fixing. */
export const inGuide = (g: Guide): { questions: Question[]; problems: Problem[] } => ({ questions: questions.filter((q) => g.topics.includes(q.topic)), problems: problems.filter((p) => g.areas.includes(p.area)) });

/** A problem in the words people search with. Brewmate can say "Tastes sour", because there it's clear what does. */
export const spoken = (p: Problem) => (p.area !== 'taste' || /^I /.test(p.name) ? p.name : /^Tastes /.test(p.name) ? `Coffee t${p.name.slice(1)}` : `Coffee is ${p.name[0].toLowerCase()}${p.name.slice(1)}`);
/** Where a problem sits on its page. A question can have the same id, so problems get a word in front. */
export const fix = (id: string) => `fix-${id}`;
/** Where a problem or a question can be read. */
export const placeOf = (kind: 'problems' | 'questions', id: string): string | undefined => {
  const p = kind === 'problems' && problems.find((x) => x.id === id), q = kind === 'questions' && questions.find((x) => x.id === id);
  const g = guides.find((x) => (p && x.areas.includes(p.area)) || (q && x.topics.includes(q.topic)));
  return g && `/guides/${g.id}/#${p ? fix(id) : id}`;
};
/** Brewmate's own links, like "#problems/no-foam", as links from any page. */
export const follow = (to: string) => {
  const [, kind, id] = /^#(problems|questions)\/(.+)/.exec(to) ?? [];
  return (kind && placeOf(kind as 'problems' | 'questions', id)) || (to.startsWith('#') ? `/brewmate/${to}` : to);
};
