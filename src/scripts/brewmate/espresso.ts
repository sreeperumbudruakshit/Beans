// Fixing an espresso: the conversation. The rules are in data/brewmate/espresso.ts. The whole conversation is drawn again from the
// answers each time, so changing an old answer always changes everything that depends on it.
import { advise, compare, FINE, KEY, LIMITS, machineLink, pace, read, tastes, TIME, usual, type Shot, type Taste, type Tried } from '../../data/brewmate/espresso';
import { drinks } from '../../data/coffees/drinks';
import { roasts } from '../../data/words';
import type { Roast } from '../../engine/machine/brew';
import { flatCup } from '../../engine/cup/flat';
import { clamp } from '../../engine/math';
import { $, fill, html, lower, reveal, said, show as put, store, type Mode } from './shared';

type Key = keyof Shot;

let last = read(store.get(KEY));
let answers: Partial<Shot> = {}, editing: Key | undefined, carried = false, greeting = '';
/** Stops the timer of the question on screen, if it has one. */
let stopTimer = () => {};

const numbers = (s: Partial<Shot>) => [s.dose && `${s.dose} g in`, s.out && `${s.out} g out`, s.seconds && `${s.seconds} seconds`].filter(Boolean).join(', ');

/** The first question of a new shot. The last one is remembered, and the coffee is usually the same. */
function begin(again: boolean) {
  answers = {};
  editing = undefined;
  carried = !!last;
  if (!last) greeting = 'How did your espresso taste?';
  else {
    const dose = last.dose === null ? null : clamp(last.dose + (last.fix === 'more' ? 0.5 : last.fix === 'less' ? -0.5 : 0), LIMITS.dose[0], LIMITS.dose[1]);
    answers = { dose, roast: last.roast };
    const was = tastes.find((t) => t.id === last!.taste)!.name.toLowerCase(), recipe = numbers(last);
    greeting = again ? 'Good. How did the new one taste?'
      : last.fix === 'keep' ? `Welcome back. ${recipe ? `Your good recipe was ${recipe}. ` : 'Your last shot was just right. '}How did the next one taste?`
      : `Welcome back. Your last shot was ${was}, and I said: ${lower(last.said)}. How did the next one taste?`;
  }
}

// ---------- the questions ----------
const order = (): Key[] => (carried ? ['taste', 'out', 'seconds'] : answers.taste === 'good' ? ['taste', 'dose', 'out', 'seconds'] : ['taste', 'dose', 'out', 'seconds', 'roast']);
const question: Record<Key, () => string> = {
  taste: () => greeting,
  dose: () => (answers.taste === 'good' ? 'Lovely. Let’s write it down, so you can make it again. How much ground coffee did you use?' : 'How much ground coffee did you use?'),
  out: () => (carried && answers.taste === 'good' ? 'Lovely. Let’s write it down. How much espresso came out?' : 'How much espresso came out?'),
  seconds: () => 'How long did it take?',
  roast: () => 'Last one. How dark are your beans?',
};
const reply: Record<Key, (s: Partial<Shot>) => string> = {
  taste: (s) => tastes.find((t) => t.id === s.taste)!.name,
  dose: (s) => (s.dose === null ? 'I didn’t weigh it' : `${s.dose} g`),
  out: (s) => (s.out === null ? 'I didn’t weigh it' : `${s.out} g`),
  seconds: (s) => (s.seconds === null ? 'I didn’t time it' : `${s.seconds} seconds`),
  roast: (s) => (s.roast === null ? 'I’m not sure' : `${roasts.find((r) => r.id === s.roast)!.name} roast`),
};
const measured = {
  dose: { start: () => 18, good: () => [17, 19], unit: 'g', long: 'grams', ends: ['Less', 'More'], skip: 'I didn’t weigh it', note: 'A double basket usually holds about 18 g, and a single about 7 g.' },
  out: { start: () => usual(answers.dose ?? null), good: () => { const u = usual(answers.dose ?? null); return [u * 0.92, u * 1.08]; }, unit: 'g', long: 'grams', ends: ['Less', 'More'], skip: 'I didn’t weigh it', note: 'Weigh it if you can. Without a scale, 1 ml is about 1 g. Don’t count the crema.' },
  seconds: { start: () => 28, good: () => [...TIME], unit: 's', long: 'seconds', ends: ['Shorter', 'Longer'], skip: 'I didn’t time it', note: 'Count from when you start the pump to when you stop it.' },
} as const;

function give<K extends Key>(key: K, value: Shot[K]) {
  stopTimer();
  answers[key] = value;
  editing = undefined;
  draw(true);
}

