// Where the ice cubes rest in a glass.
import { ICE_DENSITY, type CupShape } from './volume';

/** The most cubes a glass gets. */
export const CUBES = 6;
const CUBE = 20; // grams
const PER_ROW = 2, FLOOR = 0.12, GAP = 0.06;

export const cubesFor = (grams: number) => Math.max(1, Math.min(CUBES, Math.round(grams / CUBE)));
export const cubeSide = (grams: number) => Math.cbrt(grams / ICE_DENSITY / cubesFor(grams));
const rowHeight = (grams: number) => cubeSide(grams) + GAP;

/** Height of the top of the pile while it rests on the bottom. */
export const iceTop = (cup: CupShape, grams: number) => Math.min(cup.height, FLOOR + Math.ceil(cubesFor(grams) / PER_ROW) * rowHeight(grams));

export interface CubeRest { x: number; y: number; z: number; tiltX: number; tiltZ: number; turn: number }

/** Places for every cube, filled from the bottom. Two per row, each row turned from the one below, with a little natural tilt. */
export function restingCubes(grams: number): CubeRest[] {
  const side = cubeSide(grams);
  return Array.from({ length: CUBES }, (_, i) => {
    const row = Math.floor(i / PER_ROW), sign = i % PER_ROW ? 1 : -1;
    const angle = 0.45 + row * 1.15, reach = side / 2 + 0.03;
    const wobble = (k: number) => Math.sin(i * 12.99 + k * 78.23) * 0.09;
    return {
      x: Math.cos(angle) * reach * sign,
      y: FLOOR + side / 2 + row * rowHeight(grams) + (i % PER_ROW) * 0.12,
      z: Math.sin(angle) * reach * sign,
      tiltX: wobble(1), tiltZ: wobble(2), turn: -angle + wobble(3),
    };
  });
}
