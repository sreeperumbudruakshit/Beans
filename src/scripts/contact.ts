// The contact page. It writes an email for the visitor's own email app. Pour Beans has no server, so nothing is sent from here.
import { search } from '../data/search';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const form = $<HTMLFormElement>('#write'), said = $('#said'), email = $('.email').dataset;
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
const text = (name: string) => field(name).value.trim();
const why = () => (new FormData(form).get('why') as string) ?? 'hello';
const START = said.textContent!;

/** What the email says, and the box that can't be empty. */
function letter() {
  switch (why()) {
    case 'coffee': return { must: 'coffee', ask: 'Tell me what it’s called first.', subject: `Pour Beans: please add ${text('coffee')}`, body: `Hi,\n\nPlease add this coffee: ${text('coffee')}\n${text('made') && `\n${text('made')}\n`}\n` };
    case 'idea': return { must: 'idea', ask: 'Tell me your idea first.', subject: 'Pour Beans: an idea', body: `Hi,\n\n${text('idea')}\n\n` };
    case 'wrong': return { must: 'fix', ask: 'Tell me what’s wrong first.', subject: `Pour Beans: a mistake${text('where') && ` in ${text('where')}`}`, body: `Hi,\n\n${text('where') && `Where: ${text('where')}\n\n`}${text('fix')}\n\n` };
    default: return { must: 'message', ask: 'Write a few words first.', subject: 'Hello from Pour Beans', body: `${text('message')}\n\n` };
  }
}
/** The letter, or nothing if there's a box to fill in first. */
function ready() {
  const l = letter();
  if (text(l.must)) return l;
  said.textContent = l.ask;
  field(l.must).focus();
}

function show() {
  for (const part of form.querySelectorAll<HTMLElement>('[data-for]')) part.hidden = part.dataset.for !== why();
  said.textContent = START;
}
form.addEventListener('change', (e) => { if ((e.target as HTMLInputElement).name === 'why') show(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const l = ready();
  if (!l) return;
  location.href = `mailto:${email.name}@${email.host}?subject=${encodeURIComponent(l.subject)}&body=${encodeURIComponent(l.body.replace(/\n/g, '\r\n'))}`;
  said.textContent = 'Your email app should open now. If it doesn’t, copy the message and send it to the address here.';
});
$('#copy').addEventListener('click', async () => {
  const l = ready();
  if (!l) return;
  try { await navigator.clipboard.writeText(`${l.subject}\n\n${l.body.trim()}`); said.textContent = 'Copied. Now paste it into an email.'; } catch { said.textContent = 'Your browser didn’t allow copying. You can select the words and copy them yourself.'; }
});

// Already on the menu? Then there's a page to see.
interface Known { id: string; name: string; text: string }
const known: Known[] = JSON.parse($('#known').textContent!), have = $('#have');
field('coffee').addEventListener('input', () => {
  const typed = text('coffee'), { found, close } = typed.length > 2 ? search(known, typed, true) : { found: [], close: false };
  const match = found.find((k) => k.name.toLowerCase() === typed.toLowerCase()) ?? (found.length === 1 ? found[0] : undefined);
  have.hidden = !match;
  if (!match) return;
  have.querySelector('span')!.textContent = close ? `Do you mean ${match.name}? It’s already here.` : `Good choice. ${match.name} is already here.`;
  have.querySelector('a')!.href = `/${match.id}/`;
});

// A link can open the right part: ?for=wrong&about=Latte, or ?for=coffee&name=Marocchino from the About page
const asked = new URLSearchParams(location.search), open = [...form.querySelectorAll<HTMLInputElement>('[name=why]')].find((i) => i.value === asked.get('for'));
if (open) open.checked = true;
if (asked.get('about')) field('where').value = asked.get('about')!.slice(0, 120);
if (asked.get('name')) { field('coffee').value = asked.get('name')!.slice(0, 80); field('coffee').dispatchEvent(new Event('input')); }
show();
new IntersectionObserver(([e]) => document.body.classList.toggle('ending', e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }).observe($('.end'));
