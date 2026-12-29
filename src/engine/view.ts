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

/** Text colour that stays readable on a background. */
export function inkFor(color: string) {
  const n = parseInt(color.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.19 ? '#24100a' : '#fffaf2';
}
