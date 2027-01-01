// How the drink pages behave. One cup stays alive as you go from drink to drink.
import type { Drawn } from './drawn';
import { joined } from '../data/units';
import { drinks } from '../data/coffees/drinks';
import { vessels } from '../data/coffees/vessels';
import { menu } from '../data/coffees/menu';
import { amountIn, an, blend, change, changed, choose, differences, doses, limit, poured, said, sizeOf, small, strengthOf, tastes, tip, told, version, type Dose, type Mine, type Taste, type Tip } from '../data/tweak';
import { fromLink, linkFor, wordsFor } from '../data/share';
import { fitCup } from '../engine/view';
import { arrived, paced } from './arrive';
import type { Drink } from '../data/types';
import type { Tuner } from '../engine/cup/labels';
import type { Stage } from '../engine/cup/stage';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const narrow = matchMedia('(max-width: 899px)');
let stage: Stage | undefined, flat: Drawn | undefined, loading: Promise<void> | undefined, cups = 1, watchers: IntersectionObserver[] = [];

const here = () => drinks.find((d) => d.id === document.querySelector<HTMLElement>('main')?.dataset.drink);

/** On the right on wide screens, and in its own space under the name on phones. */
function place() {
  const host = $('#stage'), box = host.getBoundingClientRect();
  if (!narrow.matches) {
    const size = Math.min(box.width * 0.41, (box.height - 64) * 0.88, 760);
    if (stage) stage.labelTop = 90;
    // Lower in a short window, so a tall glass still fits under the menu.
    // The amounts and their buttons need about 230 px to the right of the cup.
    const x = Math.min(box.width * 0.775, box.width - 232 - size * 0.215);
    host.style.setProperty('--cup-x', `${x.toFixed()}px`);
    return (stage ?? flat)?.place(x, box.height * 0.7 + Math.max(0, 640 - box.height) * 0.27, size, true);
  }
  if (stage) stage.labelTop = 134;
  const slot = $('.slot'), r = slot.getBoundingClientRect(), drink = here(), saucer = !!drink && vessels[drink.vessel].saucer;
  // A saucer needs more room, or its beans fall off the edge of the screen.
  const wide = Math.min(r.width * 0.97, r.height * 1.1, 520) * (saucer ? 0.87 : 1), { y, size } = fitCup(vessels[drink?.vessel ?? 'mug'], r.top + 26, r.bottom, wide, 0.2, r.height * 0.2);
  (stage ?? flat)?.place(r.left + r.width * (saucer ? 0.45 : 0.42) - box.left, y - box.top, size, true);
}

async function load() {
  const host = $('#stage');
  try {
    await arrived();
    const module = await import('../engine/cup/stage');
    stage = await module.Stage.gently(host, paced());
    stage.onResize = place;
    if (import.meta.env.DEV) Object.assign(window, { stage });
  } catch (error) {
    console.error(error);
    flat = (await import('./drawn')).drawn(host);
    addEventListener('resize', place);
  }
}

function showCups() {
  for (const input of $$<HTMLInputElement>('[name=cups]')) input.checked = +input.value === cups;
  showAmounts();
  for (const el of $$('[data-one]')) el.hidden = cups > 1;
  for (const el of $$('[data-two]')) el.hidden = cups === 1;
}
const press = (on?: HTMLElement) => { for (const b of $$('[data-fill]')) b.setAttribute('aria-pressed', String(b === on)); };

