// "24 ml" split over two lines is hard to read, so a number and its unit are always kept on the same one.
const APART = /(\d|½)((?:<\/(?:span|b)>)?)\s+(?=(?:ml|g|mg|kg|cm|mm|bar|°C)(?![\w-]))/g;
export const joined = (text: string) => text.replace(APART, '$1$2\u00a0');

/** The same for a whole page. Scripts and styles are left as they are. */
export const joinedPage = (page: string) => page.split(/(<(script|style)\b[\s\S]*?<\/\2>)/).map((part, i) => (i % 3 === 2 ? '' : i % 3 === 1 ? part : part.replace(/[^<>]+(?:<\/(?:span|b)>[^<>]*)?(?=<|$)/g, joined))).join('');
