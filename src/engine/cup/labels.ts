// Amounts beside the cup, each with a line to its layer. They can also be changed there: with − and + beside each
// one, or, where there's no room for those, by tapping one to pick it.
import type { Drink } from '../../data/types';
import { approach, clamp } from '../math';
import type { PourState } from './pour';

const SVG = 'http://www.w3.org/2000/svg';
const ROW = 48;      // space between two labels, in pixels
const TIGHT = 25;    // the same when there are too many, and each takes a single line
const WIDTH = 116;   // room kept for a label
const REACH = 30;    // space between the cup and its labels

/** Lets the page change amounts. Keys are the layers' own, and 'ice'. */
export interface Tuner {
  step(key: string, by: 1 | -1): void;
  pick(key: string): void;
  can(key: string, by: 1 | -1): boolean;
  picked: string;
  /** Whether there's room for − and + beside each amount. */
  wide: boolean;
}
const BESIDE = 50, TOOLS = 78; // the space between labels, and the width of − and + with their gaps

interface Item { less?: HTMLButtonElement; more?: HTMLButtonElement; pick?: HTMLButtonElement; box: HTMLElement; amount: HTMLElement; name: string; line: SVGPathElement; key: string | number; layer: number; shown: number; text: string; row: number; aim: number; y: number; edge: number; on: boolean }

export class Labels {
  private svg = document.createElementNS(SVG, 'svg');
  private dashes = document.createElementNS(SVG, 'path');
  private items: Item[] = [];
  private order: Item[] = [];
  private drink?: Drink;
  private tight = false;
  tuner?: Tuner;
  private room = 100;

  constructor(private host: HTMLElement) {
    this.svg.setAttribute('aria-hidden', 'true');
    this.dashes.setAttribute('class', 'mark');
    this.svg.append(this.dashes);
    host.append(this.svg);
  }

  /** `keep` leaves labels that were already showing in view. */
  set(drink: Drink, keep = false) {
    const was = new Map(this.items.map((item) => [item.key, item]));
    this.drink = drink;
    const make = (key: string | number, layer: number, name: string, text: string): Item => {
      const old = keep ? was.get(key) : undefined, rises = !!drink.layers[layer]?.rises;
      // The same label stays when only its amount changes, so the keyboard doesn't lose its place.
      if (old && old.name === name && !!old.less === (!!this.tuner && !rises)) {
        was.delete(key);
        if (layer < 0) old.amount.textContent = old.text = text;
        return Object.assign(old, { layer });
      }
      const box = document.createElement('div');
      box.className = 'label';
      const amount = document.createElement('b'), label = document.createElement('span');
      amount.textContent = text;
      label.textContent = name;
      const tools = this.tuner && !rises ? this.tools(String(key), name, box, [amount, label]) : undefined;
      if (!tools) {
        box.append(amount, label);
        box.setAttribute('aria-hidden', 'true'); // the page lists the recipe as normal text
      }
      const line = document.createElementNS(SVG, 'path');
      this.host.append(box);
      this.svg.append(line);
      return { ...tools, name, box, amount, line, key, layer, shown: old?.shown ?? 0, text, row: old?.row ?? NaN, aim: 0, y: 0, edge: 0, on: false };
    };
    this.items = drink.layers.map((l, i) => (l.note ? make(l.key ?? `l${i}`, i, l.note, l.name) : make(l.key ?? `l${i}`, i, l.name, '0 ml')));
    if (drink.ice) this.items.push(make('ice', -1, 'Ice', `${drink.ice.grams} g`));
    for (const item of was.values()) { item.box.remove(); item.line.remove(); }
    this.order = [...this.items];
    if (this.tuner && !keep) {
      // Every name gets the width of the longest one, so all the + buttons line up.
      this.host.style.setProperty('--name', 'auto');
      this.room = Math.max(72, ...this.items.map((i) => Math.ceil(i.pick?.offsetWidth ?? 0)));
      this.host.style.setProperty('--name', `${this.room}px`);
    }
    this.refresh();
  }
  private tools(key: string, name: string, box: HTMLElement, text: HTMLElement[]) {
    const button = (about: string, press: () => void, ...inside: (Node | string)[]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', about);
      b.append(...inside);
      b.addEventListener('click', press);
      return b;
    };
    const small = name.toLowerCase(), less = button(`Less ${small}`, () => this.tuner?.step(key, -1), '−'), more = button(`More ${small}`, () => this.tuner?.step(key, 1), '+');
    const pick = button(`Change the ${small}`, () => this.tuner?.pick(key), ...text);
    pick.setAttribute('aria-pressed', 'false');
    box.classList.add('tune');
    box.append(less, pick, more);
    return { less, more, pick };
  }
  /** Shows what can still change, and what's picked. */
  refresh() {
    const { tuner } = this;
    if (!tuner) return;
    for (const { key, less, more, pick } of this.items) if (less && more && pick) {
      // Marked instead of disabled, so the keyboard doesn't lose its place, and a tap can say why.
      less.setAttribute('aria-disabled', String(!tuner.can(String(key), -1)));
      more.setAttribute('aria-disabled', String(!tuner.can(String(key), 1)));
      pick.setAttribute('aria-pressed', String(tuner.picked === key));
    }
  }

