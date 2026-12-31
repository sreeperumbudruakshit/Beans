import * as THREE from 'three';
import type { Vessel } from '../../data/types';
import { BODY_POINTS, RINGS } from './shaders';
import { SAUCER_LIFT } from '../view';
import type { CupShape } from './volume';

/** A surface of revolution whose outline is supplied later, so one mesh can become any cup. */
export function latheGeometry(points: number, segments = 88) {
  const position = new Float32Array((segments + 1) * points * 3), index: number[] = [];
  for (let s = 0; s <= segments; s++) {
    const angle = (s / segments) * Math.PI * 2;
    for (let j = 0; j < points; j++) position.set([Math.cos(angle), Math.sin(angle), j], (s * points + j) * 3);
  }
  for (let s = 0; s < segments; s++) for (let j = 0; j < points - 1; j++) {
    const a = s * points + j, b = a + points;
    index.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setIndex(index);
  return geometry;
}

/** Everything about a cup's look that can be blended into another cup. */
export class Pose {
  radii = new Float32Array(RINGS);
  height = 0; wall = 0; base = 0; saucer = 0; handle = 0; span = 0;
  /** How long its stem is, and how far from the middle it touches the table. */
  stem = 0; foot = 0;
  /** How far the glass itself is above the table. */
  get lift() { return SAUCER_LIFT * this.saucer + this.stem; }
  panels = 0; panelDepth = 0; panelTop = 0;
  /** Where every point of the handle is, and which way it faces. Every handle has the same number of points. */
  grip?: Grip;

  static of(cup: CupShape) {
    const pose = new Pose(), v = cup.vessel;
    for (let i = 0; i < RINGS; i++) pose.radii[i] = cup.radiusAt(ringHeight(i) * cup.height);
    Object.assign(pose, { height: cup.height, wall: v.wall, base: v.base, saucer: v.saucer, handle: v.handle ? 1 : 0, span: v.span, grip: v.handle && gripOf(cup),
      stem: v.stem?.height ?? 0, foot: v.stem?.foot ?? pose.radii[0] + v.wall,
      panels: v.panels?.count ?? 0, panelDepth: v.panels?.depth ?? 0, panelTop: v.panels?.top ?? 0 });
    return pose;
  }
  copy(from: Pose) { return this.blend(from, from, 0); }
  blend(a: Pose, b: Pose, t: number) {
    const mix = (x: number, y: number) => x + (y - x) * t;
    for (let i = 0; i < RINGS; i++) this.radii[i] = mix(a.radii[i], b.radii[i]);
    this.height = mix(a.height, b.height); this.wall = mix(a.wall, b.wall); this.base = mix(a.base, b.base);
    this.saucer = mix(a.saucer, b.saucer); this.handle = mix(a.handle, b.handle); this.span = mix(a.span, b.span);
    this.stem = mix(a.stem, b.stem); this.foot = mix(a.foot, b.foot);
    // A handle that is growing or shrinking keeps its own shape. One that turns into another is blended.
    if (!a.grip || !b.grip || a.grip === b.grip) this.grip = b.grip ?? a.grip;
    else {
      const [from, to] = [a.grip, b.grip], between = (k: 'at' | 'out') => from[k].map((x, i) => mix(x, to[k][i]));
      this.grip = { at: between('at'), out: between('out') };
    }
    // Panels smooth away, then the new cup's panels appear, because half a panel can't exist.
    const same = a.panels === b.panels, near = t < 0.5 ? a : b;
    const { panels, panelDepth, panelTop } = near;
    this.panels = panels; this.panelTop = panelTop;
    this.panelDepth = same ? panelDepth : panelDepth * Math.abs(1 - 2 * t);
    return this;
  }
  radiusAt(share: number) {
    const x = Math.min(1, Math.max(0, share)) ** (1 / 1.6) * (RINGS - 1), i = Math.min(RINGS - 2, Math.floor(x));
    return this.radii[i] + (this.radii[i + 1] - this.radii[i]) * (x - i);
  }
}
/** Rings sit closer together near the bottom, where cups curve most. */
const ringHeight = (i: number) => (i / (RINGS - 1)) ** 1.6;

/** Writes [radius, height, normal out, normal up] for each point of the glass and of the liquid. */
export function writeOutlines(pose: Pose, body: Float32Array, liquid: Float32Array) {
  const { radii, height, wall, base } = pose, top = base + height;
  let n = 0;
  const point = (r: number, y: number) => { body[n * 4] = r; body[n * 4 + 1] = y; n++; };
  const foot = radii[0] + wall;
  point(0, 0.06); point(foot - 0.2, 0.02);
  for (let i = 0; i < RINGS; i++) point(radii[i] + wall, i === 0 ? 0.14 : base + ringHeight(i) * height);
  const middle = radii[RINGS - 1] + wall / 2;
  for (let k = 0; k < 4; k++) { // rounded rim
    const a = ((k + 1) / 5) * Math.PI;
    point(middle + Math.cos(a) * wall / 2, top + Math.sin(a) * wall / 2);
  }
  for (let i = RINGS - 1; i >= 0; i--) point(radii[i], base + ringHeight(i) * height);
  point(radii[0] * 0.5, base); point(0, base);
  normals(body, BODY_POINTS);

  for (let i = 0; i < RINGS; i++) { liquid[(i + 1) * 4] = radii[i] - 0.012; liquid[(i + 1) * 4 + 1] = ringHeight(i) * height + 0.004; }
  liquid[0] = 0; liquid[1] = 0.004;
  normals(liquid, RINGS + 1);
}

function normals(outline: Float32Array, count: number) {
  for (let i = 0; i < count; i++) {
    const a = Math.max(0, i - 1) * 4, b = Math.min(count - 1, i + 1) * 4;
    const dr = outline[b] - outline[a], dy = outline[b + 1] - outline[a + 1], length = Math.hypot(dr, dy) || 1;
    outline[i * 4 + 2] = dy / length;
    outline[i * 4 + 3] = -dr / length;
  }
}

interface Grip { at: Float32Array; out: Float32Array }
function gripOf(cup: CupShape): Grip {
  const { position, normal } = handleGeometry(cup).attributes;
  return { at: position.array as Float32Array, out: normal.array as Float32Array };
}

/** Handle on the cup's left, drawn around its attachment so it can grow out of the wall. */
export function handleGeometry(cup: CupShape) {
  const { path, thickness } = cup.vessel.handle as NonNullable<Vessel['handle']>;
  const wallAt = (h: number) => cup.radiusAt(h * cup.height) + cup.vessel.wall;
  const curve = new THREE.CatmullRomCurve3(path.map(([out, h]) => new THREE.Vector3(-(wallAt(h) + out), cup.vessel.base + h * cup.height, 0)), false, 'centripetal');
  return new THREE.TubeGeometry(curve, 56, thickness, 16);
}

export function saucerGeometry() {
  const outline = [[0, 0.1], [2.7, 0], [2.95, 0.12], [4.6, 0.42], [6.5, 1.0], [7.12, 1.3], [7.2, 1.4], [7.1, 1.47], [6.4, 1.22], [4.6, 0.68], [3.3, 0.5], [2.95, 0.42], [2.75, 0.4], [0, 0.4]];
  const curve = new THREE.CatmullRomCurve3(outline.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
  return new THREE.LatheGeometry(curve.getPoints(90).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 96);
}

/** How long the stem is as it's drawn. It's stretched to fit the glass, and grows from the table. */
export const STEM = 6;
/** The foot and stem of a glass: a flat disc that curves up into a thin rod, and widens under the bowl. */
export function stemGeometry() {
  const outline = [[3.38, 0], [3.5, 0.06], [3.42, 0.13], [2.6, 0.2], [1.5, 0.32], [0.75, 0.55], [0.42, 1], [0.32, 1.8], [0.3, 3.4], [0.33, 4.8], [0.4, 5.6], [0.46, 6.06]];
  const curve = new THREE.CatmullRomCurve3(outline.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
  return new THREE.LatheGeometry(curve.getPoints(70).map((p) => new THREE.Vector2(Math.max(0, p.x), Math.max(0, p.y))), 72);
}

/** A cube with rounded corners, 1 across. */
export function iceGeometry() {
  const g = new THREE.BoxGeometry(1, 1, 1, 8, 8, 8), p = g.attributes.position, normal = g.attributes.normal;
  const inner = 0.5 - 0.13, c = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i);
    c.copy(d).clampScalar(-inner, inner);
    d.sub(c).normalize();
    normal.setXYZ(i, d.x, d.y, d.z);
    d.multiplyScalar(0.13).add(c);
    p.setXYZ(i, d.x, d.y, d.z);
  }
  return g;
}

export function beanGeometry(around = 36, down = 26) {
  const g = new THREE.SphereGeometry(1, around, down), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const crease = y > 0 ? 0.32 * Math.exp(-(((z - 0.1 * Math.sin(x * 3)) / 0.14) ** 2)) * y : 0;
    p.setY(i, (y > 0 ? y * 0.62 : y) - crease);
  }
  g.computeVertexNormals();
  return g;
}
