import { describe, expect, it } from 'vitest';
import { menu } from '../src/data/coffees/menu';
import { methods } from '../src/data/brewmate/measure';
import { reply } from '../src/data/brewmate/start';

/** What Enter opens: "problem sour", "question decaf-made", "coffee latte", "go #suggest" or "say". */
const first = (typed: string) => {
  const { sections: [s], say, unsure } = reply(typed);
  if (say) return 'say';
  if (!s) return 'nothing';
  return (unsure ? 'unsure ' : '') + (s.kind === 'go' ? `go ${s.to.replace(/\/.*%.*$|\/[a-z ]+$/, '')}` : s.kind === 'coffees' ? `coffee ${s.list[0].drink.id}` : `${s.kind.slice(0, -1)} ${s.list[0].id}`);
};

describe('Brewmate’s first box', () => {
  it.each([
    // What's wrong, said plainly. The general answer comes before the one about a special way of making it.
    ['my coffee is sour', 'problem sour'], ['coffee tastes sour', 'problem sour'], ['sour', 'problem sour'], ['why is my coffee sour', 'problem sour'], ['my espresso is sour', 'problem sour'],
    ['my coffee is bitter', 'problem bitter'], ['bitter coffee', 'problem bitter'], ['too bitter', 'problem bitter'], ['my coffee is weak', 'problem weak'], ['watery coffee', 'problem weak'], ['coffee too strong', 'problem too-strong'],
    ['coffee is cold', 'problem goes-cold'], ['coffee tastes burnt', 'problem burnt'], ['coffee tastes bad', 'problem bitter'], ['too sweet', 'problem too-sweet'], ['espresso too fast', 'problem shot-fast'], ['no crema', 'problem no-crema'],
    ['milk not frothing', 'problem no-foam'], ['my latte has no foam', 'problem no-foam'], ['my milk splits', 'problem milk-splits'], ['oat milk splits', 'problem milk-splits'], ['grinder stuck', 'problem grinder-stuck'], ['machine leaking', 'problem leaks'],
    ['my machine is broken', 'problem machine-dead'], ['moka pot not working', 'problem moka-nothing'], ['french press muddy', 'problem muddy'], ['coffee makes me anxious', 'problem jitters'], ['i cant sleep', 'problem cant-sleep'], ['i have a headache', 'problem headache'],
    ['coffee gives me acidity', 'problem stomach'], ['how to grind without grinder', 'problem no-grinder'], ['cold brew is sour', 'problem cold-sour'], ['my moka pot coffee is weak', 'problem moka-weak'], ['why does my coffee taste like water', 'problem weak'],
    // Questions.
    ['what is espresso', 'question espresso-what'], ['what is a cortado', 'question about-cortado'], ['what is ristretto', 'question about-ristretto'], ['how much caffeine in a latte', 'question caffeine-cup'], ['which coffee has most caffeine', 'question most-caffeine'],
    ['dark roast or light roast', 'question roasts'], ['decaf', 'question decaf-made'], ['caffeine', 'question what-caffeine'], ['can kids drink coffee', 'question children'], ['is coffee safe when pregnant', 'question pregnant'], ['how to store beans', 'question store'],
    ['how do i clean my machine', 'question clean-machine'], ['descale', 'question descale'], ['water temperature', 'question water-temp'], ['how many calories in latte', 'question calories'], ['why is nitro creamy', 'question nitro-creamy'], ['how much coffee should i drink', 'question how-much'],
    ['latte vs flat white', 'question vs-latte-flat-white'], ['difference between latte and cappuccino', 'question vs-latte-cappuccino'], ['is latte stronger than cappuccino', 'question vs-latte-cappuccino'], ['which is stronger latte or cappuccino', 'question vs-latte-cappuccino'],
    // A coffee by its name.
    ['latte', 'coffee latte'], ['lattes', 'coffee latte'], ['how to make latte', 'coffee latte'], ['how to make cappuccino at home', 'coffee cappuccino'], ['kapuchino', 'coffee cappuccino'], ['capuccino recipe', 'coffee cappuccino'], ['iced coffee', 'coffee iced-coffee'],
    ['cold coffee', 'coffee cold-coffee'], ['dalgona', 'coffee dalgona'], ['aeropress', 'coffee aeropress'], ['south indian filter coffee', 'coffee south-indian'], ['irish coffee recipe', 'coffee irish-coffee'], ['how to make cold brew', 'coffee cold-brew'],
    // A wish.
    ['suggest me a coffee', 'go #suggest'], ['what should i drink', 'go #suggest'], ['something sweet', 'go #suggest'], ['i want something cold', 'go #suggest'], ['strong coffee', 'go #suggest'], ['coffee without milk', 'go #suggest'], ['no milk', 'go #suggest'],
    ['something without milk', 'go #suggest'], ['best coffee for beginners', 'go #suggest'], ['chocolate', 'go #suggest'], ['not too sweet', 'go #suggest'], ['tea', 'go #suggest'], ['what can i make', 'go #make'], ['what can i make with milk', 'go #make'],
    // An amount.
    ['how much coffee for 2 cups', 'go #measure/french-press/2'], ['how much coffee for four cups of pour over', 'go #measure/pour-over/4'], ['coffee for 4 people', 'go #measure/french-press/4'], ['how much water', 'go #measure/french-press/2'], ['french press ratio', 'go #measure/french-press/2'], ['how much instant coffee for 2 cups', 'go #measure/instant/2'], ['how many teaspoons of instant coffee for one cup', 'go #measure/instant/1'],
    // Small talk, and things it can't know.
    ['hi', 'say'], ['hello', 'say'], ['thank you', 'say'], ['thanks!', 'say'], ['help', 'say'], ['pizza', 'nothing'], ['asdfgh', 'nothing'], ['football', 'nothing'],
  ])('“%s”', (typed, wanted) => expect(first(typed)).toBe(wanted));

  it('says so when it’s only guessing', () => expect(reply('best beans in india').unsure).toBe(true));
  it('knows every coffee by its name', () => { for (const { drink } of menu) { const s = reply(drink.name).sections.find((x) => x.kind === 'coffees'); expect(s?.kind === 'coffees' && s.list[0].drink.id, drink.name).toBe(drink.id); } });
  it('only sends people to a way of brewing that’s there, with a number of cups it has', () => {
    for (const q of ['how much coffee for 99 cups', 'how much coffee for 0 cups', 'aeropress ratio', 'moka pot ratio', 'how much coffee for 3 people in a siphon']) {
      const [s] = reply(q).sections, to = s.kind === 'go' ? s.to : '', [, way, cups] = to.split('/');
      expect(methods.some((m) => m.id === way), q).toBe(true);
      expect(+cups, q).toBeGreaterThanOrEqual(1); expect(+cups, q).toBeLessThanOrEqual(8);
    }
  });
});
