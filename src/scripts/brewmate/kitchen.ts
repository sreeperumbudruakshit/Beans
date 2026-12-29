// What someone can make with what they have. Every tick changes the answer straight away.
import { cook, instead, KEY, owned, shelves, thing } from '../../data/brewmate/kitchen';
import type { Item } from '../../data/coffees/menu';
import { $, fill, html, narrow, plural, said, show, smallCup, store, type Mode } from './shared';
import { cupRow } from './suggest';

let own = owned(store.get(KEY)), page: HTMLElement | undefined, all = false;
const names = (items: Item[]) => items.map((i) => `<a href="/${i.drink.id}/">${i.drink.name}</a>`).join(', ');

function draw() {
  for (const b of page!.querySelectorAll<HTMLElement>('[data-thing]')) b.setAttribute('aria-pressed', String(own.has(b.dataset.thing!)));
  const { now, next } = cook(own), few = all ? next : next.slice(0, 4);
  $('.count', page!).textContent = now.length ? `You can make ${plural(now.length, 'coffee')}` : 'Nothing yet';
  $('.can', page!).innerHTML = now.length ? `<ul class="hits">${now.map(({ drink }) => cupRow(drink.id, drink.name, instead(drink.id, own) ?? drink.tagline, smallCup(drink))).join('')}</ul>`
    : `<p>${own.has('beans') || own.has('instant') ? 'Tick what you brew with, and I’ll tell you what you can make.' : 'Start with the coffee. Tick beans or instant.'}</p>`;
  const more = $('.more', page!);
  more.hidden = !next.length;
  more.innerHTML = `<h2 class="over">One thing away</h2><ul class="away">${few.map(({ thing: t, items }) => `<li><p><b>With ${thing(t.id).as}: ${items.length} more</b></p><p>${names(items)}</p><button type="button" class="link" data-get="${t.id}">I have it</button></li>`).join('')}</ul>${next.length > 4 ? `<button type="button" class="link" data-all>${all ? 'Show fewer' : `Show ${next.length - 4} more`}</button>` : ''}`;
  if (!narrow.matches) show('many', now.slice(0, 12).map((i) => smallCup(i.drink)).join(''), now.length > 12 ? `And ${now.length - 12} more.` : '');
}
function tick(id: string) { if (own.has(id)) own.delete(id); else own.add(id); store.set(KEY, JSON.stringify([...own])); draw(); }

function build() {
  page = html(`<div class="kitchen">${shelves.map((s) => `<h3 class="shelf-name">${s.name}</h3><div class="chips" role="group" aria-label="${s.name}">${s.things.map((t) => `<button type="button" data-thing="${t.id}">${t.name}</button>`).join('')}</div>`).join('')}
    <p class="note">You’ll need a kettle or a pan too. I remember your ticks in this browser.</p>
    <h2 class="over count" role="status"></h2><div class="can"></div><div class="more"></div></div>`);
  page.prepend(said('What do you have? Tick everything.'));
  page.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.thing) tick(b.dataset.thing);
    else if (b.dataset.get) { tick(b.dataset.get); $('.count', page!).scrollIntoView({ block: 'center' }); }
    else { all = !all; draw(); $('[data-all]', page!).focus({ preventScroll: true }); }
  });
}
export const kitchen: Mode = { id: 'make', open() { if (!page) build(); fill(page!); draw(); } };
