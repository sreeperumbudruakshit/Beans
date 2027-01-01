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

/** The sheet on phones. `changed` runs each time it opens or closes.
    Going back closes it, with a button or a swipe. For that, an open sheet is a step of its own in the history. */
export function makeSheet(changed: (open: boolean) => void) {
  const isStep = () => !!(history.state as { sheet?: boolean } | null)?.sheet;
  let before: HTMLElement | null = null;
  /** True from asking the browser to go back until it has. */
  let leaving = false;
  const step = () => history.pushState({ ...history.state, sheet: true }, '');
  const sheet = {
    get open() { return root.classList.contains('peek'); },
    set(on: boolean) {
      if (on === sheet.open) return;
      if (on) before = document.activeElement as HTMLElement;
      root.classList.toggle('peek', on);
      if (on) { if (!leaving) step(); } else if (isStep() && !leaving) { leaving = true; history.back(); }
      if (on) $('#close').focus({ preventScroll: true }); else before?.focus({ preventScroll: true });
      changed(on);
    },
  };
  $('#close').addEventListener('click', () => sheet.set(false));
  $('#scrim').addEventListener('click', () => sheet.set(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet.set(false); });
  addEventListener('popstate', () => {
    const asked = leaving;
    leaving = false;
    // Opened again before the browser had finished going back.
    if (asked && sheet.open) return step();
    if (!isStep()) sheet.set(false);
  });
  // The recipe takes the sheet's place, so going back from it is one step to the list, not two.
  $('#drink-page').addEventListener('click', (e) => {
    if (!isStep() || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    location.replace((e.currentTarget as HTMLAnchorElement).href);
  });
  // Safari can keep the whole page as it was, with the sheet still up.
  addEventListener('pageshow', (e) => { if (e.persisted && !isStep()) sheet.set(false); });
  // Reloading the page with the sheet open closes it, so its step goes too.
  if (isStep()) { leaving = true; history.back(); }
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
