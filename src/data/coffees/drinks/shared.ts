// What many drinks have in common.
import type { Drink, Layer } from '../../types';

export const ESPRESSO = 'https://thecoffeelocator.com/guide/how-to-make-iced-latte/'; // 18–20 g in, 36–40 g out, 25–30 seconds
export const ITALIAN = 'https://www.nespressoguide.com/files/File/istituzionale_inei_hq_en.pdf';
export const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
export const shot = { name: 'Espresso', ingredient: 'espresso', ml: 36 };
/** The same shot, for drinks where it's poured over ice and milk. */
export const over = (blend = 3): Layer => ({ ...shot, blend });
export const crema = (ml: number): Layer => ({ name: 'Crema', ingredient: 'crema', ml, rises: true, blend: 0.18, note: 'forms by itself' });

export type Look = Drink['surface'];
export const CREMA: Look = { look: 'crema', color: '#b87434' }, ART: Look = { look: 'art', color: '#a4602c' }, MARBLED: Look = { look: 'marbled', color: '#5b2c14' };
export const FOAM: Look = { look: 'foam', color: '#f3dfc2' }, WHITE: Look = { look: 'foam', color: '#fff4e0' }, WHIPPED: Look = { look: 'foam', color: '#b9824a' };
export const plain = (color: string): Look => ({ look: 'plain', color });
export const BLACK = plain('#35170b');
