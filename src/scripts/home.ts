// The homepage: one cup that moves between sections, the menu, the roast choice and Make your own.
import { hasMilk, menu } from '../data/coffees/menu';
import { search as look } from '../data/search';
import { amount, amountOf, emptyMix, forecast, isEmpty, limit, moveTo, nameOf, partOf, setAmount, suggest, taste, toDrink, usable, verdict, warning, type Mix, type Taste } from '../data/mix';
import { due, KEY, read } from '../data/care';
import { coffeeFor, dayNumber } from '../data/coffees/today';
import { roasts } from '../data/words';
import { vessels } from '../data/coffees/vessels';
import type { Stage } from '../engine/cup/stage';
import { fitCup, inkFor, rimAbove, type Spot } from '../engine/view';
import { arrived, paced } from './arrive';
import { fetchAhead } from './warm';
import { playOpening } from './opening';

const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => [...from.querySelectorAll<T>(selector)];
const root = document.documentElement, body = document.body, host = $('#stage');
const narrow = matchMedia('(max-width: 899px)');

let stage: Stage | undefined;
const pick = coffeeFor(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone);
let current = menu[0], mix: Mix = emptyMix(), history: Mix[] = [], roast = roasts[1], scene = 'hero', opening = false;

// ---------- the cup ----------
// Nothing here runs while scrolling. On wide screens the cup stays put and changes when a new section
// takes over. On phones the canvas is moved into each section's own space before it comes into view.
const slot = (name: string) => $(`[data-slot=${name}]`);
const peeking = () => root.classList.contains('peek');

function placeCup(snap: boolean) {
  if (!stage) return;
  const box = host.getBoundingClientRect();
  // Amounts stay under the header, or under the top of the cup's own space on phones.
  stage.labelTop = narrow.matches ? Math.max(24, (host.parentElement === body ? 64 : host.parentElement!.getBoundingClientRect().top - box.top) + 40) : 96;
  if (!narrow.matches) {
    // In a short window the cup sits lower where nothing is written under it, and it's never taller than the space below the header.
    const low = Math.max(246, box.height * 0.3), y = box.height - (box.height < 620 && scene !== 'menu' ? Math.max(70, box.height * 0.2) : low);
    const rim = scene === 'machine' ? 0.62 : rimAbove(vessels[scene === 'mix' ? mix.vessel : current.drink.vessel]);
    return stage.place(box.width * 0.775, y, Math.min(box.width * 0.41, (box.height - 64) * 0.88, 760, (y - 78) / rim), snap);
  }
  const { x, y, size } = phoneSpot(peeking() ? 'menu' : scene);
  stage.place(x - box.left, y - box.top, size, snap);
}
function phoneSpot(name: string): Spot {
  const at = slot(name === 'menu' && !peeking() ? 'hero' : name), r = at.getBoundingClientRect();
  // In the menu's sheet a saucer needs more room, or its beans fall off the edge of the screen.
  // The same goes for Make your own, where the amounts need room beside it too.
  const cup = vessels[name === 'mix' ? mix.vessel : current.drink.vessel], sheet = name === 'menu' && peeking();
  const wide = Math.min(r.width * 1.05, r.height * 1.2, 560) * (cup.saucer && name !== 'machine' ? 0.8 : 1), x = r.left + r.width * (cup.saucer && (sheet || name === 'mix') ? (sheet ? 0.45 : 0.42) : +(at.dataset.x ?? 0.5));
  if (name === 'machine') return { x, y: r.bottom - wide * 0.2, size: wide };
  // The top fades out, so pours don't reach the words above. The rim stays below that.
  if (name !== 'hero') return { x, ...fitCup(cup, r.top + (sheet ? 26 : 22), r.bottom, wide) };
  // "Get the app" sits under the cup. A saucer reaches further down than a glass.
  const link = $('.on-hero').getBoundingClientRect(), below = link.height ? Math.max(0, r.bottom - link.top - 8) : 0;
  return { x, ...fitCup(cup, r.top + 24, r.bottom, wide, 0.2, below + (cup.saucer ? wide * 0.13 : 0)) };
}

/** Puts the canvas where it belongs: behind the page on wide screens, inside a section on phones. */
function dock() {
  const home = !narrow.matches || opening ? body : slot(peeking() || scene === 'menu' ? 'menu' : scene);
  if (host.parentElement === home) return;
  if (home === body) body.prepend(host); else home.append(host);
  stage?.fit();
}

