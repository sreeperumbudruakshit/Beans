// Compare: pick a coffee on either side, and everything about it changes. The address keeps the pair, so it can be shared.
import { joined } from '../data/units';
import { differences } from '../data/compare';
import { menu } from '../data/coffees/menu';
import { search as look } from '../data/search';
import { inkFor } from '../engine/view';
import { cupHtml, known, roomFor, rowsHtml, type Info } from './halves';

const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector<T>(selector)!;
const info: Record<string, Info> = JSON.parse($('#info').textContent!);
const picks = [...document.querySelectorAll<HTMLButtonElement>('[data-pick]')], shown = ['flat-white', 'cappuccino'];
const find = (id: string) => menu.find((m) => m.drink.id === id)!;

function show(side: number, id: string) {
  if (shown[side] === id) return;
  shown[side] = id;
  const item = find(id), { drink } = item;
  for (const half of document.querySelectorAll<HTMLElement>(`[data-half="${side}"]`)) {
    half.style.setProperty('--stage', drink.background);
    half.style.setProperty('--ink', inkFor(drink.background));
    const rows = half.querySelector('[data-rows]');
    if (rows) rows.innerHTML = rowsHtml(item, info[id]);
    for (const [slot, text] of [['about', drink.tagline], ['name', drink.name]]) { const el = half.querySelector(`[data-${slot}]`); if (el) el.textContent = text; }
  }
}
/** The cups share one scale. Only a cup that changed fills up again. */
function draw(changed: number[]) {
  const room = roomFor(...shown.map((id) => find(id).drink));
  document.querySelectorAll<HTMLElement>('[data-cup]').forEach((el, side) => {
    if (changed.includes(side)) return void (el.innerHTML = cupHtml(find(shown[side]).drink, room));
    const svg = $<HTMLElement>('svg', el), now = svg.getAttribute('viewBox')!.split(' ').map(Number);
    svg.setAttribute('viewBox', `0 ${now[1] + now[3] - room} ${now[2]} ${room}`);
    svg.style.setProperty('--room', String(room));
  });
}
function explain() {
  const [a, b] = shown.map(find), lines = differences(a, b).map(joined), how = info[shown[0]].near[shown[1]];
  // Where the recipe already says how the second one differs, that is worth more than another number.
  if (how && lines.length < 4) lines.push(`${b.drink.name}, compared with ${a.drink.name}: ${how[0].toLowerCase()}${how.slice(1)}`);
  $('#diff').replaceChildren(...lines.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
}

// ---------- the list of coffees ----------
const picker = $<HTMLDialogElement>('#picker'), choices = $('.choices'), search = $<HTMLInputElement>('#search');
const options = [...choices.querySelectorAll<HTMLButtonElement>('[data-id]')], visible = () => options.filter((o) => !o.parentElement!.hidden);
let side = 0;

const listed = options.map((o) => ({ o, name: find(o.dataset.id!).drink.name, text: o.parentElement!.dataset.find! }));
function sift() {
  const { found, close } = look(listed, search.value, true), fits = found.map((f) => f.o);
  for (const o of options) o.parentElement!.hidden = !fits.includes(o);
  for (const group of choices.querySelectorAll('section')) group.hidden = !group.querySelector('li:not([hidden])');
  $('#none').hidden = visible().length > 0;
  $('#near').hidden = !close || !fits.length;
  if (close) $('#near').textContent = `Nothing is called “${search.value.trim()}”, so here’s the closest.`;
  choices.scrollTop = 0;
}
function place() {
  const name = picks[side].getBoundingClientRect(), half = picks[side].parentElement!.getBoundingClientRect();
  picker.style.setProperty('--below', `${Math.round(name.bottom + 10)}px`);
  picker.style.setProperty('--middle', `${Math.round(half.left + half.width / 2)}px`);
}
function open(which: number) {
  side = which;
  const { background } = find(shown[side]).drink, ink = inkFor(background);
  picker.style.setProperty('--colour', background);
  picker.style.setProperty('--ink', ink);
  // The list is a deeper shade of its coffee, always away from the colour of the words, so they get easier to read.
  picker.style.setProperty('--shade', ink === '#fffaf2' ? '#1c0f0a' : '#fffaf2');
  $('#picker-title').textContent = side ? 'Second coffee' : 'First coffee';
  search.value = '';
  sift();
  place();
  picker.showModal();
  for (const o of options) o.setAttribute('aria-current', String(o.dataset.id === shown[side]));
  const now = options.find((o) => o.dataset.id === shown[side])!;
  now.focus({ preventScroll: true });
  choices.scrollTop += now.getBoundingClientRect().top - choices.getBoundingClientRect().top - choices.clientHeight / 2 + now.offsetHeight / 2;
}
function choose(id: string) {
  picker.close();
  if (id === shown[side]) return;
  show(side, id);
  draw([side]);
  explain();
  history.replaceState(null, '', `?a=${shown[0]}&b=${shown[1]}`);
}
picks.forEach((pick, i) => pick.addEventListener('click', () => open(i)));
choices.addEventListener('click', (e) => { const o = (e.target as Element).closest<HTMLElement>('[data-id]'); if (o) choose(o.dataset.id!); });
$('#shut').addEventListener('click', () => picker.close());
picker.addEventListener('click', (e) => { if (e.target === picker) picker.close(); }); // outside the list
picker.addEventListener('close', () => picks[side].focus({ preventScroll: true }));
addEventListener('resize', () => { if (picker.open) place(); });
search.addEventListener('input', sift);
/** The arrows move to the nearest coffee in that direction, and typing a letter searches, like the browser's own list. */
picker.addEventListener('keydown', (e) => {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  const all = visible(), at = document.activeElement as HTMLElement;
  if (at === search) {
    if (e.key === 'Enter' && search.value.trim() && all[0]) { e.preventDefault(); choose(all[0].dataset.id!); }
    if (e.key === 'ArrowDown') { e.preventDefault(); all[0]?.focus(); }
    return;
  }
  if (e.key.length === 1 && e.key !== ' ') return search.focus();
  const arrow = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[e.key];
  if (!arrow || !at.dataset.id) return;
  e.preventDefault();
  const from = at.getBoundingClientRect(), [right, down] = arrow;
  const next = all.map((o) => { const r = o.getBoundingClientRect(), x = r.left - from.left, y = r.top - from.top; return { o, ahead: x * right + y * down, aside: Math.abs(down ? x : y) }; })
    .filter((n) => n.ahead > 4 && (down || n.aside < 4)).sort((a, b) => a.ahead - b.ahead || a.aside - b.aside)[0];
  if (next) next.o.focus(); else if (e.key === 'ArrowUp') search.focus();
});

const wanted = new URLSearchParams(location.search);
['a', 'b'].forEach((key, side) => { const id = wanted.get(key); if (known(id) && id !== shown[side]) { show(side, id!); draw([side]); } });
explain();
new IntersectionObserver(([e]) => document.body.classList.toggle('ending', e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }).observe($('.end'));
