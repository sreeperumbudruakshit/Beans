// Today's coffee. It follows the time of day and the season where the visitor is, worked out on their own
// device from its clock and time zone. It never looks at the weather or at where they are.
export type Part = 'morning' | 'afternoon' | 'evening' | 'night';
export const partOf = (hour: number): Part => (hour < 5 || hour >= 22 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening');

/** Time zones where the warm months are around January. */
const SOUTH = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Noumea|Fiji|Tongatapu)|^America\/(Argentina|Buenos_Aires|Sao_Paulo|Santiago|Montevideo|Asuncion|Punta_Arenas|Campo_Grande|Cuiaba)|^Africa\/(Johannesburg|Maseru|Mbabane|Maputo|Harare|Windhoek|Gaborone)|^Indian\/(Mauritius|Reunion|Antananarivo)/;
/** Close to the equator, where it is warm all year. */
const ALWAYS = /^Asia\/(Singapore|Jakarta|Makassar|Kuala_Lumpur|Manila|Bangkok|Ho_Chi_Minh|Saigon|Phnom_Penh|Colombo)|^Indian\/Maldives|^Africa\/(Lagos|Accra|Abidjan)/;
/** Hot from March to October. */
const LONG = /^Asia\/(Kolkata|Calcutta|Dhaka|Karachi|Yangon|Rangoon|Dubai|Muscat|Riyadh|Qatar|Bahrain|Kuwait|Baghdad)|^Africa\/(Cairo|Khartoum)/;
/** Month counts from 0. */
export const isWarm = (month: number, zone = '') => ALWAYS.test(zone) || (SOUTH.test(zone) ? month >= 10 || month <= 2 : LONG.test(zone) ? month >= 2 && month <= 9 : month >= 4 && month <= 8);

/** No drinks with alcohol in here: nobody asked for one. */
export const picks: Record<Part, { warm: { why: string; ids: string[] }; cool: { why: string; ids: string[] } }> = {
  morning: {
    warm: { why: 'An easy start while the days are warm.', ids: ['iced-latte', 'flat-white', 'iced-americano', 'vietnamese', 'long-black', 'cold-brew', 'iced-caramel'] },
    cool: { why: 'A warm start while the days are cool.', ids: ['cappuccino', 'south-indian', 'pour-over', 'latte', 'cafe-de-olla', 'flat-white', 'galao', 'french-press', 'cafe-au-lait'] },
  },
  afternoon: {
    warm: { why: 'Something cold for the middle of a warm day.', ids: ['espresso-tonic', 'frappe', 'cold-brew', 'iced-mocha', 'nitro', 'dalgona', 'iced-americano'] },
    cool: { why: 'A good break in the middle of the day.', ids: ['cortado', 'aeropress', 'macchiato', 'americano', 'turkish', 'moka-pot', 'cafe-bombon', 'siphon', 'piccolo'] },
  },
  evening: {
    warm: { why: 'For after dinner. Decaf works too.', ids: ['affogato', 'qahwa', 'cafe-bombon', 'con-panna', 'iced-mocha', 'macchiato'] },
    cool: { why: 'For after dinner. Decaf works too.', ids: ['bicerin', 'qahwa', 'einspanner', 'affogato', 'mocha', 'con-panna'] },
  },
  night: {
    warm: { why: 'Mostly milk, as it’s late. Try decaf.', ids: ['latte-macchiato', 'vanilla-latte', 'latte', 'caramel-latte'] },
    cool: { why: 'Mostly milk, as it’s late. Try decaf.', ids: ['mocha', 'latte-macchiato', 'vanilla-latte', 'latte', 'caramel-latte'] },
  },
};

/** Days since 1970 on the visitor's own clock. */
export const dayNumber = (now: Date) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
export function coffeeFor(now: Date, zone?: string) {
  const { why, ids } = picks[partOf(now.getHours())][isWarm(now.getMonth(), zone) ? 'warm' : 'cool'];
  // The hours after midnight still belong to the night before, so the coffee doesn't change at 12.
  const day = dayNumber(now) - (now.getHours() < 5 ? 1 : 0);
  return { why, id: ids[day % ids.length] };
}