// ---------- your own amounts ----------
/** The visitor's amounts for the coffee on screen. They go back to the recipe's on the next page. */
let mine: Mine = {};
/** What to pour from the start. The same object until an amount changes, so the stage knows it's the same drink. */
let cup: Drink | undefined;
/** Every amount in the recipe, for these amounts and this many cups. Ones that aren't the recipe's own are marked. */
function showAmounts() {
  const drink = here();
  if (!drink) return;
  for (const el of $$('[data-amount]')) {
    const { amount, rule } = el.dataset, times = el.dataset.per === undefined ? 1 : cups, text = told(drink, mine, amount!, rule, times);
    el.textContent = text;
    el.classList.toggle('yours', text !== told(drink, {}, amount!, rule, times));
  }
}
const FEEL = ['', 'Mild', 'Medium', 'Strong'];
function amounts(drink: Drink) {
  // A shared link opens with that person's amounts. A plain one starts with the recipe's.
  const shared = fromLink(drink, location.search);
  mine = shared.mine;
  cup = changed(drink, mine) ? poured(drink, mine) : drink;
  if (location.search) cups = shared.cups;
  const list = doses(drink), buttons = tastes(drink).map((t) => ({ t, b: $(`[data-taste=${t.id}]`) })), { strength } = menu.find((m) => m.drink === drink)!;
  const find = (key: string) => list.find((d) => d.key === key)!;
  const next = (d: Dose, by: number) => d.values[d.values.indexOf(amountIn(d, mine)) + by];
  const can = (d: Dose, by: number) => { const v = next(d, by); return v !== undefined && (by < 0 || v <= limit(drink, mine, d)); };
  const [less, more] = $$('#tune button');
  let chosen: Taste[] = shared.chosen;
  /** The tastes that are still true. Changing an amount by hand makes it your own version instead, unless it's changed back. */
  const lit = () => { const own = blend(drink, chosen) ?? {}; return mine.g === own.g && list.every((d) => amountIn(d, mine) === amountIn(d, own)) ? chosen : []; };
  const tuner = {
    picked: (list.find((d) => /milk$/i.test(d.name)) ?? list[0]).key,
    get wide() { return !narrow.matches; },
    // The last coffee's amounts can still be on screen for a moment after going to another page.
    can: (key: string, by: 1 | -1) => !!find(key) && can(find(key), by),
    pick(key: string) { if (find(key)) tuner.picked = key; show(); },
    step(key: string, by: 1 | -1) {
      const d = find(key);
      if (!d) return;
      const ok = can(d, by);
      tuner.picked = key;
      if (ok) set(change(drink, mine, d, next(d, by)));
      say(tip(drink, mine, d, ok ? 0 : by));
    },
  };
  const show = () => {
    const own = changed(drink, mine), d = find(tuner.picked), now = strengthOf(drink, mine, strength);
    const on = lit();
    for (const { t, b } of buttons) b.setAttribute('aria-pressed', String(on.includes(t)));
    $('#tune b').textContent = `${amountIn(d, mine)} ${d.unit}`;
    $('#tune p span').textContent = d.name;
    less.setAttribute('aria-label', `Less ${small(d.name)}`); more.setAttribute('aria-label', `More ${small(d.name)}`);
    less.setAttribute('aria-disabled', String(!can(d, -1))); more.setAttribute('aria-disabled', String(!can(d, 1)));
    $('#size').textContent = `${sizeOf(drink, mine)} ml`;
    $('#strength span').textContent = FEEL[now];
    $$('#strength i').forEach((bean, i) => bean.classList.toggle('on', i < now));
    $('#default').setAttribute('aria-pressed', String(!own));
    $('#mine').hidden = !own;
    const how = mine.g ? `${Math.abs(mine.g - 100)}% ${mine.g > 100 ? 'more' : 'less'} ground coffee` : '', what = [how, differences(drink, mine)].filter(Boolean).join(', ');
    $('#mine span').textContent = what && what[0].toUpperCase() + what.slice(1);
    showAmounts();
    stage?.refresh();
  };
  const set = (to: Mine) => {
    mine = to.g === 100 ? (({ g, ...rest }) => rest)(to) : to;
    cup = changed(drink, mine) ? poured(drink, mine) : drink;
    // The address was for the shared amounts, and these are different ones.
    if (location.search) history.replaceState(history.state, '', location.pathname);
    press();
    show();
    stage?.mix(version(drink, mine), version(drink, {}));
    flat?.show(cup);
  };
  const say = ({ title, text, to }: Tip) => {
    $('#tip b').textContent = title;
    $('#tip span').textContent = `${joined(text)}${to ? `${text ? ' ' : ''}Now it’s closer to` : ''}`;
    const link = $<HTMLAnchorElement>('#tip a');
    link.hidden = !to;
    if (to) { link.href = `/${to.id}/`; link.textContent = an(to); }
  };
  for (const { t, b } of buttons) b.addEventListener('click', () => {
    // Always from the recipe, never on top of what was there before.
    const next = choose(drink, lit(), t);
    chosen = next.chosen;
    set(blend(drink, chosen) ?? {});
    say(said(drink, mine, chosen, next.left));
  });
  less.addEventListener('click', () => tuner.step(tuner.picked, -1));
  more.addEventListener('click', () => tuner.step(tuner.picked, 1));
  const back = () => { chosen = []; if (changed(drink, mine)) set({}); say(said(drink, mine, chosen)); };
  $('#default').addEventListener('click', back);
  // This button is about to go, so the keyboard moves somewhere useful.
  $('#back').addEventListener('click', () => { $('[name=cups]:checked').focus({ preventScroll: true }); back(); });
  tune = tuner;
  show();
  if (changed(drink, mine)) say(chosen.length ? said(drink, mine, chosen) : { title: 'A shared version.', text: $('#mine span').textContent + '.' });

  const button = $<HTMLButtonElement>('#share');
  let timer = 0;
  /** Says it on the button itself for a moment, where the eye already is. */
  const tell = (text: string) => {
    button.classList.add('done');
    $('#share span').textContent = text;
    clearTimeout(timer);
    timer = window.setTimeout(() => { button.classList.remove('done'); $('#share span').textContent = 'Share'; }, 2400);
  };
  button.addEventListener('click', async () => {
    const link = linkFor(drink, mine, lit(), cups), url = new URL(location.pathname + link, location.origin).href;
    // Phones have a proper share sheet. On a computer, copying the link is quicker.
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: `${drink.name} · Pour Beans`, text: wordsFor(drink, mine, lit()), url }); return; } catch (error) { if ((error as Error).name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); tell('Link copied'); } catch {
      // Copying isn't allowed here, so the link goes in the address bar instead.
      history.replaceState(history.state, '', location.pathname + link);
      say({ title: 'Copy the address.', text: 'This browser won’t copy it for you, so the link is in the bar at the top.' });
    }
  });
}
let tune: Tuner | undefined;

