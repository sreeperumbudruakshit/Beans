// How the coffee machine page behaves. The brewing itself is worked out in engine/machine/brew.ts.
import { joined } from '../data/units';
import { drinks } from '../data/coffees/drinks';
import type { DrinkShot } from '../data/coffees/shots';
import { ages, brewSteps, roasts } from '../data/words';
import { aim, cremaShade, DOSES, HEAT, judge, LIMITS, percent, Shot, sizeOf, start, type Age, type Recipe, type Result, type Roast } from '../engine/machine/brew';
import type { Brewer, Station } from '../engine/machine/brewer';
import { px, py } from '../engine/machine/chart';
import type { Stage } from '../engine/cup/stage';
import { arrived, paced } from './arrive';
import { inkFor } from '../engine/view';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string, inside: ParentNode = document) => [...inside.querySelectorAll<T>(selector)];
const root = document.documentElement, body = document.body, host = $('#stage'), panel = $('#panel');
const narrow = matchMedia('(max-width: 559px), (max-width: 899px) and (min-height: 501px)');

const query = new URLSearchParams(location.search), asked = query.get('roast') as Roast | null;
/** The drink someone came from. The machine then opens set up for it, ready to pull. */
const drink = (JSON.parse($('#drink-shots').textContent!) as DrinkShot[]).find((d) => d.id === query.get('drink')), drinkName = drink?.name.toLowerCase() ?? '';
/** Someone came from Brewmate, so the machine opens set like the shot they really made. */
const mate = !drink && query.get('from') === 'brewmate', first: Roast = asked && Object.hasOwn(HEAT, asked) ? asked : 'medium';
const number = (name: string, [lo, hi]: readonly [number, number, number], other: number) => { const x = Number(query.get(name) || NaN); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : other; };
function theirs(): Recipe {
  const basket = number('dose', [5, 21, 0.5], 18) <= 10 ? 7 : 18;
  return { ...start(first, basket), dose: number('dose', DOSES[basket].range, basket), grind: Math.round(number('grind', LIMITS.grind, 6)) };
}
let recipe: Recipe = drink ? start(drink.roast, drink.basket) : mate ? theirs() : start(first);
const size = sizeOf(recipe), doses = DOSES[recipe.basket];
let step: Station = 'beans', furthest = 0, goal = aim(recipe), shot: Shot | undefined, tasted = false;
const past: (Result & { n: number })[] = [];
let stage: Stage | undefined, brewer: Brewer | undefined;

const roastOf = () => roasts.find((r) => r.id === recipe.roast)!;
const espresso = () => ({ ...drinks[0], background: roastOf().background, custom: true });

// ---------- choices ----------
const grindWord = (g: number) => (g <= 2 ? 'Very coarse. The water rushes straight through.' : g <= 4 ? 'A little coarse. Water passes quickly, so the shot can taste sour and thin.' : g <= 7 ? 'Right for espresso: fine enough to slow the water down.' : g === 8 ? 'Very fine. Water has to work hard to get through.' : 'Almost powder. It may only drip, and taste bitter.');
const say: Record<string, () => string> = {
  roast: () => { const r = roastOf(); return `${r.about} ${r.taste}`; },
  age: () => ages.find((a) => a.id === recipe.age)!.about,
  grind: () => grindWord(recipe.grind),
  dose: () => (recipe.dose < doses.good[0] ? 'Less than this basket is made for. Water gets through easily, so the shot is weaker.' : recipe.dose > doses.good[1] ? 'More than this basket is made for. It packs tightly and slows the water.' : `This basket is made for about ${recipe.basket} g.`),
  pressure: () => (recipe.pressure < 6 ? 'Gentle. Water moves slowly and makes little crema.' : recipe.pressure <= 10 ? 'The usual range. Many home machines are fixed here.' : 'Pushing harder barely speeds it up, because the coffee gets squeezed tighter.'),
  heat: () => { const best = HEAT[recipe.roast], name = roastOf().name.toLowerCase(); return Math.abs(recipe.heat - best) <= 1 ? `A good match for a ${name} roast.` : recipe.heat < best ? `Cool for a ${name} roast. It takes less out of the coffee.` : `Hot for a ${name} roast. It takes more out, and can turn bitter.`; },
};
const show: Record<string, () => string> = { grind: () => `${recipe.grind}`, dose: () => `${recipe.dose} g`, pressure: () => `${recipe.pressure} bar`, heat: () => `${recipe.heat} °C` };
const units: Record<string, string> = { grind: 'of 10', dose: 'grams', pressure: 'bar', heat: 'degrees' };

