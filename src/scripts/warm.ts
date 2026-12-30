// Fetches the pages in the top bar while nothing else is happening, so a tap opens them straight away. Safari can't be
// asked to do this with a link tag, so it's done by hand. The files stay in the browser's own store: see public/_headers.
const seen = new Set<string>();

/** One file, and the styles and scripts it names. */
async function fetchAll(url: string): Promise<void> {
  if (seen.has(url)) return;
  seen.add(url);
  const text = await (await fetch(url, { priority: 'low' } as RequestInit)).text();
  if (url.endsWith('.css')) return;
  const files = text.match(/_astro\/[\w.[\]-]+\.(?:js|css)/g) ?? [], near = url.endsWith('.js') ? text.match(/(?<=["'])\.\/[\w.[\]-]+\.js/g)?.map((name) => `_astro/${name.slice(2)}`) ?? [] : [];
  for (const file of new Set([...files, ...near])) await fetchAll(`/${file}`);
}

/** Gets pages ready, one after the other. Not for people who asked their phone to save data. */
export function fetchAhead(...pages: string[]) {
  const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saving || !import.meta.env.PROD) return;
  void (async () => {
    for (const page of pages) if (page !== location.pathname) await fetchAll(page);
  })().catch(() => { /* offline, or the page was left. A tap still works as usual. */ });
}
const warm = () => fetchAhead('/menu/', '/brewmate/', '/machine/', '/');
// Well after the cup has been built and poured.
if (document.readyState === 'complete') setTimeout(warm, 3000); else addEventListener('load', () => setTimeout(warm, 3000), { once: true });
