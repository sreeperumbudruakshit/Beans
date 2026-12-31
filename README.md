# Pour Beans

A free website where you understand coffee by watching it being made. Pick one of 188 coffees, and the right cup appears
and fills with the right amounts.

![The Pour Beans homepage, with an espresso in a glass](docs/pictures/homepage.jpg)

## What you can do

- **Pour any coffee.** Each one has its own cup, recipe, taste and history.
- **Make it your way.** Stronger, milkier, foamier or bigger. The cup and the recipe change with you.
- **Use the coffee machine.** Grind, press, set the pressure and pull a shot. See why it turned out sour or bitter.
- **Ask Brewmate.** 141 coffee problems, 376 questions, and a search that forgives spelling. No AI, so it's fast.
- **Make your own** from an empty cup, and find out what you made.
- **Read the guides**: why coffee tastes sour, how to foam milk, which grind to use, and more.
- **Compare** two coffees, or see the **family tree** of all of them.
- **Look after your machine**, with simple cleaning steps and reminders.

| A coffee's own page | The coffee machine |
| --- | --- |
| ![A cappuccino, with the amount of each layer beside it](docs/pictures/cappuccino.jpg) | ![The espresso machine and grinder](docs/pictures/machine.jpg) |

![Brewmate's six ways to help](docs/pictures/brewmate.jpg)

## How to use it

1. **Choose a coffee.** Open the **Menu**, then a group, then any coffee. You can search, and spelling doesn't matter.
2. **Open its page** for the steps, the taste and the history.
3. **Change it.** Tap **Stronger**, **Milkier** and so on. **Default** goes back to the usual recipe. **Share** sends your
   version to a friend.
4. **Something wrong with your coffee?** Open **Brewmate** and type it in your own words, like "my coffee is sour".
5. **Learn espresso** on the **Machine** page. It takes you through one step at a time.

### Put it on your phone

Pour Beans installs from the website, with no app store. It needs the internet to open.

- **Android:** tap **Get the app**. If nothing pops up, follow the steps it shows.
- **iPhone:** open the site in Safari, tap **Share**, then **Add to Home Screen**.
- **Laptop:** click **Get the app** in Chrome or Edge.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer. In the project's folder:

```sh
npm install
npm run dev
```

Then open <http://localhost:4321>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work on it |
| `npm test` | Runs the checks on amounts, recipes and search |
| `npm run types` | Looks for mistakes in the code |
| `npm run build` | Tests, then builds the finished site into `dist/` |
| `npm run preview` | Opens the finished site |
| `npm run phone` | Builds the site and opens it to phones on the same Wi-Fi. Open the "Network" link it prints |

## Publish it

The finished site is only files, so any free host for static sites works. This project is set up for Cloudflare, in
`wrangler.jsonc`:

1. In Cloudflare, open **Workers & Pages**, then **Create application**, then **From Git repository**.
2. Choose this repository. Keep the name `beans`, or change it in `wrangler.jsonc` too. They have to match.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
4. Once it's online, add a build variable called `SITE_URL` with the site's full address, like `https://beans.example`, and
   deploy again.

After that, every push to GitHub updates the site.

Without `SITE_URL`, links shared in chats and on LinkedIn have no picture, and search engines get an empty list of pages.

## Built with

[Astro](https://astro.build), [Three.js](https://threejs.org) and TypeScript, tested with [Vitest](https://vitest.dev).
There's no server, no account and no tracking. What you save stays in your own browser.

- [How it works](docs/HOW-IT-WORKS.md): the folders, and where to change things
- [The plan](docs/PLAN.md): what's built and what's next

Amounts and stories link to their sources on each page. Every café is a little different, so use them as a starting point.
