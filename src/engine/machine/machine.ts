// The roast choice: a large coffee bean above a chrome portafilter.
import * as THREE from 'three';
import { approach } from '../math';
import { beanFragment, matteFragment, metalFragment } from '../cup/shaders';

/** An outline with its corners rounded off, so polished metal catches the light cleanly. */
export function rounded(points: number[][], radius: number) {
  const v = points.map(([x, y]) => new THREE.Vector2(x, y)), out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const [a, b, c] = [v[i - 1], v[i], v[i + 1]], r = Math.min(radius, a.distanceTo(b) * 0.45, b.distanceTo(c) * 0.45);
    const from = b.clone().add(a.clone().sub(b).setLength(r)), to = b.clone().add(c.clone().sub(b).setLength(r));
    out.push(...new THREE.QuadraticBezierCurve(from, b, to).getPoints(6));
  }
  return [...out, v[v.length - 1]];
}
/** A smooth outline through a few points. */
export const flowing = (points: number[][]) => new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(80).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));

/** Makes a material lit like everything else on the stage. */
export type Make = (fragment: string, uniforms?: Record<string, { value: unknown }>, options?: THREE.ShaderMaterialParameters & { vertex?: string }) => THREE.ShaderMaterial;
export const matte = (make: Make, color: string, gloss: number) => make(matteFragment, { uTint: { value: new THREE.Color(color) }, uGloss: { value: gloss } });
export const place = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material) => { const m = new THREE.Mesh(geometry, material); m.frustumCulled = false; parent.add(m); return m; };

export const BASKET = { inside: 2.7, bottom: 1.95, rim: 3.9 };
/** A chrome portafilter with two spouts, without coffee. The spouts end at height 0, and the handle points along x. */
export function portafilter(make: Make) {
  const filter = new THREE.Group(), chrome = make(metalFragment, {}, { side: THREE.DoubleSide });
  const outline = [[0, 1.0], [0.9, 1.0], [1.5, 1.25], [2.75, 1.5], [2.95, 1.8], [2.95, 3.5], [3.25, 3.55], [3.25, 3.9], [2.75, 3.9], [2.7, 2.0], [0, 1.95]];
  place(filter, new THREE.LatheGeometry(rounded(outline, 0.12), 180), chrome);
  for (const side of [-1, 1]) {
    const pipe = new THREE.CatmullRomCurve3([[0, 1.15], [0.34, 0.85], [0.52, 0.5], [0.52, 0]].map(([x, y]) => new THREE.Vector3(x * side, y, 0)));
    place(filter, new THREE.TubeGeometry(pipe, 32, 0.2, 28), chrome);
  }
  const grip = new THREE.LatheGeometry(flowing([[0, 0], [0.36, 0], [0.38, 0.8], [0.36, 1.7], [0.56, 2.7], [0.68, 5], [0.62, 7.4], [0.42, 8.05], [0, 8.2]]), 64).rotateZ(-Math.PI / 2 - 0.1).translate(2.9, 2.6, 0);
  place(filter, grip, matte(make, '#1d1210', 0.55));
  return filter;
}

export class Machine {
  readonly group = new THREE.Group();
  private bean: THREE.Mesh;
  private roast = { value: new THREE.Color('#7a4420') };
  private target = new THREE.Color('#7a4420');
  private oil = { value: 0 }; private oilTo = 0;
  /** Fades to 0 after a roast is chosen. */
  smoke = 0;

  constructor(make: Make, bean: THREE.BufferGeometry) {
    this.bean = place(this.group, bean, make(beanFragment, { uRoast: this.roast, uOil: this.oil }));
    this.bean.scale.set(1.62, 1.0, 1.16).multiplyScalar(1.45);
    this.bean.position.y = 7.4;
    const filter = portafilter(make);
    place(filter, new THREE.CircleGeometry(2.72, 120).rotateX(-Math.PI / 2).translate(0, 3.55, 0), matte(make, '#3d1d0e', 0.02));
    filter.rotation.y = -1.1;
    this.group.add(filter);
  }

  set(color: string, oil: number) {
    if (this.target.equals(new THREE.Color(color))) return;
    this.target.set(color); this.oilTo = oil; this.smoke = 1;
  }

  /** Goes straight to the chosen roast, with no smoke. */
  settle() { this.roast.value.copy(this.target); this.oil.value = this.oilTo; this.smoke = 0; }
  /** The colour has arrived and the smoke is gone. */
  get settled() { const a = this.roast.value, b = this.target; return this.smoke === 0 && Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.004; }

  update(dt: number, time: number, spin: number, still: boolean) {
    const near = still ? 1 : approach(3.2, dt);
    this.roast.value.lerp(this.target, near);
    this.oil.value += (this.oilTo - this.oil.value) * near;
    this.smoke = Math.max(0, this.smoke - dt / 2.6);
    const t = still ? 0 : time;
    // One slow, even sway. Mixing several movements looks like shaking.
    const sway = Math.sin(t * 0.6);
    this.bean.position.y = 7.4 + sway * 0.07;
    this.bean.rotation.set(1.02, 0.5 + sway * 0.3 + spin, 0.32, 'XYZ');
  }
}
