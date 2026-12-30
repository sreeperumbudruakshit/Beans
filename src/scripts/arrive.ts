// Opening a page without a pause: first the page itself, then the 3D in small pieces.

/** Waits until a frame has just been drawn, when there's the most time before the next one is due. */
export const turn = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));

/** Like `turn`, but only waits once the work since the last wait has taken long enough to notice. */
export function paced(most = 9) {
  let since = performance.now();
  return async () => { if (performance.now() - since < most) return; await turn(); since = performance.now(); };
}

/** Waits until the page is on screen and has finished gliding in. Building 3D before that would hold up the tap. */
export async function arrived() {
  await turn();
  const glide = (window as { arriving?: Promise<unknown> }).arriving;
  if (glide) await Promise.race([glide, new Promise((done) => setTimeout(done, 500))]);
}
