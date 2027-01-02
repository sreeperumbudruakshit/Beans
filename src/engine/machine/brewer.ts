// The espresso machine you use yourself: grinder, tamping stand, machine and portafilter.
// The cup stands at 0,0,0 on the drip tray, so the stage's own glass and liquid are used.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { crema, cremaShade, emptyMoment, LIMITS, type Recipe, type Shot } from './brew';
import { faceFragment, groundsFragment, groundsVertex, hopperFragment, patchFragment, steelFragment } from './brewer-shaders';
import { beanGeometry } from '../cup/geometry';
import { flowing, matte, place, portafilter, rounded, type Make } from './machine';
import { approach, clamp, easeInOut, lerp, smooth } from '../math';
import type { PourState } from '../cup/pour';
import { beanFragment, matteFragment, metalFragment } from '../cup/shaders';
import { SEE, type Rig } from '../cup/stage';

export type Station = 'beans' | 'grind' | 'dose' | 'tamp' | 'settings' | 'pull' | 'result' | 'all';
type View = Rig['view'];
/** How much faster the clock runs while water soaks in and nothing can be seen yet. */
const SOAK = 4;

const FLOOR = -4.2, GRINDER = -21, STAND = new THREE.Vector3(-5.5, -3.6, 14.5), GROUP_Y = 9.6;
const WHOLE: View = { x: -5, y: 13.6, z: 0, span: 49, pitch: 0.26, yaw: 0.12 };
/**
 * Every view shows its subject complete, and never a slice of something else. The first step shows
 * the whole setup. For close views the grinder and the stand move away from the machine (see APART).
 */
const VIEWS: Record<Station, View> = {
  beans: WHOLE,
  grind: { x: GRINDER, y: 12, z: 0, span: 38, pitch: 0.24, yaw: 0.2 },
  dose: { x: GRINDER, y: 5.6, z: 2, span: 21, pitch: 0.42, yaw: 0.14 },
  tamp: { x: STAND.x + 1.8, y: 0.8, z: STAND.z, span: 18.5, pitch: 0.6, yaw: 0 },
  settings: { x: 0, y: 19, z: -4, span: 30, pitch: 0.16, yaw: 0.05 },
  pull: { x: 0, y: 9.4, z: 0, span: 28, pitch: 0.24, yaw: 0.03 },
  result: { x: 0, y: 5.6, z: 0, span: 26, pitch: 0.4, yaw: 0 },
  all: WHOLE,
};
/** Laptops have room for all of the grinder or the machine, so nothing reaches up behind the menu. It stays put from Set to Taste. */
const COMPLETE: View = { x: 0, y: 15.4, z: 0, span: 47.5, pitch: 0.24, yaw: 0.04 };
const ROOM: View = { ...WHOLE, y: 14, span: 51 };
const ROOMY: typeof VIEWS = { ...VIEWS, beans: ROOM, all: ROOM, grind: { ...VIEWS.grind, y: 12, span: 41 }, dose: { ...VIEWS.grind, y: 12, span: 41, pitch: 0.32 }, settings: COMPLETE, pull: COMPLETE, result: COMPLETE };
/** How far the grinder and the stand are moved to the left, in cm. */
const TOGETHER = { grinder: 0, stand: 0 }, GRINDER_ALONE = { grinder: -32, stand: 0 }, STAND_ALONE = { grinder: -48, stand: -32 };
/** Far enough that nothing peeks in at the edge, even in the short, wide picture on a small phone. */
const MACHINE_ALONE = { grinder: -150, stand: -110 };
const APART: Record<Station, typeof TOGETHER> = { beans: TOGETHER, all: TOGETHER, grind: GRINDER_ALONE, dose: GRINDER_ALONE, tamp: STAND_ALONE, settings: MACHINE_ALONE, pull: MACHINE_ALONE, result: MACHINE_ALONE };
const AT_GRINDER = { p: new THREE.Vector3(GRINDER, 2.7, 3.4), turn: -1.2 };
const AT_STAND = { p: STAND, turn: -0.75 };
const UNLOCKED = -2.15, LOCKED = -1.0; // the handle swings from the left to the front

/** Colours along a scale from 0 to 1. */
const ramp = (...stops: [number, string][]) => {
  const list = stops.map(([at, c]) => ({ at, c: new THREE.Color(c) }));
  return (x: number, out: THREE.Color) => {
    let i = 0;
    while (i < list.length - 2 && x > list[i + 1].at) i++;
    return out.lerpColors(list[i].c, list[i + 1].c, clamp((x - list[i].at) / (list[i + 1].at - list[i].at)));
  };
};
const COFFEE = ramp([0.03, '#7a4119'], [0.065, '#542710'], [0.1, '#2b1109'], [0.14, '#170804']);
const CREMA = ramp([0, '#dfb272'], [0.25, '#cd9049'], [0.5, '#b87434'], [0.75, '#8c4f20'], [1, '#643012']);
const STREAM = ramp([0, '#ecd29c'], [0.18, '#d6a25c'], [0.42, '#93511f'], [0.75, '#4a1f0c'], [1, '#2c1107']);

/** One part of a movement. `slide` is how far it has come from one place's own offset to the next one's. */
interface Leg { path: THREE.CatmullRomCurve3; turn: [number, number]; slide: [number, number]; seconds: number }

export class Brewer implements Rig {
  readonly group = new THREE.Group();
  view: View = { ...VIEWS.beans };
  dye = { coffee: new THREE.Color('#2b1109'), crema: new THREE.Color('#b87434'), stream: new THREE.Color('#2c1107') };
  spouts = GROUP_Y;
  streams: [number, number] = [0, 0];
  surface = 1;

