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

/** On phones these don't fit beside the cup. The recipe under it has the whole name. */
const SHORT: Record<string, string> = {
  'Three coffee beans': 'Coffee beans', 'Biscuit crumbs': 'Biscuit', 'Grated chocolate': 'Chocolate', 'Pumpkin spice': 'Spices', 'Coffee foam': 'Foam', 'Vanilla ice cream': 'Ice cream',
  'Salted caramel cream': 'Salted cream', 'Coffee and cocoa milk': 'Cocoa milk', 'Hong Kong milk tea': 'Milk tea', 'Strong spiced tea': 'Spiced tea', 'Brown sugar syrup': 'Brown sugar', 'Strong cold brew': 'Cold brew', 'Blended ice cream': 'Ice cream',
  'Black sesame paste': 'Sesame paste', 'Black sesame cream': 'Sesame cream', 'Coconut milk with ube': 'Ube milk', 'Honey cinnamon syrup': 'Honey syrup', 'Tapioca pearls': 'Pearls', 'Passion fruit pulp': 'Passion fruit', 'Pomegranate juice': 'Pomegranate', 'Grapefruit syrup': 'Grapefruit', 'Grapefruit slice': 'Grapefruit',
  'Chocolate hazelnut spread': 'Hazelnut spread', 'Rose cardamom syrup': 'Rose syrup', 'Crushed candy cane': 'Candy cane', 'Mascarpone cream': 'Mascarpone', 'Toasted kataifi': 'Kataifi', 'Palm jaggery coffee': 'Jaggery coffee', 'Spiced jaggery water': 'Jaggery water', 'Orange and pomegranate juice': 'Warm juice',
  'Strong black coffee': 'Coffee', 'Chocolate liqueur': 'Chocolate', 'Peppermint syrup': 'Peppermint', 'Sparkling water': 'Soda', 'Oat milk foam': 'Oat foam', 'Honey and cocoa': 'Cocoa honey',
};
const phone = matchMedia('(max-width: 899px)');
const fitted = (name: string) => (phone.matches && SHORT[name]) || name;

/** Lets the page change amounts. Keys are the layers' own, and 'ice'. */
export interface Tuner {
  step(key: string, by: 1 | -1): void;
  pick(key: string): void;
  can(key: string, by: 1 | -1): boolean;
  picked: string;
  /** Whether there's room for − and + beside each amount. */
  wide: boolean;
}
const TOP = -2; // the layer of whatever is on top. Ice is -1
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
  /** Width of the widest label, or undefined until it's measured again. */
  private broad?: number;
  /** Pixels missing between the cup and its labels. The cup makes room by moving left. */
  missing = 0;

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
    this.broad = undefined;
    const make = (key: string | number, layer: number, name: string, text: string): Item => {
      const old = keep ? was.get(key) : undefined, rises = !!drink.layers[layer]?.rises || layer === TOP;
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
    this.items = drink.layers.map((l, i) => (l.note ? make(l.key ?? `l${i}`, i, l.note, fitted(l.name)) : make(l.key ?? `l${i}`, i, fitted(l.name), '0 ml')));
    if (drink.ice) this.items.push(make('ice', -1, 'Ice', `${drink.ice.grams} g`));
    // One row each, because two names on one row run off the side of a phone.
    for (const { name } of drink.topping ?? []) this.items.push(make(`top ${name}`, TOP, 'on top', fitted(name)));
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

  /** With every amount as it will be at the end, so nothing moves sideways while the cup fills. */
  private measure() {
    const layers = this.drink!.layers, poured = this.items.filter((i) => layers[i.layer] && !layers[i.layer].note);
    for (const i of poured) i.amount.textContent = `${Math.round(layers[i.layer].ml)} ml`;
    const widths = this.items.map((i) => i.box.offsetWidth);
    for (const i of poured) i.amount.textContent = i.text;
    return Math.max(0, ...widths);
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
   * @param topY    height of the surface, once something is on top of it
   */
  update(state: PourState, middles: Float32Array, edges: Float32Array, widest: number, lowest: number, highest: number, iceY: number, iceX: number, topY: number, visible: boolean, dt: number, width: number) {
    if (!this.drink) return;
    let count = 0;
    for (const item of this.items) {
      const isTop = item.layer === TOP, isIce = item.layer < 0, layer = isIce ? undefined : state.layers[item.layer];
      item.on = visible && (isTop ? !Number.isNaN(topY) : isIce || (layer!.local > 0 && this.drink.layers[item.layer].ml > 0));
      item.shown += ((item.on ? 1 : 0) - item.shown) * approach(item.on ? 7 : 16, dt);
      item.y = isTop ? (Number.isNaN(topY) ? item.y : topY) : isIce ? iceY : middles[item.layer];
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
    if (tight !== this.tight) { this.tight = tight; this.broad = undefined; this.host.classList.toggle('tight', tight); }
    const broad = beside ? 0 : (this.broad ??= this.measure()) + 8;
    // A wide glass with a long name beside it needs the cup to move, or the words end up on the glass.
    const needs = this.room + TOOLS + 14;
    this.missing = beside ? widest + REACH - (width - needs) : widest + 18 - (width - broad);
    const gap = beside ? BESIDE : tight ? (touch ? 31 : TIGHT) : ROW, x = Math.min(widest + (tight ? 22 : REACH), width - (beside ? needs : Math.max(broad, tight ? 142 : WIDTH)));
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
