// Fuzzy search for whole sentences, used by Brewmate's problems and questions. No page code in here.
// It forgives spelling, words run together or split in two, different endings, and words it doesn't need.
import { mistakes, sound, split } from '../search';

const EMPTY = new Set('a an the my your this that these is are was were it its i im me we you he she of in on at to and or with has have had there be been get gets got getting so very really quite keeps keep always just from for by coffee coffees too much help please can could should would do does did will if any some need want'.split(' '));
const NO = new Set('no not isnt arent wont doesnt dont cant cannot without never didnt wasnt'.split(' '));
/** Words that only help a little. "How" shouldn't beat "foam". */
const LIGHT: Record<string, number> = { no: 0.35, how: 0.3, why: 0.3, what: 0.2, when: 0.3, where: 0.3, who: 0.3, which: 0.2, make: 0.5, mak: 0.5, made: 0.5, tast: 0.5, drink: 0.4, happen: 0.2, mean: 0.2, use: 0.4, good: 0.4, best: 0.5, stay: 0.4, like: 0.4, lik: 0.4, after: 0.3 };
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ed|es|s|y|e)$/, '') : w.replace(/s$/, ''));
const tidy = (text: string) => split(text.replace(/[’']/g, ''));
const root = (w: string) => (NO.has(w) ? 'no' : /^(whats|wat|wats|wht)$/.test(w) ? 'what' : w === 'hows' ? 'how' : stem(w));

/** How alike two words look, from 0 to 1, by the pairs of letters they share. Catches long words spelled very wrong. */
export function alike(a: string, b: string) {
  if (a.length < 2 || b.length < 2) return 0;
  const pairs = (w: string) => Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)), left = pairs(a), right = pairs(b), all = left.length + right.length;
  let same = 0;
  for (const p of left) { const at = right.indexOf(p); if (at >= 0) { same++; right.splice(at, 1); } }
  return (2 * same) / all;
}

export interface Result<T> { found: T[]; /** The words it searched for, if it had to correct some. */ read?: string; /** How well the first one fits, from 0 to about 1. Two lists can be compared by it. */ fit: number }
/** `name` is what it's called. `also` is other ways to say it, and `text` is the answer, which counts the least.
    With `general`, a name about something they didn't mention counts for less: "my coffee is sour" isn't about cold brew. */
export function finder<T>(items: T[], describe: (item: T) => { name: string; also: string; group: string; text: string }, general = false) {
  const index = items.map((item) => {
    const d = describe(item), name = tidy(d.name), list = (t: string) => tidy(t).map(root);
    return { item, whole: new Set(name.map(root)), fields: [[3, name.map(root)], [2, list(d.also)], [1.5, list(d.group)], [0.5, list(d.text)]] as [number, string[]][], spoken: [...name, ...tidy(d.also)] };
  });
  const known = new Set(index.flatMap(({ fields }) => fields.slice(0, 3).flatMap(([, list]) => list)));
  /** The way each word is really written, for saying what was understood. */
  const written = new Map<string, Set<string>>();
  for (const { spoken } of index) for (const w of spoken) written.set(root(w), (written.get(root(w)) ?? new Set()).add(w));
  const write = (r: string, typed: string) => [...(written.get(r) ?? [r])].sort((a, b) => mistakes(typed, a, false) - mistakes(typed, b, false))[0];
  const has = (test: (w: string) => boolean) => index.filter(({ fields }) => fields.slice(0, 3).some(([, list]) => list.some(test))).length;
  /** A word that's in nearly everything says less than a rare one. */
  const worth = (test: (w: string) => boolean) => Math.log(1 + index.length / (1 + has(test)));
  const same = (w: string) => (t: string) => t === w || (w.length > 2 && t.startsWith(w)) || (t.length > 3 && w.length - t.length < 2 && w.startsWith(t));
  const knows = (w: string) => [...known].some(same(w));

  /** The nearest real words to one that isn't known, or nothing if none is near. */
  function correct(w: string): string[] {
    const heard = sound(w);
    if (heard.length < 4) return [];
    const near = [...known].filter((t) => t.length > 2).map((t) => ({ t, by: mistakes(heard, sound(t), heard.length > 5) })), least = Math.min(...near.map((n) => n.by));
    if (least <= (heard.length < 8 ? 1 : 2)) return near.filter((n) => n.by === least).sort((a, b) => alike(w, b.t) - alike(w, a.t)).map((n) => n.t).slice(0, 3);
    if (w.length < 6) return [];
    const looks = [...known].map((t) => ({ t, by: alike(w, t) })).filter((n) => n.t[0] === w[0]).sort((a, b) => b.by - a.by)[0];
    return looks?.by >= 0.6 ? [looks.t] : [];
  }
  /** Joins "porta filter", and splits "latteart", when only that makes words it knows. */
  function mend(words: string[]): string[] {
    const out: string[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i], pair = words[i + 1] && root(w + words[i + 1]);
      if (pair && pair.length > 5 && known.has(pair) && !(knows(root(w)) && knows(root(words[i + 1])))) { out.push(w + words[i + 1]); i++; continue; }
      if (w.length > 6 && !knows(root(w)) && !NO.has(w)) {
        const cut = Array.from({ length: w.length - 5 }, (_, k) => k + 3).find((k) => known.has(root(w.slice(0, k))) && known.has(root(w.slice(k))));
        if (cut) { out.push(w.slice(0, cut), w.slice(cut)); continue; }
      }
      out.push(w);
    }
    return out;
  }

  return (typed: string, keep: (item: T) => boolean = () => true, most = 8): Result<T> => {
    const said = mend(tidy(typed)), within = index.filter(({ item }) => keep(item));
    if (!said.length) return { found: within.map(({ item }) => item), fit: 0 };
    let corrected = false;
    const read: string[] = [];
    const tests = said.flatMap((raw) => {
      const w = root(raw);
      if (EMPTY.has(raw) || sound(raw) === sound('coffee')) { read.push(raw); return []; }
      if (knows(w)) { read.push(raw); return [{ test: same(w), by: worth(same(w)) * (LIGHT[w] ?? 1), light: w in LIGHT }]; }
      const close = correct(w);
      if (!close.length) { if (!(w in LIGHT)) read.push(raw); return []; }
      corrected = true;
      read.push(write(close[0], raw));
      const test = (t: string) => close.includes(t);
      return [{ test, by: worth(test) * 0.8 * (LIGHT[close[0]] ?? 1), light: close[0] in LIGHT }];
    });
    const all = new Set(said.map(root)), heavy = tests.filter((t) => !t.light), real = heavy.length ? heavy : tests;
    const scored = within.map(({ item, whole, fields }) => {
      let hits = 0;
      const score = tests.reduce((sum, t) => {
        const { test, by } = t;
        const best = Math.max(0, ...fields.map(([weight, list]) => (list.some(test) ? weight : 0)));
        if (best > 0.5 && real.includes(t)) hits++;
        return sum + best * by;
      }, 0);
      // Asking it in nearly the same words is the best sign of all, small words included.
      const shared = [...all].filter((w) => whole.has(w)).length / new Set([...all, ...whole]).size;
      const about = !general ? [] : [...whole].filter((w) => !(w in LIGHT) && !EMPTY.has(w) && w !== 'coffe'), asked = about.length ? about.filter((w) => tests.some(({ test }) => test(w))).length / about.length : 1;
      return { item, score: real.length ? (hits ? score * (0.4 + (0.6 * hits) / real.length) * (0.7 + 0.3 * asked) + shared * 4 * asked : 0) : shared >= 0.5 ? shared : 0 };
    }).sort((a, b) => b.score - a.score);
    const top = scored[0]?.score ?? 0;
    const perfect = tests.reduce((sum, t) => sum + t.by * 3, 0);
    return { fit: perfect ? top / perfect : 0, found: top ? scored.filter((s) => s.score >= top * 0.5).slice(0, most).map((s) => s.item) : [], read: corrected && top ? read.join(' ') : undefined };
  };
}