// Phones: once the bean and portafilter have settled, a plain picture takes the 3D canvas's place. It's part of the page,
// like the words, so scrolling can't make it shake. It also lets the phone rest.
let posing = 0, posed: HTMLImageElement | undefined;
function unpose() {
  posing++;
  if (!posed) return;
  posed.remove();
  posed = undefined;
  host.classList.remove('posed');
  stage?.pause(false);
  stage?.draw();
}
async function pose() {
  const turn = ++posing, over = () => turn !== posing;
  while (!stage!.roastSettled) { await new Promise(requestAnimationFrame); if (over()) return; }
  const picture = await stage!.picture();
  if (!picture || over()) return;
  const img = new Image(), url = img.src = URL.createObjectURL(picture);
  img.alt = '';
  try { await img.decode(); } catch { return; } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); } // the canvas stays if this fails
  if (over()) return;
  posed = img;
  host.append(img);
  host.classList.add('posed');
  stage!.pause(true);
}

let onStage = '';
function enter(name: string) {
  unpose();
  scene = body.dataset.scene = name;
  dock();
  if (!stage) return;
  stage.showLabels = name !== 'hero';
  markNext();
  if (!narrow.matches) placeCup(false);
  if (name === 'machine') {
    stage.showRoast(roast);
    // Ready before it scrolls into view, so there's nothing left to move by then.
    if (narrow.matches) { stage.settleRoast(); stage.draw(); void pose(); }
    return;
  }
  const wanted = name === 'mix' ? 'mix' : current.drink.id;
  if (wanted !== onStage) { onStage = wanted; if (wanted === 'mix') stage.mix(toDrink(mix)); else stage.show(current.drink); }
  stage.showRoast();
}

