// Machine care: remembers what you own and when you last cleaned it, in this browser only.
import { calendar, daysLeft, due, KEY, read, say, tasks, type Care, type Gear } from '../data/care';
import { dayNumber } from '../data/coffees/today';

const $ = <T extends HTMLElement>(selector: string, from: ParentNode = document) => from.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
let saved: string | null = null;
try { saved = localStorage.getItem(KEY); } catch { /* private browsing */ }
const care: Care = read(saved), START = $('#status').textContent!;
/** What was there before "Done today", so tapping it again takes it back. */
const before = new Map<string, number | undefined>();

function show() {
  const today = dayNumber(new Date()), late = due(care, today);
  for (const input of $$<HTMLInputElement>('[name=gear]')) input.checked = care.gear.includes(input.value as Gear);
  for (const section of $$('[data-gear]')) section.hidden = !care.gear.includes(section.dataset.gear as Gear);
  for (const task of tasks) {
    const row = $(`[data-task=${task.id}]`), when = row.querySelector('[data-when]'), done = row.querySelector('[data-done]');
    if (!when || !done) continue;
    const left = daysLeft(task, care, today);
    when.textContent = say(left, task);
    row.classList.toggle('due', left !== undefined && left <= 0);
    done.setAttribute('aria-pressed', String(care.done[task.id] === today));
  }
  const started = tasks.some((t) => care.gear.includes(t.gear) && t.id in care.done);
  $('#status').textContent = !started ? START : late.length ? `${late.length === 1 ? '1 job is' : `${late.length} jobs are`} due: ${late.map((t) => t.name.toLowerCase()).join(', ')}.` : 'Nothing is due. Enjoy your coffee.';
  $('#nothing').hidden = care.gear.length > 0;
  $('#calendar').hidden = !tasks.some((t) => t.every && care.gear.includes(t.gear));
}
function keep() {
  try { localStorage.setItem(KEY, JSON.stringify(care)); } catch { /* private browsing */ }
  show();
}

for (const input of $$<HTMLInputElement>('[name=gear]')) input.addEventListener('change', () => { care.gear = $$<HTMLInputElement>('[name=gear]:checked').map((i) => i.value as Gear); keep(); });
for (const button of $$('[data-done]')) button.addEventListener('click', () => {
  const id = button.dataset.done!, today = dayNumber(new Date());
  if (care.done[id] === today) { const last = before.get(id); if (last === undefined) delete care.done[id]; else care.done[id] = last; }
  else { before.set(id, care.done[id]); care.done[id] = today; }
  keep();
});
$('#save').addEventListener('click', () => {
  const file = calendar(tasks.filter((t) => care.gear.includes(t.gear)), care, dayNumber(new Date()), location.origin + location.pathname);
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' })), download: 'machine-care.ics' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});
// The day may have changed while the page was in the background.
document.addEventListener('visibilitychange', () => { if (!document.hidden) show(); });
new IntersectionObserver(([e]) => document.body.classList.toggle('ending', e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }).observe($('.end'));
show();
// Brewmate links to one machine's steps, which may not be one they've ticked.
const linked = document.getElementById(location.hash.slice(1))?.closest<HTMLElement>('[data-gear]');
if (linked) { linked.hidden = false; $('#nothing').hidden = true; linked.scrollIntoView({ behavior: 'instant' }); }
