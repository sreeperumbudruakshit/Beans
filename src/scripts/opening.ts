// The opening: one flat shape that keeps changing. A stem grows, its cherry becomes a bean, the bean
// roasts and breaks into grounds, a machine brews them, and the drawn cup turns into the 3D one.
// It needs no 3D code, so it plays while the 3D cup is still loading.
import type { Drink } from '../data/types';
import { vessels } from '../data/coffees/vessels';
import { clamp, easeInOut, lerp, smooth } from '../engine/math';
import type { Stage } from '../engine/cup/stage';
import { project, type Spot } from '../engine/view';
import { CupShape } from '../engine/cup/volume';

const END = 2.2;            // seconds until the drawn cup is full
const FADE = 0.35;          // drawing to 3D
const SHOWN_ML = 48;        // 36 ml of espresso with its crema still settling
const BEAN_Y = 14.4;        // cm above the table
const DOTS = 46;
const CREAM = '#fffaf2', COFFEE = '#2b1109', CREMA = '#b87434';

interface Options { host: HTMLElement; load: (turn: () => Promise<void>) => Promise<void>; stage: () => Stage; drink: Drink; /** Where the cup will live, if the opening should happen right there. */ home?: Spot }

const make = <K extends keyof SVGElementTagNameMap>(parent: SVGElement, tag: K, attributes: Record<string, string | number> = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, String(v));
  parent.append(el);
  return el;
};
const put = (el: Element, attributes: Record<string, string | number>) => { for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, typeof v === 'number' ? v.toFixed(3) : v); };
const seg = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const pop = (x: number) => { const t = clamp(x) - 1; return 1 + 2.3 * t * t * t + 1.3 * t * t; };
const mixColor = (stops: string[], x: number) => {
  const at = clamp(x) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(at)), f = at - i;
  const channel = (c: string, k: number) => parseInt(c.slice(1 + k * 2, 3 + k * 2), 16);
  return `rgb(${[0, 1, 2].map((k) => Math.round(lerp(channel(stops[i], k), channel(stops[i + 1], k), f))).join()})`;
};

/** Waits until a frame has just been drawn, when there's the most time before the next one is due. */
const turn = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));