function refresh() {
  for (const input of $$<HTMLInputElement>('[data-set]')) {
    const value = recipe[input.dataset.set as keyof Recipe];
    if (input.type === 'radio') input.checked = input.dataset.set === 'tilt' ? (+input.value > 0) === recipe.tilt > 0 : input.value === value;
    else { input.value = String(value); input.setAttribute('aria-valuetext', `${value} ${units[input.dataset.set!]}`); }
  }
  for (const out of $$('[data-out]')) out.textContent = show[out.dataset.out!]();
  for (const note of $$('[data-note]')) { const text = joined(say[note.dataset.note!]()); if (note.textContent !== text) note.textContent = text; }
  const r = roastOf();
  brewer?.set(recipe, r.color, r.oil);
  if (stage) stage.setBackground(r.background);
  else { root.style.setProperty('--stage', r.background); root.style.setProperty('--ink', inkFor(r.background)); }
  $('#grind-now').textContent = `Grind ${recipe.dose} g`;
  drawLens();
}
for (const input of $$<HTMLInputElement>('[data-set]')) input.addEventListener('input', () => {
  const key = input.dataset.set!;
  if (key === 'roast') {
    // Water that suited the old roast follows to the new one.
    const matched = recipe.heat === HEAT[recipe.roast];
    recipe = { ...recipe, roast: input.value as Roast };
    if (matched) recipe.heat = HEAT[recipe.roast];
  } else if (key === 'age') recipe = { ...recipe, age: input.value as Age };
  else recipe = { ...recipe, [key]: +input.value };
  if (key === 'dose') goal = aim(recipe);
  refresh();
});

/** The grounds up close, as if through a magnifying glass. */
const lens = $<HTMLCanvasElement>('#lens');
function drawLens() {
  const c = lens.getContext('2d')!, S = lens.width, fine = (recipe.grind - LIMITS.grind[0]) / (LIMITS.grind[1] - LIMITS.grind[0]);
  const size = 25 * (1 - fine) ** 1.25 + 4.2, gap = size * 1.32, [r, g, b] = [1, 3, 5].map((i) => parseInt(roastOf().color.slice(i, i + 2), 16));
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shade = (k: number) => `rgb(${r * k},${g * k},${b * k})`;
  c.fillStyle = shade(0.42);
  c.fillRect(0, 0, S, S);
  for (let layer = 0; layer < 2; layer++) for (let y = -gap; y < S + gap; y += gap) for (let x = -gap; x < S + gap; x += gap) {
    const cx = x + (random() - 0.5) * gap * 1.1 + (layer * gap) / 2, cy = y + (random() - 0.5) * gap * 1.1 + (layer * gap) / 2, big = size * (0.55 + random() * 0.6), turn = random() * 6.3, light = 0.72 + random() * 0.55 + layer * 0.16;
    const corners = Array.from({ length: 6 }, (_, i) => { const a = turn + (i / 6) * 6.283, far = big * (0.72 + random() * 0.4); return [cx + Math.cos(a) * far, cy + Math.sin(a) * far * 0.86]; });
    c.fillStyle = shade(0.3);
    c.beginPath(); corners.forEach(([px, py]) => c.lineTo(px + big * 0.16, py + big * 0.2)); c.fill();
    c.fillStyle = shade(light);
    c.beginPath(); corners.forEach(([px, py]) => c.lineTo(px, py)); c.fill();
    // One lit side per grain
    c.fillStyle = `rgba(255,226,190,${0.1 + random() * 0.12})`;
    c.beginPath(); c.moveTo(cx, cy); corners.slice(2, 5).forEach(([px, py]) => c.lineTo(px, py)); c.fill();
  }
}

