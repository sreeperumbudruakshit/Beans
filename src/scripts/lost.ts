// The "not found" page: an empty cup, and a guess at what the address meant.
import { drinks } from '../data/coffees/drinks';
import { findable } from '../data/coffees/menu';
import { emptyMix, toDrink } from '../data/mix';
import { meant } from '../data/search';
import { arrived, paced } from './arrive';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const guess = meant(drinks.map((d) => ({ id: d.id, name: d.name, text: findable(d) })), location.pathname);
if (guess) {
  const link = $<HTMLAnchorElement>('#meant a');
  link.textContent = guess.name;
  link.href = `/${guess.id}/`;
  $('#meant').hidden = false;
}

const host = $('#stage'), narrow = matchMedia('(max-width: 899px)');
try {
  await arrived();
  const { Stage } = await import('../engine/cup/stage'), stage = await Stage.gently(host, paced());
  const place = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!narrow.matches) return stage.place(width * 0.775, height * 0.7, Math.min(width * 0.41, (height - 64) * 0.88, 760), true);
    const slot = $('.slot').getBoundingClientRect(), box = host.getBoundingClientRect(), size = Math.min(slot.width * 0.97, slot.height * 1.1, 520) * 0.87;
    stage.place(slot.left + slot.width * 0.5 - box.left, slot.bottom - Math.max(size * 0.2, slot.height * 0.24) - box.top, size, true);
  };
  stage.onResize = place;
  place();
  stage.show(toDrink(emptyMix()));
  host.classList.remove('waiting');
  new IntersectionObserver(([e]) => document.body.classList.toggle('ending', e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }).observe($('.end'));
} catch (error) {
  // Without 3D, the words are enough, and the space for the cup isn't needed.
  console.error(error);
  if (narrow.matches) $('.slot').hidden = true;
}
