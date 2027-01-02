// Brewmate: which of its six modes is open. The part of the address after # says so, which makes the back button
// work and every answer linkable. Each mode is in mate/, and its rules are in data/.
import { espresso } from './brewmate/espresso';
import { kitchen } from './brewmate/kitchen';
import { reply, type Section } from '../data/brewmate/start';
import { rows, searchBox, understood } from './brewmate/library';
import { problemList, problemsMode, questionList, questionsMode } from './brewmate/lookup';
import { measure } from './brewmate/measure';
import { $, fill, html, narrow, place, said, showCup, smallCup, type Mode } from './brewmate/shared';
import { cupRow, suggest } from './brewmate/suggest';
import { drinks } from '../data/coffees/drinks';

const modes: Mode[] = [espresso, problemsMode, questionsMode, suggest, kitchen, measure];
const nav = $('#modes'), ways = $('.ways'), lead = $('.lead'), START = { title: document.title, lead: lead.textContent! };
let open: Mode | undefined;

// ---------- the start ----------
/** One part of an answer. A way into another mode is a row too, so Enter can open it. */
function part(s: Section): HTMLElement[] {
  if (s.kind === 'go') { const ul = html('<ul class="hits only"><li><a><b></b><span></span></a></li></ul>'), a = $<HTMLAnchorElement>('a', ul); a.href = s.to; $('b', a).textContent = s.name; $('span', a).textContent = s.line; return [ul]; }
  const over = html(`<h2 class="over">In ${s.kind}</h2>`);
  if (s.kind === 'coffees') return [over, html(`<ul class="hits">${s.list.map(({ drink }) => cupRow(drink.id, drink.name, drink.tagline, smallCup(drink))).join('')}</ul>`)];
  return [over, s.kind === 'problems' ? rows(problemList, s.list) : rows(questionList, s.list)];
}
let start: HTMLElement | undefined;
function home() {
  if (!start) {
    start = html('<div class="start"></div>');
    const box = searchBox('Ask, or tell me a problem'), input = $<HTMLInputElement>('input', box), results = html('<div class="results" hidden></div>'), cards = $<HTMLTemplateElement>('#cards').content.firstElementChild!.cloneNode(true) as HTMLElement, status = html('<p class="status" role="status"></p>');
    input.addEventListener('input', () => {
      const typed = input.value.trim();
      cards.hidden = !!typed;
      results.hidden = !typed;
      if (!typed) { status.textContent = ''; return; }
      const { sections, say, read, unsure } = reply(typed), n = sections.length;
      status.textContent = say ?? (!n ? 'I don’t know that one yet. Try one or two plain words, or pick something below.' : unsure ? 'I’m not sure about that one. These are the closest I have.' : understood(read, ''));
      cards.hidden = n > 0;
      results.replaceChildren(...sections.flatMap(part));
      results.classList.toggle('unsure', !!unsure);
    });
    // Enter opens the first answer. When it's only a guess, it goes to the list instead, so a wrong one never just opens.
    input.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const first = results.querySelector<HTMLAnchorElement>('.hits a'); if (results.classList.contains('unsure')) first?.focus(); else first?.click(); });
    start.append(said('Hi, I’m Brewmate. What can I help with?'), box, status, results, cards);
  }
  fill(start);
  showCup(drinks.find((d) => d.id === 'flat-white')!);
}

// ---------- which one is open ----------
function route(moved: boolean) {
  const [id = '', ...parts] = location.hash.slice(1).split('/'), mode = modes.find((m) => m.id === id), rest = parts.join('/');
  // Not one of ours, like the link that skips to the talk.
  if (moved && id && !mode) return;
  open?.close?.();
  const same = open === mode;
  open = mode;
  const link = nav.querySelector<HTMLAnchorElement>(`[href="#${id}"]`);
  for (const a of nav.querySelectorAll('a')) a.toggleAttribute('aria-current', a === link);
  link?.setAttribute('aria-current', 'page');
  ways.hidden = !mode;
  document.body.classList.toggle('in-mode', !!mode);
  lead.textContent = link?.dataset.lead ?? START.lead;
  for (const p of document.querySelectorAll<HTMLElement>('.sources [data-for]')) p.hidden = p.dataset.for !== (mode ? id : 'start');
  if (moved && !(same && !rest)) scrollTo({ top: 0, behavior: 'instant' });
  if (mode) mode.open(rest, same); else home();
  const heading = document.querySelector<HTMLElement>('#card');
  document.title = mode ? `${rest && id !== 'espresso' && heading ? heading.textContent : link!.textContent} · Brewmate · Pour Beans` : START.title;
  // The open mode sits right after Back, so the one before it isn't cut in half there.
  if (link && narrow.matches) nav.scrollTo({ left: link.offsetLeft - nav.offsetLeft - 20, behavior: 'instant' });
  // A suggestion and an amount come after everything you can choose, so a link to one goes down to the answer.
  const reply = rest && (id === 'suggest' || id === 'measure') ? document.querySelector<HTMLElement>('#talk .advice') : null;
  const toReply = () => { if (reply && reply.getBoundingClientRect().bottom > innerHeight) scrollTo({ top: reply.getBoundingClientRect().top + scrollY - $('header').offsetHeight - 14, behavior: 'instant' }); };
  if (!moved) return toReply();
  // On a phone the card would start halfway down the screen, under the title.
  if (rest && narrow.matches) scrollTo({ top: ways.getBoundingClientRect().top + scrollY - $('header').offsetHeight - 6, behavior: 'instant' });
  toReply();
  (rest && heading ? heading : $('#talk').querySelector<HTMLElement>('.said p'))?.focus({ preventScroll: true });
}

// ---------- going back ----------
// Each step remembers the ones before it, so Back can return to them instead of adding more steps to the browser's own back.
interface Step { trail?: string[] }
let here = '';
function arrived() {
  const state = history.state as Step | null, before = state?.trail ?? [...trail, here];
  if (!state?.trail) history.replaceState({ ...state, trail: before }, '');
  trail = before;
  here = location.hash;
}
let trail: string[] = [];
/** Turns this step into another one. */
function swap(hash: string) { history.replaceState(history.state, '', hash || location.pathname); here = hash; route(true); }
$('#up').addEventListener('click', () => {
  if (!open || open.back?.()) return;
  // From one answer to its list, unless it came straight from the first page. From anywhere else to the first page.
  const inList = open.lists && location.hash.includes('/') && trail.at(-1) !== '', to = inList ? `#${open.id}` : '', at = trail.lastIndexOf(to);
  if (at < 0) swap(to); else history.go(at - trail.length);
});
// Going from one mode to another is like changing tabs, so Back doesn't walk through all of them.
nav.addEventListener('click', (e) => {
  const a = (e.target as Element).closest('a');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (a.hash !== location.hash) swap(a.hash);
});

// The homepage and older links say it with ?taste=sour.
const taste = new URLSearchParams(location.search).get('taste');
if (taste && !location.hash) history.replaceState(null, '', `/brewmate/#espresso/${encodeURIComponent(taste)}`);
// The lists put the page back where it was themselves, because the browser would try before they're drawn.
history.scrollRestoration = 'manual';
here = location.hash;
trail = (history.state as Step | null)?.trail ?? [];
history.replaceState({ ...history.state, trail }, '');
route(false);
addEventListener('hashchange', () => { arrived(); route(true); });
narrow.addEventListener('change', place);
new IntersectionObserver(([e]) => document.body.classList.toggle('ending', e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }).observe($('.end'));
