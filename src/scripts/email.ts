// Opening an email that's already written. Phones always have an email app. Most laptops don't, and then a normal email
// link does nothing at all, so there it opens in the visitor's email website instead.
export interface Letter { to: string; subject?: string; body?: string }

/** A mouse or trackpad, so a laptop. The same question is in about.css. */
export const laptop = matchMedia('(hover: hover) and (pointer: fine)').matches;
const query = (parts: Record<string, string>) => Object.entries(parts).filter(([, value]) => value).map(([name, value]) => `${name}=${encodeURIComponent(value.replace(/\r?\n/g, '\r\n'))}`).join('&');

export const places = {
  gmail: { name: 'Gmail', link: ({ to, subject = '', body = '' }: Letter) => `https://mail.google.com/mail/?${query({ view: 'cm', fs: '1', to, su: subject, body })}` },
  outlook: { name: 'Outlook', link: ({ to, subject = '', body = '' }: Letter) => `https://outlook.live.com/mail/0/deeplink/compose?${query({ to, subject, body })}` },
  yahoo: { name: 'Yahoo Mail', link: ({ to, subject = '', body = '' }: Letter) => `https://compose.mail.yahoo.com/?${query({ to, subject, body })}` },
  app: { name: 'Your email app', link: ({ to, subject = '', body = '' }: Letter) => `mailto:${to}${subject || body ? `?${query({ subject, body })}` : ''}` },
};
export type Place = keyof typeof places;
