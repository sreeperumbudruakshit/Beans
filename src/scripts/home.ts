// The homepage: one cup that moves between sections, a few coffees, the roast choice and Make your own.
import type { Drawn } from './drawn';
import { joined } from '../data/units';
import { menu } from '../data/coffees/menu';
import { amount, amountOf, emptyMix, forecast, isEmpty, limit, moveTo, nameOf, partOf, setAmount, setTop, shortOf, suggest, taste, toDrink, usable, verdict, warning, toppings, type Mix, type Taste } from '../data/mix';
import { due, KEY, read } from '../data/care';
import { coffeeFor, dayNumber } from '../data/coffees/today';
import { roasts } from '../data/words';
import { vessels } from '../data/coffees/vessels';
import type { Stage } from '../engine/cup/stage';
import { fitCup, inkFor, type Spot } from '../engine/view';
import { arrived, paced } from './arrive';
import { fetchAhead } from './warm';
import { playOpening } from './opening';
import { backToPlace, besideWords, describe, inSheet, makeSheet, rememberPlace, rimOf, widest } from './sheet';

const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => [...from.querySelectorAll<T>(selector)];
const root = document.documentElement, body = document.body, host = $('#stage');
const narrow = matchMedia('(max-width: 899px)');

let stage: Stage | undefined, flat: Drawn | undefined;
const pick = coffeeFor(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone);
let current = menu[0], mix: Mix = emptyMix(), history: Mix[] = [], roast = roasts[1], scene = 'hero', opening = false;

// ---------- the cup ----------
// Nothing here runs while scrolling. On wide screens the cup stays put and changes when a new section
// takes over. On phones the canvas is moved into each section's own space before it comes into view.
const slot = (name: string) => $(`[data-slot=${name}]`);
const peeking = () => root.classList.contains('peek');