// ---------- moving between steps ----------
const order = brewSteps.map((s) => s.id) as Station[];
function go(next: Station, focus = true) {
  if (brewer?.running) return;
  const from = step;
  step = next;
  body.dataset.step = next;
  for (const section of $$('[data-panel]')) section.hidden = section.dataset.panel !== next;
  if (next === 'beans' && from === 'result') furthest = 0;
  furthest = Math.max(furthest, order.indexOf(next));
  if (next === 'all') furthest = Math.max(furthest, order.indexOf('settings'));
  order.forEach((id, i) => {
    const button = $<HTMLButtonElement>(`.steps [data-go=${id}]`);
    if (id === next) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    button.disabled = i > furthest || (id === 'result' && !tasted);
  });
  // Coffee that has been used is thrown away before anything new is made.
  if (tasted && next !== 'result' && next !== 'pull') emptyCup();
  if (next === 'tamp') { recipe.tilt = 0; tampStage = 'heap'; showTamp(); }
  if (next === 'pull') readyToPull();
  if (next === 'all') listShots();
  brewer?.go(next);
  if (next === 'pull' && from === 'result') { emptyCup(); brewer?.refresh(); }
  if (narrow.matches) scrollTo({ top: 0, behavior: 'instant' });
  refresh();
  if (focus) { const title = $(`[data-panel=${next}] h2`); title.tabIndex = -1; title.focus({ preventScroll: true }); }
  frame();
}
for (const b of $$('[data-go]')) b.addEventListener('click', () => go(b.dataset.go as Station));

function emptyCup() {
  if (!shot) return;
  shot = undefined;
  tasted = false;
  brewer?.clear();
  stage?.show(espresso());
}

// ---------- weighing and pressing ----------
const grindNow = $<HTMLButtonElement>('#grind-now');
let weighing = false;
grindNow.addEventListener('click', () => {
  if (!brewer) return go('tamp');
  weighing = true;
  grindNow.disabled = true;
  brewer.grind(recipe.dose);
});

let tampStage: 'heap' | 'flat' | 'pressing' = 'heap', wait = 0;
const tampNow = $<HTMLButtonElement>('#tamp-now');
function showTamp() {
  $('#tamp-lead').textContent = { heap: 'The coffee is in a heap. Level it first, so there are no gaps.', flat: 'Now press when the bubble is between the lines.', pressing: recipe.tilt > 0.3 ? 'A little tilted. Let’s see what that does to the shot.' : 'Flat and even.' }[tampStage];
  tampNow.textContent = tampStage === 'heap' ? 'Level it' : 'Press';
  tampNow.disabled = tampStage === 'pressing';
  $('#bubble').classList.toggle('off', tampStage !== 'flat');
}
tampNow.addEventListener('click', () => {
  if (tampStage === 'heap') { brewer?.level(); tampStage = 'flat'; }
  else { recipe = { ...recipe, tilt: brewer?.press() ?? 0 }; tampStage = 'pressing'; wait = performance.now(); refresh(); if (!brewer) go('settings'); }
  showTamp();
});

// ---------- the shot ----------
const shotButton = $<HTMLButtonElement>('#shot'), faster = $('#faster'), saying = $('#saying');
/** Grams at the end of the bar. */
const FULL = 60 * size;
function readyToPull() {
  shotButton.textContent = 'Start';
  shotButton.disabled = !brewer;
  faster.hidden = true;
  $('#pull-back').hidden = false;
  saying.textContent = mate && !past.length ? 'This is set close to your own shot. Start, then stop it yourself.' : drink && !past.length ? `Everything is set for ${/^[aeiou]/.test(drinkName) ? 'an' : 'a'} ${drinkName}. Start, then stop it yourself.` : 'The cup is ready. Start, then stop it yourself.';
  $('#goal').style.left = `${(goal / FULL) * 100}%`;
  const grams = Math.round(goal);
  $('#goal-note').textContent = joined(recipe.basket === 7 ? `Aim for about ${grams} g, which is about ${grams} ml.` : `Aim for about ${grams} g, double the coffee.`);
  $('#set-now').textContent = joined(`${roastOf().name} roast, ${recipe.dose} g, grind ${recipe.grind}, ${recipe.heat} °C, ${recipe.pressure} bar.`);
  counters(0, 0);
}
function counters(seconds: number, grams: number) {
  $('#time').textContent = seconds.toFixed(1);
  $('#grams').textContent = grams.toFixed(1);
  $('#fill').style.setProperty('--done', String(Math.min(1, grams / FULL)));
}
shotButton.addEventListener('click', () => {
  if (!brewer) return;
  if (brewer.running) return brewer.stop();
  if (brewer.isMoving) return;
  shot = new Shot({ ...recipe });
  brewer.start(shot);
  shotButton.textContent = 'Stop';
  $('#pull-back').hidden = true;
  faster.hidden = false;
});
faster.addEventListener('click', () => {
  const on = faster.getAttribute('aria-pressed') !== 'true';
  faster.setAttribute('aria-pressed', String(on));
  faster.textContent = on ? 'Normal speed' : 'Twice as fast';
  if (brewer) brewer.rate = on ? 2 : 1;
});

