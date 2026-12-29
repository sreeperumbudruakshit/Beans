// A list to look things up in, with one card for each thing in it. Problems and Questions are both one of these.
import { $, fill, html, narrow, plural, type Mode } from './shared';

export interface Library<T extends { id: string }> {
  id: string;
  /** "87 problems" */
  all: T[]; one: string; many: string;
  hint: string;
  /** What to show before anything is typed. */
  top: { name: string; list: T[] };
  groups: { id: string; name: string }[];
  groupOf: (item: T) => string;
  find: (typed: string) => { found: T[]; read?: string };
  get: (id: string) => T | undefined;
  name: (item: T) => string;
  /** The line under the name in a list. */
  line: (item: T) => string;
  like: { name: string; list: (from: T[]) => T[] };
  card: (item: T) => HTMLElement;
  picture: (item?: T) => void;
  /** The other list, asked when this one has little to say. */
  other: () => Library<any>;
}

/** One line of a list. */
export const row = <T extends { id: string }>(from: Library<T>, item: T) => html(`<li><a href="#${from.id}/${item.id}"><b>${from.name(item)}</b><span>${from.line(item)}</span></a></li>`);
export const rows = <T extends { id: string }>(from: Library<T>, list: T[]) => { const ul = html('<ul class="hits"></ul>'); ul.append(...list.map((item) => row(from, item))); return ul; };
export const searchBox = (hint: string, value = '') => {
  const box = html(`<label class="search"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M13.500 13.500 18 18M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="hidden">${hint}</span><input type="search" placeholder="${hint}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="120"/></label>`);
  $<HTMLInputElement>('input', box).value = value;
  return box;
};
const heading = (text: string) => { const h = html('<h2 class="over"></h2>'); h.textContent = text; return h; };
/** "Showing results for “milk bubbles”", with what they typed kept out of the markup. */
export const understood = (read: string | undefined, count: string) => (read ? `Showing results for “${read}”.` : count);

export function library<T extends { id: string }>(lib: Library<T>): Mode {
  /** Built once and kept, so the search, the open groups and the place on the page are still there on the way back. */
  let list: HTMLElement | undefined, y = 0, before = '', from: HTMLElement | undefined;

  function build() {
    const page = html('<div class="library"></div>'), box = searchBox(lib.hint), input = $<HTMLInputElement>('input', box), status = html('<p class="status" role="status"></p>'), results = html('<div class="results" hidden></div>');
    const start = html('<div></div>');
    start.append(heading(lib.top.name), rows(lib, lib.top.list), heading(`All ${plural(lib.all.length, lib.one, lib.many)}`));
    for (const g of lib.groups) {
      const items = lib.all.filter((item) => lib.groupOf(item) === g.id);
      const group = html(`<details class="shelf"><summary><b>${g.name}</b><span>${items.length}</span></summary></details>`);
      // The rows are made when the group is first opened.
      group.addEventListener('toggle', () => { if (!group.querySelector('ul')) group.append(rows(lib, items)); });
      start.append(group);
    }
    const look = () => {
      const typed = input.value.trim();
      start.hidden = !!typed;
      results.hidden = !typed;
      if (!typed) { status.textContent = ''; results.replaceChildren(); return; }
      const { found, read } = lib.find(typed), other = lib.other(), more = found.length > 2 ? [] : other.find(typed).found.slice(0, 3), like = found.length ? lib.like.list(found) : [];
      status.textContent = found.length ? understood(read, plural(found.length, `${lib.one} that fits`, `${lib.many} that fit`)) : `I don’t have ${/^[aeiou]/.test(lib.one) ? 'an' : 'a'} ${lib.one} for that yet. Try one or two plain words${more.length ? ', or see these' : ''}.`;
      results.replaceChildren(...(found.length ? [rows(lib, found)] : []), ...(like.length ? [heading(lib.like.name), rows(lib, like)] : []), ...(more.length ? [heading(`In ${other.many}`), rows(other, more)] : []));
      if (!found.length && !more.length) results.append(heading(lib.top.name), rows(lib, lib.top.list));
    };
    input.addEventListener('input', look);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); results.querySelector<HTMLAnchorElement>('.hits a')?.click(); } });
    // On a laptop, the picture shows whatever is being pointed at.
    const peek = (e: Event) => { const a = (e.target as Element).closest<HTMLAnchorElement>('.hits a'); if (!a || narrow.matches) return; const [, kind, id] = a.getAttribute('href')!.match(/^#([^/]+)\/(.+)$/)!; if (kind === lib.id && id !== before) { before = id; lib.picture(lib.get(id)); } };
    page.addEventListener('mouseover', peek);
    page.addEventListener('focusin', peek);
    page.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLElement>('.hits a'); if (a) { y = scrollY; from = a; } });
    page.append(box, status, start, results);
    return page;
  }

  return {
    id: lib.id,
    open(rest, same) {
      const item = rest ? lib.get(rest) : undefined;
      if (!item) {
        fill((list ??= build()));
        before = '';
        lib.picture();
        if (same) { scrollTo({ top: y, behavior: 'instant' }); from?.focus({ preventScroll: true }); } else y = 0;
        return;
      }
      const typed = list && $<HTMLInputElement>('input', list).value.trim(), back = html(`<a class="link back" href="#${lib.id}"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M8 2 4 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></a>`), card = lib.card(item), like = lib.like.list([item]);
      $('span', back).textContent = typed ? 'Back to the results' : `All ${lib.many}`;
      card.classList.add('new');
      fill(back, card, ...(like.length ? [heading(lib.like.name), rows(lib, like)] : []));
      lib.picture(item);
    },
  };
}
export const sourcesLine = (list: { name: string; url: string }[]) => { const once = list.filter((s, i) => list.findIndex((o) => o.name === s.name) === i); return once.length ? `<p class="from">Based on ${once.map((s) => `<a href="${s.url}" rel="noopener">${s.name}</a>`).join(' and ')}.</p>` : ''; };
