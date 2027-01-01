// For browsers that can't start 3D: the same cup as a flat drawing, in the same place and the same size.
import type { Drink } from '../data/types';
import { vessels } from '../data/coffees/vessels';
import { flatCup } from '../engine/cup/flat';
import { inkFor } from '../engine/view';
import { cupHtml, PICTURE, roomFor } from './halves';

export interface Drawn { show(drink: Drink): void; place(x: number, y: number, size: number): void }

export function drawn(host: HTMLElement): Drawn {
  const img = new Image();
  let drink: Drink | undefined, spot = { x: 0, y: 0, size: 0 };
  // An image of its own, because the styles for the lines around the 3D cup would change a drawing in the page.
  img.style.cssText = 'inset:auto;max-width:none';
  host.querySelector('canvas')?.remove();
  host.append(img);
  // The empty space around the cup mustn't make a phone's page wider.
  host.style.overflow = 'clip';
  host.classList.remove('waiting');
  function put() {
    if (!drink || !spot.size) return;
    const room = roomFor(drink), scale = spot.size / vessels[drink.vessel].span / PICTURE.scale, { foot } = flatCup(drink, 0, PICTURE);
    Object.assign(img.style, { width: `${PICTURE.width * scale}px`, height: `${room * scale}px`, left: `${spot.x - (PICTURE.width / 2) * scale}px`, top: `${spot.y - (foot - PICTURE.height + room) * scale}px` });
  }
  return {
    show(next) {
      drink = next;
      img.alt = `${next.name}, drawn`;
      // The lines are the colour of the words on the page.
      const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || inkFor(next.background);
      const svg = cupHtml(next, roomFor(next)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor', ink);
      img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      put();
    },
    place(x, y, size) { spot = { x, y, size }; put(); },
  };
}
