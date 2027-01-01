import { describe, expect, it } from 'vitest';
import { drinks } from '../src/data/coffees/drinks';
import { findable } from '../src/data/coffees/menu';
import { instead, meant, search } from '../src/data/search';

const entries = drinks.map((d) => ({ id: d.id, name: d.name, text: findable(d) }));
const ids = (typed: string, names = false) => search(entries, typed, names).found.map((f) => f.id);

describe('Search', () => {
  it('finds every coffee by its own name', () => {
    for (const d of drinks) { const r = search(entries, d.name); expect(r.close).toBe(false); expect(r.found.map((f) => f.id)).toContain(d.id); }
  });
  it.each([
    ['capuccino', 'cappuccino'], ['kapuchino', 'cappuccino'], ['cappucino', 'cappuccino'], ['expresso', 'espresso'], ['vanila', 'vanilla-latte'], ['machiato', 'macchiato'], ['moca', 'mocha'],
    ['flat whit', 'flat-white'], ['flatwhite', 'flat-white'], ['flat wihte', 'flat-white'], ['americanno', 'americano'], ['frape', 'frappe'], ['cortardo', 'cortado'], ['afogato', 'affogato'], ['dalgonna', 'dalgona'],
    ['coldbrew', 'cold-brew'], ['turkisch', 'turkish'], ['ristreto', 'ristretto'], ['choclate', 'mocha'], ['arabik', 'qahwa'], ['iced late', 'iced-latte'], ['late', 'latte'], ['areopress', 'aeropress'], ['cafe ola', 'cafe-de-olla'],
    ['cafetiere', 'french-press'], ['v60', 'pour-over'], ['coco', 'mocha'], ['kaapi', 'south-indian'], ['galao', 'galao'],
  ])('%s', (typed, id) => expect(ids(typed)).toContain(id));
  it('only guesses when nothing fits, and says so', () => {
    expect(search(entries, 'latte').close).toBe(false);
    expect(search(entries, 'capuccino')).toMatchObject({ close: true, found: expect.arrayContaining([expect.objectContaining({ id: 'cappuccino' })]) });
    expect(ids('capuccino').length).toBeLessThan(12);
    expect(ids('oat')).not.toContain('espresso-tonic');
    for (const nothing of ['zzz', 'pizza', 'qwerty', 'hamburger']) expect(ids(nothing), nothing).toEqual([]);
    expect(ids('')).toHaveLength(drinks.length);
    expect(ids('iced m', true)).toEqual(['iced-mocha', 'iced-caramel-macchiato', 'iced-white-mocha', 'pistachio-mocha'].sort((a, b) => drinks.findIndex((d) => d.id === a) - drinks.findIndex((d) => d.id === b)));
  });
  it('knows what a wrong address meant', () => {
    for (const [path, id] of [['/capuccino/', 'cappuccino'], ['/lattee/', 'latte'], ['/flatwhite', 'flat-white'], ['/coffee/expresso/', 'espresso'], ['/iced-late/', 'iced-latte'], ['/caf%C3%A9-au-lait/', 'cafe-au-lait']]) expect(meant(entries, path)?.id, path).toBe(id);
    for (const path of ['/', '/about/', '/wp-admin/', '/index.php']) expect(meant(entries, path), path).toBeUndefined();
  });
});

describe('Searching for what a coffee is like', () => {
  const ids = (typed: string) => search(entries, typed).found.map((e) => e.id);
  const has = (id: string, kind: RegExp) => drinks.find((d) => d.id === id)!.layers.some((l) => kind.test(l.ingredient));
  it('leaves out what someone doesn’t want', () => {
    expect(ids('no milk').length).toBeGreaterThan(20);
    for (const q of ['no milk', 'without milk', 'iced no milk']) for (const id of ids(q)) expect(has(id, /milk|cream/), `${q}: ${id}`).toBe(false);
    for (const id of ids('iced no milk')) expect(drinks.find((d) => d.id === id)!.hot, id).toBe(false);
    expect(ids('without sugar')).not.toContain('mocha');
  });
  it('finds sweet coffees for “sweet”, not ones that only mention it', () => {
    expect(ids('sweet')).toContain('mocha');
    expect(ids('sweet')).not.toContain('ristretto');
    expect(ids('something sweet')).toEqual(ids('sweet'));
  });
  it('finds nothing for nonsense, and still forgives a typo', () => {
    for (const q of ['xyzzy', 'qwerty', 'asdf']) expect(ids(q), q).toEqual([]);
    expect(ids('capuchino')[0]).toBe('cappuccino');
  });
  it('says what to do about decaf and vegan', () => {
    expect(instead('decaf').say).toMatch(/decaf beans/);
    expect(instead('vegan').ask).toBe('vegan');
    expect(instead('qwerty').ask).toBeUndefined();
  });
});
