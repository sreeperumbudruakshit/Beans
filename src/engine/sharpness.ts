// How sharply the 3D is drawn. A slow graphics card gets fewer pixels to fill. But a browser also slows pages down by
// itself to save battery, and then fewer pixels don't help: they only make the edges jagged.
// So if drawing less doesn't make it faster, this goes back to sharp and stays there.

/** Canvas pixels for each screen pixel, from sharp to fast. */
export const PIXEL_RATIOS = [2, 1.6, 1.3, 1];
const SLOW = 20, LAST = PIXEL_RATIOS.length - 1;

export class Sharpness {
  level = 0;
  /** Average milliseconds per frame. */
  ms = 16;
  private awake = 0; private slowFor = 0; private goodFor = 0; private retries = 1;
  /** Where it was before drawing less, and how slow that was. */
  private before?: { level: number; ms: number };
  private useless = false;

  get ratio() { return PIXEL_RATIOS[this.level]; }
  /** Frames come slowly, whatever the reason. */
  get slow() { return this.ms > SLOW; }
  /** Starting, stopping and resizing are always slow, so the first moment after them doesn't count. */
  settle() { this.awake = this.slowFor = this.goodFor = 0; }

  /** Takes the time since the last frame. Says whether the sharpness changed. */
  frame(ms: number): boolean {
    const dt = ms / 1000;
    this.ms += (ms - this.ms) * 0.05;
    this.awake += dt;
    if (this.awake < 1.5) return false;
    this.slowFor = this.slow ? this.slowFor + dt : 0;
    this.goodFor = this.slow ? 0 : this.goodFor + dt;
    // Fast again for a while, so the browser isn't holding it back any more.
    if (this.goodFor > 3) { this.useless = false; this.before = undefined; }
    if (this.slowFor > 0.8 && !this.useless) {
      this.before ??= { level: this.level, ms: this.ms };
      // Two steps, because a screen can only show whole frames, and one step may not be enough to win one back.
      if (this.ms > this.before.ms * 0.85 && (this.level - this.before.level >= 2 || this.level === LAST)) {
        const { level } = this.before;
        this.useless = true; this.before = undefined;
        return this.to(level);
      }
      return this.level < LAST && this.to(this.level + 1);
    }
    if (this.goodFor > 12 && this.level > 0 && this.retries > 0) { this.retries--; return this.to(this.level - 1); }
    return false;
  }
  private to(level: number) {
    this.settle();
    if (level === this.level) return false;
    this.level = level;
    return true;
  }
}
