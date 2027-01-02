# How Pour Beans works

For anyone changing the code. How to use and run Pour Beans is in the [README](../README.md), and what's planned is in
[PLAN.md](PLAN.md).

## The folders

```text
beans/
├── public/            Files served as they are: icons, link pictures, the app's details
├── src/
│   ├── pages/         One file for each page of the site
│   ├── components/    Parts used on several pages, such as the header
│   ├── styles/        Colours and layout
│   ├── scripts/       What each page does when you use it
│   │   └── brewmate/  One file for each Brewmate mode
│   ├── data/          Facts, words and rules, with no drawing
│   │   ├── coffees/   Every coffee: amounts, recipes, cups, the menu
│   │   └── brewmate/  Problems, questions and suggestions
│   └── engine/        The 3D drawing
│       ├── cup/       The cup, liquids, ice and steam
│       └── machine/   The espresso machine, and how a shot is worked out
├── tests/             Checks that run before every build
├── tools/             Makes the icons and link pictures
└── docs/              This file, the plan, and the README's pictures
```

## Where things are

### Pages

| File | Job |
| --- | --- |
| `src/pages/index.astro`, `src/styles/home.css` | The homepage |
| `src/pages/menu.astro`, `src/scripts/menu.ts`, `src/styles/menu.css` | The menu page: every coffee, with search, filters and groups that open. The homepage shows six of them, chosen in `index.astro` |
| `src/scripts/sheet.ts`, `src/components/CoffeeSheet.astro`, `src/components/CoffeeRow.astro` | The coffee that was tapped, and one row of a list. Shared by the homepage and the menu |
| `src/scripts/home.ts` | How the homepage behaves |
| `src/pages/machine.astro`, `src/scripts/machine.ts`, `src/styles/machine.css` | The coffee machine page |
| `src/pages/[drink].astro`, `src/scripts/drink.ts`, `src/styles/drink.css` | A drink's own page |
| `src/pages/compare.astro`, `src/scripts/compare.ts`, `src/scripts/halves.ts`, `src/styles/compare.css` | Compare two coffees |
| `src/pages/compare/[pair].astro`, `src/data/pairs.ts` | Pages for the comparisons people search for most. **Add one** in `pairs.ts` |
| `src/pages/guides/`, `src/data/guides.ts`, `src/styles/guides.css` | The guides. They show the same problems and questions as Brewmate, so a new one there appears here too |
| `src/data/seo.ts`, `src/components/Facts.astro`, `src/pages/sitemap.xml.ts`, `src/pages/robots.txt.ts` | What search engines are told: recipes, where a page sits, and the list of pages. Google's own code for proving the site is yours goes in `seo.ts` |
| `src/pages/family.astro`, `src/styles/family.css` | The coffee family tree |
| `src/pages/care.astro`, `src/scripts/care.ts`, `src/styles/care.css` | Machine care |
| `src/pages/brewmate.astro`, `src/scripts/brewmate.ts`, `src/styles/brewmate.css` | Brewmate: the page, and which of its six modes is open (the part of the address after `#`) |
| `src/scripts/brewmate/` | One file for each mode. `lookup.ts` and `library.ts` are Problems and Questions |
| `src/scripts/install.ts`, `src/components/GetApp.astro`, `src/components/AppSteps.astro` | "Get the app": installs the site on a phone or laptop. The steps for each browser are in `src/data/install.ts` |
| `src/scripts/arrive.ts`, `src/scripts/warm.ts`, `public/_headers` | Opening pages without a pause: the page first and the 3D after it, the next pages fetched ahead, and how long files are kept |
| `src/pages/about.astro`, `src/pages/contact.astro`, `src/pages/privacy.astro`, `src/scripts/contact.ts`, `src/styles/about.css` | About, Contact and Privacy. The contact page writes an email in the visitor's own email app, because there's no server |
| `src/data/me.ts` | **Your name, email, phone and links.** Shown to everyone. An empty line stays off the site |
| `src/scripts/back.ts` | The back button in the top bar on phones |
| `src/pages/404.astro`, `src/scripts/lost.ts`, `src/styles/lost.css` | The page for a wrong address, which guesses the coffee you meant |
| `src/scripts/opening.ts` | The flat opening animation |

### Parts and styles used on several pages

| File | Job |
| --- | --- |
| `src/components/Meta.astro` | Each page's title, icons, and what a chat app shows for its link |
| `src/styles/more.css` | Shared by the three pages without a 3D cup |
| `src/components/` | The header, footer, cup icons and other parts used on several pages |
| `src/styles/cup.css` | The cup, its labels and its glow, shared by the homepage and drink pages |
| `src/styles/base.css` | Colours, header and buttons shared by every page |

### Coffees: `src/data/coffees/`

| File | Job |
| --- | --- |
| `src/data/coffees/menu.ts` | **The menu:** each coffee's group and strength |
| `src/data/coffees/today.ts` | Today's coffee, by time of day and season |
| `src/data/coffees/family.ts` | Which coffee comes from which in the family tree |
| `src/data/coffees/drinks.ts` | **Checked recipes:** what goes in the cup, with sources |
| `src/data/coffees/shots.ts` | The shot each drink needs, so `/machine/?drink=latte` opens ready to pull |
| `src/data/coffees/recipes.ts`, `src/data/coffees/recipes/` | **The words on each drink page:** what you need, steps, taste, history. Numbers in `{braces}` double for two cups |
| `src/data/coffees/vessels.ts` | Cups: real size in cm, and how many ml they hold |
| `src/data/coffees/ingredients.ts` | Colour of each ingredient, and how it pours |

