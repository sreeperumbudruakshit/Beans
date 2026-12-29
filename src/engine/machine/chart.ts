// Where a shot lands on the taste chart, which is 220 wide and 220 tall.
const within = (x: number) => Math.min(1, Math.max(0, x));
/** Percent of the coffee taken out: sour on the left, bitter on the right. Balanced, 18 to 22, is in the middle. */
export const px = (taken: number) => 14 + within((taken - 13) / 14) * 192;
/** Percent of the drink that is coffee: weak at the bottom, strong at the top. */
export const py = (strength: number) => 206 - within((strength - 4) / 12) * 192;
