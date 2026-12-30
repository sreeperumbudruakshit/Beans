// The coffee that's been tapped: its name and recipe link, the sheet it slides up in on phones, and where its cup goes.
import type { Drink, Vessel } from '../data/types';
import { vessels } from '../data/coffees/vessels';
import { fitCup, rimAbove, type Spot } from '../engine/view';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const root = document.documentElement;

export function describe(drink: Drink) {
  const cup = vessels[drink.vessel], page = $<HTMLAnchorElement>('#drink-page');
  page.href = `/${drink.id}/`;
  page.setAttribute('aria-label', `Full recipe: ${drink.name}`);
  $('#drink-name').textContent = drink.name;
  $('#drink-about').textContent = drink.tagline;
  $('#drink-cup').textContent = `${cup.name}, holds ${cup.capacityMl} ml`;
}

/** Wide screens: beside the words. `low` is for a short window with nothing written under the cup. */
export function besideWords(box: DOMRect, rim: number, low = false): Spot {
  const y = box.height - (box.height < 620 && low ? Math.max(70, box.height * 0.2) : Math.max(246, box.height * 0.3));
  // It's never taller than the space below the header.
  return { x: box.width * 0.775, y, size: Math.min(box.width * 0.41, (box.height - 64) * 0.88, 760, (y - 78) / rim) };
}
export const rimOf = (vessel: string) => rimAbove(vessels[vessel]);

/** Phones: how big a cup may get in a space of this size. A saucer needs more room, or its beans fall off the edge. */
export const widest = (r: DOMRect, cup: Vessel) => Math.min(r.width * 1.05, r.height * 1.2, 560) * (cup.saucer ? 0.8 : 1);
export function inSheet(space: HTMLElement, drink: Drink): Spot {
  const r = space.getBoundingClientRect(), cup = vessels[drink.vessel];
  return { x: r.left + r.width * (cup.saucer ? 0.45 : +(space.dataset.x ?? 0.5)), ...fitCup(cup, r.top + 26, r.bottom, widest(r, cup)) };
}

// Android's own back button closes the sheet instead of leaving the page. Other browsers don't have this yet.
const Watcher = (window as { CloseWatcher?: new () => { onclose: (() => void) | null; destroy(): void } }).CloseWatcher;

/** The sheet on phones. `changed` runs each time it opens or closes. */
export function makeSheet(changed: (open: boolean) => void) {
  let before: HTMLElement | null = null, watcher: InstanceType<NonNullable<typeof Watcher>> | undefined;
  const sheet = {
    get open() { return root.classList.contains('peek'); },
    set(on: boolean) {
      if (on === sheet.open) return;
      if (on) before = document.activeElement as HTMLElement;
      root.classList.toggle('peek', on);
      watcher?.destroy();
      watcher = on && Watcher ? new Watcher() : undefined;
      if (watcher) watcher.onclose = () => sheet.set(false);
      if (on) $('#close').focus({ preventScroll: true }); else before?.focus({ preventScroll: true });
      changed(on);
    },
  };
  $('#close').addEventListener('click', () => sheet.set(false));
  $('#scrim').addEventListener('click', () => sheet.set(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet.set(false); });
  return sheet;
}

/** Remembers how a page was left, for `LeftOff.astro` and for putting it back. `more` adds what else to keep. */
export function rememberPlace(key: string, more: () => object) {
  addEventListener('pagehide', () => {
    try { sessionStorage.setItem(key, JSON.stringify({ top: scrollY, stage: root.style.getPropertyValue('--stage'), ink: root.style.getPropertyValue('--ink'), ...more() })); } catch { /* private browsing */ }
  });
}
/** Going back to a page brings it back as it was left. `put` gets what was kept, before the page scrolls there. */
export function backToPlace(key: string, put: (left: Record<string, unknown>) => void) {
  if (root.classList.contains('midway')) setTimeout(() => root.classList.remove('midway'), 600); // by then the bar has its own background
  try {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[], left = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (visit?.type !== 'back_forward' || !left) return;
    put(left);
    const go = () => scrollTo({ top: left.top, behavior: 'instant' });
    go();
    // The browser puts the page back too, but where it was before the list got shorter.
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(go), { once: true });
  } catch { /* private browsing */ }
}
