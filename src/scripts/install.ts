// "Get the app": installs Pour Beans if the browser can do it for us, and shows the steps if it can't.
// There's no service worker on purpose. Browsers don't need one to install a site, and without one the
// app always shows the newest version of the website.
import { guideFor } from '../data/install';

/** Chrome, Edge and other browsers built on Chromium. Not in TypeScript's own list. */
interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
declare global { interface Window { installPrompt?: InstallPrompt } }

let installed = false;
const box = () => document.querySelector<HTMLDialogElement>('#get-app')!;
const part = (id: string) => box().querySelector<HTMLElement>(`#${id}`)!;

/** The browser may only be asked from a click, and only once each time it offers. */
async function ask() {
  const prompt = window.installPrompt;
  if (!prompt) return;
  window.installPrompt = undefined;
  if (box().open) box().close();
  await prompt.prompt();
}

function open() {
  const guide = guideFor(navigator.userAgent, navigator.maxTouchPoints);
  part('app-title').textContent = `Pour Beans on your ${guide.device}`;
  part('app-how').textContent = guide.device === 'computer' ? 'in its own window' : 'full screen';
  part('app-steps').innerHTML = guide.steps.map((step) => `<li><span>${step.text}</span></li>`).join('');
  guide.steps.forEach((step, i) => {
    const icon = step.icon && box().querySelector(`[data-icon="${step.icon}"]`);
    if (icon) part('app-steps').children[i].append(icon.cloneNode(true));
  });
  part('app-note').innerHTML = guide.note ?? '';
  part('app-note').hidden = !guide.note;
  part('app-now').hidden = true;
  box().showModal();
}

function done() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-get-app]')) { button.disabled = true; button.querySelector('span')!.textContent = 'Installed'; }
}

document.addEventListener('click', (e) => {
  const at = e.target as Element;
  if (at.closest('[data-get-app]')) { if (window.installPrompt) void ask(); else open(); }
  else if (at.closest('#app-now')) void ask();
  // The card fills the dialog, so a click on the dialog itself is a click outside the card.
  else if (at.closest('[data-app-close]') || at === box()) box().close();
});

// Chrome only offers after half a minute on the site. If the steps are open by then, they gain a button.
addEventListener('beforeinstallprompt', () => { if (box().open) part('app-now').hidden = false; });
addEventListener('appinstalled', () => { installed = true; window.installPrompt = undefined; if (box().open) box().close(); done(); });
// Between coffees the page is swapped, not reloaded.
document.addEventListener('astro:page-load', () => { if (installed) done(); });
