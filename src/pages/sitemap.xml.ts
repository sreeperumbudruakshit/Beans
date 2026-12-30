// Every page, for search engines. It needs the site's whole address: see SITE_URL in the README.
import type { APIRoute } from 'astro';
import { menu } from '../data/coffees/menu';
import { guides } from '../data/guides';
import { pairs, slug } from '../data/pairs';

export const paths = ['/', '/menu/', '/machine/', '/brewmate/', '/guides/', ...guides.map((g) => `/guides/${g.id}/`), ...menu.map((m) => `/${m.drink.id}/`), '/compare/', ...pairs.map((p) => `/compare/${slug(p)}/`), '/family/', '/care/', '/about/', '/contact/', '/privacy/'];
export const GET: APIRoute = ({ site }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${site ? paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n') : ''}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