export async function playOpening({ host, load, stage, drink, home }: Options) {
  const W = host.clientWidth, H = host.clientHeight;
  const vessel = vessels[drink.vessel], shape = new CupShape(vessel), tall = vessel.base + vessel.height;
  // Pixels per cm, then where the 3D cup will be asked to stand.
  const spot = home ?? { x: W / 2, y: H * 0.8, size: vessel.span * Math.min(H * 0.046, W * 0.066) }, cm = spot.size / vessel.span;
  const at = (x: number, y: number, z = 0) => project(spot, vessel.span, x, y, z);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'flat';
  put(svg, { viewBox: `0 0 ${W} ${H}` });
  svg.setAttribute('aria-hidden', 'true');
  document.body.append(svg);
  const world = make(svg, 'g');                       // slides down from the plant to the cup
  const flat = (y: number, parent: SVGElement = world) => { const p = at(0, y); return make(parent, 'g', { transform: `translate(${p.x} ${p.y}) scale(${cm})` }); };

  // Machine. Units are cm, with y pointing down from the point it hangs on.
  const machine = flat(8.4), dark = 'rgb(0 0 0 / .17)';
  make(machine, 'rect', { x: -5, y: -0.4, width: 10, height: 9.4, rx: 0.5, fill: '#00000024' });
  make(machine, 'path', { d: 'M-2.700-4.200H2.700L1.900-2.600H-1.900Z', fill: CREAM });
  make(machine, 'rect', { x: -5.7, y: -2.9, width: 11.4, height: 3.1, rx: 0.8, fill: CREAM });
  make(machine, 'circle', { cx: -3.7, cy: -1.35, r: 0.72, fill: dark });
  make(machine, 'circle', { cx: 4, cy: -1.35, r: 0.4, fill: dark });
  make(machine, 'rect', { x: -1.7, y: 0.2, width: 3.4, height: 0.5, fill: '#e2cdb9' });
  make(machine, 'path', { d: 'M-2.200.7H2.200V1.200Q2.200 1.900 1.500 1.900H-1.500Q-2.200 1.900-2.200 1.200Z', fill: CREAM });
  make(machine, 'rect', { x: 2, y: 0.85, width: 4.3, height: 0.7, rx: 0.35, fill: COFFEE });
  for (const x of [-0.72, 0.32]) make(machine, 'rect', { x, y: 1.8, width: 0.4, height: 0.55, rx: 0.1, fill: CREAM });
  make(machine, 'rect', { x: -5.7, y: 8.5, width: 11.4, height: 1.5, rx: 0.6, fill: CREAM });

  // Cup, traced from the same shape and camera as the 3D one.
  const cup = make(world, 'g'), flatten = Math.sin(0.4);
  const ring = (radius: number, y: number) => { const p = at(0, y), rx = radius * p.scale; return { cx: p.x, cy: p.y, rx, ry: rx * flatten }; };
  const heights = [0, 0.015, 0.04, 0.1, 0.25, 0.5, 0.75, 1].map((share) => share * vessel.height), foot = shape.radiusAt(0) + vessel.wall;
  const wallAt = (h: number, side: number) => { const p = at(side * (shape.radiusAt(h) + vessel.wall), vessel.base + h); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; };
  const base = ring(foot, 0);
  const coffee = make(cup, 'path', { fill: COFFEE }), top = make(cup, 'ellipse', { fill: CREMA });
  const line = Math.max(1.6, cm * 0.07);
  make(cup, 'path', { d: `M${[...heights].reverse().map((h) => wallAt(h, -1)).join('L')}L${base.cx - base.rx} ${base.cy}A${base.rx} ${base.ry} 0 0 0 ${base.cx + base.rx} ${base.cy}L${heights.map((h) => wallAt(h, 1)).join('L')}`, fill: 'rgb(255 250 242 / .16)', stroke: CREAM, 'stroke-width': line, 'stroke-linejoin': 'round' });
  make(cup, 'ellipse', { ...ring(shape.radiusAt(vessel.height) + vessel.wall / 2, tall), fill: 'none', stroke: CREAM, 'stroke-width': line });
  const level = shape.heightFor(SHOWN_ML), streams = [-0.52, 0.52].map((x) => ({ x, el: make(world, 'path', { stroke: COFFEE, 'stroke-width': cm * 0.15, 'stroke-linecap': 'round' }) }));
  const cupFoot = at(0, 0);

  // Plant, cherry and bean
  const plant = flat(BEAN_Y);
  const [stem, stalk] = ['M-1.900 6.200C-2.200 3.200-1.500.2-1.700-3.700', 'M-1.720-1C-1.200-2-.2-2.100 0-1.100'].map((d) =>
    make(plant, 'path', { d, fill: 'none', stroke: '#cfe08a', 'stroke-width': 0.24, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 2' }));
  const leaves = [[-1.86, 2.9, -205, 3.1], [-1.72, 1.1, -28, 3], [-1.65, -1.5, -158, 3], [-1.7, -3.5, -62, 2.4]].map(([x, y, turn, size]) => {
    const g = make(plant, 'g');
    make(g, 'path', { d: 'M0 0C.25-.34.7-.34 1 0 .7.34.25.34 0 0Z', fill: '#cfe08a' });
    make(g, 'path', { d: 'M.08 0H.8', stroke: '#8fae52', 'stroke-width': 0.035, 'stroke-linecap': 'round' });
    return { g, x, y, turn, size };
  });
  const bean = flat(BEAN_Y), skin = make(bean, 'ellipse'), crease = make(bean, 'path', { fill: 'none', 'stroke-linecap': 'round', 'stroke-width': 0.2 }), cherry = make(bean, 'g');
  make(cherry, 'circle', { r: 1.15, fill: '#8e1022' });
  make(cherry, 'circle', { cx: -0.42, cy: -0.44, r: 0.24, fill: '#fff', opacity: 0.6 });
  const dotLayer = flat(BEAN_Y);
  const dots = Array.from({ length: DOTS }, (_, i) => {
    const a = i * 2.399963, r = Math.sqrt((i + 0.5) / DOTS);
    return { x: Math.cos(a) * r * 1.9, y: Math.sin(a) * r * 1.25, late: ((i * 7) % DOTS) / DOTS, el: make(dotLayer, 'circle', { r: 0.13 + (i % 4) * 0.025, fill: COFFEE }) };
  });

  const wisps = make(svg, 'g', { fill: 'none', stroke: CREAM, 'stroke-width': cm * 0.13, 'stroke-linecap': 'round', opacity: 0 });
  for (const x of [-1, 0.15, 1.3]) { const p = at(x, tall + 0.6); make(wisps, 'path', { d: `M${p.x} ${p.y}q${cm * 0.5} ${-cm * 0.6} 0 ${-cm * 1.2}t0 ${-cm * 1.2}` }); }

  const focus = H * 0.5 - at(0, BEAN_Y).y;            // keeps the bean mid-screen, then follows it down
  function draw(t: number) {
    put(world, { transform: `translate(0 ${(focus * (1 - easeInOut(seg(t, 1.12, 1.66)))).toFixed(2)})` });

    const gone = 1 - smooth(seg(t, 0.62, 0.8));
    put(plant, { opacity: gone });
    const rise = easeInOut(seg(t, 0, 0.42)), reach = smooth(seg(t, 0.26, 0.44));
    put(stem, { 'stroke-dashoffset': 1.02 - rise * 1.02 });
    put(stalk, { 'stroke-dashoffset': 1.02 - reach, visibility: reach > 0 ? 'visible' : 'hidden' });
    leaves.forEach(({ g, x, y, turn, size }, i) => put(g, { transform: `translate(${x} ${y}) rotate(${turn}) scale(${Math.max(0.001, size * pop(seg(t, 0.1 + i * 0.07, 0.36 + i * 0.07))).toFixed(3)})` }));

    // Cherry, then green bean, then roasted bean
    const born = pop(seg(t, 0.36, 0.58)), turnTo = smooth(seg(t, 0.68, 0.9)), roast = seg(t, 0.88, 1.2), broken = seg(t, 1.2, 1.3);
    const swell = 1 + 0.12 * roast, shake = Math.sin(roast * Math.PI) * 0.05;
    put(bean, { opacity: 1 - broken, visibility: t > 0.36 && broken < 1 ? 'visible' : 'hidden' });
    const p = at(0, BEAN_Y);
    put(bean, { transform: `translate(${p.x + Math.sin(t * 90) * shake * cm} ${p.y}) scale(${(cm * born * swell).toFixed(3)}) rotate(${(-24 * turnTo).toFixed(2)})` });
    // The skin comes off and the green bean inside takes its place.
    const peel = seg(t, 0.68, 0.84);
    put(cherry, { opacity: 1 - smooth(peel), transform: `scale(${(1 + peel * 0.7).toFixed(3)})` });
    put(skin, { rx: lerp(0.9, 1.95, turnTo), ry: lerp(0.9, 1.28, turnTo), fill: mixColor(['#c3cc85', '#e6b95c', '#6a3014', '#2e1309'], roast), opacity: smooth(seg(t, 0.66, 0.74)) });
    put(crease, { d: `M${-1.95 * turnTo} 0C${-1 * turnTo} .62 ${-0.5 * turnTo}-.55 0 0S${1.1 * turnTo} .5 ${1.95 * turnTo}-.05`, opacity: turnTo, stroke: mixColor(['#7f8a45', '#a06a22', '#c98f5a', '#bd4d2a'], roast) });

    // Grounds
    put(dotLayer, { visibility: broken > 0 && t < 1.75 ? 'visible' : 'hidden' });
    if (broken > 0 && t < 1.75) for (const { x, y, late, el } of dots) {
      const spread = smooth(seg(t, 1.2, 1.34)), fall = seg(t, 1.27 + late * 0.12, 1.5 + late * 0.12), drop = fall * fall;
      put(el, { cx: lerp(x * (1 + 0.25 * spread), x * 0.6, drop), cy: lerp(y * (1 + 0.2 * spread), 2.6, drop), opacity: fall >= 1 ? 0 : 1 });
    }

    // Machine and cup
    const here = smooth(seg(t, 1.12, 1.34)), away = smooth(seg(t, 2.04, 2.2));
    put(machine, { opacity: here * (1 - away) });
    const show = pop(seg(t, 1.36, 1.58));
    put(cup, { visibility: t > 1.36 ? 'visible' : 'hidden', transform: `translate(${cupFoot.x} ${cupFoot.y}) scale(${Math.max(0.001, show).toFixed(3)}) translate(${-cupFoot.x} ${-cupFoot.y})` });

    const filled = seg(t, 1.66, 2.12), h = level * smooth(filled) ** 0.8;
    const surface = ring(shape.radiusAt(h), vessel.base + h), floor = ring(shape.radiusAt(0), vessel.base);
    const sides = [0, 0.03, 0.08, 0.2, 0.5, 1].map((share) => share * h), inner = (y: number, side: number) => { const q = at(side * shape.radiusAt(y), vessel.base + y); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; };
    put(coffee, { visibility: filled > 0 && t > 1.36 ? 'visible' : 'hidden', d: `M${[...sides].reverse().map((y) => inner(y, -1)).join('L')}A${floor.rx} ${floor.ry} 0 0 0 ${floor.cx + floor.rx} ${floor.cy}L${sides.map((y) => inner(y, 1)).join('L')}Z` });
    put(top, { ...surface, visibility: filled > 0 && t > 1.36 ? 'visible' : 'hidden', fill: mixColor([COFFEE, CREMA], filled * 1.4) });
    const down = seg(t, 1.56, 1.68) ** 2, dry = seg(t, 2.02, 2.12) ** 2;
    for (const { x, el } of streams) {
      const from = at(x, 6.1), to = at(x, vessel.base + h);
      put(el, { visibility: down > 0 && dry < 1 ? 'visible' : 'hidden', d: `M${from.x} ${lerp(from.y, to.y, dry)}V${lerp(from.y, to.y, down)}` });
    }
  }

  let skipped = false;
  const skip = () => { skipped = true; };
  const events = ['pointerdown', 'keydown', 'wheel'] as const;
  for (const type of events) addEventListener(type, skip, { passive: true });

  draw(0);
  if (import.meta.env.DEV) Object.assign(window, { flat: { svg, draw } }); // for checking single frames
  // Drawing the first frame matters more than fetching the 3D code, so that starts just after it.
  await new Promise(requestAnimationFrame);
  // The 3D cup is built, filled and drawn once out of sight, a little after each frame of this drawing.
  // Doing it in one go would freeze the drawing at the start, and again when the two swap.
  const loading = load(turn).then(async () => {
    const s = stage();
    s.pause(true);
    s.showLabels = false; // the first screen has none, so they would only flash
    s.place(spot.x, spot.y, spot.size, true);
    await turn();
    s.show(drink);
    s.jump(4.2);
    await turn();
    s.draw();
    await s.warm(turn);
  });
  loading.catch(() => {});
  await new Promise<void>((done) => {
    let t = 0, last = performance.now();
    const step = (now: number) => {
      // Long pauses, such as the 3D cup being prepared, hold the drawing instead of skipping ahead.
      t = skipped ? END : Math.min(END, t + Math.min((now - last) / 1000, 1 / 24));
      last = now;
      draw(t);
      if (t < END) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });

  // If 3D isn't ready yet, the drawn cup waits with some drawn steam.
  const waiting = setTimeout(() => wisps.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 0.55, translate: '0 0' }, { opacity: 0, translate: '0 -10px' }], { duration: 1500, iterations: Infinity }), 120);
  await loading;
  const s = stage();
  s.jump(4.2);
  s.draw();
  s.pause(false);
  await new Promise(requestAnimationFrame);
  clearTimeout(waiting);
  host.classList.remove('waiting');
  svg.style.opacity = '0';
  await new Promise((done) => setTimeout(done, FADE * 1000));
  for (const type of events) removeEventListener(type, skip);
  svg.remove();
}
