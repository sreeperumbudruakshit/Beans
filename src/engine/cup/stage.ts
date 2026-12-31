// The one 3D cup used by the whole site.
//   const stage = new Stage(element);
//   stage.show(drink);    // drains, reshapes and refills
//   stage.replay();
import * as THREE from 'three';
import { ingredients } from '../../data/coffees/ingredients';
import { TOPPINGS, type Drink } from '../../data/types';
import { vessels } from '../../data/coffees/vessels';
import { beanGeometry, handleGeometry, iceGeometry, latheGeometry, Pose, saucerGeometry, STEM, stemGeometry, writeOutlines } from './geometry';
import { CUBES, cubesFor, cubeSide, iceTop, restingCubes, type CubeRest } from './ice';
import { Labels, type Tuner } from './labels';
import { LivePour } from './live';
import { Machine, type Make } from '../machine/machine';
import { approach, clamp, easeInOut, lerp, smooth } from '../math';
import { emptyState, FALL, ICE_TIME, pourAt, timeOf, type PourState } from './pour';
import * as glsl from './shaders';
import { angleFor, distanceFor, inkFor, PITCH, SAUCER_LIFT, type Spot } from '../view';
import { CupShape, IcePile } from './volume';

const DRAIN = 0.55, RESHAPE = 0.8;
const PIXEL_RATIOS = [2, 1.6, 1.3, 1]; // stepped down if the device can't keep up
// Beans on the table: [angle, distance from the cup, turn].
const BEANS: [number, number, number][] = [[2.42, 1.5, 0.4], [2.62, 3.1, 2.2], [2.86, 2.3, 1.1], [2.74, 1.0, 4.0], [3.1, 1.7, 5.3], [0.36, 2.0, 0.9], [0.62, 1.4, 3.6], [0.5, 3.4, 2.4]];

/** Everything worked out ahead of time for one drink. */
interface Prepared { live?: LivePour; drink: Drink; cup: CupShape; pose: Pose; pile?: IcePile; cubes?: CubeRest[]; side: number; state: PourState }

/** Something built around the cup, such as the espresso machine. It takes over the camera and the pour. */
export interface Rig {
  group: THREE.Group;
  /** Makes its parts, one at a time. */
  build(): Iterable<void>;
  /** What the camera looks at, how many cm wide the picture is there, and from which angle. */
  view: { x: number; y: number; z: number; span: number; pitch: number; yaw: number };
  update(dt: number, time: number, still: boolean): void;
  /** What is in the cup now. */
  pour(out: PourState): void;
  dye: { coffee: THREE.Color; crema: THREE.Color; stream: THREE.Color };
  /** Height the coffee falls from, and how thick each of the two streams is, in cm. */
  spouts: number;
  streams: [number, number];
  /** Set by the stage: height of the coffee in the cup. */
  surface: number;
}
/** Clear things: their colours are already multiplied by their opacity, so reflections can add light. */
export const SEE: THREE.ShaderMaterialParameters = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

