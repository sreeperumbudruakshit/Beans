import { expect, it } from 'vitest';
import { joined, joinedPage } from '../src/data/units';

const _ = '\u00a0';
it('keeps a number and its unit on one line', () => {
  expect(joined('About 165 ml of milk, 120 g ice and 9 bar at 93 °C')).toBe(`About 165${_}ml of milk, 120${_}g ice and 9${_}bar at 93${_}°C`);
  expect(joined('<b><span>120</span> g</b> ice')).toBe(`<b><span>120</span>${_}g</b> ice`);
  expect(joined('2 glasses, 3 good beans, 4 g-force')).toBe('2 glasses, 3 good beans, 4 g-force');
});
it('leaves scripts, styles and tags alone', () => {
  const page = '<p title="5 ml">Use 5 ml.</p><script>x = "5 ml"</script><style>a { content: "5 ml" }</style><p><span>7</span> g</p>';
  expect(joinedPage(page)).toBe(`<p title="5 ml">Use 5${_}ml.</p><script>x = "5 ml"</script><style>a { content: "5 ml" }</style><p><span>7</span>${_}g</p>`);
});