/** Phones: how much of each section's cup space is on screen, from 0 to 1. */
const near = new Map<string, number>();
let settle = 0, middle = 'hero';
/** Stays with the current space until it has gone, or another one is clearly more visible. */
function nearest() {
  const [best] = [...near].sort((a, b) => b[1] - a[1]);
  return near.has(scene) && best[1] < near.get(scene)! + 0.3 ? scene : best?.[0];
}
/** Works out which section the cup belongs to now. */
function update() {
  if (opening) return;
  if (narrow.matches) {
    // Going back can land in the middle of the menu, where none of these spaces is near. The cup still needs one.
    const name = peeking() ? 'menu' : nearest() ?? (!scene || host.parentElement === body ? 'hero' : undefined);
    if (name && (name !== scene || host.parentElement !== slot(name))) enter(name);
  } else if (middle !== scene || host.parentElement !== body) enter(middle);
}
// Wide screens: the section crossing the middle of the screen. Waiting a moment means scrolling
// quickly past a section doesn't change anything.
const middleWatch = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) middle = (e.target as HTMLElement).dataset.scene!;
  if (narrow.matches) return;
  clearTimeout(settle);
  settle = window.setTimeout(update, 140);
}, { rootMargin: '-50% 0px -50% 0px' });
for (const section of $$('[data-scene]')) if (section !== body) middleWatch.observe(section);
// Phones: the section whose cup space is about to come into view.
const nearWatch = new IntersectionObserver((entries) => {
  for (const e of entries) { const name = (e.target as HTMLElement).dataset.slot!; if (e.isIntersecting) near.set(name, e.intersectionRatio); else near.delete(name); }
  if (narrow.matches) update();
}, { rootMargin: '20px 0px', threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
for (const name of ['hero', 'machine', 'mix']) nearWatch.observe(slot(name));

const watch = (selector: string, rootMargin: string, change: (e: IntersectionObserverEntry) => void) => new IntersectionObserver((entries) => change(entries[entries.length - 1]), { rootMargin }).observe($(selector));
watch('#very-top', '0px', (e) => body.classList.toggle('scrolled', !e.isIntersecting));
if (root.classList.contains('midway')) setTimeout(() => root.classList.remove('midway'), 600); // by then the line above has done it
watch('#menu-end', '0px', (e) => body.classList.toggle('menu-ending', e.isIntersecting || e.boundingClientRect.top < 0));
watch('.end', '0px 0px -92% 0px', (e) => { body.classList.toggle('ending', e.isIntersecting); if (!narrow.matches) stage?.pause(e.isIntersecting); });

// ---------- menu ----------
const rows = $$<HTMLButtonElement>('[data-drink]');
/** `open` pours it, and `sheet` also slides up its details on phones. */
function choose(id: string, open = true, sheet = open) {
  const again = id === current.drink.id && onStage === id;
  current = menu.find((m) => m.drink.id === id)!;
  const { drink } = current, cup = vessels[drink.vessel], page = $<HTMLAnchorElement>('#drink-page');
  page.href = `/${id}/`;
  page.setAttribute('aria-label', `Full recipe: ${drink.name}`);
  for (const row of rows) row.setAttribute('aria-pressed', String(row.dataset.drink === id));
  $('#drink-name').textContent = drink.name;
  $('#drink-about').textContent = drink.tagline;
  $('#drink-cup').textContent = `${cup.name}, holds ${cup.capacityMl} ml`;
  // The button makes today's coffee. Once it's in the cup, its place is taken by the recipe.
  $('#make-today').hidden = id === pick.id;
  $('#today-recipe').hidden = id !== pick.id;
  if (!open) return;
  fetchAhead(`/${id}/`);
  if (!narrow.matches) placeCup(false);
  if (narrow.matches && sheet) { if (peeking()) placeCup(false); else peek(true); }
  if (stage) { onStage = id; if (again) stage.replay(); else stage.show(drink); if (scene === 'machine') stage.showRoast(); }
  else { root.style.setProperty('--stage', drink.background); root.style.setProperty('--ink', inkFor(drink.background)); }
}
for (const row of rows) row.addEventListener('click', () => choose(row.dataset.drink!));

let before: HTMLElement | null = null;
// Android's own back button closes the sheet instead of leaving the page. Other browsers don't have this yet.
const Watcher = (window as { CloseWatcher?: new () => { onclose: (() => void) | null; destroy(): void } }).CloseWatcher;
let watcher: InstanceType<NonNullable<typeof Watcher>> | undefined;
function peek(on: boolean) {
  if (on === root.classList.contains('peek')) return;
  if (on) before = document.activeElement as HTMLElement;
  root.classList.toggle('peek', on);
  watcher?.destroy();
  watcher = on && Watcher ? new Watcher() : undefined;
  if (watcher) watcher.onclose = () => peek(false);
  if (on) $('#close').focus({ preventScroll: true }); else before?.focus({ preventScroll: true });
  if (on) { enter('menu'); placeCup(true); } else setTimeout(update, 430); // once the sheet has slid away
}
$('#close').addEventListener('click', () => peek(false));
$('#scrim').addEventListener('click', () => peek(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') peek(false); });
narrow.addEventListener('change', () => { unpose(); peek(false); stage?.pause(false); update(); });

const search = $<HTMLInputElement>('#search'), chips = $$('[data-filter]');
let filter = 'all';
/** The menu's groups, and which ones were open before a search or a filter opened them all. */
const folds = $$<HTMLDetailsElement>('.group');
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
  $('#near').hidden = !close || !left;
  if (close) $('#near').textContent = `Nothing is called “${search.value.trim()}”, so here’s the closest.`;
  for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.filter === filter));
  // Keep the start of the list in view when it gets shorter.
  const list = $('#list'), tools = $('.tools').getBoundingClientRect();
  if (follow && list.getBoundingClientRect().top < tools.bottom - 60) scrollTo({ top: scrollY + list.getBoundingClientRect().top - tools.height - 58, behavior: 'instant' });
}
search.addEventListener('input', () => sift());
for (const chip of chips) chip.addEventListener('click', () => { filter = chip.dataset.filter!; sift(); });
$('#clear').addEventListener('click', () => { filter = 'all'; search.value = ''; sift(); search.focus(); });

// Going back from a coffee's page brings the menu back as it was left: the filter, the search, the coffee and the place.
const PLACE = 'beans-place';
addEventListener('pagehide', () => {
  try { sessionStorage.setItem(PLACE, JSON.stringify({ filter, open: opened ?? openNow(), words: search.value, id: current.drink.id, top: scrollY, stage: root.style.getPropertyValue('--stage'), ink: root.style.getPropertyValue('--ink') })); } catch { /* private browsing */ }
});
function comeBack() {
  try {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[], left = JSON.parse(sessionStorage.getItem(PLACE) ?? 'null');
    if (visit?.type !== 'back_forward' || !left) return;
    if (chips.some((c) => c.dataset.filter === left.filter)) filter = left.filter;
    search.value = String(left.words ?? '');
    for (const group of folds) group.open = !!left.open?.includes(group.dataset.group);
    sift(false);
    if (menu.some((m) => m.drink.id === left.id)) choose(left.id, false);
    const go = () => scrollTo({ top: left.top, behavior: 'instant' });
    go();
    // The browser puts the page back too, but where it was before the list got shorter.
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(go), { once: true });
  } catch { /* private browsing */ }
}

