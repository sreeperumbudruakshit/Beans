// On laptops, the strip the scrollbar sits in is as tall as the window and takes the page's colour. Beside the dark
// section at the end of a page it has to be dark too, from exactly where that section starts.
// Browsers that lay the scrollbar over the page, like the ones on phones and most Macs, have no strip.
const root = document.documentElement;
let end: HTMLElement | null = null, was = '';

function follow() {
  const top = end ? Math.round(end.getBoundingClientRect().top) : Infinity, now = top < innerHeight ? `${Math.max(0, top)}px` : '';
  if (now === was) return;
  was = now;
  if (now) root.style.setProperty('--dark-from', now); else root.style.removeProperty('--dark-from');
  // Firefox can only give the strip one colour, so it takes the one beside most of it.
  root.classList.toggle('mostly-dark', top < innerHeight / 2);
}
function start() {
  const strip = innerWidth - root.clientWidth;
  end = strip > 0 ? document.querySelector('.end') : null;
  root.classList.toggle('strip', !!end);
  root.style.setProperty('--strip', `${strip}px`);
  was = '-';
  follow();
}
start();
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', follow);
// Anything that opens or closes above it moves the dark section without a scroll.
new ResizeObserver(follow).observe(document.body);
// Recipe pages swap the whole page, and everything on <html> with it.
document.addEventListener('astro:after-swap', start);
