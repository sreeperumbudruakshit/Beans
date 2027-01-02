// Makes the icons for home screens, browser tabs and Google in public/ from the logo in favicon.svg. Run it again if the logo changes: node tools/icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const logo = readFileSync('public/favicon.svg', 'utf8').match(/<g[\s\S]*<\/g>/)[0], COLOR = '#bd4d2a';
/** `corners` rounds the square. Phones that cut their own shape get a full square, or the corners would show twice. */
const icon = (size, corners, scale = 1) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="${size}" height="${size}"><rect width="96" height="96" rx="${corners}" fill="${COLOR}"/><g transform="translate(48 48) scale(${scale}) translate(-48 -48)">${logo}</g></svg>`)).png({ compressionLevel: 9, palette: true, quality: 100 });

// iPhones look for these two names on their own, even if they miss the page's link. Plain full colour, to be safe.
for (const name of ['apple-touch-icon', 'apple-touch-icon-precomposed']) await icon(180, 0, 0.94).flatten({ background: COLOR }).png({ compressionLevel: 9, palette: false }).toFile(`public/${name}.png`);
await icon(192, 22).toFile('public/icon-192.png');
await icon(512, 22).toFile('public/icon-512.png');
// Android may cut this one to a circle, so the logo stays well inside.
await icon(512, 0, 0.8).toFile('public/icon-round.png');

// Browser tabs and Google. An .ico file is a short list of sizes, followed by the pictures themselves.
const SIZES = [16, 24, 32, 48], pictures = await Promise.all(SIZES.map((size) => icon(size, 22).png({ compressionLevel: 9, palette: false }).toBuffer()));
const list = Buffer.alloc(6 + 16 * SIZES.length);
list.writeUInt16LE(1, 2);
list.writeUInt16LE(SIZES.length, 4);
let from = list.length;
SIZES.forEach((size, i) => {
  const at = 6 + 16 * i, { length } = pictures[i];
  list.writeUInt8(size, at);
  list.writeUInt8(size, at + 1);
  list.writeUInt16LE(1, at + 4);
  list.writeUInt16LE(32, at + 6);
  list.writeUInt32LE(length, at + 8);
  list.writeUInt32LE(from, at + 12);
  from += length;
});
writeFileSync('public/favicon.ico', Buffer.concat([list, ...pictures]));