$<HTMLFormElement>('#feel').addEventListener('submit', (e) => {
  e.preventDefault();
  const want = new FormData(e.target as HTMLFormElement), strong = want.get('strength') === 'strong';
  const fits = menu.filter((m) => (m.strength === 3) === strong && m.drink.hot === (want.get('heat') === 'hot') && hasMilk(m.drink) === (want.get('milk') === 'milk'));
  const fresh = fits.filter((m) => m !== current), from = fresh.length ? fresh : fits, picked = from[Math.floor(Math.random() * from.length)];
  $('#feel-answer').textContent = `Try this: ${picked.drink.name}. ${picked.drink.tagline}`;
  choose(picked.drink.id);
});

// ---------- roast ----------
for (const input of $$<HTMLInputElement>('[name=roast]')) input.addEventListener('change', () => {
  roast = roasts.find((r) => r.id === input.value)!;
  for (const about of $$('[data-roast]')) about.hidden = about.dataset.roast !== roast.id;
  if (scene === 'machine' && stage) { unpose(); stage.showRoast(roast); if (narrow.matches) void pose(); }
  $<HTMLAnchorElement>('#to-machine').href = `/machine/?roast=${roast.id}`;
});

// ---------- make your own ----------
const about = $('#part-about'), partButtons = $$<HTMLButtonElement>('[data-part]'), cupInputs = $$<HTMLInputElement>('[name=cup]');
const range = $<HTMLInputElement>('#dose-range'), track = $('#track'), TALL = 'tall-glass';
const START = about.textContent!;
let chosen: string | undefined; // the ingredient whose amount is showing

/** The dashed line on the cup: where one more step would reach. */
function markNext() {
  if (!stage) return;
  const next = scene === 'mix' && chosen && !isEmpty(mix) ? forecast(mix, chosen).next : undefined;
  // More ice pushes the drink up too, but by less if it hasn't started to float, so no line for that.
  stage.mark = next && chosen !== 'ice' ? amount(next) : undefined;
}

function setMix(next: Mix, say?: string) {
  mix = next;
  for (const input of cupInputs) input.checked = input.value === mix.vessel;
  for (const b of partButtons) {
    const id = b.dataset.part!, { unit } = partOf(id), ml = amountOf(mix, id), usual = suggest(mix, id);
    b.setAttribute('aria-pressed', String(id === chosen));
    b.classList.toggle('in', ml > 0);
    $('b', b).textContent = nameOf(mix, id);
    $('small span', b).textContent = ml ? `${ml} ${unit}` : !usual ? 'Not usual' : usual.fits ? `Try ${usual.best} ${unit}` : limit(mix, id) ? `Fits ${limit(mix, id)} ${unit}` : 'No room';
  }
  $('#mix-name').textContent = verdict(mix);
  $<HTMLButtonElement>('#undo').hidden = !history.length;
  $<HTMLButtonElement>('#empty').hidden = isEmpty(mix);
  showDose(say);
  if (scene === 'mix' && stage) { onStage = 'mix'; stage.mix(toDrink(mix)); placeCup(false); }
  markNext();
}
const change = (next: Mix, say?: string) => { history.push(mix); setMix(next, say); };

