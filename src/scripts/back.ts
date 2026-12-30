// The back button in the top bar on phones. It goes back one page, like the browser's own, but never out of Pour Beans.
/** Safari and Chrome can say if there's a page of ours to go back to. Not in every browser yet. */
const canGoBack = () => {
  const known = (window as { navigation?: { canGoBack: boolean } }).navigation?.canGoBack;
  if (known !== undefined) return known;
  // Between coffees Astro swaps the page and counts the steps. Otherwise the last page says where we came from.
  const steps = (history.state as { index?: number } | null)?.index ?? 0;
  try { return steps > 0 || (history.length > 1 && new URL(document.referrer).origin === location.origin); } catch { return false; }
};

document.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('[data-back]') || !canGoBack()) return; // the link itself goes to the menu or home
  e.preventDefault();
  e.stopPropagation();
  try { sessionStorage.setItem('beans-back', '1'); } catch { /* private browsing */ }
  history.back();
}, true);
