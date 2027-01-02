// What all of Brewmate's modes use: its speech bubble, the picture beside it, and small cups.
import { joined } from '../../data/units';
import type { Drink } from '../../data/types';
import { vessels } from '../../data/coffees/vessels';
import { flatCup, ICON, type Picture } from '../../engine/cup/flat';
import { CupShape } from '../../engine/cup/volume';

/** One thing Brewmate can do. `open` draws it. `rest` is what follows its name in the address, like "sour" in #espresso/sour. */
/** `same` means this mode was already open. `lists` means it has a list, and a page for each thing in it. */
/** `back` takes one step back inside the mode, and says if there was one to take. */
export interface Mode { id: string; lists?: boolean; open: (rest: string, same: boolean) => void; close?: () => void; back?: () => boolean }

export const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector<T>(selector)!;
export const talk = $('#talk'), narrow = matchMedia('(max-width: 899px)');
export const html = <T extends HTMLElement = HTMLElement>(markup: string) => { const t = document.createElement('template'); t.innerHTML = joined(markup.trim()); return t.content.firstElementChild as T; };
export const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const said = (text: string) => { const row = html('<div class="said"><p tabindex="-1"></p></div>'); row.prepend($<HTMLTemplateElement>('#face').content.cloneNode(true)); $('p', row).textContent = text; return row; };

// ---------- the picture ----------
/** Beside the talk on a laptop, and inside the dark card on a phone. */
export const place = () => ((narrow.matches && talk.querySelector('.spot')) || $('#picture-home')).append($('#picture'));
/** Puts something new in the talk. The picture steps out first, so it's never thrown away with the old card. */
export function fill(...parts: (HTMLElement | string)[]) { $('#picture-home').append($('#picture')); talk.replaceChildren(...parts); place(); }
export function show(kind: 'espresso' | 'one' | 'many', markup: string, caption = '') {
  const box = $('#picture');
  box.className = kind;
  box.innerHTML = markup + (caption ? `<p class="caption">${caption}</p>` : '');
}

/** With `crop`, the empty space above a short cup is left out. */
function drawing(drink: Drink, size: Picture, line: number, crop = false) {
  const { bands, wall, handle, tall, tops } = flatCup(drink, undefined, size), high = crop ? Math.min(size.height, Math.ceil(tall) + line) : size.height;
  return `<svg class="cup" width="${size.width}" height="${high}" viewBox="0 ${size.height - high} ${size.width} ${high}" fill="none" aria-hidden="true">${bands.map((b) => `<path d="${b.d}" fill="${b.color}"/>`).join('')}${tops.map((t) => `<path d="${t.d}" stroke="${t.color}" stroke-width="${t.thick}" stroke-linecap="round"/>`).join('')}<g stroke="currentColor" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round">${handle ? `<path d="${handle}"/>` : ''}<path d="${wall}"/></g></svg>`;
}
export const smallCup = (drink: Drink) => drawing(drink, ICON, 1.5);
/** As big as it can be, whether it's a tiny glass or a tall one. */
export function bigCup(drink: Drink) {
  const vessel = vessels[drink.vessel], width = 250, height = 200, wide = new CupShape(vessel).radiusAt(vessel.height) + (vessel.handle ? 3 : 0.6);
  return drawing(drink, { width, height, scale: Math.min(24, (height - 14) / (vessel.height + 1.2), width / 2 / wide), steps: 24 }, 4, true);
}
export const showCup = (drink: Drink) => show('one', bigCup(drink), drink.name);
/** A flat drawing of a machine or a pot, with the parts that matter filled in. */
export function showGear(gear: string, parts: string[], caption = 'Filled in: where to look.') {
  const svg = $<HTMLTemplateElement>('#gear').content.querySelector(`[data-gear="${gear}"]`)!.cloneNode(true) as SVGElement;
  for (const p of svg.querySelectorAll<SVGElement>('[data-part]')) if (parts.includes(p.dataset.part!)) p.setAttribute('class', p.dataset.part === 'wand' ? 'on line' : 'on');
  show('one', svg.outerHTML, parts.length ? caption : '');
}

// ---------- moving ----------
/** Goes to a part that has just been drawn, but only if some of it is off the screen. */
export function reveal(first: HTMLElement, last = first) {
  const top = first.getBoundingClientRect().top, bottom = last.getBoundingClientRect().bottom, bar = $('header').offsetHeight + 20;
  if (top < bar || bottom > innerHeight - 20) scrollBy({ top: Math.min(top - bar, Math.max(bottom - innerHeight + 28, top < bar ? top - bar : 0)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
export const store = { get: (key: string) => { try { return localStorage.getItem(key); } catch { return null; } }, set: (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* private browsing */ } }, drop: (key: string) => { try { localStorage.removeItem(key); } catch { /* private browsing */ } } };