/** The amount of one ingredient, what's usual, and what adding more would do. */
function showDose(say?: string) {
  $('#dose-set').hidden = !chosen;
  if (!chosen) { about.textContent = say ?? START; return; }
  const id = chosen, part = partOf(id), ml = amountOf(mix, id), usual = suggest(mix, id), next = forecast(mix, id), units = (n: number) => `${n} ${part.unit}`;
  about.textContent = say ?? warning(mix, id) ?? part.about;
  $('#dose-name').textContent = nameOf(mix, id);
  $('#dose-ml').textContent = units(ml);

  const top = Math.min(part.most, Math.floor(usable(mix.vessel) / part.step) * part.step), most = limit(mix, id);
  range.max = String(top); range.step = String(part.step); range.value = String(ml);
  range.setAttribute('aria-valuetext', units(ml));
  const place = { now: ml, low: usual?.low ?? 0, high: usual ? Math.min(usual.high, top) : 0, room: Math.max(most, ml) };
  for (const [name, value] of Object.entries(place)) track.style.setProperty(`--${name}`, String(Math.min(1, value / top)));
  track.classList.toggle('unusual', !usual);
  const less = $<HTMLButtonElement>('#less'), more = $<HTMLButtonElement>('#more');
  less.setAttribute('aria-label', `${units(part.step)} less`); more.setAttribute('aria-label', next.add);
  // Marked instead of disabled, so the keyboard doesn't lose its place.
  less.setAttribute('aria-disabled', String(!ml)); more.setAttribute('aria-disabled', String(!next.next));

  const use = $('#use'), off = usual && usual.fits && (ml < usual.low || ml > usual.high);
  $('#usual-key').classList.toggle('none', !usual);
  $('#usual-text').textContent = !usual ? 'Not usually added here' : `Suggested: ${usual.low === usual.high ? '' : `${usual.low} to `}${units(usual.high)}${usual.fits ? '' : ', but there isn’t room'}`;
  use.hidden = !off;
  if (usual) use.textContent = `Use ${units(usual.best)}`;

  $('#next').dataset.kind = next.kind;
  $('#next-title').textContent = { fine: next.add, over: `${next.add} is a lot`, full: 'Stop here.', most: 'Stop here.' }[next.kind];
  $('#next-text').textContent = next.text;
  $('#bigger').hidden = next.kind !== 'full' || mix.vessel === TALL;
  const now = taste(mix), then = next.next ? taste(next.next) : now;
  for (const key of ['strength', 'sweetness', 'creaminess'] as (keyof Taste)[]) {
    const row = $(`[data-taste=${key}]`), by = then[key] - now[key];
    $('dd i', row).style.scale = `${(isEmpty(mix) ? 0 : now[key]).toFixed(3)} 1`;
    $('dt span', row).textContent = isEmpty(mix) || Math.abs(by) < 0.0015 ? '' : by > 0 ? '↑' : '↓';
  }
  $('#next-line').hidden = !next.next || id === 'ice' || isEmpty(mix);
}

for (const b of partButtons) b.addEventListener('click', () => {
  const id = b.dataset.part!, part = partOf(id);
  chosen = id;
  if (amountOf(mix, id)) return setMix(mix);
  const from = mix, moved = id === 'ice' && mix.vessel !== TALL, home = moved ? moveTo(mix, TALL) : mix;
  const usual = suggest(home, id), best = usual?.best ?? part.step, next = setAmount(home, id, best), got = amountOf(next, id);
  if (!got) return setMix(from);
  change(next, moved ? `We changed to the tall glass, because ice needs the room. ${warning(next, id) ?? part.about}` : got < best ? `There was only room for ${got} ${part.unit}. ${warning(next, id) ?? part.about}` : undefined);
});
/** Dragging the slider counts as one change, so Undo goes back to where it started. */
let sliding = false;
function dose(to: number) {
  const next = setAmount(mix, chosen!, to);
  if (amountOf(next, chosen!) !== amountOf(mix, chosen!)) { if (sliding) setMix(next); else change(next); }
  else range.value = String(amountOf(mix, chosen!));
}
range.addEventListener('input', () => { const was = mix; dose(+range.value); if (mix !== was) sliding = true; });
range.addEventListener('change', () => { sliding = false; });
$('#less').addEventListener('click', () => dose(amountOf(mix, chosen!) - partOf(chosen!).step));
$('#more').addEventListener('click', () => dose(amountOf(mix, chosen!) + partOf(chosen!).step));
$('#use').addEventListener('click', () => { dose(suggest(mix, chosen!)!.best); range.focus({ preventScroll: true }); });
function changeCup(vessel: string) {
  const next = moveTo(mix, vessel), { name, capacityMl } = vessels[vessel];
  change(next, `${name}, holds ${capacityMl} ml.${amount(next) < amount(mix) ? ' Everything got smaller to fit, so it tastes about the same.' : ''}${mix.ice && !next.ice ? ' Ice only fits in the tall glass.' : ''}`);
}
for (const input of cupInputs) input.addEventListener('change', () => changeCup(input.value));
$('#bigger').addEventListener('click', () => { changeCup(TALL); range.focus({ preventScroll: true }); });
$('#undo').addEventListener('click', () => { const last = history.pop(); if (!last) return; if (isEmpty(last)) chosen = undefined; setMix(last); });
$('#empty').addEventListener('click', () => { history = []; chosen = undefined; setMix(emptyMix(mix.vessel)); });