function comment(b: Brewer, s: Shot) {
  // Judged on the double's scale, so a single shot gets the same words at the same moments.
  const grams = b.now.grams / size, flow = b.now.flow / size, { rich } = b.now, target = goal / size;
  if (b.clock < s.firstDrop) return b.clock > 12 ? 'Still nothing. The coffee is packed very tightly.' : 'Water is soaking into the coffee. We speed up this part.';
  if (grams > target + 8) return 'Pale and thin. Only water and bitterness are left.';
  if (grams > target - 3) return `That’s about ${Math.round(goal)} g. Stop now.`;
  if (grams < 3) return 'First drops, dark and syrupy.';
  if (s.recipe.tilt > 0.3 && grams < 16) return 'See how one side runs faster? That’s the tilted press.';
  if (flow > 3) return 'It’s gushing. The water found it too easy.';
  if (flow < 0.6 && b.clock > 18) return 'Only dripping. The water can barely get through.';
  return rich > 0.62 ? 'Thick and dark. The sharp flavours come first.' : rich > 0.38 ? 'Turning caramel. This is the sweet part.' : 'Getting lighter. Most of the flavour is out.';
}

let shownAt = 0;
function tick() {
  const b = brewer!;
  if (weighing && !b.isGrinding && !b.isMoving) { weighing = false; grindNow.disabled = false; if (step === 'dose') go('tamp'); }
  if (step === 'tamp') {
    $('#bubble').style.setProperty('--at', `${(tampStage === 'flat' ? b.tilted * 78 * b.side : 0).toFixed(1)}px`);
    if (tampStage === 'pressing' && b.pressed && performance.now() - wait > 1500) go('settings');
  }
  if (step === 'pull') {
    if (!shot) { shotButton.disabled = b.isMoving; return; }
    const seconds = Math.min(b.clock, b.stopAt);
    const now = performance.now();
    if (now - shownAt > 70) { shownAt = now; counters(seconds, b.now.grams); }
    if (b.running) { const text = joined(comment(b, shot)); if (saying.textContent !== text) saying.textContent = text; }
    else {
      shotButton.disabled = true;
      if (b.clock > b.stopAt + 1.6 * b.rate) finish(judge(shot, b.stopAt));
    }
  }
}