const linear = (color: string) => new THREE.Color(color);
const random = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export class Stage {
  readonly canvas: HTMLCanvasElement;
  /** Average milliseconds per frame, for the frame-rate readout. */
  frameMs = 16.7;
  pixelRatio = 1;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(22, 1, 1, 400);
  private cup = new THREE.Group();
  private liquid = new THREE.Group();
  private labels: Labels;
  private cache = new Map<string, Prepared>();
  private now?: Prepared;
  private next?: Prepared;
  private phase: 'drain' | 'reshape' | 'pour' = 'pour';
  private spot: Spot = { x: 0, y: 0, size: 400 }; private spotTo: Spot = { x: 0, y: 0, size: 400 }; private placed = false; private inkTimer = 0; private paused = false; private run = () => {};
  private rig?: Rig; private make!: Make; private machine!: Machine; private roasting = false; private swap = 0;
  /** Called after the canvas changes size, to say where the cup goes now. */
  onResize?: () => void;
  /** Phones and small tablets, where the picture is part of the page. */
  private inPage = matchMedia('(max-width: 899px)');
  private scrolled = -1000;
  /** Amounts beside the cup. */
  showLabels = true;
  /** Lets the amounts beside the cup be changed. */
  set tuner(tuner: Tuner) { this.labels.tuner = tuner; }
  refresh() { this.labels.refresh(); }
  /** Labels stay below this, in pixels from the top of the canvas. */
  labelTop = 40;
  /** Make your own: where a dashed line shows the drink reaching next, in ml. */
  mark?: number;
  private marked = 0; private markAt = 0;
  private iceAge = new Float32Array(CUBES).fill(99); private iceSize = new Float32Array(CUBES).fill(1); private iceFrom?: IcePile; private iceBlend = 1; private topUp = false;
  private phaseTime = 0; private stop = Infinity; private held = 0;
  private pose = new Pose();
  private fromPose = new Pose();
  private still = matchMedia('(prefers-reduced-motion: reduce)');
  private width = 0; private height = 0; private quality = 0; private slowFor = 0; private goodFor = 0; private awakeFor = 0; private retries = 1;
  private time = 0; private last = 0;
  private spin = 0; private spinSpeed = 0; private dragging = false;
  private lastSpin = 0; private drinkSpin = 0; private drinkSpeed = 0;
  private tilt = new THREE.Vector2(); private tiltSpeed = new THREE.Vector2();
  private agitation = 0; private steam = 0; private frost = 0; private drained = 0; private level = 0; private foam = 0; private iceOn = 0; private aside = 0;
  private onScreen = true;

  // Shared by several materials: changing the value here changes it everywhere.
  private u = {
    uBg: { value: linear('#888') }, uTime: { value: 0 },
    uShape: { value: new Float32Array(glsl.BODY_POINTS * 4) }, uLiquidShape: { value: new Float32Array((glsl.RINGS + 1) * 4) },
    uPanels: { value: new THREE.Vector3() }, uBase: { value: 1 }, uTall: { value: 6 }, uFrost: { value: 0 }, uFrostTop: { value: 0 }, uBottom: { value: new THREE.Color() }, uFull: { value: 0 },
    uLevel: { value: 0 }, uTilt: { value: this.tilt }, uRadius: { value: 1 },
    uIce: { value: new Float32Array(CUBES * 16) }, uIceHalf: { value: 1 }, uIceOn: { value: 0 },
    uCount: { value: 1 }, uChurn: { value: 0 }, uSkin: { value: 0 }, uSkinColor: { value: new THREE.Color() },
    uBound: { value: new Float32Array(glsl.MAX_LAYERS) }, uBlend: { value: new Float32Array(glsl.MAX_LAYERS) }, uFoam: { value: new Float32Array(glsl.MAX_LAYERS) },
    uColor: { value: Array.from({ length: glsl.MAX_LAYERS }, () => new THREE.Color()) },
    uAgitation: { value: 0 }, uCrema: { value: 0 }, uArt: { value: 0 }, uMarble: { value: 0 }, uLanding: { value: 0 }, uFoamTop: { value: 0 },
    uTop: { value: new THREE.Color() }, uUnder: { value: new THREE.Color() },
    uOnTop: { value: new Float32Array(TOPPINGS.length) }, uOnTopColor: { value: TOPPINGS.map(() => new THREE.Color()) },
    uFrom: { value: 0 }, uTo: { value: 0 }, uThick: { value: 0.2 }, uWobble: { value: 1 }, uPour: { value: new THREE.Color() }, uFadeIn: { value: 3 },
    uSlice: { value: new Float32Array(glsl.SHADOW_SLICES * 4) }, uSliceFull: { value: 0 }, uShow: { value: 1 }, uSaucer: { value: 0 }, uFoot: { value: 2 }, uLiftY: { value: SAUCER_LIFT },
    uSteam: { value: 0 }, uEdge: { value: 1 },
  };
  private background = new THREE.Color();
  private colors = Object.fromEntries(Object.entries(ingredients).map(([id, i]) => [id, linear(i.color)]));
  private surfaceColor = new THREE.Color();

  private wall!: THREE.Mesh; private surface!: THREE.Mesh; private ice!: THREE.InstancedMesh; private streams: THREE.Mesh[] = [];
  private saucer!: THREE.Mesh; private stem!: THREE.Mesh; private handle!: THREE.Group; private handleShape!: THREE.BufferGeometry; private grip?: Pose['grip']; private steamPlane!: THREE.Mesh;
  private beans!: THREE.InstancedMesh; private blobs!: THREE.InstancedMesh; private beansAt = -1; private beanSize = 1;

  // Scratch objects, so nothing is created while animating.
  private m = new THREE.Matrix4(); private o = new THREE.Object3D(); private p = new THREE.Vector3(); private euler = new THREE.Euler(); private quat = new THREE.Quaternion(); private one = new THREE.Vector3(1, 1, 1);
  private middles = new Float32Array(glsl.MAX_LAYERS); private edges = new Float32Array(glsl.MAX_LAYERS);

  /** `later` leaves the building to `gently`. */
  constructor(private host: HTMLElement, later = false) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    // Checking a shader for mistakes makes the browser stop and wait for it, so that's only for development.
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('aria-hidden', 'true');
    host.append(this.canvas);
    this.labels = new Labels(host);
    if (later) return;
    for (const _ of this.build()); // all of it, in one go
    this.listen();
    // Compile everything now, so the first change of cup doesn't stutter.
    this.renderer.compile(this.scene, this.camera);
  }

  /** Builds the same stage in small pieces, so an animation on the page keeps moving. `turn` waits for the next frame. */
  static async gently(host: HTMLElement, turn: () => Promise<void>) {
    const stage = new Stage(host, true);
    await turn();
    for (const _ of stage.build()) await turn();
    await turn();
    stage.listen();
    for (const mesh of stage.meshes()) { stage.renderer.compile(mesh, stage.camera, stage.scene); await turn(); }
    // The graphics card finishes them on its own. Asking about one too early would freeze the page.
    await stage.renderer.compileAsync(stage.scene, stage.camera);
    return stage;
  }
  /** Draws every part once, one per turn, while the canvas is still hidden. The first draw of anything is slow. */
  async warm(turn: () => Promise<void>) {
    const { scene, camera, renderer } = this, WARM = 1;
    for (const mesh of this.meshes()) {
      await turn();
      const hidden: THREE.Object3D[] = [];
      scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
      mesh.layers.enable(WARM);
      camera.layers.set(WARM);
      renderer.render(scene, camera);
      camera.layers.set(0);
      mesh.layers.disable(WARM);
      for (const o of hidden) o.visible = false;
    }
  }
  private meshes() { const all: THREE.Mesh[] = []; this.scene.traverse((o) => { if (o instanceof THREE.Mesh) all.push(o); }); return all; }

  // ---------- changing drink ----------
  show(drink: Drink, stop = Infinity) {
    const target = this.prepare(drink);
    this.stop = stop;
    if (!this.roasting) this.setBackground(drink.background);
    if (!this.now) {
      this.u.uBg.value.copy(this.background);
      this.begin(target);
      this.pose.copy(target.pose);
      this.applyPose();
      this.startPour();
      return;
    }
    if (this.next === target || (!this.next && this.now === target && this.phase === 'reshape')) return;
    if (this.phase === 'reshape') { this.fromPose.copy(this.pose); this.begin(target); this.phaseTime = 0; return; }
    this.next = target;
    if (this.phase === 'pour') { this.phase = 'drain'; this.phaseTime = 0; this.drained = 0; }
  }
  replay() { if (this.now) this.show(this.now.drink); }
  /** Pours the first `count` layers, then waits. Starts again only if the cup already holds that much, or something else. */
  pourTo(count: number, drink = (this.next ?? this.now)?.drink) {
    if (!this.now || !drink) return;
    const stop = count >= drink.layers.length ? Infinity : timeOf(drink, count, 0);
    if ((this.next ?? this.now).drink !== drink) return this.show(drink, stop);
    const changing = this.next || this.phase !== 'pour', finished = stop === Infinity && this.now.state.since > 0;
    if (!changing && (this.phaseTime >= stop || finished)) return this.show(drink, stop);
    this.stop = stop;
    // Past the end of the last stream, so it doesn't show again.
    if (this.held) this.phaseTime += FALL / 2;
    if (!changing && this.still.matches) this.phaseTime = 40;
  }

  /** Where the cup sits, in pixels from the top left of the canvas. It glides there unless told to snap. */
  place(x: number, y: number, size: number, snap = false) {
    Object.assign(this.spotTo, { x, y, size });
    if (snap || !this.placed) Object.assign(this.spot, this.spotTo);
    this.placed = true;
  }
  /** Stop drawing while something covers the cup. */
  pause(on: boolean) { if (on !== this.paused) { this.paused = on; this.run(); } }
  /** Draw one frame straight away. */
  draw() { this.update(0); }

  /** Shows a roasted bean and portafilter in place of the cup, or the cup again with no argument. */
  showRoast(roast?: { color: string; oil: number; background: string }) {
    this.roasting = !!roast;
    if (roast) { this.machine.set(roast.color, roast.oil); this.setBackground(roast.background); }
    else if (this.now) this.setBackground((this.next ?? this.now).drink.background);
  }
  /** Skips to the end of what `showRoast` started. */
  settleRoast() { this.swap = this.roasting ? 1 : 0; this.machine.settle(); this.u.uBg.value.copy(this.background); }
  /** The bean and portafilter have finished changing, so a picture of them would look the same. */
  get roastSettled() { return this.roasting && this.swap === 1 && this.machine.settled && this.near(this.u.uBg.value, this.background); }
  private near(a: THREE.Color, b: THREE.Color) { return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.004; }

  /** What's on the canvas as a picture, as sharp as the screen can show. */
  picture() {
    this.pixelRatio = Math.min(devicePixelRatio || 1, 3);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.u.uEdge.value = this.canvas.width;
    this.draw();
    const made = new Promise<Blob | null>((done) => this.canvas.toBlob(done));
    this.resize();
    this.draw();
    return made;
  }

  /**
   * Make your own: changes what's in the cup, and pours or takes away only the difference.
   * `recipe` is the same drink as the one from the menu that's in the cup now, but ready to change.
   */
  mix(drink: Drink, recipe?: Drink) {
    if (recipe && this.now && !this.now.live && this.phase === 'pour' && !this.next && this.now.drink.id === recipe.id) {
      const live = new LivePour(recipe, 0, this.now.state);
      this.now = { ...this.now, drink: recipe, live, state: live.state };
      this.stop = Infinity; this.held = 0;
    }
    const old = this.now?.drink, target = this.prepare(drink);
    const live = this.now?.live;
    if (!live || this.phase !== 'pour' || this.next || old!.vessel !== drink.vessel) return this.show(drink);
    const before = old!.ice ? cubesFor(old!.ice.grams) : 0, after = drink.ice ? cubesFor(drink.ice.grams) : 0;
    if (before !== after) {
      this.iceFrom = this.now!.pile; this.iceBlend = 0; this.topUp = true;
      for (let i = before; i < after; i++) { this.iceAge[i] = -0.1 - (i - before) * 0.13; this.iceSize[i] = 1; }
    }
    live.change(drink);
    this.follow(live, target);
  }
  /** Carries on with the same pour after the amounts have changed. */
  private follow(live: LivePour, target: Prepared) {
    const seen = new Map(this.now!.drink.layers.map((l, i) => [l.key, this.u.uColor.value[i].clone()]));
    this.begin({ ...target, live, drink: live.drink, state: live.state }, true);
    live.drink.layers.forEach((l, i) => { const color = seen.get(l.key); if (color) this.u.uColor.value[i].copy(color); });
  }

  /** Builds something around the cup, in small pieces like `gently`. */
  async mount<T extends Rig>(start: (make: Make) => T, turn: () => Promise<void>): Promise<T> {
    const rig = start(this.make), parts: THREE.Mesh[] = [];
    for (const _ of rig.build()) await turn();
    rig.group.traverse((o) => { if (o instanceof THREE.Mesh) parts.push(o); });
    for (const part of parts) { this.renderer.compile(part, this.camera, this.scene); await turn(); }
    this.rig = rig;
    this.scene.add(rig.group);
    await this.renderer.compileAsync(this.scene, this.camera);
    return rig;
  }

  setBackground(color: string) {
    const root = document.documentElement.style, ink = inkFor(color);
    this.background.set(color);
    root.setProperty('--stage', color);
    // The strip above the page on a phone, with the clock in it, follows the page's colour.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    // The text changes colour once, half way through the background's fade. Fading it too would
    // restyle the whole page on every frame.
    clearTimeout(this.inkTimer);
    if (root.getPropertyValue('--ink') !== ink) this.inkTimer = window.setTimeout(() => root.setProperty('--ink', ink), 180);
  }

  /** Jump to a moment of the pour. For tests and screenshots. */
  jump(seconds: number) { this.phaseTime = seconds; for (let i = 0; i < CUBES; i++) this.iceAge[i] = seconds - 0.3 - i * 0.13; this.awakeFor = 0; this.surfaceColor.copy(this.u.uSkinColor.value); }
  get busy() { return this.phase !== 'pour' || (this.now?.state.since ?? -1) < 0; }

  private prepare(drink: Drink) {
    let ready = drink.custom ? undefined : this.cache.get(drink.id);
    if (ready && ready.drink !== drink) ready = undefined; // the same coffee, with other amounts
    if (!ready) {
      const cup = new CupShape(vessels[drink.vessel]), grams = drink.ice?.grams;
      ready = {
        drink, cup, pose: Pose.of(cup), state: emptyState(drink), side: grams || drink.custom ? cubeSide(grams ?? 120) : 0,
        pile: grams ? new IcePile(cup, grams, iceTop(cup, grams)) : undefined, cubes: grams || drink.custom ? restingCubes(grams ?? 120) : undefined,
      };
      if (drink.custom) { ready.live = new LivePour(drink); ready.state = ready.live.state; }
      else this.cache.set(drink.id, ready);
    }
    return ready;
  }

  private begin(target: Prepared, keep = false) {
    this.now = target;
    this.next = undefined;
    const { layers, surface } = target.drink, u = this.u;
    u.uCount.value = layers.length;
    layers.forEach((layer, i) => {
      u.uColor.value[i].copy(this.colors[layer.ingredient]);
      const { foam, bits } = ingredients[layer.ingredient];
      u.uFoam.value[i] = bits ? { pearls: 2, cubes: 3 }[bits] : foam ? 1 : 0;
    });
    u.uBottom.value.copy(this.firstColor());
    u.uSkinColor.value.set(surface.color);
    u.uIceHalf.value = target.side / 2;
    this.labels.set(target.drink, keep);
  }
  private firstColor() { const [first, over] = this.now!.drink.layers; return over?.mixed ? this.u.uColor.value[0] : this.colors[first?.ingredient ?? 'espresso']; }

  private startPour() {
    this.phase = 'pour';
    this.phaseTime = this.still.matches ? 40 : 0;
    const { live, drink } = this.now!, cubes = drink.ice ? cubesFor(drink.ice.grams) : 0;
    if (live) this.now!.state = (this.now!.live = new LivePour(drink, 0.2 + (cubes ? ICE_TIME : 0))).state;
    for (let i = 0; i < CUBES; i++) { this.iceAge[i] = this.still.matches ? 9 : -0.3 - i * 0.13; this.iceSize[i] = i < cubes ? 1 : 0; }
    this.iceBlend = 1; this.topUp = false;
    this.drained = 0; this.frost = this.still.matches ? 1 : 0; this.agitation = 0;
    this.surfaceColor.copy(this.firstColor());
  }

  // ---------- every frame ----------
  private tick = (ms: number) => {
    const raw = ms - this.last;
    this.last = ms;
    // On phones the picture scrolls with the page. If nothing is happening in it, it holds still until the scrolling
    // stops, so the phone only has to move it, and a finger on its way past can't make it shake.
    if (this.inPage.matches && ms - this.scrolled < 160 && this.idle) { this.awakeFor = 0; return; }
    if (raw > 0 && raw < 400) { this.frameMs += (raw - this.frameMs) * 0.05; this.adapt(raw / 1000); }
    if (this.now && this.width) this.update(Math.min(raw / 1000, 0.05));
  };

  /** Nothing is being poured, turned or changed. Only steam and slow swaying are left. */
  private get idle() {
    const s = this.spot, to = this.spotTo;
    return (this.roasting || (!this.busy && !this.next)) && !this.dragging && this.swap === (this.roasting ? 1 : 0) && Math.abs(this.spinSpeed) < 0.02
      && Math.abs(s.x - to.x) + Math.abs(s.y - to.y) + Math.abs(s.size - to.size) < 0.5;
  }

  /** Lowers the drawing resolution if frames stay slow, and tries raising it again up to twice. */
  private adapt(dt: number) {
    this.awakeFor += dt;
    if (this.awakeFor < 1.5) return;
    const slow = this.frameMs > 20;
    this.slowFor = slow ? this.slowFor + dt : 0;
    this.goodFor = slow ? 0 : this.goodFor + dt;
    if (this.slowFor > 0.8 && this.quality < PIXEL_RATIOS.length - 1) this.setQuality(this.quality + 1);
    else if (this.goodFor > 12 && this.quality > 0 && this.retries > 0) { this.retries--; this.setQuality(this.quality - 1); }
  }
  private setQuality(level: number) {
    this.quality = level;
    this.slowFor = this.goodFor = this.awakeFor = 0;
    this.resize();
  }

  private update(dt: number) {
    const u = this.u;
    this.time += dt;
    this.phaseTime += dt;
    u.uTime.value = this.still.matches ? 3 : this.time;
    u.uBg.value.lerp(this.background, approach(this.still.matches ? 60 : 5, dt));

    if (this.phase === 'drain' && (this.phaseTime >= DRAIN || this.still.matches)) {
      const same = this.next!.cup.vessel.id === this.now!.cup.vessel.id;
      this.fromPose.copy(this.pose);
      this.begin(this.next!);
      this.level = 0;
      this.phase = 'reshape';
      this.phaseTime = same ? RESHAPE : 0;
    }
    if (this.phase === 'reshape') {
      const t = this.still.matches ? 1 : easeInOut(this.phaseTime / RESHAPE);
      this.pose.blend(this.fromPose, this.now!.pose, t);
      this.applyPose();
      if (t >= 1) this.startPour();
    }
    // Waiting part way through a recipe: the last stream still finishes falling.
    if (this.phase === 'pour' && this.phaseTime >= this.stop) { this.phaseTime = this.stop; this.held += dt; } else this.held = 0;

    this.moveCup(dt);
    this.swapMachine(dt);
    this.rig?.update(dt, this.time, this.still.matches);
    this.aim(dt);
    this.fill(dt);
    this.renderer.render(this.scene, this.camera);
  }

  /** The cup shrinks away, then the bean and portafilter pop up, and the other way round. */
  private swapMachine(dt: number) {
    const to = this.roasting ? 1 : 0, step = this.still.matches ? 1 : dt / 0.5;
    this.swap = to > this.swap ? Math.min(1, this.swap + step) : Math.max(0, this.swap - step);
    const cup = 1 - smooth(this.swap * 2), machine = smooth(this.swap * 2 - 1);
    this.cup.visible = cup > 0.001;
    this.cup.scale.setScalar(Math.max(cup, 0.001));
    this.saucer.scale.setScalar(Math.max(this.pose.saucer * cup, 0.001));
    this.saucer.visible = this.pose.saucer * cup > 0.01;
    this.u.uShow.value = cup;
    this.machine.group.visible = machine > 0.001;
    this.machine.group.scale.setScalar(Math.max(machine, 0.001));
    if (this.machine.group.visible) this.machine.update(dt, this.inPage.matches ? 0 : this.time, this.spin, this.still.matches); // no swaying on phones: it looks like shaking as the page scrolls
    this.beans.visible = this.blobs.visible = cup > 0.001 && !this.rig;
    if (this.beans.visible) this.placeBeans(this.beansAt, cup);
  }

  private fill(dt: number) {
    const pouringPhase = this.phase === 'pour', live = this.now!.live;
    if (live && pouringPhase) {
      live.step(dt, this.still.matches);
      if (live.spent) { live.change({ ...live.drink, layers: live.drink.layers.filter((l) => l.ml > 0) }); this.follow(live, this.now!); }
      live.drink.layers.forEach((l, i) => this.u.uColor.value[i].lerp(this.colors[l.ingredient], approach(3, dt)));
    }
    const { drink, cup, state } = this.now!, u = this.u;
    this.iceBlend = this.still.matches ? 1 : Math.min(1, this.iceBlend + dt / 0.7);
    const heightFor = (ml: number) => this.heightFor(ml);
    if (this.rig) {
      const { coffee, crema } = this.rig.dye;
      if (pouringPhase) this.rig.pour(state);
      for (const c of [this.colors.espresso, u.uColor.value[0], u.uBottom.value]) c.copy(coffee);
      for (const c of [u.uColor.value[1], u.uSkinColor.value]) c.copy(crema);
      if (pouringPhase) this.surfaceColor.copy(crema);
    } else if (pouringPhase && !live) pourAt(drink, this.phaseTime, state);
    if (pouringPhase && !live) drink.layers.forEach((l, i) => {
      if (!l.mixed) return;
      const share = smooth(state.layers[i].amount);
      for (const at of [i - 1, i]) u.uColor.value[at].lerpColors(this.colors[drink.layers[at].ingredient], this.colors[l.mixed], share);
      if (i === 1) u.uBottom.value.copy(u.uColor.value[0]);
    });
    let total = 0;
    for (const layer of state.layers) total += layer.ml;
    if (this.phase === 'drain') this.drained = total * smooth(this.phaseTime / DRAIN);
    if (this.phase === 'reshape') this.drained = total;

    // Heights of each layer, from the bottom.
    let sum = 0;
    const lift = this.pose.lift + this.pose.base;
    for (let i = 0; i < state.layers.length; i++) {
      const bottom = heightFor(Math.max(0, sum - this.drained));
      sum += state.layers[i].ml;
      const top = heightFor(Math.max(0, sum - this.drained));
      u.uBound.value[i] = top;
      const layer = drink.layers[i], churn = layer.rises ? state.churn : 0;
      const settle = Math.exp(-Math.max(0, state.layers[i].local) * 0.55);
      u.uBlend.value[i] = Math.min((layer.blend ?? 0.12) + churn * 1.5 + (layer.rises ? 0 : settle * 0.5), Math.max(0.05, top * 0.8));
      const middle = (bottom + top) / 2, edge = cup.radiusAt(middle) + this.pose.wall;
      this.edges[i] = this.screenX(edge, lift + middle);
      this.middles[i] = this.screenY(edge, lift + middle);
    }
    // Foam lies over the ice, so the ice floats in what's under it.
    let under = state.layers.length;
    while (under > 0 && (ingredients[drink.layers[under - 1].ingredient].foam || state.layers[under - 1].ml < 0.01)) under--;
    const left = Math.max(0, total - this.drained);
    this.level = left > 0.02 ? heightFor(left) : 0;
    this.foam = Math.max(0, this.level - (under ? u.uBound.value[under - 1] : 0));
    if (this.rig) this.rig.surface = this.pose.base + this.level;
    const wet = this.level > 0.01;
    this.wall.visible = this.surface.visible = wet;
    u.uLevel.value = this.level;
    u.uRadius.value = cup.radiusAt(this.level) - 0.014;
    u.uFull.value = clamp(this.level / 0.4);
    u.uSliceFull.value = lift + this.level;
    u.uChurn.value = state.churn;

    // The surface: which liquid is on top, and what it is doing.
    const falling = pouringPhase && state.pouring >= 0 && state.local > 0 && state.local < state.duration;
    this.agitation += ((falling ? 1 : 0) - this.agitation) * approach(falling ? 7 : 1.5, dt);
    u.uAgitation.value = this.agitation;
    let topLayer = 0;
    for (let i = 0; i < state.layers.length; i++) if (state.layers[i].amount > 0.01) topLayer = i;
    const last = drink.layers.length - 1, done = last >= 0 && topLayer === last ? state.layers[last].amount : 0;
    const look = drink.surface.look;
    const wanted = topLayer > 0 ? u.uSkinColor.value : this.firstColor();
    this.surfaceColor.lerp(wanted, this.phaseTime > 13 ? 1 : approach(look === 'crema' ? 5 : 1.7, dt));
    u.uTop.value.copy(this.surfaceColor);
    u.uUnder.value.copy(this.firstColor());
    u.uCrema.value = look === 'crema' && last >= 0 ? clamp(state.layers[last].amount * 5) : 0;
    u.uMarble.value = look === 'marbled' ? clamp(done * 3) : 0;
    u.uArt.value = look === 'art' && topLayer === last ? smooth((done - 0.5) / 0.5) : 0;
    u.uFoamTop.value = look === 'art' || (look === 'foam' && topLayer === last) ? clamp(topLayer) : 0;
    u.uSkin.value = look === 'art' && topLayer > 0 ? 0.85 : 0;

    this.pourStreams(state, pouringPhase);
    this.moveIce(pouringPhase, dt);

    // Whatever goes on top, a little at a time once the last pour is over.
    const finished = pouringPhase && state.since > 0.15 && last >= 0;
    TOPPINGS.forEach((kind, i) => {
      const topping = drink.topping?.find((t) => t.kind === kind), on = !!topping && finished, step = this.still.matches ? 1 : dt / (on ? 1.1 : 0.3);
      if (topping) u.uOnTopColor.value[i].copy(this.dye(topping.color));
      u.uOnTop.value[i] = on ? Math.min(1, u.uOnTop.value[i] + step) : Math.max(0, u.uOnTop.value[i] - step);
    });

    // Steam and cold arrive once the drink is ready.
    const ready = pouringPhase && state.since > -0.4 && last >= 0;
    this.steam += ((ready && drink.hot ? 1 : 0) - this.steam) * approach(ready ? 0.9 : 6, dt);
    const cupSteam = this.steam * (look === 'crema' ? 0.75 : 1);
    u.uSteam.value = this.swap > 0.5 ? smooth(this.machine.smoke) * 0.9 : cupSteam * (1 - this.swap * 2);
    const top = this.pose.lift + this.pose.base + this.pose.height;
    this.steamPlane.position.y = this.swap > 0.5 ? 7.6 : top - this.pose.height * 0.22;
    this.steamPlane.visible = u.uSteam.value > 0.01;
    const cold = pouringPhase && !drink.hot && (state.layers[0]?.amount ?? 0) > 0.5;
    this.frost = cold ? Math.min(1, this.frost + dt / 9) : Math.max(0, this.frost - dt * 3);
    u.uFrost.value = this.frost;
    u.uFrostTop.value = this.pose.base + this.level;

    const iceY = lift + this.level + 0.35, rim = this.pose.radiusAt((this.level + 0.35) / this.pose.height) + this.pose.wall;
    const widest = this.screenX(this.pose.radii[glsl.RINGS - 1] + this.pose.wall, lift + this.pose.height);
    // Labels stay above the saucer, where they are easy to read.
    const plate = 7.2 * this.pose.saucer, reach = Math.min(plate * 0.98, this.pose.radii[glsl.RINGS - 1] + 1.6), behind = Math.sqrt(plate * plate - reach * reach);
    const lowest = this.pose.saucer > 0.5 ? this.screenY(reach, 1.4 * this.pose.saucer, -behind) - 26 : Infinity;
    this.drawMark(lift, dt, pouringPhase && !!live);
    const toppedY = lift + this.level + (drink.ice && this.foam < 0.4 ? 0.36 : 0.02);
    this.labels.update(state, this.middles, this.edges, widest, lowest, this.labelTop, this.screenY(rim, iceY), this.screenX(rim, iceY), finished ? this.screenY(rim, toppedY) : NaN, pouringPhase && this.iceShown() && this.swap < 0.05 && this.showLabels, dt, this.width);
    // Long names need room, so the cup moves left, but never off the screen.
    const side = this.screenX(-Math.max(plate, this.pose.radii[glsl.RINGS - 1] + this.pose.wall + this.pose.handle * 2.3), lift + (plate ? 0.6 : this.pose.height));
    const room = this.showLabels && !this.rig && this.swap < 0.05 ? clamp(this.aside + this.labels.missing, 0, Math.max(0, this.aside + side - 5)) : 0;
    this.aside += (room - this.aside) * (this.still.matches ? 1 : approach(4, dt));
  }
  /** A colour ready for the shaders. Kept, so nothing is created while animating. */
  private dye(color: string) { return (this.dyes[color] ??= linear(color)); }
  private dyes: Record<string, THREE.Color> = {};
  /** How high an amount of drink reaches. Ice that has just been added or taken out counts little by little. */
  private heightFor(ml: number) {
    const { cup, pile } = this.now!, high = cup.heightFor(ml, pile);
    return this.iceBlend < 1 ? lerp(cup.heightFor(ml, this.iceFrom), high, smooth(this.iceBlend)) : high;
  }
  /** A dashed ring round the inside of the glass, where the drink would reach next. */
  private drawMark(lift: number, dt: number, on: boolean) {
    const { cup, pile } = this.now!, show = on && this.mark !== undefined && this.showLabels && this.swap < 0.05;
    this.marked += ((show ? 1 : 0) - this.marked) * approach(show ? 6 : 14, dt);
    if (show) {
      const to = cup.heightFor(this.mark!, pile);
      this.markAt = this.marked < 0.05 ? to : this.markAt + (to - this.markAt) * approach(8, dt);
    }
    if (this.marked < 0.01) return this.labels.mark('', 0);
    const y = lift + this.markAt, r = cup.radiusAt(this.markAt);
    let path = '';
    for (let i = 0; i < 40; i++) {
      const a = (Math.PI * i) / 20, x = Math.cos(a) * r, z = Math.sin(a) * r;
      this.p.set(x, y, z).project(this.camera);
      path += `${i ? 'L' : 'M'}${(((this.p.x + 1) / 2) * this.width).toFixed(1)} ${(((1 - this.p.y) / 2) * this.height).toFixed(1)}`;
    }
    this.labels.mark(path + 'Z', this.marked);
  }
  private iceShown() { return !this.now!.drink.ice || this.phaseTime > 0.5; }

  private pourStreams(state: PourState, pouring: boolean) {
    const u = this.u, on = pouring && state.pouring >= 0 && this.swap === 0;
    const ingredient = on ? ingredients[this.now!.drink.layers[state.pouring].ingredient] : undefined;
    const apart = ingredient && ingredient.streams > 1 ? 0.52 : 0;
    this.streams[0].visible = on;
    this.streams[1].visible = on && apart > 0;
    if (!ingredient) return;
    const surface = this.pose.lift + this.pose.base + this.level;
    const top = this.rig?.spouts ?? this.pose.lift + this.pose.base + this.pose.height + this.pose.span * 0.42;
    const { duration } = state, local = state.local + this.held;
    if (this.held && local > duration + FALL) { this.streams[0].visible = this.streams[1].visible = false; return; }
    // Falls in from above, then runs dry from the top. Falling things speed up, hence the squares.
    const arrive = clamp((local + FALL) / FALL) ** 2, leave = clamp((local - duration) / FALL) ** 2;
    u.uFrom.value = lerp(top, surface, leave);
    u.uTo.value = lerp(top, surface, arrive);
    u.uFadeIn.value = local > duration ? 0.05 : this.pose.span * 0.16;
    const opening = 0.35 + 0.65 * smooth(local / 0.4) * (1 - 0.6 * smooth((local - duration * 0.8) / (duration * 0.2)));
    u.uThick.value = ingredient.thickness * opening;
    u.uWobble.value = ingredient.foam ? 1.5 : apart ? 0.6 : 1;
    u.uPour.value.copy(this.colors[this.now!.drink.layers[state.pouring].ingredient]);
    // A thin stream of espresso lets light through, so it looks lighter than a glass of it.
    if (apart) u.uPour.value.lerp(this.colors.crema, 0.28);
    u.uLanding.value = apart;
    this.streams[0].position.x = -apart;
    this.streams[1].position.x = apart;
    if (this.rig) {
      u.uFadeIn.value = 0.01;
      u.uThick.value = 1;
      u.uPour.value.copy(this.rig.dye.stream);
      this.rig.streams.forEach((thick, i) => { this.streams[i].visible = thick > 0; this.streams[i].scale.set(thick || 1, 1, thick || 1); });
    }
  }

  private moveIce(pouring: boolean, dt: number) {
    const { cubes, pile, side, drink, live } = this.now!, u = this.u, count = drink.ice ? cubesFor(drink.ice.grams) : 0;
    let any = 0;
    for (let i = 0; i < CUBES; i++) {
      this.iceAge[i] += pouring ? dt : 0;
      this.iceSize[i] = i < count ? 1 : live && !this.still.matches ? this.iceSize[i] * (1 - approach(9, dt)) : 0;
      any = Math.max(any, this.iceSize[i]);
    }
    if (any < 0.02) any = 0;
    this.iceOn = cubes && any && this.phase === 'pour' ? 1 : this.phase === 'drain' && cubes ? 1 - smooth(this.phaseTime / DRAIN) : 0;
    u.uIceOn.value = this.iceOn;
    this.ice.visible = this.iceOn > 0.01;
    if (!cubes || !this.ice.visible) return;
    const level = this.level - this.foam, rise = pile?.lift(level) ?? 0, was = this.iceFrom?.lift(level) ?? rise;
    // Without foam to land on, whatever goes on top would hide between the cubes, so they float a little lower.
    const under = this.foam < 0.4 ? 0.8 * Math.max(...u.uOnTop.value) : 0;
    const lift = Math.max(0, (this.iceBlend < 1 ? lerp(was, rise, smooth(this.iceBlend)) : rise) - under), afloat = clamp(lift / 0.3);
    for (let i = 0; i < CUBES; i++) {
      const rest = cubes[i];
      // Drops in with a small bounce.
      const since = pouring ? this.iceAge[i] : 9;
      const fall = Math.max(0, 1 - since / 0.34), height = 9 * (1 - (1 - fall) * (1 - fall));
      const bounce = since > 0.34 ? Math.abs(Math.sin((since - 0.34) * 13)) * 0.35 * Math.exp(-(since - 0.34) * 7) : 0;
      const bob = afloat * (Math.sin(this.time * 1.25 + i * 1.7) * 0.035 + this.agitation * Math.sin(this.time * 7 + i * 2.1) * 0.06);
      const rock = afloat * (0.02 * Math.sin(this.time * 0.9 + i) + 0.05 * this.agitation * Math.sin(this.time * 5.3 + i * 1.3));
      this.euler.set(rest.tiltX + rock, rest.turn + fall * 1.2, rest.tiltZ - rock);
      this.quat.setFromEuler(this.euler);
      this.p.set(rest.x, rest.y + lift + height + bounce + bob, rest.z);
      const here = this.iceSize[i] > 0.02;
      this.m.compose(this.p, this.quat, this.one);
      this.m.invert();
      // Cubes that aren't there are moved far away, so they don't show inside the drink.
      if (this.iceSize[i] < 0.6) this.m.elements[13] += 500;
      this.m.toArray(u.uIce.value, i * 16);
      this.o.scale.setScalar(here ? side * Math.cbrt(this.iceOn * this.iceSize[i]) * smooth(since / 0.12) : 0);
      this.m.compose(this.p, this.quat, this.o.scale);
      this.ice.setMatrixAt(i, this.m);
    }
    this.ice.instanceMatrix.needsUpdate = true;
    if (pouring && !this.topUp && this.phaseTime < 0.3 + ICE_TIME) u.uIceOn.value = smooth((this.phaseTime - ICE_TIME) / 0.3);
  }

  private moveCup(dt: number) {
    if (!this.dragging) {
      // Let go: it glides, then settles back with the handle on the left.
      const home = Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2;
      this.spinSpeed += (home - this.spin) * 9 * dt;
      this.spinSpeed *= Math.exp(-3.2 * dt);
      this.spin += this.spinSpeed * dt;
    }
    this.cup.rotation.y = this.spin;
    // The glass turns first. The drink stays behind, is dragged along, and drifts back into place.
    const cupSpeed = dt > 0 ? clamp((this.spin - this.lastSpin) / dt, -14, 14) : 0;
    this.lastSpin = this.spin;
    this.drinkSpeed += (cupSpeed - this.drinkSpeed) * approach(1.1, dt);
    if (!this.dragging) this.drinkSpeed += (Math.round(this.drinkSpin / (Math.PI * 2)) * Math.PI * 2 - this.drinkSpin) * 3 * dt;
    this.drinkSpeed *= Math.exp(-0.9 * dt);
    this.drinkSpin += this.drinkSpeed * dt;
    this.liquid.rotation.y = this.drinkSpin - this.spin;
    // With a machine around the cup, dragging looks around instead of turning the cup.
    if (this.rig) { this.cup.rotation.y = this.liquid.rotation.y = 0; this.spin = clamp(this.spin, -1.5, 1.5); }
    // The liquid leans when the cup is spun, and rocks back to level.
    const push = this.dragging ? this.spinSpeed * 0.02 : 0;
    this.tiltSpeed.x += (-this.tilt.x * 90 + push * 12) * dt;
    this.tiltSpeed.y += (-this.tilt.y * 90 + this.agitation * Math.sin(this.time * 9) * 0.5) * dt;
    this.tiltSpeed.multiplyScalar(Math.exp(-3 * dt));
    this.tilt.addScaledVector(this.tiltSpeed, dt).clampScalar(-0.09, 0.09);
  }

  // ---------- camera ----------
  private aim(dt: number) {
    const { width: W, height: H, camera, pose, spot, spotTo } = this;
    const near = this.still.matches ? 1 : approach(5, dt);
    spot.x += (spotTo.x - spot.x) * near;
    spot.y += (spotTo.y - spot.y) * near;
    spot.size += (spotTo.size - spot.size) * near;
    const v = this.rig?.view, distance = distanceFor(v?.span ?? lerp(pose.span, 15.5, smooth(this.swap)));
    camera.aspect = W / H;
    camera.fov = angleFor(H, spot.size);
    camera.position.set(0, Math.sin(PITCH) * distance, Math.cos(PITCH) * distance);
    if (v) {
      const yaw = v.yaw - this.spin * 0.4, flat = Math.cos(v.pitch) * distance;
      camera.position.set(v.x + Math.sin(yaw) * flat, v.y + Math.sin(v.pitch) * distance, v.z + Math.cos(yaw) * flat);
      camera.lookAt(v.x, v.y, v.z);
    } else camera.lookAt(0, 0, 0);
    camera.setViewOffset(W, H, W / 2 - spot.x + this.aside, H / 2 - spot.y, W, H);
    camera.updateMatrixWorld();
  }
  private screenX(x: number, y: number) { return ((this.p.set(x, y, 0).project(this.camera).x + 1) / 2) * this.width; }
  private screenY(x: number, y: number, z = 0) { return ((1 - this.p.set(x, y, z).project(this.camera).y) / 2) * this.height; }

  private resize() {
    this.width = this.host.clientWidth; this.height = this.host.clientHeight;
    if (!this.width || !this.height) return;
    this.pixelRatio = Math.min(devicePixelRatio || 1, PIXEL_RATIOS[this.quality]);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.u.uEdge.value = this.canvas.width;
  }
  /** Matches the canvas to its box now, and draws, so a moved or resized cup never blinks. */
  fit() {
    if (this.host.clientWidth !== this.width || this.host.clientHeight !== this.height) this.resize();
    this.onResize?.();
    if (this.now && this.width) this.draw();
  }

  /** Copies the current cup shape into everything that depends on it. */
  private applyPose() {
    const { pose, u } = this, { lift } = pose;
    writeOutlines(pose, u.uShape.value, u.uLiquidShape.value);
    u.uPanels.value.set(pose.panels, pose.panelDepth, pose.panelTop * (pose.base + pose.height));
    u.uBase.value = pose.base; u.uTall.value = pose.base + pose.height;
    u.uSaucer.value = pose.saucer; u.uFoot.value = pose.foot;
    this.cup.position.y = lift;
    this.liquid.position.y = pose.base;
    // The stem grows from the table, and carries the glass up with it.
    const tall = pose.stem / STEM, spread = smooth(tall * 1.6);
    this.stem.visible = tall > 0.02;
    this.stem.position.y = -pose.stem;
    this.stem.scale.set(Math.max(spread, 0.001), Math.max(tall, 0.001), Math.max(spread, 0.001));
    if (pose.grip && pose.grip !== this.grip) {
      this.grip = pose.grip;
      const { position, normal } = this.handleShape.attributes;
      (position.array as Float32Array).set(pose.grip.at); (normal.array as Float32Array).set(pose.grip.out);
      position.needsUpdate = normal.needsUpdate = true;
    }
    // The handle grows out of the wall.
    const grow = smooth((pose.handle - 0.35) / 0.65), wall = pose.radiusAt(0.55) + pose.wall;
    this.handle.visible = grow > 0.01;
    this.handle.scale.setScalar(Math.max(grow, 0.001));
    this.handle.position.set(-wall * (1 - grow) * 0.92, (pose.base + pose.height * 0.55) * (1 - grow), 0);
    for (let i = 0; i < glsl.SHADOW_SLICES; i++) {
      const share = i / (glsl.SHADOW_SLICES - 1);
      u.uSlice.value[i * 4 + 2] = pose.radiusAt(share) + pose.wall;
      u.uSlice.value[i * 4 + 3] = lift + pose.base + share * pose.height;
    }
    const top = lift + pose.base + pose.height, wide = pose.radii[glsl.RINGS - 1];
    this.steamPlane.scale.set(wide * 2.5, wide * 1.6 + 4.6, 1);
    this.placeBeans(Math.max(7.2 * pose.saucer, pose.foot, wide + pose.wall), this.beanSize);
  }

  /** Beans lie just outside the cup or saucer, and roll out of the way when it grows. */
  private placeBeans(edge: number, size = 1) {
    if (Math.abs(edge - this.beansAt) < 0.001 && size === this.beanSize) return;
    this.beanSize = size;
    this.beansAt = edge;
    for (let i = 0; i < BEANS.length; i++) {
      const [angle, gap, turn] = BEANS[i], away = edge + gap, x = Math.cos(angle) * away, z = Math.sin(angle) * away;
      this.o.position.set(x, 0.3, z);
      this.o.rotation.set((random(i + 3) - 0.5) * 0.7 + (edge - 3) * 0.5, turn, (random(i + 7) - 0.5) * 0.5);
      this.o.scale.set(0.56 * size, 0.34 * size, 0.40 * size);
      this.o.updateMatrix();
      this.beans.setMatrixAt(i, this.o.matrix);
      this.o.position.set(x + 0.14, 0.01, z - 0.06);
      this.o.rotation.set(0, 0, 0);
      this.o.scale.set(0.95 * size, 1, 0.8 * size);
      this.o.updateMatrix();
      this.blobs.setMatrixAt(i, this.o.matrix);
    }
    this.beans.instanceMatrix.needsUpdate = this.blobs.instanceMatrix.needsUpdate = true;
  }

  // ---------- building the scene ----------
  /** Pauses after each part, for `gently`. */
  private *build() {
    const u = this.u, { uBg, uTime } = u, base = { uBg, uTime };
    const shader = (vertexShader: string, fragmentShader: string, uniforms: object, options: THREE.ShaderMaterialParameters = {}) =>
      new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...base, ...uniforms } as THREE.ShaderMaterialParameters['uniforms'], ...options });
    const see = SEE;
    this.make = (fragment, uniforms = {}, { vertex = glsl.plainVertex, ...options } = {}) => shader(vertex, fragment, uniforms, options);
    const add = (parent: THREE.Object3D, mesh: THREE.Mesh, order = 0) => { mesh.frustumCulled = false; mesh.renderOrder = order; parent.add(mesh); return mesh; };

    // Table and shadows
    const { uShow, uSlice, uSliceFull, uSaucer, uFoot, uBottom, uLiftY } = u;
    add(this.scene, new THREE.Mesh(new THREE.CircleGeometry(15, 48).rotateX(-Math.PI / 2), shader(glsl.plainVertex, glsl.tableFragment, { uShow, uSlice, uSliceFull, uSaucer, uFoot, uBottom, uEdge: u.uEdge }, see)), 0);
    this.saucer = add(this.scene, new THREE.Mesh(saucerGeometry(), shader(glsl.plainVertex, glsl.saucerFragment, { uSlice, uSliceFull, uLiftY }, { side: THREE.DoubleSide })));
    this.blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), shader(glsl.plainVertex, glsl.blobFragment, {}, see), BEANS.length);
    this.beans = new THREE.InstancedMesh(beanGeometry(), shader(glsl.plainVertex, glsl.beanFragment, { uRoast: { value: new THREE.Color(0.0975, 0.037, 0.016) }, uOil: { value: 0 } }), BEANS.length);
    add(this.scene, this.blobs, 0); add(this.scene, this.beans);

    yield;

    // Glass
    const body = latheGeometry(glsl.BODY_POINTS), { uPanels, uShape, uBase, uTall, uFrost, uFrostTop, uFull } = u;
    const vertex = glsl.latheVertex(glsl.BODY_POINTS), glass = { uPanels, uShape, uBase, uTall, uFrost, uFrostTop, uBottom, uFull };
    add(this.cup, new THREE.Mesh(body, shader(vertex, glsl.glassFragment, glass, { ...see, side: THREE.BackSide, defines: { BACK: 1, PANELS: 1 } })), 1);
    add(this.cup, new THREE.Mesh(body, shader(vertex, glsl.glassFragment, glass, { ...see, side: THREE.FrontSide, defines: { BODY: 1, PANELS: 1 } })), 6);
    yield;
    this.handle = new THREE.Group();
    const withHandle = Object.values(vessels).find((v) => v.handle)!;
    this.handleShape = handleGeometry(new CupShape(withHandle));
    add(this.handle, new THREE.Mesh(this.handleShape, shader(glsl.plainVertex, glsl.glassFragment, {}, { ...see, depthWrite: true, defines: { HANDLE: 1 } })), 5);
    this.cup.add(this.handle);
    this.stem = add(this.cup, new THREE.Mesh(stemGeometry(), shader(glsl.plainVertex, glsl.glassFragment, {}, { ...see, defines: { HANDLE: 1 } })), 5);

    yield;

    // Liquid
    const { uLevel, uTilt, uIce, uIceHalf, uIceOn, uCount, uChurn, uSkin, uSkinColor, uBound, uBlend, uFoam, uColor } = u;
    this.wall = add(this.liquid, new THREE.Mesh(latheGeometry(glsl.RINGS + 1), shader(glsl.latheVertex(glsl.RINGS + 1), glsl.liquidFragment,
      { uShape: u.uLiquidShape, uLevel, uTilt, uIce, uIceHalf, uIceOn, uCount, uChurn, uSkin, uSkinColor, uBound, uBlend, uFoam, uColor })));
    const { uRadius, uAgitation, uCrema, uArt, uMarble, uLanding, uFoamTop, uTop, uUnder, uOnTop, uOnTopColor } = u;
    this.surface = add(this.liquid, new THREE.Mesh(new THREE.CircleGeometry(1, 88).rotateX(-Math.PI / 2), shader(glsl.surfaceVertex, glsl.surfaceFragment,
      { uLevel, uTilt, uRadius, uIce, uIceHalf, uIceOn, uAgitation, uCrema, uArt, uMarble, uLanding, uFoamTop, uTop, uUnder, uOnTop, uOnTopColor })));
    this.ice = new THREE.InstancedMesh(iceGeometry(), shader(glsl.plainVertex, glsl.iceFragment, { uIceOn: { value: 1 } }, { ...see, depthWrite: true }), CUBES);
    add(this.liquid, this.ice, 3);
    this.cup.add(this.liquid);
    this.scene.add(this.cup);

    yield;

    // The roast choice
    const bean = beanGeometry(128, 96);
    yield;
    this.machine = new Machine(this.make, bean);
    this.scene.add(this.machine.group);

    yield;

    // Pouring streams and steam
    const { uFrom, uTo, uThick, uWobble, uPour, uFadeIn, uSteam } = u;
    const tube = new THREE.CylinderGeometry(1, 1, 1, 14, 60, true).translate(0, 0.5, 0);
    const stream = shader(glsl.streamVertex, glsl.streamFragment, { uFrom, uTo, uThick, uWobble, uPour, uFadeIn }, { ...see });
    for (let i = 0; i < 2; i++) this.streams.push(add(this.scene, new THREE.Mesh(tube, stream), 4));
    this.steamPlane = add(this.scene, new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), shader(glsl.plainVertex, glsl.steamFragment, { uSteam }, { ...see, depthTest: false })), 9);
  }

  private listen() {
    new ResizeObserver(() => { this.awakeFor = 0; if (this.host.clientWidth !== this.width || this.host.clientHeight !== this.height) this.fit(); }).observe(this.host);
    this.resize();
    const run = () => {
      const on = this.onScreen && !document.hidden && !this.paused;
      this.last = performance.now(); this.awakeFor = 0;
      this.renderer.setAnimationLoop(on ? this.tick : null);
    };
    new IntersectionObserver(([e]) => { this.onScreen = e.isIntersecting; run(); }).observe(this.host);
    document.addEventListener('visibilitychange', run);
    this.run = run;

    addEventListener('scroll', () => { this.scrolled = performance.now(); }, { passive: true });

    let x = 0, y = 0, at = 0, held = false;
    this.canvas.addEventListener('pointerdown', (e) => { held = true; this.dragging = e.pointerType === 'mouse'; x = e.clientX; y = e.clientY; at = e.timeStamp; if (this.dragging) this.spinSpeed = 0; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener('pointermove', (e) => {
      // A finger may only be scrolling past. It has to move sideways before anything turns.
      if (held && !this.dragging && Math.abs(e.clientX - x) > 8 && Math.abs(e.clientX - x) > Math.abs(e.clientY - y) * 1.3) { this.dragging = true; this.spinSpeed = 0; x = e.clientX; at = e.timeStamp; return; }
      if (!this.dragging) return;
      const turn = (e.clientX - x) * 0.011, seconds = Math.max(0.004, (e.timeStamp - at) / 1000);
      this.spin += turn;
      this.spinSpeed = lerp(this.spinSpeed, clamp(turn / seconds, -14, 14), 0.4);
      x = e.clientX; at = e.timeStamp;
    });
    for (const type of ['pointerup', 'pointercancel']) this.canvas.addEventListener(type, () => { this.dragging = held = false; });
  }
}
