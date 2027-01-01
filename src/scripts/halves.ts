// One side of Compare, as HTML. The page uses it when it's built, and again when a visitor picks a coffee.
import { drinks } from '../data/coffees/drinks';
import { ingredients } from '../data/coffees/ingredients';
import { size, type Item } from '../data/coffees/menu';
import type { Drink } from '../data/types';
import { vessels } from '../data/coffees/vessels';
import { flatCup } from '../engine/cup/flat';

export interface Info { time: string; taste: string; roast: string; near: Record<string, string> }
/** Both cups use this scale, so a bigger cup looks bigger. */
export const PICTURE = { width: 188, height: 146, scale: 11, steps: 28 };
/** Room for the taller of the two cups, so short cups don't leave half the page empty. */
export const roomFor = (...pair: Drink[]) => Math.ceil(Math.max(...pair.map((d) => flatCup(d, 0, PICTURE).tall))) + 12;

export function cupHtml(drink: Drink, room: number) {
  const { width, height } = PICTURE, { bands, wall, handle, cubes, cube, saucer, foot, tops } = flatCup(drink, drink.layers.length, PICTURE), mid = width / 2;
  return `<svg viewBox="0 ${height - room} ${width} ${room}" style="--room:${room}" fill="none" role="img" aria-label="${drink.name} in a ${vessels[drink.vessel].name.toLowerCase()}">
    ${saucer ? `<path d="M${mid - saucer} ${foot - 9}Q${mid - saucer * 0.6} ${foot} ${mid - saucer * 0.45} ${foot}H${mid + saucer * 0.45}Q${mid + saucer * 0.6} ${foot} ${mid + saucer} ${foot - 9}Z" fill="#fffaf2"/>` : ''}
    <g${saucer ? ' transform="translate(0 -5)"' : ''}>
      <g class="liquid">${bands.map((b) => `<path d="${b.d}" fill="${b.color}"/>`).join('')}</g>
      ${cubes.map((c) => `<rect x="${c.cx - cube / 2}" y="${c.cy - cube / 2}" width="${cube}" height="${cube}" rx="4" transform="rotate(${c.turn} ${c.cx} ${c.cy})" fill="#ffffff55" stroke="#ffffffb0" stroke-width="1.4"/>`).join('')}
      ${tops.map((t) => `<path d="${t.d}" stroke="${t.color}" stroke-width="${t.thick}" stroke-linecap="round"/>`).join('')}
      ${handle ? `<path d="${handle}" stroke="currentColor" stroke-width="3"/>` : ''}
      <path d="${wall}" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    </g></svg>`;
}

const FEEL = ['', 'Mild', 'Medium', 'Strong'];
export function rowsHtml({ drink, strength }: Item, info: Info) {
  const cup = vessels[drink.vessel], beans = [1, 2, 3].map((n) => `<i${n <= strength ? ' class="on"' : ''}></i>`).join('');
  const over = (drink.topping ?? []).map((t) => `<li><i style="background:${t.color}"></i><span>${t.name}</span><b>a little</b></li>`).join('');
  const inside = over + [...drink.layers].reverse().map((l) => `<li><i style="background:${ingredients[l.ingredient].color}"></i><span>${l.name}</span><b>${l.rises ? 'forms by itself' : `${l.ml} ml`}</b></li>`).join('');
  const rows = [
    ['Size', `<b>${size(drink)} ml</b>`],
    ['Strength', `<b>${FEEL[strength]}</b> <span class="strength" aria-hidden="true">${beans}</span>`],
    ['In the cup, top to bottom', `<ul class="inside">${inside}${drink.ice ? `<li><i style="background:#ffffff70"></i><span>Ice</span><b>${drink.ice.grams} g</b></li>` : ''}</ul>`],
    ['Taste', info.taste], ['Roast', info.roast], ['Time', info.time],
    ['Cup', `${cup.name}, holds ${cup.capacityMl} ml`],
  ];
  return rows.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('') + `<p><a class="link" href="/${drink.id}/">Full recipe<span class="hidden">: ${drink.name}</span></a></p>`;
}
export const known = (id: string | null) => !!id && drinks.some((d) => d.id === id);