### Brewmate: `src/data/brewmate/`

| File | Job |
| --- | --- |
| `src/data/brewmate/espresso.ts` | Brewmate's espresso rules: which one thing to change, and why |
| `src/data/brewmate/problems.ts`, `src/data/brewmate/problems-more.ts` | **Coffee problems and their fixes.** Add one here, with other ways to say it in `also` |
| `src/data/brewmate/questions.ts` | **Questions and answers.** Add one here. "What is a latte?" and "latte vs mocha" are made from the menu |
| `src/data/brewmate/find.ts` | The search for both, which forgives spelling and split or joined words |
| `src/data/brewmate/sources.ts` | Where the fixes and answers come from |
| `src/data/brewmate/suggest.ts` | Suggesting a coffee: what words mean, and how each coffee tastes |
| `src/data/brewmate/kitchen.ts` | What each coffee needs, for What can I make? |
| `src/data/brewmate/measure.ts` | Coffee and water for any number of cups |

### Other rules and words: `src/data/`

| File | Job |
| --- | --- |
| `src/data/search.ts` | Search that forgives spelling. Other names for a coffee are in `menu.ts` |
| `src/data/share.ts` | Links that carry your own version, like `/latte/?make=stronger,foamier` |
| `src/data/compare.ts` | Works out what's different between two coffees |
| `src/data/care.ts` | Cleaning jobs, when each is due, and the calendar file |
| `src/data/tweak.ts` | **Your own amounts**, on each coffee's page: the taste buttons, how far each amount can go, what a change does, and what the recipe says then |
| `src/data/mix.ts` | **Make your own:** steps and limits, suggested amounts, what adding more would do, and naming what was made |
| `src/data/words.ts` | Quotes, facts, roasts and small explanations |

### The 3D cup and the coffee machine: `src/engine/`

| File | Job |
| --- | --- |
| `src/engine/machine/brew.ts` | **How a shot is worked out**, with its sources. No drawing |
| `src/engine/machine/brewer.ts`, `src/engine/machine/brewer-shaders.ts` | The 3D machine, grinder and tamper, and how they move |
| `src/engine/cup/volume.ts` | ml to liquid height, including ice. No drawing |
| `src/engine/cup/pour.ts` | What has been poured after t seconds. No drawing |
| `src/engine/cup/live.ts` | The pouring in Make your own and on each coffee’s page, where amounts can change at any moment. No drawing |
| `src/engine/cup/flat.ts` | Flat drawings of the real cups, for icons and Compare |
| `src/engine/cup/ice.ts` | Where ice cubes rest |
| `src/engine/cup/geometry.ts` | Cup, saucer, ice and bean shapes |
| `src/engine/cup/shaders.ts` | How glass, liquid, ice and steam look |
| `src/engine/cup/stage.ts` | The one 3D cup: changing drink, camera, dragging |
| `src/engine/machine/machine.ts` | The roasted bean and portafilter |
| `src/engine/view.ts` | The camera as plain arithmetic, shared with the flat opening |
| `src/engine/cup/labels.ts` | Amounts beside the cup |

## Pictures and icons

- **Link pictures** are in `public/share/`, one for each coffee. After adding a coffee, or changing one's name, colour, cup or amounts, run `npm run dev` and open `/make-cards/`. It takes about a minute, and saves them itself. `/make-cards/?only=latte,mocha` makes just those. This page isn't in the published site.
- **Icons** for home screens, browser tabs and Google come from `public/favicon.svg`. If the logo changes, run `node tools/icons.mjs`.

## Rules

- If Pour Beans starts saving something new, counting visitors or showing ads, change `src/pages/privacy.astro` in the same update.
- One 3D canvas per page. Between drink pages it stays alive, so the cup empties, changes shape and refills.
- Amounts in a recipe's text that should follow the visitor's own amounts are written like `{165|1+2}` or `[36|e]`. The rules are at the top of `recipes.ts`, and a test fails if an amount in the cup changes nothing in the words.
- A new coffee appears on the menu page by itself. To add a drink, put it in `drinks.ts`, `recipes/`, `menu.ts` and `family.ts`. The tests check that all four agree. Then make its link picture (see above).
- 1 unit is 1 cm, so 1 cubic unit is 1 ml. Never set a liquid height by hand.
- On phones, place cups with `fitCup` in `src/engine/view.ts`. It makes a tall glass smaller instead of cutting off its rim.
- Leave room for the clock and the home bar with `--bar`, `--safe` and `--under` from `base.css`. The installed app reaches behind both.
- On phones, the bean and portafilter become a plain picture once they've settled (`pose` in `src/scripts/home.ts`), so scrolling can't make them shake.
- Create nothing inside `update()`. Reuse the scratch objects.
- In dev, `stage.jump(9)` in the console skips to a finished pour.
