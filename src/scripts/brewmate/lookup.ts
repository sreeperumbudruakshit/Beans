// The two lists: problems with their fixes, and questions with their answers.
import { drinks } from '../../data/coffees/drinks';
import { areas, lookUp, problem, problems, similar, type Problem } from '../../data/brewmate/problems';
import { ask, popular, question, questions, related, topics, type Question } from '../../data/brewmate/questions';
import { source } from '../../data/brewmate/sources';
import { library, sourcesLine, type Library } from './library';
import { html, showCup, showGear } from './shared';

const cup = (id: string) => showCup(drinks.find((d) => d.id === id)!), LABEL = 'class="label"';

export const problemList: Library<Problem> = {
  id: 'problems', all: problems, one: 'problem', many: 'problems', hint: 'What’s going wrong?',
  top: { name: 'The most common ones', list: ['bitter', 'sour', 'weak', 'no-crema', 'no-foam', 'shot-fast', 'goes-cold', 'jitters'].map((id) => problem(id)!) },
  groups: areas, groupOf: (p) => p.area, find: lookUp, get: problem, name: (p) => p.name, line: (p) => p.first.split(/(?<=[.?!]) /)[0],
  like: { name: 'Similar problems', list: (from) => similar(from) },
  card: (p) => html(`<section class="advice" aria-labelledby="card">
    <p ${LABEL}>${areas.find((a) => a.id === p.area)!.name}</p>
    <h2 id="card" tabindex="-1">${p.name}</h2>
    <p class="why">${p.why}</p>
    <div class="first"><h3>Do this first</h3><p>${p.first}</p></div>
    ${p.then.length ? `<div class="then-try"><h3>${p.then.length > 1 ? 'Still happening? Try these' : 'Still happening? Try this'}</h3><ul>${p.then.map((t) => `<li>${t}</li>`).join('')}</ul></div>` : ''}
    ${p.careful ? `<p class="careful"><b>Careful.</b> ${p.careful}</p>` : ''}
    <div class="spot"></div>
    ${p.ask || p.care ? `<p class="actions">${p.ask ? `<a class="button" href="#espresso/${p.ask}">It’s an espresso</a>` : ''}${p.care ? `<a class="${p.ask ? 'link' : 'button'}" href="/care/${'gear' in p.show ? `#${p.show.gear}-title` : ''}">How to clean it</a>` : ''}</p>` : ''}
    ${p.ask ? '<p class="small">For an espresso, five quick questions give you an exact answer.</p>' : ''}
    ${sourcesLine(p.from.map(source))}</section>`),
  picture: (p) => { const show = p?.show ?? { gear: 'espresso', parts: [] }; if ('gear' in show) showGear(show.gear, show.parts); else cup(show.drink); },
  other: () => questionList,
};

export const questionList: Library<Question> = {
  id: 'questions', all: questions, one: 'question', many: 'questions', hint: 'Ask me anything about coffee',
  top: { name: 'People often ask', list: popular.map((id) => question(id)!) },
  groups: topics, groupOf: (q) => q.topic, find: ask, get: question, name: (q) => q.name, line: (q) => q.answer.split(/(?<=[.?!]”?) /)[0],
  like: { name: 'Ask next', list: (from) => (from.length === 1 ? related(from[0]) : []) },
  card: (q) => html(`<section class="advice" aria-labelledby="card">
    <p ${LABEL}>${topics.find((t) => t.id === q.topic)!.name}</p>
    <h2 id="card" tabindex="-1">${q.name}</h2>
    <p class="answer-text">${q.answer}</p>
    ${q.topic === 'body' ? '<p class="small">This is general information, not medical advice.</p>' : ''}
    ${q.drink ? '<div class="spot"></div>' : ''}
    ${q.link ? `<p class="actions"><a class="button" href="${q.link[1]}">${q.link[0]}</a></p>` : ''}
    ${sourcesLine(q.from.map(source))}</section>`),
  picture: (q) => cup(q?.drink ?? 'cappuccino'),
  other: () => problemList,
};
export const problemsMode = library(problemList), questionsMode = library(questionList);
