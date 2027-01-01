// The menu page: search, filters, groups that open, and one cup that becomes whichever coffee is tapped.
import type { Drawn } from './drawn';
import { hasMilk, menu } from '../data/coffees/menu';
import { instead, search as look } from '../data/search';
import type { Stage } from '../engine/cup/stage';
import { inkFor } from '../engine/view';
import { arrived, paced } from './arrive';
import { backToPlace, besideWords, describe, inSheet, makeSheet, rememberPlace, rimOf } from './sheet';
import { fetchAhead } from './warm';

const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => [...from.querySelectorAll<T>(selector)];
const root = document.documentElement, body = document.body, host = $('#stage'), space = $('[data-slot=menu]');
const narrow = matchMedia('(max-width: 899px)');
let stage: Stage | undefined, flat: Drawn | undefined, current = menu[0];

// ---------- the cup ----------
/** Behind the page on wide screens, and inside the sheet on phones. */
function dock() {
  const home = narrow.matches ? space : body;
  if (host.parentElement === home) return;
  if (home === body) body.prepend(host); else home.append(host);
  stage?.fit();
}
function placeCup(snap: boolean) {
  const shown = stage ?? flat;
  if (!shown) return;
  const box = host.getBoundingClientRect();
  if (stage) stage.labelTop = narrow.matches ? 40 : 96;
  const { x, y, size } = narrow.matches ? inSheet(space, current.drink) : besideWords(box, rimOf(current.drink.vessel));
  shown.place(narrow.matches ? x - box.left : x, narrow.matches ? y - box.top : y, size, snap);
}
const sheet = makeSheet((open) => { if (open) placeCup(true); });
narrow.addEventListener('change', () => { sheet.set(false); dock(); placeCup(true); stage?.pause(false); });

const watch = (selector: string, rootMargin: string, change: (e: IntersectionObserverEntry) => void) => new IntersectionObserver((entries) => change(entries[entries.length - 1]), { rootMargin }).observe($(selector));
watch('#very-top', '0px', (e) => body.classList.toggle('scrolled', !e.isIntersecting));
// The coffee's name beside the menu stops there and would slide over the cup, so it goes as soon as it stops.
watch('#menu-end', '0px 0px 110px 0px', (e) => body.classList.toggle('menu-ending', e.isIntersecting || e.boundingClientRect.top < 0));
watch('.end', '0px 0px -92% 0px', (e) => { body.classList.toggle('ending', e.isIntersecting); if (!narrow.matches) stage?.pause(e.isIntersecting); });

// ---------- choosing a coffee ----------
const rows = $$<HTMLButtonElement>('[data-drink]');
/** `open` pours it, and on phones slides up its sheet. */
function choose(id: string, open = true) {
  const again = open && id === current.drink.id;
  current = menu.find((m) => m.drink.id === id)!;
  describe(current.drink);
  for (const row of rows) row.setAttribute('aria-pressed', String(row.dataset.drink === id));
  if (!open) return;
  fetchAhead(`/${id}/`);
  if (narrow.matches && !sheet.open) sheet.set(true); else placeCup(false);
  if (stage) { if (again) stage.replay(); else stage.show(current.drink); } else { paint(); flat?.show(current.drink); }
}
/** The page's colour, for until the cup is ready to take it over. */
function paint() { root.style.setProperty('--stage', current.drink.background); root.style.setProperty('--ink', inkFor(current.drink.background)); }
for (const row of rows) row.addEventListener('click', () => choose(row.dataset.drink!));