function watch(selector: string, rootMargin: string, change: (e: IntersectionObserverEntry) => void) {
  const watcher = new IntersectionObserver((entries) => change(entries[entries.length - 1]), { rootMargin });
  watcher.observe($(selector));
  watchers.push(watcher);
}

document.addEventListener('astro:page-load', async () => {
  const drink = here();
  if (!drink) return;
  for (const w of watchers) w.disconnect();
  watchers = [];
  amounts(drink);
  showCups();
  press();
  for (const input of $$<HTMLInputElement>('[name=cups]')) input.addEventListener('change', () => { cups = +input.value; showCups(); });
  $('#again').addEventListener('click', () => { press(); if (cup) stage?.show(cup); });
  for (const b of $$('[data-fill]')) b.addEventListener('click', () => { press(b); stage?.pourTo(+b.dataset.fill!, cup); });
  watch('#very-top', '0px', (e) => document.body.classList.toggle('scrolled', !e.isIntersecting));
  watch('.end', '0px 0px -92% 0px', (e) => { document.body.classList.toggle('ending', e.isIntersecting); if (!narrow.matches) stage?.pause(e.isIntersecting); });

  await (loading ??= load());
  if (here() !== drink) return;
  if (flat) {
    // A drawing can't be poured.
    for (const b of $$('#again, .hint')) b.hidden = true;
    for (const b of $$<HTMLButtonElement>('[data-fill]')) b.disabled = true;
    place();
    return flat.show(cup ?? drink);
  }
  if (!stage) return;
  stage.pause(false);
  if (tune) stage.tuner = tune;
  place();
  stage.show(cup ?? drink);
  $('#stage').classList.remove('waiting');
});
narrow.addEventListener('change', () => stage?.pause(false));
