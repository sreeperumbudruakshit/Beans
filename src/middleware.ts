// Runs once for each page, while the site is built.
import { defineMiddleware } from 'astro:middleware';
import { joinedPage } from './data/units';

export const onRequest = defineMiddleware(async (_, next) => {
  const made = await next();
  if (!made.headers.get('content-type')?.includes('text/html')) return made;
  return new Response(joinedPage(await made.text()), made);
});
