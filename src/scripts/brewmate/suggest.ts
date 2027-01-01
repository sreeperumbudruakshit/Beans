// Suggesting a coffee. What someone types lights up the same choices they could have tapped.
import { instead } from '../../data/brewmate/kitchen';
import { menu } from '../../data/coffees/menu';
import { none, nothing, rank, RISKY, sayStuff, understand, WORD, type Like, type Pick, type Wants } from '../../data/brewmate/suggest';
import { moments, places } from '../../data/brewmate/tastes';
import { $, fill, html, reveal, said, showCup, smallCup, type Mode } from './shared';

/** Taps win over words, until new words say something about the same thing. */
let words: Wants = none(), taps: Partial<Taps> = {}, likes = new Map<Like, boolean>(), skip = new Set<string>(), page: HTMLElement | undefined, typed = '', shown = false;
type Taps = Record<Field, string | undefined>;
type Field = 'heat' | 'milk' | 'strength' | 'sweet' | 'moment';
type Choice = { field: Field; name: string; options: [string, string][] };
const choices: Choice[] = [
  { field: 'heat', name: 'Hot or cold', options: [['hot', 'Hot'], ['iced', 'Cold']] },
  { field: 'milk', name: 'Milk', options: [['milk', 'With milk'], ['black', 'No milk']] },
  { field: 'strength', name: 'Strength', options: [['mild', 'Mild'], ['medium', 'Medium'], ['strong', 'Strong']] },
  { field: 'sweet', name: 'Sweetness', options: [['sweet', 'Sweet'], ['plain', 'Not sweet']] },
];
const moment: Choice = { field: 'moment', name: 'What it’s for', options: [['easy', 'Quick and easy'], ['pretty', 'Pretty'], ['guests', 'For guests'], ['rare', 'Something unusual']] };
const all = [...choices, moment], seed = Math.floor(Math.random() * 9973);
const chips = (c: Choice) => `<div class="chips" role="group" aria-label="${c.name}">${c.options.map(([id, name]) => `<button type="button" data-field="${c.field}" data-value="${id}">${name}</button>`).join('')}</div>`;
const tastes: [Like, string][] = [['chocolate', 'Chocolate'], ['caramel', 'Caramel'], ['vanilla', 'Vanilla'], ['nutty', 'Nutty'], ['fruity', 'Fruity'], ['creamy', 'Creamy'], ['foamy', 'Foamy'], ['smooth', 'Smooth'], ['light', 'Light'], ['rich', 'Rich'], ['spiced', 'Spiced'], ['fizzy', 'Fizzy'], ['dessert', 'Like a dessert']];
const about = JSON.parse($('#tastes-of').textContent!) as Record<string, string>;

const value = (field: Field) => (field in taps ? taps[field] : field === 'strength' ? words.strength?.length === 1 ? words.strength[0] : undefined : words[field]);
const liked = (l: Like) => likes.get(l) ?? words.likes.includes(l);
function wants(): Wants {
  const w: Wants = { ...words, seed, likes: tastes.map(([id]) => id).filter(liked).concat(words.likes.filter((l) => !tastes.some(([id]) => id === l))) };
  for (const { field } of all) if (field in taps) (w as unknown as Record<string, unknown>)[field] = field === 'strength' ? taps.strength && [taps.strength] : taps[field];
  w.avoid = words.avoid.filter((l) => !w.likes.includes(l));
  return w;
}
/** The things it understood that have no button to light up. */
function heard(w: Wants) {
  const like = w.same && menu.find((m) => m.drink.id === w.same)!.drink.name, strong = w.strength && w.strength.length > 1 && !('strength' in taps);
  const unlit = w.likes.filter((l) => !tastes.some(([id]) => id === l)).map((l) => WORD[l].toLowerCase());
  const parts = [like && `like ${/^[aeiou]/i.test(like) ? 'an' : 'a'} ${like}`, ...w.has.map((h) => (h === 'blended' ? h : `with ${sayStuff(h)}`)), w.from && `from ${places.find((p) => p.id === w.from)!.name}`, w.moment && !moment.options.some(([id]) => id === w.moment) && moments.find((m) => m.id === w.moment)!.name, w.child && 'for a child', ...w.hints.map((h) => `“${h}”`), ...unlit, w.vegan ? 'vegan' : w.dairyFree && 'no dairy', ...w.without.map((h) => `no ${sayStuff(h).replace(/^a /, '')}`), w.noMachine && 'no espresso machine', w.tool && 'only with what you have', w.alcohol && 'with alcohol', strong && `${w.strength!.join(' or ')}`, ...w.avoid.map((l) => `not ${l === 'dessert' ? 'like a dessert' : l}`)].filter(Boolean);
  const none = w.missing.length ? `No coffee here has ${w.missing.join(' or ')} in it.` : '';
  return [parts.length ? `Got it: ${parts.join(', ')}.` : '', none].filter(Boolean).join(' ');
}

