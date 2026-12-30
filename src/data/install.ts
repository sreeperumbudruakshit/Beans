// How to put Pour Beans on a home screen. Every browser hides this somewhere else, so the steps depend on the visitor's.
// Checked on 30 December 2026 against:
//   https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios
//   https://support.google.com/chrome/answer/9658361
//   https://support.apple.com/en-us/104996
// Browsers rename these often. Where a name couldn't be checked, the step says what to look for instead.

export interface Step { text: string; icon?: 'share' | 'dots' | 'plus' }
export interface Guide { device: 'phone' | 'tablet' | 'computer'; steps: Step[]; note?: string }

const ALREADY = 'Got it already? Look for Pour Beans with your other apps.';

/** `ua` is what the browser calls itself. `touches` is how many fingers the screen can feel. */
export function guideFor(ua: string, touches = 0): Guide {
  // An iPad says it's a Mac. No Mac has a touch screen.
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touches > 1), apple = iPad || /iPhone|iPod/.test(ua);
  const android = /Android/.test(ua);

  if (apple || android) {
    const device = iPad || (android && !/Mobile/.test(ua)) ? 'tablet' : 'phone';
    // Instagram and others open links in a small browser of their own, which can't install anything.
    if (/Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|TikTok|musical_ly|LinkedInApp|; wv\)/.test(ua) || (apple && !/Safari\//.test(ua)))
      return { device, steps: [{ text: 'You’re inside another app. Open its menu and choose to open this page in your browser.', icon: 'dots' }, { text: 'Then tap <b>Get the app</b> again there.' }] };
    if (apple) {
      const chrome = /CriOS/.test(ua), safari = !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo/.test(ua);
      return {
        device,
        steps: [
          { text: safari ? 'Tap <b>Share</b>. If you can’t see it, tap the button beside the address first.' : chrome ? 'Tap <b>Share</b>, on the right of the address bar.' : 'Find <b>Share</b>, by the address or in the menu.', icon: 'share' },
          { text: 'Scroll down and tap <b>Add to Home Screen</b>.', icon: 'plus' },
          { text: 'If you see <b>Open as Web App</b>, turn it on. Then tap <b>Add</b>.' },
        ],
      };
    }
    if (/Chrome\//.test(ua) && !/SamsungBrowser|EdgA|OPR|Firefox|DuckDuckGo/.test(ua))
      return { device, steps: [{ text: 'Tap <b>More</b>, on the right of the address bar.', icon: 'dots' }, { text: 'Tap <b>Install and create shortcut</b>.', icon: 'plus' }, { text: 'Tap <b>Install</b>.' }], note: ALREADY };
    return { device, steps: [{ text: 'Open your browser’s menu.', icon: 'dots' }, { text: 'Look for <b>Install</b>, or <b>Add to Home screen</b>.', icon: 'plus' }], note: ALREADY };
  }

  const device = 'computer', phone = 'Want it on your phone? Open this site there, and tap <b>Get the app</b>.';
  if (/Edg\//.test(ua)) return { device, steps: [{ text: 'Open the menu at the top right.', icon: 'dots' }, { text: 'Find <b>Apps</b>, then choose to install this site.', icon: 'plus' }], note: phone };
  if (/Chrome\//.test(ua) && !/OPR\//.test(ua)) return { device, steps: [{ text: 'Open <b>More</b>, at the top right.', icon: 'dots' }, { text: 'Choose <b>Cast, save, and share</b>.' }, { text: 'Choose <b>Install page as app</b>.', icon: 'plus' }], note: phone };
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome\//.test(ua)) return { device, steps: [{ text: 'In the menu bar, choose <b>File</b>, then <b>Add to Dock</b>.' }, { text: 'Click <b>Add</b>.', icon: 'plus' }], note: phone };
  return { device, steps: [{ text: 'Open this page in Chrome or Edge.' }, { text: 'Click <b>Get the app</b> there.' }], note: phone };
}
