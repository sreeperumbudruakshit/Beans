// What search engines are told about a page, in the format they share (schema.org). Everything here is also on the page.
import type { Recipe } from './coffees/recipes';
import { pieces } from './coffees/recipes';
import { me } from './me';
import type { Drink } from './types';

export const NAME = 'Pour Beans';
/** The code Google Search Console gives to prove the site is yours. Empty: nothing is added to the pages. */
export const GOOGLE = '';

const words = (text: string) => pieces(text).map((p) => p.text).join('');
/** "About 6 minutes" as PT6M, and "5 minutes of work, then 18 hours of waiting" as PT18H5M. */
export function iso(time: string) {
  const minutes = +(/(\d+) minutes?/.exec(time)?.[1] ?? 0), hours = +(/(\d+) hours/.exec(time)?.[1] ?? 0);
  return `PT${hours ? `${hours}H` : ''}${minutes ? `${minutes}M` : ''}`;
}
const person = { '@type': 'Person', name: me.name };

export const recipeFacts = (drink: Drink, r: Recipe, called: string, group: string, site?: URL) => ({
  '@context': 'https://schema.org', '@type': 'Recipe',
  name: drink.name, description: `${drink.tagline} ${r.taste}`, author: person,
  ...(site && { image: [new URL(`/share/${drink.id}.jpg`, site).href], url: new URL(`/${drink.id}/`, site).href }),
  recipeCategory: 'Drink', recipeYield: '1 cup', keywords: `${drink.name}, how to make ${called}, coffee, ${group}`, totalTime: iso(r.time),
  recipeIngredient: r.needs.map((n) => words(`${n.amount} ${n.what}`)),
  recipeInstructions: r.steps.map((s) => ({ '@type': 'HowToStep', text: words(s.why ? `${s.do} ${s.why}` : s.do) })),
});
/** The way to a page: Home, then its parent, then the page. */
export const trail = (steps: [name: string, path: string][], site?: URL) => site && ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...steps].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(path, site).href })),
});
export const siteFacts = (site?: URL) => site && ({ '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, alternateName: ['Pour Beans coffee', 'PourBeans', site.hostname], url: site.href });