function choices(key: 'taste' | 'roast') {
  const box = html(`<div class="choices ${key}" role="group" aria-label="${key === 'taste' ? 'Taste' : 'Roast'}"></div>`);
  const list = key === 'taste' ? tastes.map((t) => ({ id: t.id as string, name: t.name, like: t.like, dot: '' })) : [...roasts.map((r) => ({ id: r.id as string, name: r.name, like: '', dot: r.color })), { id: '', name: 'I’m not sure', like: '', dot: '' }];
  for (const { id, name, like, dot } of list) {
    const button = html(`<button type="button">${dot ? `<i style="background:${dot}"></i>` : ''}<b>${name}</b>${like ? `<span>${like}</span>` : ''}</button>`);
    if (key in answers && (answers[key] ?? '') === id) button.setAttribute('aria-pressed', 'true');
    button.addEventListener('click', () => (key === 'taste' ? give('taste', id as Taste) : give('roast', (id || null) as Roast | null)));
    box.append(button);
  }
  return box;
}

function slider(key: 'dose' | 'out' | 'seconds') {
  const m = measured[key], [min, max, step] = LIMITS[key], at = (x: number) => clamp((x - min) / (max - min)) * 100, [from, to] = m.good();
  const box = html(`<div class="measure">
    <div class="slider"><label><span>${key === 'dose' ? 'Coffee in' : key === 'out' ? 'Coffee out' : 'Time'}</span><output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${answers[key] ?? m.start()}" style="--from:${at(from)};--to:${at(to)}" /></label>
      <p class="ends" aria-hidden="true"><span>${m.ends[0]}</span><span>Usual</span><span>${m.ends[1]}</span></p></div>
    <button type="button" class="nudge" data-by="-1" aria-label="A little less">−</button><button type="button" class="nudge" data-by="1" aria-label="A little more">+</button>
    <p class="note">${m.note}</p>
    <p class="actions"><button type="button" class="button">That’s it</button><button type="button" class="link">${m.skip}</button></p></div>`);
  const input = $<HTMLInputElement>('input', box), out = $('output', box);
  // The word "Usual" sits under the marked zone.
  $('.ends span:nth-child(2)', box).style.left = `calc(14px + (100% - 28px) * ${(at(from) + at(to)) / 200})`;
  const show = () => { out.textContent = `${input.value} ${m.unit}`; input.setAttribute('aria-valuetext', `${input.value} ${m.long}`); picture({ ...answers, [key]: +input.value }); };
  input.addEventListener('input', () => { stopTimer(); show(); });
  for (const b of box.querySelectorAll<HTMLElement>('.nudge')) b.addEventListener('click', () => { stopTimer(); input.value = String(+input.value + +b.dataset.by! * step); show(); });
  $('.button', box).addEventListener('click', () => { stopTimer(); give(key, +input.value); });
  $('.link', box).addEventListener('click', () => give(key, null));
  if (key === 'seconds') {
    const timer = html('<p class="timer">Making one right now? <button type="button" class="link">Start the timer</button></p>'), button = $('button', timer);
    let run = 0;
    const tick = (began: number) => { input.value = String(Math.round((performance.now() - began) / 1000)); show(); if (+input.value >= max) stopTimer(); };
    button.addEventListener('click', () => {
      if (run) return stopTimer();
      const began = performance.now();
      run = window.setInterval(() => tick(began), 100);
      button.textContent = 'Stop';
      timer.classList.add('running');
      stopTimer = () => { clearInterval(run); run = 0; button.textContent = 'Start again'; timer.classList.remove('running'); stopTimer = () => {}; };
    });
    $('.note', box).after(timer);
  }
  out.textContent = `${input.value} ${m.unit}`;
  input.setAttribute('aria-valuetext', `${input.value} ${m.long}`);
  return box;
}

// ---------- the answer ----------
function answer(shot: Shot) {
  const a = advise(shot, last), then = last && compare(last, shot), keep = a.fix === 'keep';
  const dose = shot.dose === null ? null : clamp(shot.dose + (a.fix === 'more' ? 0.5 : a.fix === 'less' ? -0.5 : 0), LIMITS.dose[0], LIMITS.dose[1]);
  const recipe = keep ? numbers(shot) : `${dose === null ? 'the same coffee' : `${dose} g`} in, about ${a.aim} g out, ${TIME[0]} to ${TIME[1]} seconds`;
  const card = html(`<section class="advice" aria-labelledby="fix">
    ${then ? `<p class="then">${then}</p>` : ''}
    <h2 id="fix" tabindex="-1">${a.title}</h2>
    <p class="why">${a.why}</p>
    ${a.unsure ? `<p class="unsure"><i aria-hidden="true">?</i>${a.unsure}</p>` : ''}
    ${a.or ? `<p>${a.or}${a.or.includes('Clean the machine') ? ' <a href="/care/">See how</a>' : ''}</p>` : ''}
    <div class="spot"></div>
    ${recipe ? `<p class="recipe"><b>${keep ? 'Your recipe' : 'Next time'}</b>${recipe[0].toUpperCase()}${recipe.slice(1)}</p>` : ''}
    ${keep ? '' : '<p class="only">Change only this, then taste again.</p>'}
    <p class="actions"><button type="button" class="button">${keep ? 'I made another' : 'I tried it'}</button><a class="link" href="${machineLink(shot)}">Pull this shot on our machine</a></p></section>`);
  const tried: Tried = { ...shot, fix: a.fix, said: a.title };
  store.set(KEY, JSON.stringify(tried));
  $('.button', card).addEventListener('click', () => { last = tried; begin(true); draw(true); });
  return card;
}

