import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { guideFor } from '../src/data/install';

const words = (ua: string, touches = 0) => guideFor(ua, touches).steps.map((s) => s.text).join(' ');
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko)';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

describe('Installing Pour Beans', () => {
  it('gives each browser its own steps', () => {
    expect(words(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`)).toMatch(/Share.*beside the address.*Add to Home Screen/);
    expect(words(`${IPHONE} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1`)).toMatch(/right of the address bar.*Add to Home Screen/);
    expect(words(`${ANDROID} Chrome/143.0.0.0 Mobile Safari/537.36`)).toContain('Install and create shortcut');
    expect(words(`${ANDROID} SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36`)).toContain('Look for');
    expect(words('Mozilla/5.0 (Android 16; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0')).toContain('Look for');
    expect(words(WINDOWS)).toContain('Cast, save, and share');
    expect(words(`${WINDOWS} Edg/143.0.0.0`)).toContain('Apps');
    expect(words(MAC)).toContain('Add to Dock');
    expect(words('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0')).toContain('Chrome or Edge');
  });
  it('sends people out of apps that can’t install anything', () => {
    for (const ua of [`${IPHONE} Mobile/15E148 Instagram 400.0`, `${IPHONE} Mobile/15E148`, `${ANDROID} Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/500]`]) expect(words(ua)).toContain('inside another app');
  });
  it('knows an iPad from a Mac', () => {
    expect(guideFor(MAC, 5)).toMatchObject({ device: 'tablet' });
    expect(words(MAC, 5)).toContain('Add to Home Screen');
    expect(guideFor(MAC, 0).device).toBe('computer');
  });
  it('has everything a browser needs to install it', () => {
    const app = JSON.parse(readFileSync('public/site.webmanifest', 'utf8'));
    expect(app).toMatchObject({ name: 'Pour Beans', start_url: '/', display: 'standalone' });
    for (const size of ['192x192', '512x512']) expect(app.icons.some((i: { sizes: string }) => i.sizes === size)).toBe(true);
    for (const icon of app.icons) expect(existsSync(`public${icon.src}`)).toBe(true);
  });
});
