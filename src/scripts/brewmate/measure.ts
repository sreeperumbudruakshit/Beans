// How much coffee and water for any number of cups.
import { joined } from '../../data/units';
import { drinks } from '../../data/coffees/drinks';
import { amounts, BASKETS, espressos, methods, MOST_CUPS, pot, pots, SHOTS, strengths, volume } from '../../data/brewmate/measure';
import { $, fill, html, plural, said, show, showGear, smallCup, type Mode } from './shared';

let method = methods[0], cups = 2, size = 1, strength = 1, potCups = 3, basket = 1, shot = 1, came = '', page: HTMLElement | undefined;
const chips = (kind: string, name: string, list: [string, string][]) => `<div class="chips" role="group" aria-label="${name}">${list.map(([id, label]) => `<button type="button" data-${kind}="${id}">${label}</button>`).join('')}</div>`;

/** The choices for this way of brewing. */
function controls() {
  const moka = method.id === 'moka-pot', machine = method.id === 'espresso';
  $('.set', page!).innerHTML = joined(moka ? `<h3 class="shelf-name">Pot size</h3>${chips('pot', 'Pot size', pots.map((p) => [String(p.cups), `${p.cups} cup${p.cups > 1 ? 's' : ''}`]))}<p class="note">Moka pot “cups” are small ones, about 45 ml each.</p>`
    : `<h3 class="shelf-name">How many?</h3><p class="step"><button type="button" class="nudge" data-by="-1" aria-label="One less">−</button><output></output><button type="button" class="nudge" data-by="1" aria-label="One more">+</button></p>
      ${method.sizes.length > 1 ? `<h3 class="shelf-name">How big?</h3>${chips('size', 'Size', method.sizes.map((s, i) => [String(i), `${s.name}, ${s.ml} ml`]))}` : ''}
      ${machine ? `<h3 class="shelf-name">Which basket?</h3>${chips('basket', 'Basket', BASKETS.map((b, i) => [String(i), `${b.name}, ${b.coffee} g`]))}
      <h3 class="shelf-name">How long?</h3>${chips('shot', 'Length', SHOTS.map((s, i) => [String(i), s.name]))}<p class="note">A ristretto is stopped early, and a lungo runs longer.</p>` : `<h3 class="shelf-name">How strong?</h3>${chips('strength', 'Strength', strengths(method).map((s, i) => [String(i), s.name]))}`}`);
}
function draw() {
  const moka = method.id === 'moka-pot', machine = method.id === 'espresso', instant = method.id === 'instant', cup = method.sizes[Math.min(size, method.sizes.length - 1)], pull = SHOTS[shot];
  const a = moka ? pot(potCups) : machine ? espressos(cups, basket, shot) : amounts(method, cups, cup.ml, strengths(method)[strength].by), made = machine ? pull.name.toLowerCase() : 'water', poured = (n: number) => (machine ? `${n} g` : volume(n));
  const on = { method: method.id, size: String(size), strength: String(strength), pot: String(potCups), basket: String(basket), shot: String(shot) };
  for (const [kind, id] of Object.entries(on)) for (const b of page!.querySelectorAll<HTMLElement>(`[data-${kind}]`)) b.setAttribute('aria-pressed', String(b.dataset[kind] === id));
  const count = page!.querySelector('.step output');
  if (count) { count.textContent = `${cups} ${method.cup[cups === 1 ? 0 : 1]}`; for (const b of page!.querySelectorAll<HTMLButtonElement>('.nudge')) b.disabled = b.dataset.by === '-1' ? cups === 1 : cups === MOST_CUPS; }
  $('.advice', page!).innerHTML = joined(`<p class="label">${method.name}, ${moka ? `${potCups} cup${potCups > 1 ? 's' : ''}` : machine ? `${cups} × ${BASKETS[basket].name.toLowerCase()} ${made}` : `${cups} × ${cup.ml} ml`}</p>
    <h2 id="card" class="grams">${a.coffee} g <span>coffee</span><br>${poured(a.water)} <span>${machine ? `${made} in the cup${cups > 1 ? 's' : ''}` : 'water'}</span></h2>
    <p class="why">No scale? That’s about ${a.spoons} of ${instant ? 'instant' : 'ground'} coffee.</p>
    ${a.goes > 1 ? `<p><b>Make it in ${plural(a.goes, 'go', 'goes')}.</b> Each one takes ${a.each.coffee} g of coffee and ${machine ? `gives ${a.each.water} g of ${made}` : `${volume(a.each.water)} of water`}.</p>` : ''}
    <div class="spot"></div>
    <dl><div><dt>Grind</dt><dd>${machine ? pull.grind : method.grind}</dd></div><div><dt>Water</dt><dd>${method.heat}</dd></div><div><dt>Time</dt><dd>${machine ? pull.time : method.time(a.each.water)}</dd></div></dl>
    <p>${method.tip}</p>
    <p class="actions">${instant ? '<a class="button" href="#problems/instant-bitter">Make it taste better</a>' : `<a class="button" href="/${machine ? pull.id : method.id}/">See every step</a>`}</p>`);
  $('.live', page!).textContent = `${a.coffee} grams of coffee and ${poured(a.water)} of ${made}`;
}
function picture() {
  if (method.id === 'moka-pot') return showGear('moka', ['funnel'], 'The coffee goes in the filled part.');
  // Instant has no page of its own. It looks like any other mug of black coffee.
  const icon = smallCup(drinks.find((d) => d.id === (method.id === 'instant' ? 'drip' : method.id === 'espresso' ? SHOTS[shot].id : method.id))!);
  show('many', icon.repeat(cups));
}
/** The picture sits inside the card on a phone, so it steps out while the card is written again. */
function update() { $('#picture-home').append($('#picture')); draw(); picture(); fill(page!); }

function build() {
  page = html(`<div class="amounts"><h3 class="shelf-name">What are you brewing with?</h3>${chips('method', 'Brewing with', methods.map((m) => [m.id, m.name]))}<div class="set"></div><p class="hidden live" role="status"></p><section class="advice" aria-label="Your amounts"></section></div>`);
  page.prepend(said('How much are you making?'));
  page.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const d = b.dataset;
    if (d.method) { method = methods.find((m) => m.id === d.method)!; controls(); }
    else if (d.size) size = +d.size;
    else if (d.strength) strength = +d.strength;
    else if (d.pot) potCups = +d.pot;
    else if (d.basket) basket = +d.basket;
    else if (d.shot) shot = +d.shot;
    else cups = Math.min(MOST_CUPS, Math.max(1, cups + +d.by!));
    update();
    // Being drawn again takes the focus away.
    b.isConnected && b.focus({ preventScroll: true });
  });
  controls();
}
export const measure: Mode = { id: 'measure', open(rest) {
  // #measure/french-press/4 comes from Brewmate's first page.
  const [way, many] = rest.split('/'), asked = rest !== came && methods.find((m) => m.id === way);
  came = rest;
  if (asked) { method = asked; if (+many >= 1) cups = Math.min(MOST_CUPS, Math.round(+many)); }
  if (!page) build(); else if (asked) controls();
  update();
} };