// ---------- the picture ----------
/** The cup with the real amount in it, and how fast it ran. */
function picture(s: Partial<Shot>) {
  const espresso = drinks.find((d) => d.id === 'espresso')!, size = { width: 176, height: 158, scale: 23, steps: 24 }, ml = Math.min(s.out ?? 0, 72);
  const full = flatCup({ ...espresso, layers: espresso.layers.map((l) => (l.rises ? { ...l, ml: Math.min(6, ml / 6) } : { ...l, ml })) }, ml ? 2 : 0, size), line = full.level(usual(s.dose ?? null) + 6), p = s.seconds ? pace({ dose: s.dose ?? null, out: s.out ?? null, seconds: s.seconds }) : undefined;
  const at = (x: number) => (clamp((x - 8) / 44) * 100).toFixed(1), word = p === undefined ? '' : p < FINE[0] ? 'Too fast' : p > FINE[1] ? 'Too slow' : 'Good speed';
  put('espresso', `<svg viewBox="0 0 250 160" fill="none">
      ${full.bands.map((b) => `<path d="${b.d}" fill="${b.color}"/>`).join('')}
      <path d="${full.wall}" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M${line.left + 3} ${line.y}H${line.right + 22}" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="${line.right + 28}" y="${line.y + 5}" fill="currentColor">Usual</text></svg>
    <div class="speed${p === undefined ? ' none' : ''}"><p><span>Speed</span><b>${word}</b></p><div class="bar"><i class="zone" style="left:${at(FINE[0])}%;right:${100 - +at(FINE[1])}%"></i>${p === undefined ? '' : `<i class="mark" style="left:${at(p)}%"></i>`}</div><p class="ends"><span>Fast</span><span>Slow</span></p></div>`);
}

// ---------- drawing ----------
function draw(moved: boolean) {
  const keys = order(), now = editing ?? keys.find((k) => !(k in answers)), rows: HTMLElement[] = [];
  for (const key of keys) {
    const ask = said(question[key]());
    rows.push(ask);
    if (key === now) {
      const box = html('<div class="answer"></div>');
      box.append(key === 'taste' || key === 'roast' ? choices(key) : slider(key));
      if (key === 'taste' && last) { const fresh = html('<button type="button" class="link">Different coffee? Start fresh</button>'); fresh.addEventListener('click', () => { last = undefined; store.drop(KEY); begin(false); draw(true); }); box.append(fresh); }
      rows.push(box);
      break;
    }
    const mine = html('<div class="mine"><button type="button"><span></span><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="m3 13 .7-3L10.500 3.200l2.300 2.300L6 12.300Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button></div>'), button = $('button', mine);
    $('span', mine).textContent = reply[key](answers);
    button.setAttribute('aria-label', `${reply[key](answers)}. Change this answer`);
    button.addEventListener('click', () => { editing = key; draw(true); });
    rows.push(mine);
  }
  const done = !now;
  if (done) rows.push(answer({ dose: null, out: null, seconds: null, roast: null, ...answers } as Shot));
  fill(...rows);
  picture(answers);
  if (!moved) return;
  // Only the newest part comes in, and the page moves only if that part is off the screen.
  const fresh = done ? rows.slice(-1) : rows.slice(-2);
  for (const row of fresh) row.classList.add('new');
  $(done ? '#fix' : 'p', fresh[0]).focus({ preventScroll: true });
  reveal(fresh[0], fresh[fresh.length - 1]);
}

let begun = false;
export const espresso: Mode = {
  id: 'espresso',
  /** `rest` is a taste someone already chose, on the homepage or in a problem. A talk that's under way is kept. */
  open(rest) {
    const asked = tastes.find((t) => t.id === rest)?.id;
    if (!begun || (asked && asked !== answers.taste)) begin(false);
    begun = true;
    if (asked) answers.taste = asked;
    draw(false);
  },
  close: () => stopTimer(),
  /** Back to the question before this one. What they already answered stays. */
  back() {
    const answered = order().filter((key) => key in answers);
    if (!editing && !answered.length) return false;
    stopTimer();
    if (editing) editing = undefined; else delete answers[answered[answered.length - 1]];
    draw(true);
    return true;
  },
};