// ---------- fixes, and what changes every day ----------
const fixButtons = $$('[data-fix]');
for (const b of fixButtons) b.addEventListener('click', () => {
  for (const other of fixButtons) other.setAttribute('aria-pressed', String(other === b));
  for (const answer of $$('[data-answer]')) answer.hidden = answer.dataset.answer !== b.dataset.fix;
  $<HTMLAnchorElement>('#to-mate').href = `/brewmate/#espresso/${b.dataset.fix}`;
});
const today = dayNumber(new Date());
for (const box of ['#quote', '#fact']) { const all = [...$(box).children] as HTMLElement[]; all.forEach((el, i) => { el.hidden = i !== today % all.length; }); }

// ---------- start ----------
async function start(turn = paced()) {
  host.classList.add('waiting');
  const module = await import('../engine/cup/stage');
  await turn();
  stage = await module.Stage.gently(host, turn);
  if (import.meta.env.DEV) Object.assign(window, { stage });
  stage.onResize = () => { if (opening) return; placeCup(true); if (posed) { unpose(); void pose(); } };
}
function reveal() {
  clearTimeout((window as { openingGuard?: number }).openingGuard);
  opening = false;
  root.classList.remove('opening');
  scene = '';
  update();
  placeCup(narrow.matches);
}

opening = root.classList.contains('opening');
// The cup always starts as an espresso, with or without the opening. Today's coffee waits for its button.
choose('espresso', false);
if (!opening) comeBack();
if (!opening) { root.style.setProperty('--stage', current.drink.background); root.style.setProperty('--ink', inkFor(current.drink.background)); }
const todays = menu.find((m) => m.drink.id === pick.id)!.drink;
$('#today b').textContent = `${todays.name}.`;
$('#today span').textContent = pick.why;
const recipe = $<HTMLAnchorElement>('#today-recipe');
recipe.href = `/${pick.id}/`;
recipe.setAttribute('aria-label', `See the full recipe: ${todays.name}`);
$('#make-today').addEventListener('click', () => {
  choose(pick.id, true, false);
  if (narrow.matches) placeCup(false); // a cup with a saucer needs more room
  recipe.focus({ preventScroll: true });
});
try {
  const late = due(read(localStorage.getItem(KEY)), today);
  $('#care-due').hidden = !late.length;
  $('#care-due a').textContent = `Machine care: ${late.length === 1 ? late[0].name.toLowerCase() : `${late.length} jobs are due`}`;
} catch { /* private browsing */ }
setMix(mix);
if (opening) scrollTo(0, 0);

try {
  if (opening) {
    // The guard is only for when this script never runs. In a background tab the opening waits to be seen.
    clearTimeout((window as { openingGuard?: number }).openingGuard);
    await playOpening({ host, load: start, stage: () => stage!, drink: current.drink, home: narrow.matches ? phoneSpot('hero') : undefined });
    onStage = current.drink.id;
    reveal();
  } else {
    await arrived();
    await start();
    scene = '';
    update();
    placeCup(true);
    host.classList.remove('waiting');
  }
} catch (error) {
  console.error(error);
  document.getElementById('flat')?.remove();
  reveal();
}
$('#again').addEventListener('click', () => {
  try { sessionStorage.removeItem('beans-opened'); } catch { /* private browsing */ }
  window.scrollTo({ top: 0, behavior: 'instant' });
  location.replace(location.pathname);
});