const line = ({ item, points }: Pick) => { const miss = points.find((p) => !p.good); return miss ? miss.text : item.drink.tagline; };
export const cupRow = (id: string, name: string, text: string, icon: string) => `<li><a class="with-cup" href="/${id}/">${icon}<span><b>${name}</b><span>${text}</span></span></a></li>`;

function answer(moved: boolean) {
  const w = wants();
  let found = rank(w, skip);
  // Every coffee has been turned down, so it starts again.
  if (!found.length) { skip.clear(); found = rank(w); }
  // Allergies are never bent to find something.
  if (!found.length) { clear(); shown = true; $('.pick', page!).replaceChildren(html('<p class="status" role="status">Nothing on the menu fits all of that safely. Take something away and try again.</p>')); return; }
  const [best] = found, { drink } = best.item, spot = $('.pick', page!), missed = best.points.some((p) => !p.good);
  shown = true;
  const surprise = nothing(w);
  const card = html(`<section class="advice" aria-labelledby="card">
    <p class="label">${surprise ? 'A good one to try' : missed ? 'Nothing fits everything, so this is the closest' : 'Try this'}</p>
    <h2 id="card" tabindex="-1">${drink.name}</h2>
    <p class="why">${about[drink.id]}</p>
    ${best.points.length ? `<ul class="points">${best.points.map((p) => `<li class="${p.good ? 'yes' : 'no'}"><i aria-hidden="true">${p.good ? '✓' : '✗'}</i>${p.text}</li>`).join('')}</ul>` : ''}
    ${w.noMachine && instead(drink.id, new Set(['moka'])) ? '<p>Without an espresso machine, use strong coffee from a moka pot. It’s a little lighter.</p>' : ''}
    ${w.allergy || w.without.some((h) => RISKY.has(h)) ? '<p>If you have an allergy, read every label. Syrups, sauces and chocolate can hide things.</p>' : ''}
    ${w.vegan || w.dairyFree || w.has.includes('plantmilk') || w.has.includes('oatmilk') ? '<p>Most milky coffees work with oat milk too. One made for coffee foams best.</p>' : ''}
    ${w.child ? '<p>Coffee isn’t good for children. For a teenager, make it small, weak and with decaf beans. <a href="#questions/children">Why?</a></p>' : ''}
    ${w.decaf ? '<p>Any coffee can be made with decaf beans. Nothing else changes.</p>' : ''}
    <div class="spot"></div>
    <p class="actions"><a class="button" href="/${drink.id}/">How to make it</a><button type="button" class="link">Not this one</button></p></section>`);
  $('button', card).addEventListener('click', () => { skip.add(drink.id); answer(true); });
  const more = found.slice(1, 3), also = html(`<div><h2 class="over">Also good</h2><ul class="hits">${more.map((m) => cupRow(m.item.drink.id, m.item.drink.name, line(m), smallCup(m.item.drink))).join('')}</ul></div>`);
  $('#picture-home').append($('#picture'));
  spot.replaceChildren(card, ...(more.length ? [also] : []));
  showCup(drink);
  if (moved) { card.classList.add('new'); }
  fill(page!);
  if (moved) { $('#card').focus({ preventScroll: true }); reveal(card); }
}

