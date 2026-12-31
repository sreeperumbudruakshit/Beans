// The camera, as plain arithmetic, so flat drawings can line up exactly with the 3D cup.
export const PITCH = 0.40;
/** How far away the camera is, in widths of the picture. Fixed, so a cup looks the same in any size of canvas. */
const FAR = 3.9;

/** Where the cup is: x and y are pixels (y is the table line), size is how many pixels `span` cm takes up. */
export interface Spot { x: number; y: number; size: number }

export const distanceFor = (span: number) => span * FAR;
/** Vertical angle of view, in degrees, that makes `span` cm take up `size` pixels. */
export const angleFor = (height: number, size: number) => (Math.atan(height / 2 / (size * FAR)) * 360) / Math.PI;

/** A point in cm to a point on the screen in pixels, plus the pixels per cm there. */
export function project(spot: Spot, span: number, x: number, y: number, z = 0) {
  const far = distanceFor(span), depth = far - (y * Math.sin(PITCH) + z * Math.cos(PITCH));
  const scale = ((spot.size / span) * far) / depth;
  return { x: spot.x + x * scale, y: spot.y - (y * Math.cos(PITCH) - z * Math.sin(PITCH)) * scale, scale };
}

/** How far a saucer lifts the cup off the table, in cm. */
export const SAUCER_LIFT = 0.4;
interface Shape { height: number; base: number; wall: number; saucer: number; stem?: { height: number }; span: number; profile: number[][] }
/** How far the glass itself is above the table, on its saucer or its stem. */
export const liftOf = (v: Pick<Shape, 'saucer' | 'stem'>) => SAUCER_LIFT * v.saucer + (v.stem?.height ?? 0);
/** How far the back of the rim is above the table line, as a share of the cup's size on screen. */
export const rimAbove = (v: Shape) => -project({ x: 0, y: 0, size: 1 }, v.span, 0, v.base + v.height + liftOf(v), -(v.profile[v.profile.length - 1][1] + v.wall)).y;
/**
 * Where a cup goes on a phone, so all of it fits between `top` and `bottom`. `size` is the most it may take up. A tall
 * glass gets smaller instead of losing its rim. `foot` is the space below the table line: a share of the size, and at least `least` px.
 */
export function fitCup(v: Shape, top: number, bottom: number, size: number, foot = 0.2, least = 0) {
  const rim = rimAbove(v), room = bottom - top, fits = Math.max(40, Math.min(size, room / (rim + foot), (room - least) / rim));
  return { size: fits, y: bottom - Math.max(fits * foot, least) };
}

/** Text colour that stays readable on a background. */
export function inkFor(color: string) {
  const n = parseInt(color.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.19 ? '#24100a' : '#fffaf2';
}