function placeCup(snap: boolean) {
  const shown = stage ?? flat;
  if (!shown) return;
  const box = host.getBoundingClientRect();
  // Amounts stay under the header, or under the top of the cup's own space on phones.
  if (stage) stage.labelTop = narrow.matches ? Math.max(24, (host.parentElement === body ? 64 : host.parentElement!.getBoundingClientRect().top - box.top) + 40) : 96;
  if (!narrow.matches) {
    const { x, y, size } = besideWords(box, scene === 'machine' ? 0.62 : rimOf(scene === 'mix' ? mix.vessel : current.drink.vessel), scene !== 'menu');
    return shown.place(x, y, size, snap);
  }
  const { x, y, size } = phoneSpot(peeking() ? 'menu' : scene);
  shown.place(x - box.left, y - box.top, size, snap);
}
function phoneSpot(name: string): Spot {
  if (name === 'menu' && peeking()) return inSheet(slot('menu'), current.drink);
  const at = slot(name === 'menu' ? 'hero' : name), r = at.getBoundingClientRect(), middle = r.left + r.width * +(at.dataset.x ?? 0.5);
  if (name === 'machine') { const size = Math.min(r.width * 1.05, r.height * 1.2, 560); return { x: middle, y: r.bottom - size * 0.2, size }; }
  // The top fades out, so pours don't reach the words above. The rim stays below that.
  if (name === 'mix') { const cup = vessels[mix.vessel]; return { x: cup.saucer ? r.left + r.width * 0.42 : middle, ...fitCup(cup, r.top + 22, r.bottom, widest(r, cup)) }; }
  // "Get the app" sits under the cup. A saucer reaches further down than a glass.
  const cup = vessels[current.drink.vessel], wide = widest(r, cup), link = $('.on-hero').getBoundingClientRect(), below = link.height ? Math.max(0, r.bottom - link.top - 8) : 0;
  return { x: middle, ...fitCup(cup, r.top + 24, r.bottom, wide, 0.2, below + (cup.saucer ? wide * 0.13 : 0)) };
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

/** Without 3D, a drawing of the coffee, or of the visitor's own. */
function sketch() { flat?.show(scene === 'mix' ? toDrink(mix) : current.drink); placeCup(true); }

let onStage = '';
function enter(name: string) {
  unpose();
  scene = body.dataset.scene = name;
  dock();
  if (!stage) return sketch();
  stage.showLabels = name !== 'hero';
  markNext();
  if (!narrow.matches) placeCup(false);
  // The page can open right here, before anything has been poured. The stage needs a cup, even behind the bean.
  if (!onStage) { onStage = current.drink.id; stage.show(current.drink); }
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
// The coffee's name beside the menu stops there and would slide over the cup, so it goes as soon as it stops.
watch('#menu-end', '0px 0px 110px 0px', (e) => body.classList.toggle('menu-ending', e.isIntersecting || e.boundingClientRect.top < 0));
watch('.end', '0px 0px -92% 0px', (e) => { body.classList.toggle('ending', e.isIntersecting); if (!narrow.matches) stage?.pause(e.isIntersecting); });

// ---------- the few coffees on the homepage. All of them are in scripts/menu.ts ----------
const rows = $$<HTMLButtonElement>('[data-drink]');
/** `open` pours it, and `slides` also brings up its sheet on phones. */
function choose(id: string, open = true, slides = open) {
  const again = id === current.drink.id && onStage === id;
  current = menu.find((m) => m.drink.id === id)!;
  const { drink } = current;
  describe(drink);
  $('.poured b').textContent = drink.name;
  $<HTMLAnchorElement>('.poured a').href = `/${id}/`;
  for (const row of rows) row.setAttribute('aria-pressed', String(row.dataset.drink === id));
  // The button makes today's coffee. Once it's in the cup, its place is taken by the recipe.
  $('#make-today').hidden = id === pick.id;
  $('#today-recipe').hidden = id !== pick.id;
  if (!open) return;
  fetchAhead(`/${id}/`);
  if (!narrow.matches) placeCup(false);
  if (narrow.matches && slides) { if (sheet.open) placeCup(false); else sheet.set(true); }
  if (stage) { onStage = id; if (again) stage.replay(); else stage.show(drink); if (scene === 'machine') stage.showRoast(); }
  else { root.style.setProperty('--stage', drink.background); root.style.setProperty('--ink', inkFor(drink.background)); sketch(); }
}
for (const row of rows) row.addEventListener('click', () => choose(row.dataset.drink!));

// On phones, the sheet with the tapped coffee. When it closes, the cup goes back once it has slid away.
const sheet = makeSheet((open) => { if (open) { enter('menu'); placeCup(true); } else setTimeout(update, 430); });
narrow.addEventListener('change', () => { unpose(); sheet.set(false); stage?.pause(false); update(); });

// ---------- roast ----------
for (const input of $$<HTMLInputElement>('[name=roast]')) input.addEventListener('change', () => {
  roast = roasts.find((r) => r.id === input.value)!;
  for (const about of $$('[data-roast]')) about.hidden = about.dataset.roast !== roast.id;
  if (scene === 'machine' && stage) { unpose(); stage.showRoast(roast); if (narrow.matches) void pose(); }
  $<HTMLAnchorElement>('#to-machine').href = `/machine/?roast=${roast.id}`;
});

// ---------- make your own ----------
const about = $('#part-about'), partButtons = $$<HTMLButtonElement>('[data-part]'), topButtons = $$<HTMLButtonElement>('[data-top]'), groupButtons = $$<HTMLButtonElement>('[data-group]'), cupInputs = $$<HTMLInputElement>('[name=cup]');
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
    $('b', b).textContent = shortOf(mix, id);
    $('small span', b).textContent = ml ? `${ml} ${unit}` : !usual ? 'Not usual' : usual.fits ? `Try ${usual.best} ${unit}` : limit(mix, id) ? `Fits ${limit(mix, id)} ${unit}` : 'No room';
  }
  for (const b of topButtons) {
    const on = !!mix.top?.includes(b.dataset.top!);
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('in', on);
    $('small span', b).textContent = on ? 'On top' : 'Tap to add';
  }
  // How many things from each kind are in the cup, because only one kind shows at a time.
  for (const b of groupButtons) {
    const n = $$('.in', $('#parts')).filter((p) => p.dataset.in === b.dataset.group).length, count = $('span', b);
    count.hidden = !n; count.textContent = String(n);
    b.setAttribute('aria-label', `${b.firstChild!.textContent}${n ? `, ${n} in the cup` : ''}`);
  }
  $('#mix-name').textContent = verdict(mix);
  $<HTMLButtonElement>('#undo').hidden = !history.length;
  $<HTMLButtonElement>('#empty').hidden = isEmpty(mix);
  showDose(say);
  if (scene === 'mix' && stage) { onStage = 'mix'; stage.mix(toDrink(mix)); placeCup(false); } else if (scene === 'mix') sketch();
  markNext();
}
const change = (next: Mix, say?: string) => { history.push(mix); setMix(next, say); };

/** The amount of one ingredient, what's usual, and what adding more would do. */
function showDose(say?: string) {
  $('#dose-set').hidden = !chosen;
  if (!chosen) { about.textContent = joined(say ?? START); return; }
  const id = chosen, part = partOf(id), ml = amountOf(mix, id), usual = suggest(mix, id), next = forecast(mix, id), units = (n: number) => `${n} ${part.unit}`;
  about.textContent = joined(say ?? warning(mix, id) ?? part.about);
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
for (const b of groupButtons) b.addEventListener('click', () => {
  for (const other of groupButtons) other.setAttribute('aria-pressed', String(other === b));
  for (const p of [...partButtons, ...topButtons]) p.hidden = p.dataset.in !== b.dataset.group;
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});
for (const b of topButtons) b.addEventListener('click', () => {
  chosen = undefined;
  if (!amount(mix)) return setMix(mix, 'Pour something first, so it has something to land on.');
  const id = b.dataset.top!, next = setTop(mix, id);
  change(next, next.top!.includes(id) ? toppings.find((t) => t.id === id)!.about : 'Taken off again.');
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
rememberPlace('beans-place', () => ({ id: current.drink.id }));
if (!opening) backToPlace('beans-place', (left) => { if (menu.some((m) => m.drink.id === left.id)) choose(String(left.id), false); });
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
  flat = (await import('./drawn')).drawn(host);
  reveal();
  addEventListener('resize', () => placeCup(true));
}
$('#again').addEventListener('click', () => {
  try { sessionStorage.removeItem('beans-opened'); } catch { /* private browsing */ }
  window.scrollTo({ top: 0, behavior: 'instant' });
  location.replace(location.pathname);
});