function light() {
  for (const b of page!.querySelectorAll<HTMLElement>('[data-field]')) b.setAttribute('aria-pressed', String(value(b.dataset.field as Field) === b.dataset.value));
  for (const b of page!.querySelectorAll<HTMLElement>('[data-like]')) b.setAttribute('aria-pressed', String(liked(b.dataset.like as Like)));
  const w = wants(), known = heard(w);
  $('.status', page!).textContent = typed && nothing(words) && !words.missing.length ? 'I don’t know those words yet. Tap what you like instead.' : known;
  $('.go', page!).textContent = nothing(w) ? 'Surprise me' : 'Suggest a coffee';
  $('.clear', page!).hidden = nothing(w) && !typed;
}
/** Once there's an answer on the screen, it follows every change. */
function changed() { skip.clear(); light(); if (shown) { if (nothing(wants()) && !typed) clear(); else answer(false); } }
function clear() { shown = false; $('#picture-home').append($('#picture')); $('.pick', page!).replaceChildren(); showCup(menu.find((m) => m.drink.id === 'latte')!.drink); }

function build() {
  page = html(`<div class="suggest"><form>
    <label class="search"><span class="hidden">Describe the coffee you want</span><input type="text" placeholder="Cold and sweet, not too strong" autocomplete="off" spellcheck="false" maxlength="160" enterkeyhint="go"/></label>
    <p class="note">Type it in your own words, or tap below.</p>
    <div class="wants">${choices.map(chips).join('')}</div>
    <div class="chips" role="group" aria-label="Tastes">${tastes.map(([id, name]) => `<button type="button" data-like="${id}">${name}</button>`).join('')}</div>
    ${chips(moment)}
    <p class="status" role="status"></p>
    <p class="actions"><button type="submit" class="button go"></button><button type="button" class="link clear">Clear</button></p></form><div class="pick"></div></div>`);
  page.prepend(said('What do you feel like?'));
  const input = $<HTMLInputElement>('input', page);
  const hear = () => {
    typed = input.value.trim();
    words = understand(typed);
    for (const { field } of all) if (words[field]) delete taps[field];
    for (const l of [...words.likes, ...words.avoid]) likes.delete(l);
    changed();
  };
  input.addEventListener('input', hear);
  fromStart = (text) => { taps = {}; likes = new Map(); input.value = text; hear(); answer(false); };
  page.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-field], [data-like]');
    if (!b) return;
    if (b.dataset.like) { const l = b.dataset.like as Like; likes.set(l, !liked(l)); }
    else { const f = b.dataset.field as Field; taps[f] = value(f) === b.dataset.value ? undefined : b.dataset.value; }
    changed();
  });
  $('form', page).addEventListener('submit', (e) => {
    e.preventDefault();
    if (nothing(wants())) {
      if (typed) return light();
      // A surprise is a different one each time.
      skip = new Set(menu.map((m) => m.drink.id));
      const open = menu.filter((m) => m.group !== 'alcohol' && m.drink.id !== last);
      last = open[Math.floor(Math.random() * open.length)].drink.id;
      skip.delete(last);
    }
    answer(true);
  });
  $('.clear', page).addEventListener('click', () => { input.value = typed = ''; words = none(); taps = {}; likes = new Map(); skip.clear(); light(); clear(); input.focus(); });
  light();
}
let last = '', came = '';
/** Fills in what they typed on Brewmate's first page, and answers it. */
let fromStart: (text: string) => void;
export const suggest: Mode = {
  id: 'suggest',
  open(rest) {
    if (!page) build();
    // Only once, so coming back to it doesn't undo what they've changed since.
    if (rest && rest !== came) { let text = ''; try { text = decodeURIComponent(rest); } catch { /* not a real address */ } const w = understand(text); if (!nothing(w)) fromStart(text.slice(0, 160)); }
    came = rest;
    fill(page!);
    const name = document.querySelector('#card')?.textContent;
    if (shown && name) showCup(menu.find((m) => m.drink.name === name)!.drink);
    else showCup(menu.find((m) => m.drink.id === 'latte')!.drink);
  },
};
