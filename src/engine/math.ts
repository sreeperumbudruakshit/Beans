export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const easeInOut = (x: number) => { const t = clamp(x); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
/** Frame-rate independent smoothing: how far to move towards a target this frame. */
export const approach = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** One even step towards a target. It stops exactly there, so things at rest really are at rest. */
export const toward = (from: number, to: number, step: number) => from + clamp(to - from, -step, step);

/** A curve through points that never overshoots them, so cups have no unwanted bulges. */
export function monotoneCurve(points: [number, number][]) {
  const n = points.length;
  const slope: number[] = [], tangent: number[] = [];
  for (let i = 0; i < n - 1; i++) slope[i] = (points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]);
  tangent[0] = slope[0];
  tangent[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = slope[i - 1], b = slope[i];
    tangent[i] = a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > points[i + 1][0]) i++;
    const [x0, y0] = points[i], [x1, y1] = points[i + 1];
    const w = x1 - x0, t = clamp((x - x0) / w), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * w * tangent[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * w * tangent[i + 1];
  };
}
