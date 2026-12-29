import { mkdirSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

/** Only while developing: /make-cards/ takes a picture of every coffee and saves it here, for links in chats. */
const cards = {
  name: 'cards',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => { if (command === 'dev') injectRoute({ pattern: '/make-cards', entrypoint: './tools/cards.astro' }); },
    'astro:server:setup': ({ server }) => server.middlewares.use('/__card', (req, res) => {
      const name = new URL(req.url, 'http://localhost').searchParams.get('name') ?? '', parts = [];
      if (req.method !== 'POST' || !/^[a-z-]+$/.test(name)) return void res.writeHead(400).end();
      req.on('data', (part) => parts.push(part)).on('end', () => {
        mkdirSync('public/share', { recursive: true });
        writeFileSync(`public/share/${name}.jpg`, Buffer.concat(parts));
        res.end('saved');
      });
    }),
  },
};

export default defineConfig({
  // Chat apps only show a link's picture if they get its whole address. Set SITE_URL where the site is built.
  site: process.env.SITE_URL || undefined,
  devToolbar: { enabled: false },
  // Fetch the next drink's page as soon as a finger or pointer is on its link.
  prefetch: { defaultStrategy: 'tap' },
  integrations: [cards],
});