  mark(path: string, opacity: number) {
    this.dashes.setAttribute('d', path);
    this.dashes.style.opacity = opacity.toFixed(3);
  }

  /**
   * @param middles height of the middle of each layer on screen, in pixels, bottom layer first
   * @param edges   right edge of the cup beside each layer, in pixels
   * @param widest  right edge of the widest part of the cup
   * @param lowest  labels stay above this
   * @param highest labels stay below this
   */
  update(state: PourState, middles: Float32Array, edges: Float32Array, widest: number, lowest: number, highest: number, iceY: number, iceX: number, visible: boolean, dt: number, width: number) {
    if (!this.drink) return;
    let count = 0;
    for (const item of this.items) {
      const isIce = item.layer < 0, layer = isIce ? undefined : state.layers[item.layer];
      item.on = visible && (isIce || (layer!.local > 0 && this.drink.layers[item.layer].ml > 0));
      item.shown += ((item.on ? 1 : 0) - item.shown) * approach(item.on ? 7 : 16, dt);
      item.y = isIce ? iceY : middles[item.layer];
      item.edge = isIce ? iceX : edges[item.layer];
      if (item.on) count++;
      // Buttons that can't be seen can't be pressed either.
      if (item.less) item.box.classList.toggle('on', item.on);
      if (layer && !this.drink.layers[item.layer].note) {
        const text = `${Math.round(layer.ml)} ml`;
        if (text !== item.text) item.amount.textContent = item.text = text;
      }
    }
    // From the bottom up, so lines never cross. Labels push each other up, and then back down if the top is reached.
    this.order.sort((a, b) => b.y - a.y);
    const beside = !!this.tuner?.wide, touch = !!this.tuner && !beside;
    const bottom = Math.min(lowest, this.order.find((i) => i.on)?.y ?? lowest), tight = !beside && ((!!this.drink.custom && !touch && count > 3) || count > 1 && (bottom - highest) / (count - 1) < ROW - 6);
    if (tight !== this.tight) { this.tight = tight; this.host.classList.toggle('tight', tight); }
    const gap = beside ? BESIDE : tight ? (touch ? 31 : TIGHT) : ROW, x = Math.min(widest + (tight ? 22 : REACH), width - (beside ? this.room + TOOLS + 14 : tight ? 142 : WIDTH));
    let below = lowest + gap;
    for (const item of this.order) if (item.on) below = item.aim = Math.min(item.y, below - gap);
    let above = highest - gap;
    for (let i = this.order.length - 1; i >= 0; i--) { const item = this.order[i]; if (item.on) above = item.aim = Math.max(item.aim, above + gap); }
    for (const item of this.items) {
      if (item.on) item.row = Number.isNaN(item.row) || !this.drink.custom || item.shown < 0.05 ? item.aim : item.row + (item.aim - item.row) * approach(10, dt);
      const opacity = clamp(item.shown).toFixed(3), row = Number.isNaN(item.row) ? item.y : item.row;
      item.box.style.opacity = opacity;
      item.line.style.opacity = opacity;
      item.box.style.transform = `translate3d(${x.toFixed(1)}px,${(row - (tight ? 10 : 21)).toFixed(1)}px,0)`;
      item.line.setAttribute('d', `M${(item.edge + 5).toFixed(1)} ${item.y.toFixed(1)}L${(x - 16).toFixed(1)} ${row.toFixed(1)}H${(x - 7).toFixed(1)}`);
    }
  }
}
