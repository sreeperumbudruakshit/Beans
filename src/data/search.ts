// Finding a coffee by what someone types, even when it's spelled wrong. No page code in here.
import { plain } from './coffees/menu';

/** `text` is everything it can be found by, already plain. See `findable` in coffees/menu.ts. */
export interface Entry { name: string; text: string }
export const split = (text: string) => plain(text).split(/[^a-z0-9]+/).filter(Boolean);
/** Roughly how a word sounds, so "kapuchino" and "cappuccino" are the same. */
export const sound = (word: string) => word.replace(/ph/g, 'f').replace(/[kq]/g, 'c').replace(/ch/g, 'c').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');

/** How many letters are wrong, missing, extra or swapped. With `start`, the longer word only has to begin like it. */
export function mistakes(typed: string, word: string, start: boolean) {
  const rows = [Array.from({ length: word.length + 1 }, (_, i) => i)];
  for (let i = 1; i <= typed.length; i++) {
    rows.push([i]);
    for (let j = 1; j <= word.length; j++) {
      const swapped = i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1] ? rows[i - 2][j - 2] + 1 : Infinity;
      rows[i].push(Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1), swapped));
    }
  }
  return start ? Math.min(...rows[typed.length]) : rows[typed.length][word.length];
}
const allowed = (length: number) => (length < 4 ? 0 : length < 7 ? 1 : 2);

/** Every coffee that fits what was typed. If none does, the closest ones, and `close` is true. With `names`, what's
    inside only counts when no name fits, so "iced m" finds Iced mocha, not everything iced with milk. */
export function search<T extends Entry>(entries: T[], typed: string, names = false): { found: T[]; close: boolean } {
  // "No milk" and "iced without sugar" leave things out. A name can have a "no" in it too, so those come first.
  const without = /^(.*?)\b(?:no|not|without)\s+(.+)$/i.exec(typed.trim());
  if (without && !entries.some((e) => plain(e.name).startsWith(plain(typed.trim())))) {
    const unwanted = split(without[2]).filter((w) => !/^(any|or|and|a|too|very)$/.test(w)).flatMap((w) => (w === 'sugar' ? ['sugar', 'sweet'] : [w])), rest = search(entries, without[1], names);
    return { ...rest, found: rest.found.filter((e) => !split(`${e.name} ${e.text}`).some((t) => unwanted.some((w) => t.startsWith(w)))) };
  }
  // Words people put around what they want.
  const all = split(typed), words = all.length > 1 ? all.filter((w) => !/^(with|and|a|an|the|something|i|want|coffees|drinks?)$/.test(w)) : all;
  if (!words.length) return { found: entries, close: false };
  const parts = entries.map((entry) => { const name = split(entry.name); return { entry, name: [...name, name.join('')], text: split(entry.text) }; });
  // The start of a word counts, so "oat" doesn't find a coffee that's "floated" on something.
  const fits = (list: (p: (typeof parts)[number]) => string[]) => parts.filter((p) => words.every((w) => list(p).some((t) => t.startsWith(w))));
  const named = names ? fits((p) => p.name) : [], exact = named.length ? named : fits((p) => [...p.name, ...p.text]);
  if (exact.length) return { found: exact.map((p) => p.entry), close: false };
  const scored = parts.map((p) => ({
    entry: p.entry,
    score: words.reduce((sum, w) => {
      // People nearly always get the first letter right, so "xyzzy" isn't "fizzy".
      const heard = sound(w), best = (list: string[]) => Math.min(...list.map((t) => { const s = sound(t); return s[0] === heard[0] ? mistakes(heard, s, heard.length > 3) : Infinity; })), name = best(p.name), text = best(p.text) + 0.5;
      const least = Math.min(name, text);
      return sum + (Math.floor(least) <= allowed(heard.length) ? least : Infinity);
    }, 0),
  }));
  const least = Math.min(...scored.map((s) => s.score));
  // A coffee with the same word inside it, not in its name, is just as likely to be what they meant.
  return { found: least < Infinity ? scored.filter((s) => s.score <= least + 0.5).map((s) => s.entry) : [], close: true };
}

/** What to say when the menu has nothing by that name, and what Brewmate could be asked instead. */
export function instead(typed: string): { say: string; ask?: string } {
  const t = plain(typed);
  if (/decaf|caffeine/.test(t)) return { say: 'Any coffee here can be made with decaf beans. Nothing else changes.' };
  if (/vegan|plant based|dairy|lactose/.test(t)) return { say: 'Brewmate can find the ones without dairy.', ask: /vegan|plant/.test(t) ? 'vegan' : 'no dairy' };
  if (/healthy|diet|calorie|sugar ?free|keto|low fat/.test(t)) return { say: 'Brewmate can find the plainest ones.', ask: 'healthy' };
  return { say: 'No coffee matches that. Try its name, or one thing that’s in it.' };
}

/** The coffee someone probably meant with a wrong address, like /capuccino/. */
export function meant<T extends Entry>(entries: T[], path: string): T | undefined {
  let typed = path.split('/').filter(Boolean).at(-1) ?? '';
  try { typed = decodeURIComponent(typed); } catch { /* not a real address, so it's used as it is */ }
  const length = split(typed).join('').length;
  // Only by name here: a wrong address is almost always a coffee's name.
  const { found } = search(entries.map((e) => ({ ...e, text: e.name })), typed);
  if (!length || found.length === entries.length) return;
  const off = (e: Entry) => Math.abs(split(e.name).join('').length - length);
  const best = [...found].sort((a, b) => off(a) - off(b))[0];
  return best && entries.find((e) => e.name === best.name);
}