// ---------- tasting ----------
const cremaWord = (r: Recipe) => { const s = cremaShade(r); return s < 0.3 ? 'Pale' : s < 0.68 ? 'Hazelnut' : 'Dark'; };
let next: Result['change'];
function finish(result: Result) {
  tasted = true;
  past.push({ ...result, n: past.length + 1 });
  go('result', false);
  $('#verdict').textContent = result.title;
  $('#story').textContent = result.story;
  const numbers: [string, string][] = [['Time', `${result.seconds.toFixed(0)} s`], ['Coffee used', `${result.recipe.dose} g`], ['In the cup', `${result.grams.toFixed(0)} g`], ['Taken out', `${percent(result.taken)}%`], ['Crema', cremaWord(result.recipe)]];
  $('#numbers').replaceChildren(...numbers.map(([name, value]) => { const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = name; dd.textContent = value; if (name === 'Crema' && brewer) { const dot = document.createElement('i'); dot.style.background = brewer.cremaColor; dd.prepend(dot); } row.append(dt, dd); return row; }));
  $('#dots').innerHTML = past.slice(-3).map((p, i, all) => `<circle class="${i < all.length - 1 ? 'was' : ''}" cx="${px(p.taken).toFixed(1)}" cy="${py(p.strength).toFixed(1)}" r="${i < all.length - 1 ? 6 : 9}"/>`).join('');
  next = result.change;
  $('#change-say').textContent = joined(next?.say ?? '') || 'Nothing to fix. Enjoy it!';
  $('#change-why').textContent = joined(next?.why ?? '') || (drink ? `It’s ready for your ${drinkName}. The recipe has the next step.` : 'Try a different roast, or change one thing to see what it does.');
  $('#again').textContent = next ? 'Try it' : 'Pull another';
  $('#verdict').focus({ preventScroll: true });
}
$('#again').addEventListener('click', () => {
  if (next?.key === 'stop') goal = next.to;
  else if (next) { recipe = { ...recipe, [next.key]: next.to }; goal = aim(recipe); }
  go('pull');
  if (next) saying.textContent = next.key === 'stop' ? `Same again. ${next.say}.` : next.key === 'tilt' ? 'New coffee, pressed flat this time.' : `New coffee. ${{ grind: `Grind is now ${recipe.grind}`, dose: `${recipe.dose} g this time`, pressure: `Pressure is ${recipe.pressure} bar`, heat: `Water is ${recipe.heat} °C` }[next.key]}.`;
});
$('#pull-all').addEventListener('click', () => go('pull'));
function listShots() {
  $('#past').hidden = !past.length;
  $('#shots').replaceChildren(...past.slice(-3).reverse().map((p) => {
    const li = document.createElement('li'), what = document.createElement('b'), how = document.createElement('span');
    what.textContent = p.title;
    how.textContent = `Grind ${p.recipe.grind}, ${p.seconds.toFixed(0)} s, ${p.grams.toFixed(0)} g`;
    li.append(what, how);
    return li;
  }));
}

// ---------- the picture ----------
/** Centres the machine in the space the controls leave free. */
function frame(snap = false) {
  if (!stage) return;
  const box = host.getBoundingClientRect(), bar = $('header').offsetHeight;
  const left = narrow.matches ? 0 : panel.getBoundingClientRect().right + 10, width = box.width - left, top = bar + (narrow.matches ? 14 : 0), height = box.height - top - (narrow.matches ? 26 : 20);
  stage.place(left + width / 2, top + height / 2, Math.min(width * 0.98, height * 1.06), snap);
  brewer?.spread(!narrow.matches && box.height > 500);
}

for (const input of $$<HTMLInputElement>('[data-set=dose]')) {
  const [min, max, by] = doses.range, at = (x: number) => String(((x - min) / (max - min)) * 100);
  Object.assign(input, { min: String(min), max: String(max), step: String(by) });
  input.style.setProperty('--from', at(doses.good[0]));
  input.style.setProperty('--to', at(doses.good[1]));
}
if (drink || mate) {
  const back = $<HTMLAnchorElement>('#to-drink'), change = $('#pull-back');
  back.href = drink ? `/${drink.id}/` : '/brewmate/#espresso';
  back.textContent = `Back to ${drink ? drinkName : 'Brewmate'}`;
  change.dataset.go = 'all';
  change.textContent = 'Change the settings';
  back.hidden = $('#set-now').hidden = false;
  body.classList.add('for-drink');
}
refresh();
go(drink || mate ? 'pull' : 'beans', false);
root.classList.remove('opening');
try {
  await arrived();
  const [{ Stage }, { Brewer }] = await Promise.all([import('../engine/cup/stage'), import('../engine/machine/brewer')]);
  const built = await Stage.gently(host, paced());
  brewer = await built.mount((make) => new Brewer(make), paced());
  stage = built;
  brewer.onTick = tick;
  stage.onResize = () => frame(true);
  refresh();
  stage.show(espresso());
  brewer.go(step);
  frame(true);
  brewer.settle();
  if (import.meta.env.DEV) Object.assign(window, { stage, brewer });
  requestAnimationFrame(() => host.classList.remove('waiting'));
} catch (error) {
  console.error(error);
  host.insertAdjacentHTML('beforeend', '<p class="no-3d">This browser could not start 3D graphics.</p>');
}
