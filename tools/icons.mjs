// Makes the home screen icons in public/ from the logo in favicon.svg. Run it again if the logo changes: node tools/icons.mjs
import { readFileSync } from 'node:fs';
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