  /** Grams ground into the basket so far. */
  dosed = 0;
  /** Seconds since the shot started, and how fast the clock runs. */
  clock = 0; rate = 1; stopAt = Infinity;
  readonly now = emptyMoment();
  /** Called every frame, after everything has moved. */
  onTick?: () => void;

  private station: Station = 'beans'; private goal = VIEWS.beans; private roomy = false;
  private recipe?: Recipe; private shot?: Shot;
  private legs: Leg[] = []; private legTime = 0; private turn = AT_GRINDER.turn; private where: 'grinder' | 'stand' | 'group' = 'grinder';
  private grinding = false; private doseTo = 18;
  private coffee: 'empty' | 'loose' | 'level' | 'pressed' = 'empty'; private lean = 0; private leanTo = 0;
  private pressing = -1; private sway = 0; private ready = 0; private tapping = 0;
  private bar = 0; private heat = 93; private lever = 0; private still = false; private time = 0;

  private roast = new THREE.Color('#532a12'); private roastTo = new THREE.Color('#532a12'); private oil = { value: 0 }; private oilTo = 0;
  private u = { uLevel: { value: 2 }, uMound: { value: 0 }, uLean: { value: 0 }, uRough: { value: 0 }, uFine: { value: 0.6 }, uPressed: { value: 0 }, uRoast: { value: new THREE.Color('#3a1c0d') } };
  private grinder = new THREE.Group(); private stand = new THREE.Group(); private filter: THREE.Group;
  /** Where the portafilter is before anything is moved apart, and how far it is moved now. */
  private hand = AT_GRINDER.p.clone(); private slide = 0; private slideFrom = 0; private apart = { ...TOGETHER }; private bed: THREE.Mesh; private tamper = new THREE.Group(); private dial!: THREE.Group; private arm!: THREE.Group; private light = { value: new THREE.Color('#3a0f08') };
  private crumbs!: THREE.InstancedMesh; private drops!: THREE.InstancedMesh; private dropTint = { value: this.dye.stream };
  private needles!: { pressure: THREE.Object3D; heat: THREE.Object3D; mark: THREE.Object3D };
  private screen!: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture; text: string };
  private o = new THREE.Object3D(); private v = new THREE.Vector3();

  constructor(private make: Make) {
    this.filter = portafilter(make);
    this.bed = place(this.filter, new THREE.RingGeometry(0, 1, 96, 26).rotateX(-Math.PI / 2), make(groundsFragment, this.u, { vertex: groundsVertex, side: THREE.DoubleSide }));
    this.group.add(this.filter);
    this.filter.position.copy(AT_GRINDER.p);
    this.filter.rotation.y = this.turn;
  }
  /** The big parts, one at a time, so the page can keep moving in between. */
  *build() {
    yield* this.buildMachine();
    this.needles = this.buildGauges();
    yield;
    this.buildGrinder();
    yield;
    this.buildStand();
    this.buildDrops();
  }

  // ---------- what the page can do ----------
  set(recipe: Recipe, color: string, oil: number) {
    this.recipe = recipe;
    this.roastTo.set(color);
    this.oilTo = oil;
  }
  /** Moves the camera and the portafilter to where the next step happens. */
  go(station: Station) {
    this.station = station;
    this.aim();
    const to = station === 'beans' || station === 'grind' || station === 'dose' ? 'grinder' : station === 'tamp' ? 'stand' : 'group';
    if (to === 'grinder' && this.coffee !== 'empty') { this.coffee = 'empty'; this.dosed = 0; this.leanTo = 0; }
    if (to === 'stand' && this.coffee !== 'loose') { this.coffee = 'loose'; this.dosed = this.recipe?.dose ?? 18; this.leanTo = 0; }
    if (to === 'group' && this.coffee !== 'pressed') this.fillAtOnce();
    if (this.pressing >= 0 && to !== 'stand') this.pressing = -1;
    this.grinding = false;
    this.carry(to);
  }
  /** Whether there's room to show the grinder and the machine whole. */
  spread(roomy: boolean) { if (roomy !== this.roomy) { this.roomy = roomy; this.aim(); } }
  private aim() {
    const { station } = this, base = (this.roomy ? ROOMY : VIEWS)[station], away = APART[station];
    this.goal = { ...base, x: base.x + (station === 'grind' || station === 'dose' ? away.grinder : station === 'tamp' ? away.stand : 0) };
  }
  /** Puts everything where it is going at once, for a page that opens part way through. */
  settle() { while (this.legs.length) this.update(0, this.time, true); this.update(0, this.time, true); }
  grind(dose: number) { this.coffee = 'loose'; this.dosed = 0; this.doseTo = dose; this.grinding = true; }
  get isGrinding() { return this.grinding; }
  get isMoving() { return this.legs.length > 0; }
  /** Taps the coffee flat, before pressing. */
  level() { this.coffee = 'level'; this.tapping = 1; }
  /** How far from level the tamper is held now: 0 is flat, 1 is as tilted as it gets. */
  get tilted() { return Math.abs(this.sway) / 0.17; }
  /** Which way it leans: -1 or 1. */
  get side() { return Math.sign(this.sway); }
  /** Presses the coffee, and returns how tilted it ended up. */
  press() {
    const off = this.still ? 0 : this.tilted, tilt = off < 0.45 ? 0 : clamp((off - 0.2) / 0.8);
    this.leanTo = tilt ? Math.sign(this.sway) * -0.42 * tilt : 0;
    this.pressing = 0;
    return tilt;
  }
  get pressed() { return this.pressing > 1.5; }
  /** New coffee, already ground and pressed, without going through every step. */
  refresh() {
    this.fillAtOnce();
    if (this.where !== 'group' || this.still) return this.carry('group');
    const low = new THREE.Vector3(0, GROUP_Y - 3.2, 1.5), away = new THREE.Vector3(-26, 5, 9), up = new THREE.Vector3(0, GROUP_Y, 0);
    this.legs = [
      { path: this.path(up, up), turn: [this.turn, UNLOCKED], slide: [1, 1], seconds: 0.35 },
      { path: this.path(up, low, away), turn: [UNLOCKED, UNLOCKED - 0.3], slide: [1, 1], seconds: 0.75 },
      { path: this.path(away, low, up), turn: [UNLOCKED - 0.3, UNLOCKED], slide: [1, 1], seconds: 0.85 },
      { path: this.path(up, up), turn: [UNLOCKED, LOCKED], slide: [1, 1], seconds: 0.4 },
    ];
    this.legTime = 0;
  }
  start(shot: Shot) { this.shot = shot; this.clock = 0; this.stopAt = Infinity; shot.at(0, Infinity, this.now); }
  stop() { if (this.shot) this.stopAt = Math.min(this.stopAt, this.clock, this.shot.end); }
  /** Takes the last shot out of the calculation. The stage empties the glass. */
  clear() { this.shot = undefined; this.stopAt = Infinity; this.clock = 0; Object.assign(this.now, emptyMoment()); }
  /** The colour of the crema in the cup, for the page to show. */
  get cremaColor() { return `#${this.dye.crema.getHexString()}`; }
  get running() { return !!this.shot && this.clock < this.stopAt; }

  /** How full the basket is. A single basket is shallower, so 7 g fills it just as 18 g fills the double. */
  private get share() { return this.dosed / (this.recipe?.basket ?? 18); }
  private fillAtOnce() { this.coffee = 'pressed'; this.dosed = this.recipe?.dose ?? 18; this.leanTo = -0.42 * (this.recipe?.tilt ?? 0); }

  // ---------- moving the portafilter ----------
  private path = (...points: THREE.Vector3[]) => new THREE.CatmullRomCurve3(points.map((p) => p.clone()), false, 'centripetal');
  private carry(to: 'grinder' | 'stand' | 'group') {
    if (to === this.where) return;
    const from = this.where, here = this.hand.clone(), up = new THREE.Vector3(0, GROUP_Y, 0), low = new THREE.Vector3(0, GROUP_Y - 3.2, 2.5);
    this.where = to;
    this.slideFrom = this.slide;
    this.legs = [];
    this.legTime = 0;
    let turn = this.turn, start = here;
    const leg = (points: THREE.Vector3[], end: number, seconds: number, slide: [number, number] = [0, 1]) => { this.legs.push({ path: this.path(...points), turn: [turn, end], slide, seconds }); turn = end; };
    const lift = (p: THREE.Vector3, y: number, z = 0) => p.clone().add(new THREE.Vector3(0, y, z));
    const wayOut: THREE.Vector3[] = [start];
    if (from === 'group') { leg([here, here], UNLOCKED, 0.35, [0, 0]); wayOut.push(low); } else if (from === 'stand') wayOut.push(lift(here, 5.5)); else wayOut.push(lift(here, -1.2, 4.5));
    if (to === 'group') { leg([...wayOut, low, up], UNLOCKED, 1.35); leg([up, up], LOCKED, 0.5, [1, 1]); }
    else if (to === 'stand') leg([...wayOut, lift(AT_STAND.p, 5.5), AT_STAND.p], AT_STAND.turn, 1.35);
    else leg([...wayOut, lift(AT_GRINDER.p, -1.2, 4.5), AT_GRINDER.p], AT_GRINDER.turn, 1.35);
  }

  // ---------- every frame ----------
  update(dt: number, time: number, still: boolean) {
    this.still = still;
    this.time = time;
    const near = (rate: number) => (still ? 1 : approach(rate, dt)), u = this.u;

    for (const key of ['x', 'y', 'z', 'span', 'pitch', 'yaw'] as const) this.view[key] += (this.goal[key] - this.view[key]) * near(2.9);

    // Moves at the camera's own pace, so what you look at stays calm and the rest glides out of view.
    const { apart } = this, away = APART[this.station];
    apart.grinder += (away.grinder - apart.grinder) * near(2.9);
    apart.stand += (away.stand - apart.stand) * near(2.9);
    this.grinder.position.x = GRINDER + apart.grinder;
    this.stand.position.x = STAND.x + apart.stand;

    this.roast.lerp(this.roastTo, near(4));
    this.oil.value += (this.oilTo - this.oil.value) * near(4);
    u.uRoast.value.copy(this.roast).multiplyScalar(0.72);

    // Portafilter
    const leg = this.legs[0], target = this.where === 'group' ? 0 : apart[this.where];
    if (!leg) this.slide = target;
    else {
      this.legTime += dt;
      const t = still ? 1 : clamp(this.legTime / leg.seconds), k = easeInOut(t);
      leg.path.getPoint(k, this.hand);
      this.slide = lerp(this.slideFrom, target, lerp(leg.slide[0], leg.slide[1], k));
      this.turn = lerp(leg.turn[0], leg.turn[1], k);
      if (t >= 1) { this.legs.shift(); this.legTime = 0; }
    }
    this.filter.position.copy(this.hand).x += this.slide;
    this.filter.rotation.y = this.turn;

    this.moveCoffee(dt, near);
    this.moveTamper(dt, near);
    this.runShot(dt, near);
    this.onTick?.();
  }

  private moveCoffee(dt: number, near: (rate: number) => number) {
    const u = this.u, full = (this.doseTo || 18) / (this.recipe?.basket ?? 18);
    if (this.grinding && !this.isMoving) {
      this.dosed = this.still ? this.doseTo : Math.min(this.doseTo, this.dosed + dt * 5.2);
      if (this.dosed >= this.doseTo) this.grinding = false;
    }
    const { share } = this, loose = this.coffee === 'loose', pressed = this.coffee === 'pressed';
    const level = this.coffee === 'empty' ? 1.9 : loose ? 1.96 + 1.25 * Math.min(share, 1.15) : pressed ? 1.96 + 1.08 * share : 1.96 + 1.62 * share;
    const mound = loose ? 1.25 * Math.min(1, share * 1.6) * full : 0;
    const quick = loose && this.grinding ? 30 : 7;
    u.uLevel.value += (level - u.uLevel.value) * near(quick);
    u.uMound.value += (mound - u.uMound.value) * near(quick);
    u.uRough.value += ((this.coffee === 'empty' ? 0 : loose ? 0.2 : pressed ? 0.004 : 0.05) - u.uRough.value) * near(8);
    u.uPressed.value += ((pressed ? 1 : 0) - u.uPressed.value) * near(8);
    this.lean += (this.leanTo - this.lean) * near(9);
    u.uLean.value = this.lean;
    this.bed.visible = this.dosed > 0.05;
    // Tapping the side makes the heap settle: a small knock, not a shake.
    this.tapping = Math.max(0, this.tapping - dt * 1.6);
    if (this.where === 'stand' && !this.isMoving) this.filter.rotation.z = this.still ? 0 : Math.sin(this.tapping * 14) * 0.018 * this.tapping;
    else this.filter.rotation.z = 0;

    // Falling grounds
    const falling = this.grinding && !this.isMoving && !this.still;
    this.crumbs.visible = falling;
    if (falling) {
      const from = 8.6, to = 2.7 + u.uLevel.value + u.uMound.value, size = lerp(0.15, 0.065, u.uFine.value);
      for (let i = 0; i < this.crumbs.count; i++) {
        const t = (this.time * 3.1 + i * 0.618) % 1, a = i * 2.4, r = 0.55 * Math.sqrt((i * 0.37) % 1) * (0.6 + 0.7 * t);
        this.o.position.set(this.grinder.position.x + Math.cos(a) * r, lerp(from, to, t * t * 0.75 + t * 0.25), 3.4 + Math.sin(a) * r);
        this.o.rotation.set(a + t * 6, a * 2, t * 5);
        this.o.scale.setScalar(size * (0.6 + ((i * 0.73) % 1) * 0.8));
        this.o.updateMatrix();
        this.crumbs.setMatrixAt(i, this.o.matrix);
      }
      this.crumbs.instanceMatrix.needsUpdate = true;
    }

    const r = this.recipe;
    if (r) {
      const fine = (r.grind - LIMITS.grind[0]) / (LIMITS.grind[1] - LIMITS.grind[0]);
      u.uFine.value += (fine - u.uFine.value) * near(6);
      this.dial.rotation.z = lerp(2.2, -2.2, u.uFine.value);
    }
    this.show(this.station === 'dose' || this.grinding ? `${this.dosed.toFixed(1)} g` : `Grind ${r?.grind ?? 6}`);
  }

  private moveTamper(dt: number, near: (rate: number) => number) {
    const here = this.where === 'stand' && !this.isMoving && (this.coffee === 'level' || this.pressing >= 0) && this.tapping < 0.3;
    this.ready += ((here ? 1 : 0) - this.ready) * near(here ? 4 : 7);
    this.tamper.visible = this.ready > 0.01;
    if (!this.tamper.visible) return;
    const top = 1.96 + 1.62 * this.share, low = 1.96 + 1.08 * this.share;
    let down = 0;
    if (this.pressing >= 0) {
      this.pressing += dt * (this.still ? 9 : 1);
      down = smooth(this.pressing / 0.45) * (1 - smooth((this.pressing - 1.05) / 0.5));
      if (this.pressing > 0.35) this.coffee = 'pressed';
    } else this.sway = this.still || this.ready < 0.6 ? this.sway * 0.9 : Math.sin(this.time * 1.7) * 0.17;
    // Once pressed, the tamper lies on the coffee and turns a little to polish it.
    const onCoffee = Math.atan(this.leanTo / 2.7), waiting = this.sway;
    this.tamper.rotation.set(0, smooth((this.pressing - 0.5) / 0.6) * 1.2, 0);
    this.tamper.children[0].rotation.z = lerp(waiting, onCoffee, down);
    const above = STAND.y + top + 1.5 + (1 - this.ready) * 9 + (this.pressing > 1.05 ? smooth((this.pressing - 1.1) / 0.6) * 9 : 0);
    this.tamper.position.set(this.stand.position.x, lerp(above, STAND.y + low, down), STAND.z);
  }

  private runShot(dt: number, near: (rate: number) => number) {
    const { shot, now, recipe } = this;
    const running = this.running;
    if (shot) {
      this.clock = running && this.clock < shot.firstDrop ? Math.min(shot.firstDrop, this.clock + dt * Math.max(SOAK, this.rate)) : this.clock + dt * this.rate;
      if (this.clock >= shot.end) this.stopAt = Math.min(this.stopAt, shot.end);
      shot.at(this.clock, this.stopAt, now);
      STREAM(now.rich, this.dye.stream);
      COFFEE(now.grams > 0.3 ? now.solids / now.grams / shot.thinner : 0.14, this.dye.coffee);
      CREMA(clamp(cremaShade(shot.recipe) - (1 - now.rich) * 0.16 + 0.06), this.dye.crema);
    }
    // An uneven bed shows as one spout running harder than the other.
    const flow = shot ? now.flow : 0, tilt = shot?.recipe.tilt ?? 0, thick = 0.052 * Math.sqrt(flow / 1.6);
    const steady = flow > 0.34 && this.clock > shot!.firstDrop + 0.5;
    this.streams = steady ? [thick * (1 + 0.55 * tilt), thick * (1 - 0.6 * tilt)] : [0, 0];

    // Before it becomes a stream, coffee falls drop by drop.
    const dripping = shot && !steady && flow > 0.004;
    this.drops.visible = !!dripping;
    if (dripping) {
      const G = 981, fall = Math.sqrt((2 * (GROUP_Y - this.surface)) / G) / 0.55, each = clamp(0.16 / Math.max(flow, 0.05), 0.16, 1.1);
      for (let side = 0; side < 2; side++) for (let k = 0; k < 3; k++) {
        const t = ((this.clock / this.rate + side * each * 0.45 + k * each) % (each * 3)) - each * 0.6;
        // Hangs and grows, then lets go.
        const grow = smooth((t + each * 0.6) / (each * 0.6)), y = GROUP_Y - 0.05 - (t > 0 ? (GROUP_Y - this.surface) * (t / fall) ** 2 : 0);
        this.o.position.set(side ? 0.52 : -0.52, y, 0);
        this.o.rotation.set(0, 0, 0);
        this.o.scale.set(0.085, 0.085 + (t > 0 ? 0.05 : 0.02), 0.085).multiplyScalar(y > this.surface ? grow : 0.0001);
        this.o.updateMatrix();
        this.drops.setMatrixAt(side * 3 + k, this.o.matrix);
      }
      this.drops.instanceMatrix.needsUpdate = true;
    }

    // Lever, light and gauges
    this.lever += ((running ? 1 : 0) - this.lever) * near(9);
    this.arm.rotation.x = lerp(0.5, -0.75, this.lever);
    this.light.value.set(running ? '#ff7a2a' : '#4a1a10');
    const asked = recipe?.pressure ?? 9, bar = running ? asked * smooth(this.clock / 2.2) : this.station === 'settings' ? asked : 0;
    this.bar += (bar - this.bar) * near(5);
    this.heat += ((recipe?.heat ?? 93) - this.heat) * near(5);
    this.needles.pressure.rotation.z = angleOn(this.bar, 0, 16);
    this.needles.mark.rotation.z += (angleOn(asked, 0, 16) - this.needles.mark.rotation.z) * near(8);
    this.needles.heat.rotation.z = angleOn(this.heat, 80, 100);
  }

  pour(out: PourState) {
    const { shot, now } = this, [coffee, foam] = out.layers;
    if (!shot) {
      for (const layer of out.layers) { layer.ml = 0; layer.amount = 0; layer.local = -1; }
      out.pouring = -1; out.churn = 0; out.since = -1;
      return;
    }
    const local = this.clock - shot.firstDrop - 0.6, stopped = this.clock >= this.stopAt, after = this.clock - this.stopAt;
    coffee.ml = now.grams; coffee.amount = clamp(now.grams / 30); coffee.local = local;
    out.churn = stopped ? Math.exp(-after / 2.4) : clamp(now.grams / 6);
    foam.ml = crema(shot.recipe, now.grams) * (1 + 0.8 * out.churn); foam.amount = clamp(now.grams / 5); foam.local = local;
    out.pouring = this.streams[0] > 0 ? 0 : -1;
    out.local = local; out.duration = Infinity;
    out.since = stopped ? after - 1 : -1;
  }

  // ---------- building ----------
  private steel(dark = 0) { return this.make(steelFragment, { uDark: { value: dark } }); }
  private box(parent: THREE.Object3D, material: THREE.Material, [x, y, z]: number[], [w, h, d]: number[], radius = 0.4) {
    const m = place(parent, new RoundedBoxGeometry(w, h, d, 5, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)), material);
    m.position.set(x, y, z);
    return m;
  }
  private shadow(x: number, z: number, w: number, d: number, soft: number, deep: number, parent: THREE.Object3D = this.group) {
    const m = place(parent, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), this.make(patchFragment, { uSoft: { value: soft }, uDeep: { value: deep } }, SEE));
    m.position.set(x, FLOOR, z);
    m.renderOrder = -1;
  }
  private tube(parent: THREE.Object3D, material: THREE.Material, points: number[][], radius: number) {
    return place(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), 60, radius, 24), material);
  }

  private *buildMachine() {
    const g = this.group, chrome = this.make(metalFragment, {}, { side: THREE.DoubleSide }), steel = this.steel(), dark = this.steel(1), wood = matte(this.make, '#2a1610', 0.5);
    const lathe = (points: number[][], material: THREE.Material, soft = 0.12, parent: THREE.Object3D = g) => place(parent, new THREE.LatheGeometry(rounded(points, soft), 140), material);

    this.box(g, steel, [0, 12.6, -15], [25, 32.6, 17], 1.1);          // body
    this.box(g, dark, [0, 9.2, -6.75], [21, 17.2, 0.9], 0.4);         // splash panel behind the cup
    for (const y of [28.9]) this.box(g, chrome, [0, y, -15], [25.6, 0.7, 17.6], 0.34);
    for (const x of [-10.5, 10.5]) for (const z of [-21, 4.5]) lathe([[0, FLOOR], [1.1, FLOOR], [1.0, FLOOR + 1.2], [0, FLOOR + 1.2]], dark).position.set(x, 0, z);

    yield;
    // Drip tray: a dark well under steel bars.
    this.box(g, steel, [0, -1.85, 0.2], [25, 3.1, 15.2], 0.7);
    const well = this.box(g, matte(this.make, '#0b0706', 0.1), [0, -0.29, 0.6], [21.4, 0.06, 12.2], 0.02);
    well.position.y = -0.28;
    const bars = new THREE.InstancedMesh(new RoundedBoxGeometry(0.42, 0.24, 12.2, 3, 0.11), chrome, 25);
    for (let i = 0; i < bars.count; i++) { this.o.position.set((i - 12) * 0.86, -0.13, 0.6); this.o.rotation.set(0, 0, 0); this.o.scale.setScalar(1); this.o.updateMatrix(); bars.setMatrixAt(i, this.o.matrix); }
    bars.frustumCulled = false;
    g.add(bars);

    yield;
    // Group head: where the portafilter locks in.
    lathe([[0, 19.6], [1.5, 19.5], [2.5, 18.9], [2.9, 17.8], [2.9, 16.2], [3.6, 15.8], [4.0, 15.2], [4.0, 13.15], [3.55, 13.0], [3.35, 13.2], [3.35, 13.7], [0, 13.7]], chrome, 0.3);
    lathe([[0, 20.6], [0.55, 20.6], [0.7, 20.2], [0.7, 19.4], [0, 19.4]], chrome, 0.14);
    const neck = place(g, new THREE.LatheGeometry(rounded([[0, 0], [2.0, 0], [2.0, 5.2], [2.7, 5.8], [2.9, 6.9], [2.9, 7.3], [0, 7.3]], 0.2), 100).rotateX(-Math.PI / 2), chrome);
    neck.position.set(0, 17.1, -0.4);

    // Lever on the right of the group
    const hub = place(g, new THREE.LatheGeometry(rounded([[0, 0], [1.05, 0], [1.05, 1.0], [0.8, 1.3], [0, 1.3]], 0.12), 64).rotateZ(-Math.PI / 2), chrome);
    hub.position.set(2.6, 17.2, 0);
    this.arm = new THREE.Group();
    this.arm.position.set(3.7, 17.2, 0);
    this.tube(this.arm, chrome, [[0, 0, 0], [0.5, 0, 0.6], [0.8, 0, 2.2], [0.9, 0, 4.2]], 0.24);
    place(this.arm, new THREE.SphereGeometry(0.72, 40, 28), wood).position.set(0.9, 0, 4.6);
    g.add(this.arm);

    yield;
    // Steam and hot water: a tap above, a pipe below.
    for (const side of [-1, 1]) {
      const tap = place(g, new THREE.LatheGeometry(rounded([[0, 0], [0.7, 0], [0.7, 1.4], [1.55, 1.5], [1.7, 2.0], [1.6, 2.9], [0.7, 3.1], [0, 3.1]], 0.25), 72).rotateX(Math.PI / 2), wood);
      tap.position.set(side * 9.9, 23.4, -6.6);
      this.tube(g, chrome, [[side * 9.9, 19.2, -6.6], [side * 9.9, 19.2, -4.6], [side * 10.1, 18, -3.4], [side * 10.5, 12, -2.4], [side * 10.7, 7, -1.7]], 0.36);
      place(g, new THREE.SphereGeometry(0.85, 40, 28), chrome).position.set(side * 9.9, 19.2, -6.3);
      place(g, new THREE.SphereGeometry(0.5, 32, 20), chrome).position.set(side * 10.7, 6.9, -1.7);
    }

    yield;
    // Power light
    lathe([[0, 0], [0.55, 0], [0.55, 0.2], [0, 0.2]], chrome, 0.06).rotateX(Math.PI / 2).position.set(0, 27.1, -6.55);
    place(g, new THREE.SphereGeometry(0.34, 32, 20), this.make(matteFragment, { uTint: this.light, uGloss: { value: 0.8 } })).position.set(0, 27.1, -6.3);

    // Cups warming on top, behind a rail.
    const cup = new THREE.LatheGeometry(flowing([[2.1, 0], [3.3, 0.3], [3.35, 0.9], [2.9, 3.2], [1.9, 4.6], [1.5, 4.7], [1.4, 4.9], [0, 4.85]]), 72), glaze = matte(this.make, '#e9ddc9', 0.6);
    for (const [x, z] of [[-7.6, -11], [-0.2, -11.5], [7.4, -11], [-3.9, -18], [3.8, -18]]) place(g, cup, glaze).position.set(x, 29.2, z);
    this.tube(g, chrome, [[-11.6, 31.4, -21], [-11.6, 31.4, -9], [-11.2, 31.4, -7.7], [-10, 31.4, -7.4], [10, 31.4, -7.4], [11.2, 31.4, -7.7], [11.6, 31.4, -9], [11.6, 31.4, -21]], 0.24);
    for (const x of [-11, 0, 11]) this.tube(g, chrome, [[x, 29, -7.6], [x, 30.2, -7.55], [x, 31.4, -7.45]], 0.2);

    this.shadow(1.8, -5.5, 32, 36, 0.3, 0.72);
    this.shadow(5.5, -5.5, 41, 40, 0.75, 0.4);
  }

  /** Draws a picture with the page's own font. */
  private picture(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const texture = new THREE.CanvasTexture(canvas), paint = () => { const c = canvas.getContext('2d')!; c.clearRect(0, 0, width, height); draw(c); texture.needsUpdate = true; };
    texture.anisotropy = 8;
    paint();
    document.fonts?.load("700 40px 'Onest Variable'").then(paint).catch(() => {});
    return { canvas, texture };
  }

  private buildGauges() {
    const chrome = this.make(metalFragment, {}, { side: THREE.DoubleSide }), black = matte(this.make, '#15100e', 0.4), red = matte(this.make, '#b3341a', 0.4);
    const gauge = (x: number, unit: string, from: number, to: number, every: number, good: [number, number]) => {
      const holder = new THREE.Group();
      holder.position.set(x, 23.4, -6.5);
      place(holder, new THREE.LatheGeometry(rounded([[2.2, 0.9], [2.45, 1.05], [2.7, 0.9], [2.75, 0], [2.2, 0]], 0.12), 120).rotateX(Math.PI / 2), chrome);
      const { texture } = this.picture(512, 512, (c) => {
        const at = (value: number, r: number) => { const a = Math.PI / 2 + angleOn(value, from, to); return [256 + Math.cos(a) * r, 256 - Math.sin(a) * r] as const; };
        c.fillStyle = '#f6eddc'; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill();
        c.lineCap = 'butt';
        c.strokeStyle = '#5c9a72'; c.lineWidth = 16; c.beginPath();
        c.arc(256, 256, 214, -Math.PI / 2 - angleOn(good[0], from, to), -Math.PI / 2 - angleOn(good[1], from, to)); c.stroke();
        c.fillStyle = c.strokeStyle = '#24130d';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "700 46px 'Onest Variable', sans-serif";
        for (let v = from; v <= to; v += every / 4) {
          const big = Math.abs((v - from) / every - Math.round((v - from) / every)) < 0.01;
          c.lineWidth = big ? 9 : 4; c.beginPath(); c.moveTo(...at(v, 224)); c.lineTo(...at(v, big ? 188 : 204)); c.stroke();
          if (big) c.fillText(String(v), ...at(v, 146));
        }
        c.font = "600 40px 'Onest Variable', sans-serif"; c.fillText(unit, 256, 372);
      });
      place(holder, new THREE.CircleGeometry(2.24, 96), this.make(faceFragment, { uPicture: { value: texture }, uGlow: { value: 0 } })).position.z = 0.35;
      const needle = (material: THREE.Material, length: number, width: number, z: number) => {
        const shape = new THREE.Shape([new THREE.Vector2(-width, -0.45), new THREE.Vector2(width, -0.45), new THREE.Vector2(width * 0.3, length), new THREE.Vector2(-width * 0.3, length)]);
        const n = new THREE.Group();
        place(n, new THREE.ShapeGeometry(shape), material);
        n.position.z = z;
        holder.add(n);
        return n;
      };
      const mark = needle(red, 1.86, 0.05, 0.42), main = needle(black, 1.66, 0.09, 0.5);
      place(holder, new THREE.SphereGeometry(0.24, 32, 16), black).position.z = 0.5;
      this.group.add(holder);
      return { mark, main };
    };
    const heat = gauge(-4.7, '°C', 80, 100, 5, [90, 96]), pressure = gauge(4.7, 'bar', 0, 16, 4, [8, 10]);
    heat.mark.visible = false;
    return { pressure: pressure.main, mark: pressure.mark, heat: heat.main };
  }

  private show(text: string) {
    if (this.screen.text === text) return;
    this.screen.text = text;
    this.paintScreen();
  }
  private paintScreen() {
    const { canvas, texture, text } = this.screen, c = canvas.getContext('2d')!;
    c.fillStyle = '#160c08'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = '#ffb35c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "700 92px 'Onest Variable', sans-serif";
    c.fillText(text, canvas.width / 2, canvas.height / 2 + 5);
    texture.needsUpdate = true;
  }

  private buildGrinder() {
    const g = this.grinder, chrome = this.make(metalFragment, {}, { side: THREE.DoubleSide }), steel = this.steel(), dark = this.steel(1), wood = matte(this.make, '#2a1610', 0.5);
    g.position.x = GRINDER;
    this.group.add(g);
    this.box(g, steel, [0, FLOOR + 1.3, -0.6], [11.4, 2.2, 15], 0.8);
    this.box(g, steel, [0, 6.6, -4.6], [9.6, 17.6, 8.6], 1.2);
    this.box(g, dark, [0, 11.8, 1.4], [6.4, 5.4, 6.6], 0.9);
    place(g, new THREE.LatheGeometry(rounded([[1.5, 9.3], [1.15, 8.5], [1.0, 8.5], [1.3, 9.3]], 0.05), 64), chrome).position.z = 3.4;
    // Shelf that weighs the portafilter
    this.box(g, dark, [0, 2.35, 2.2], [6.6, 0.55, 5.2], 0.25);
    for (const x of [-1, 1]) this.box(g, chrome, [x * 2.95, 4.35, 1.3], [0.45, 3.6, 0.45], 0.2);

    // Display and grind dial on the front
    const canvas = document.createElement('canvas');
    canvas.width = 420; canvas.height = 150;
    const texture = new THREE.CanvasTexture(canvas);
    this.screen = { canvas, texture, text: 'Grind 6' };
    this.paintScreen();
    document.fonts?.load("700 40px 'Onest Variable'").then(() => this.paintScreen()).catch(() => {});
    place(g, new THREE.PlaneGeometry(4.3, 1.54), this.make(faceFragment, { uPicture: { value: texture }, uGlow: { value: 1 } })).position.set(0, 12.6, 4.72);

    // Collar that sets the grind, under the hopper
    this.dial = new THREE.Group();
    this.dial.rotation.order = 'YXZ';
    this.dial.rotation.x = -Math.PI / 2;
    this.dial.position.set(0, 15.4, -4.2);
    place(this.dial, new THREE.LatheGeometry(rounded([[0, 0], [4.3, 0], [4.3, 1.3], [3.7, 1.6], [0, 1.6]], 0.15), 120).rotateX(Math.PI / 2), chrome);
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, m = this.box(this.dial, dark, [Math.cos(a) * 4.28, Math.sin(a) * 4.28, 0.65], [0.16, 0.3, 0.95], 0.07); m.rotation.z = a; }
    this.box(this.dial, wood, [0, -5.2, 0.65], [0.7, 2.2, 0.7], 0.33);
    g.add(this.dial);

    // Hopper and its beans
    const glass = this.make(hopperFragment, {}, { ...SEE, side: THREE.DoubleSide });
    const cone = place(g, new THREE.LatheGeometry(rounded([[2.9, 17], [3.1, 17.6], [6.1, 21.6], [6.3, 27.4], [6.15, 27.4], [5.95, 21.7], [2.95, 17.7]], 0.3), 120), glass);
    cone.position.z = -4.2; cone.renderOrder = 6;
    place(g, new THREE.LatheGeometry(rounded([[0, 27.9], [0.9, 27.9], [1.0, 28.9], [1.7, 29.0], [1.7, 29.6], [0, 29.7]], 0.2), 72), wood).position.z = -4.2;
    place(g, new THREE.LatheGeometry(rounded([[0, 27.2], [6.45, 27.2], [6.45, 27.8], [5.9, 28.1], [0, 28.1]], 0.2), 120), wood).position.z = -4.2;
    place(g, new THREE.LatheGeometry([[0, 17], [2.5, 17.1], [5.2, 21.6], [5.35, 24.2], [0, 24.4]].map(([x, y]) => new THREE.Vector2(x, y)), 48), this.make(matteFragment, { uTint: { value: this.u.uRoast.value }, uGloss: { value: 0 } })).position.z = -4.2;
    const beans = new THREE.InstancedMesh(beanGeometry(13, 9), this.make(beanFragment, { uRoast: { value: this.roast }, uOil: this.oil }), 430);
    let seed = 5;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < beans.count; i++) {
      const top = i < 130, a = random() * Math.PI * 2;
      const y = top ? 24.3 + random() * 0.35 : 17.3 + random() * 6.9, wall = y < 21.6 ? lerp(2.75, 5.45, (y - 17.3) / 4.3) : 5.55;
      const r = top ? Math.sqrt(random()) * 5.3 : wall - random() * 0.35;
      this.o.position.set(Math.cos(a) * r, y, Math.sin(a) * r - 4.2);
      this.o.rotation.set(random() * 6, random() * 6, random() * 6);
      this.o.scale.set(0.62, 0.4, 0.46);
      this.o.updateMatrix();
      beans.setMatrixAt(i, this.o.matrix);
    }
    beans.frustumCulled = false;
    g.add(beans);

    this.crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), this.make(matteFragment, { uTint: { value: this.u.uRoast.value }, uGloss: { value: 0.05 } }), 110);
    this.crumbs.frustumCulled = false;
    this.group.add(this.crumbs);
    this.shadow(0.5, -1, 19, 23, 0.42, 0.72, g);
    this.shadow(2.4, -1.5, 27, 27, 0.85, 0.38, g);
  }

  private buildStand() {
    this.group.add(this.stand);
    this.stand.position.copy(STAND).y = 0;
    place(this.stand, new THREE.LatheGeometry(rounded([[3.0, FLOOR], [4.5, FLOOR], [4.35, -1.9], [4.1, -1.62], [3.05, -1.62], [3.0, FLOOR]], 0.25), 120), matte(this.make, '#2a1610', 0.45));
    this.shadow(0.4, 0, 13, 13, 0.62, 0.72, this.stand);
    const tilt = new THREE.Group();
    place(tilt, new THREE.LatheGeometry(rounded([[0, 0], [2.64, 0], [2.64, 0.75], [2.3, 0.95], [0.75, 1.2], [0.6, 1.9], [0, 1.9]], 0.1), 140), this.make(metalFragment, {}, { side: THREE.DoubleSide }));
    place(tilt, new THREE.LatheGeometry(flowing([[0, 1.8], [0.68, 1.85], [0.66, 2.4], [0.8, 3.4], [1.25, 4.6], [1.5, 5.6], [1.3, 6.5], [0.7, 7.0], [0, 7.1]]), 80), matte(this.make, '#5a2413', 0.6));
    this.tamper.add(tilt);
    this.group.add(this.tamper);
  }

  private buildDrops() {
    this.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), this.make(matteFragment, { uTint: this.dropTint, uGloss: { value: 0.7 } }), 6);
    this.drops.frustumCulled = false;
    this.group.add(this.drops);
  }
}

/** Gauge hands sweep 270 degrees, clockwise, starting at the lower left. */
function angleOn(value: number, from: number, to: number) { return lerp(Math.PI * 0.75, -Math.PI * 0.75, clamp((value - from) / (to - from))); }