// ---------- finding a coffee ----------
const search = $<HTMLInputElement>('#search'), chips = $$('[data-filter]'), folds = $$<HTMLDetailsElement>('.group');
let filter = 'all';
/** Which groups were open before a search or a filter opened them all. */
let opened: string[] | undefined;
const openNow = () => folds.filter((g) => g.open).map((g) => g.dataset.group!);
const listed = $$('.group li').map((li) => ({ li, name: $('b', li).textContent!, text: li.dataset.find! }));
function sift(follow = true) {
  const { found, close } = look(listed, search.value), fits = new Set(found.map((f) => f.li));
  let left = 0;
  // Looking for something shows every match. Afterwards the groups go back to how they were.
  const finding = filter !== 'all' || search.value.trim() !== '';
  if (finding && !opened) { opened = openNow(); for (const group of folds) group.open = true; }
  if (!finding && opened) { for (const group of folds) group.open = opened.includes(group.dataset.group!); opened = undefined; }
  for (const group of folds) {
    let here = 0;
    for (const li of $$('li', group)) {
      const show = (filter === 'all' || li.dataset.tags!.split(' ').includes(filter)) && fits.has(li);
      li.hidden = !show;
      if (show) here++;
    }
    group.hidden = !here;
    $('.count b', group).textContent = String(here);
    left += here;
  }
  $('#none').hidden = left > 0;
  if (!left) {
    const { say, ask } = instead(search.value), link = $<HTMLAnchorElement>('#none a');
    $('#none span').textContent = search.value.trim() ? say : 'No coffee matches that.';
    link.hidden = !ask;
    if (ask) link.href = `/brewmate/#suggest/${encodeURIComponent(ask)}`;
  }
  $('#near').hidden = !close || !left;
  if (close) $('#near').textContent = `Nothing is called “${search.value.trim()}”, so here’s the closest.`;
  for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.filter === filter));
  // Keep the start of the list in view when it gets shorter.
  const list = $('#list').getBoundingClientRect(), tools = $('.tools').getBoundingClientRect();
  if (follow && list.top < tools.bottom - 60) scrollTo({ top: scrollY + list.top - tools.height - 58, behavior: 'instant' });
}
search.addEventListener('input', () => sift());
for (const chip of chips) chip.addEventListener('click', () => { filter = chip.dataset.filter!; sift(); });
$('#clear').addEventListener('click', () => { filter = 'all'; search.value = ''; sift(); search.focus(); });

$<HTMLFormElement>('#feel').addEventListener('submit', (e) => {
  e.preventDefault();
  const want = new FormData(e.target as HTMLFormElement), strong = want.get('strength') === 'strong';
  const fits = menu.filter((m) => (m.strength === 3) === strong && m.drink.hot === (want.get('heat') === 'hot') && hasMilk(m.drink) === (want.get('milk') === 'milk'));
  const fresh = fits.filter((m) => m !== current), from = fresh.length ? fresh : fits, picked = from[Math.floor(Math.random() * from.length)];
  $('#feel-answer').textContent = `Try this: ${picked.drink.name}. ${picked.drink.tagline}`;
  choose(picked.drink.id);
});

// ---------- start ----------
choose(current.drink.id, false);
rememberPlace('beans-menu', () => ({ filter, open: opened ?? openNow(), words: search.value, id: current.drink.id }));
backToPlace('beans-menu', (left) => {
  if (chips.some((c) => c.dataset.filter === left.filter)) filter = String(left.filter);
  search.value = String(left.words ?? '');
  for (const group of folds) group.open = !!(left.open as string[] | undefined)?.includes(group.dataset.group!);
  sift(false);
  if (menu.some((m) => m.drink.id === left.id)) choose(String(left.id), false);
});
paint();
dock();
try {
  host.classList.add('waiting');
  await arrived();
  const { Stage } = await import('../engine/cup/stage');
  const built = await Stage.gently(host, paced());
  built.onResize = () => placeCup(true);
  stage = built;
  if (import.meta.env.DEV) Object.assign(window, { stage });
  placeCup(true);
  stage.show(current.drink);
  host.classList.remove('waiting');
} catch (error) {
  console.error(error);
  flat = (await import('./drawn')).drawn(host);
  flat.show(current.drink);
  placeCup(true);
  addEventListener('resize', () => placeCup(true));
}
