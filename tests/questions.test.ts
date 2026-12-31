import { describe, expect, it } from 'vitest';
import { ask, popular, question, questions, related, topics, versus } from '../src/data/brewmate/questions';
import { menu } from '../src/data/coffees/menu';
import { problem } from '../src/data/brewmate/problems';
import { source } from '../src/data/brewmate/sources';

describe('Questions', () => {
  it('are complete, and every link goes somewhere', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    expect(questions.filter((q) => q.topic !== 'drinks').length).toBeGreaterThanOrEqual(100);
    const pages = new Set([...menu.map((i) => `/${i.drink.id}/`), '/machine/', '/care/', '/compare/', '/menu/']);
    for (const q of questions) {
      expect(q.name, q.id).toMatch(/[?.]$/);
      expect(q.answer.length, q.id).toBeGreaterThan(30);
      expect(q.answer.length, q.id).toBeLessThan(300);
      expect(`${q.name}${q.answer}${q.link?.[0]}`, q.id).not.toMatch(/['"—–]/);
      if (q.drink) expect(menu.some((i) => i.drink.id === q.drink), q.id).toBe(true);
      for (const s of q.from) expect(source(s)?.url, q.id).toMatch(/^https/);
      if (!q.link) continue;
      const [, to] = q.link;
      if (to.startsWith('#problems/')) expect(problem(to.slice(10)), `${q.id} ${to}`).toBeDefined();
      else if (to.startsWith('#questions/')) expect(question(to.slice(11)), `${q.id} ${to}`).toBeDefined();
      else if (to.startsWith('#')) expect(['#suggest', '#measure', '#make', '#espresso'], q.id).toContain(to);
      else expect(pages.has(to.split('?')[0]), `${q.id} ${to}`).toBe(true);
    }
    for (const id of popular) expect(question(id), id).toBeDefined();
    for (const t of topics) expect(questions.some((q) => q.topic === t.id), t.id).toBe(true);
  });
  it('can find each one by its own words', () => {
    for (const q of questions) expect(ask(q.name).found.slice(0, 2).map((o) => o.id), q.name).toContain(q.id);
  });
  it.each([
    ['what is foam', 'foam'], ['can my cat have coffee', 'dogs'], ['coffee before gym', 'workout'], ['does coffee make you short', 'growth'], ['breastfeeding', 'breastfeeding'], ['high blood pressure', 'blood-pressure'], ['civet coffee', 'luwak'], ['most expensive coffee', 'gesha'], ['can i eat coffee beans', 'eat-beans'], ['what is ube', 'ube'], ['fika', 'fika'], ['who invented dalgona', 'dalgona-name'],
    ['who made egg coffee', 'egg-origin'], ['wdt', 'wdt'], ['doppio', 'doppio'], ['dry cappuccino', 'wet-dry'], ['barista oat milk', 'barista-milk'], ['lactose free milk', 'lactose-free'], ['coffee left out overnight is it safe', 'left-out'], ['how long is syrup good for', 'syrup-lasts'], ['ground coffee shelf life', 'ground-lasts'], ['how long does cold brew last', 'brew-lasts'], ['no cocktail shaker', 'shaker'], ['read coffee cup fortune', 'cup-reading'], ['coffee ceremony ethiopia', 'ceremony'],
    ['how to make coffee stronger', 'stronger'], ['salt in coffee', 'salt-why'], ['does a latte have less caffeine', 'milk-caffeine'], ['iron tablets coffee', 'iron'], ['why is nitro creamy', 'nitro-creamy'], ['is coffee addictive', 'addictive'], ['does coffee make you poop', 'toilet-why'], ['is cold brew stronger', 'cold-brew-strong'], ['what should i order', 'too-bitter-order'], ['how is foam made', 'foam-made'], ['how is foma made', 'foam-made'], ['wat is foam', 'foam'], ['how to make foam at home', 'foam-home'], ['what is crema', 'crema'], ['whats krema', 'crema'],
    ['how much caffeine in coffee', 'caffeine-cup'], ['cafeine in expresso', 'caffeine-cup'], ['arabica or robusta', 'arabica-robusta'], ['arabika vs robusta', 'arabica-robusta'], ['who invented coffee', 'who-found'], ['can i freeze coffee beans', 'fridge'],
    ['is coffee healthy', 'healthy'], ['coffee while pregnant', 'pregnant'], ['pregnent', 'pregnant'], ['how to store beans', 'store'], ['what is a cortado', 'about-cortado'], ['capuccino recipe', 'about-cappuccino'], ['how do i make a flat white', 'about-flat-white'],
    ['what is chickory', 'chicory'], ['portafiltr', 'portafilter'], ['porta filter', 'portafilter'], ['why is my coffee bitter', 'bitter-why'], ['micro foam', 'microfoam'], ['how is instant coffee made', 'instant-made'], ['decaf', 'decaf-made'],
    ['which country drinks most coffee', 'most-drunk'], ['burr grinder', 'burr-blade'], ['how much coffee per cup', 'ratio'], ['can kids drink coffee', 'children'], ['best milk for latte', 'best-milk'], ['cold brew vs iced coffee', 'cold-iced'], ['late nite coffee', 'before-bed'],
    ['which coffees are vegan', 'which-vegan'], ['nut allergy', 'which-nuts'], ['which coffees have alcohol', 'which-alcohol'], ['will lemon curdle milk', 'juice-milk'], ['what is jaggery', 'jaggery'], ['what is boba', 'pearls'], ['how to make syrup at home', 'home-syrup'], ['is raw egg in coffee safe', 'raw-egg'], ['what is decoction', 'decoction'], ['evaporated milk', 'evaporated'], ['cold foam', 'cold-foam'], ['what is oat milk best', 'plant-milk'], ['bubble tea coffee', 'about-coffee-boba'], ['mont blanc', 'about-mont-blanc'],
  ])('“%s”', (typed, id) => { expect(ask(typed).found.slice(0, 2).map((q) => q.id)).toContain(id); });
  it('answers the difference between any two coffees', () => {
    expect(ask('latte vs cappuccino').found[0].id).toBe('vs-latte-cappuccino');
    expect(ask('What is the difference between a flat white and a cortado?').found[0].id).toBe('vs-flat-white-cortado');
    expect(ask('americano or long black').found[0].answer).toMatch(/\./);
    expect(versus('latte vs latte')).toBeUndefined();
    expect(versus('arabica vs robusta')).toBeUndefined();
    for (const a of menu) for (const b of menu) if (a !== b) {
      const id = `vs-${a.drink.id}-${b.drink.id}`;
      expect(versus(`${a.drink.name} vs ${b.drink.name}`)?.id).toBe(id);
      expect(question(id)?.id).toBe(id);
    }
  });
  it('says nothing when it doesn’t know', () => { for (const t of ['weather tomorrow', 'football', 'zzzz', '???x']) expect(ask(t).found, t).toEqual([]); });
  it('always has others to read next', () => { for (const q of questions) { const r = related(q); expect(r.length, q.id).toBe(4); expect(r).not.toContain(q); } });
});
