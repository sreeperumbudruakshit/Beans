# Pour Beans: the plan

Status: **the homepage, the coffee machine, a page for all 188 coffees, today's coffee, Compare, the family
tree, Machine care and Brewmate with six modes are built.** Next: Milk school. The order is under "Features".
Everything still needs a check on a real phone.

Decided by the owner: the name is **Pour Beans** (it was "Beans" until 30 December 2026, which was too common to find). The logo is a "B" made
from two coffee beans, with the two words stacked beside it. The project keeps the name `beans` on GitHub and Cloudflare. The
machine is classic chrome. Each drink has its own background colour. The look is clean.

## What we're making

A free website where you understand coffee by watching it being made. You pick a drink, its
real cup appears, and it fills with the right ingredients in the right amounts. It has to
work for a working barista and for someone making their first cup.

Three things decide every choice:

1. **Detail.** If a small thing looks wrong, it is wrong.
2. **Smoothness.** 60 fps on a mid-range Android phone.
3. **Truth.** Every measurement and every story has a source.

Everything must be free to run: no server, no accounts, no paid services.

## Built from scratch, with two things carried over

Pour Beans is a new project with its own code. An older version of the site is kept apart as a backup, and nothing here
needs it. We brought over only what was already good, rewritten to fit:

- the look of the glass, liquid and steam (its shaders)
- the measurement formulas and their check values, now in `tests/`

What the old site can't do, and why we start again:

| Old site | Pour Beans |
| --- | --- |
| One cup shape for every drink | Each drink has its own cup |
| The cup always fills to the same level | Fills to the true level for that cup's size |
| Liquids are always solid colours | Clear liquids such as water and tonic too |
| No ice | Ice that floats and raises the level |
| One page for everything | Each drink has its own page and link |

## Tools

| Tool | Why |
| --- | --- |
| **Three.js** | Draws the 3D cup |
| **Astro** | Makes a fast page per drink that Google can read, and can keep one cup alive between pages |
| **TypeScript** | Catches mistakes early, including in recipes |
| **Vitest** | Tests the measurement maths |
| **Playwright** | Takes screenshots at phone and desktop size to catch visual breakage |
| **Cloudflare** | Free hosting, set up in `wrangler.jsonc` |

All free. Drinks, cups and ingredients are data files, so adding a drink means adding data,
not writing code.

**One thing to prove first:** that the 3D cup survives moving between pages in Astro without
a flicker. If it doesn't, we use one page that swaps its content and pre-build the drink
pages for Google.

## The cup engine

The heart of the site, and the hardest part.

- **Cups as data.** Each has an inner shape, wall thickness, handle, material and true size
  in ml. The fill level is worked out from the shape, so 30 ml always looks like 30 ml.
- **Real size differences.** An espresso glass looks clearly smaller than a latte glass, but
  still large enough to enjoy on a phone.
- **Changing drink.** The cup drains, reshapes and refills in one smooth movement.
- **See inside.** For steel and ceramic, one tap turns the cup to glass.
- **Liquids behave differently.** Chocolate pours thick and slow, milk is smooth, foam piles
  up, and crema forms on espresso and slowly fades.
- **Ice** floats, bobs during the pour, and raises the level.
- **Two views.** "Recipe" keeps the layers separate. "Real" shows how the drink truly looks.
- **Slower phones** automatically get a lighter version that keeps the movement smooth.
- People who turn off motion on their device see a filled cup straight away.

## The coffee machine

A 3D espresso machine you use yourself, to learn how a shot is made and why it goes wrong.
Your choices change how the coffee flows, its colour, its crema and its taste.
The machine is our own design, not a copy of a real brand.

### The steps

| Step | What you do | What you see | What it teaches |
| --- | --- | --- | --- |
| 1. Beans | Pick the bean, roast and freshness | Bean colour and oiliness change | Roast changes colour and taste |
| 2. Dose | Weigh the coffee into the basket | Scale counts up, basket fills | Too much or too little changes the shot |
| 3. Grind | Slide from coarse to fine | Close-up of the grounds changing | The biggest control you have |
| 4. Level | Spread the grounds evenly | Clumps and gaps disappear | Gaps let water rush through |
| 5. Tamp | Press down | Coffee compresses, and can end up tilted | Flat and even matters most |
| 6. Lock in | Turn the portafilter into the machine | It clicks into place | How the parts fit together |
| 7. Settings | Set pressure and water temperature | Gauge and display respond | What each one does |
| 8. Pull | Start the shot, and stop it yourself | Drips, then a stream, timer and scale running | When to stop |
| 9. Result | Look and taste | Colour, crema, taste chart, one thing to change | How to fix it next time |

### How the shot is worked out

One tested module, with no drawing code in it:

- **Goes in:** roast, freshness, dose, grind, how even the tamp is, pressure, temperature,
  and when you stop.
- **Comes out, for every moment of the shot:** flow speed, amount in the cup, colour, crema,
  and how much flavour has been drawn out.

Finer grounds and a bigger dose slow the water. More pressure helps up to about 6 bar,
then barely speeds it up, because the coffee is squeezed tighter
([study](https://arxiv.org/abs/2512.21528)). An uneven tamp makes water rush through the thin
side. The sources are listed at the top of `src/engine/machine/brew.ts`.

### Colour

Colour changes **during** the shot as well as between shots. It starts dark, turns caramel,
then goes pale.

| Shot | Flow | Colour and crema | Taste |
| --- | --- | --- | --- |
| Too fast (coarse, or low dose) | Gushes | Pale and thin, little crema | Sour, weak |
| Balanced | Steady, thin stream | Deep brown to caramel, even crema | Sweet, rounded |
| Too slow (too fine, or overfilled) | Drips | Very dark, thin or patchy crema | Bitter, harsh |

Darker roasts and fresher beans also change the colour and the amount of crema.

### Honest limits

- It is a teaching model, not a laboratory. The site says so.
- Colour is a clue, not proof. The same colour can come from different causes, so the result
  always explains the reason.
- Many home machines have a fixed pressure. Beginner mode keeps it at the usual setting and
  says why. Barista mode unlocks it.
- The rules above are the starting idea. Each one, and every number, is checked against a
  source before it is used, and a barista tries it before launch.

The wait before the first drop plays four times faster, and the page says so. The timer still shows
the real seconds.

**Starting check:** 18 g in, 36 g out in 25 to 30 seconds at 9 bar should come out balanced.
Changing only the grind must make it clearly faster or slower.

### Ways to use it

- **From a drink's page:** opens at step 8 with that drink's coffee, basket and target set, so it's
  two clicks: Start and Stop. Drinks with a 25 ml shot use the small 7 g basket. Built.
- **Guided:** one step at a time, with a short reason for each. Good first shot guaranteed if
  you follow along.
- **Free:** every control open, and your last few shots side by side to compare.

**The shot you pull goes into your drink.** Make a cappuccino and your own espresso, with its
real colour, is what gets poured. Nine of the twelve drinks start with espresso.

## The homepage

**Scrolling rule:** no script moves the cup while the page scrolls. On wide screens it stays still and
changes in place when a new section reaches the middle. On phones the canvas sits inside the section,
so it scrolls together with the text.

1. **Opening animation**, about 2.4 seconds, flat and drawn: stem, cherry, bean, roast, grounds,
   machine. The drawn cup then turns into the 3D cup, in the same place, and stays on the homepage.
   It needs no 3D code, so it also covers the loading. It plays once per visit, when the
   homepage first opens in a tab. A tap skips it, and it never plays for people who turn off motion. The footer can replay it.
2. **A coffee quote** beside a cup that is already pouring. Every quote is checked at its source.
3. **A few coffees** to tap and pour, and a button to **the menu**, which has a page of its own (`/menu/`) so it can keep
   growing. There, all coffees are folded into groups, with search and filters, and one 3D cup beside them becomes
   whichever coffee you choose.
4. **The coffee machine**, starting with light, medium or dark roast, each explained in a line.
5. **Make your own**, an empty cup and a set of ingredients. Each one has a slider with the usual amount
   marked for that cup. Beside it, a line says what a little more would do, and a dashed ring on the cup
   shows where the drink would reach. Heavy things sink and light things float, whenever they're poured.
   Its 68 ingredients and 14 toppings sit in eight tabs, from coffee and milk to spirits and what goes on top.
6. **What do you feel like?** Three choices, one suggestion.
7. **Fix my coffee.** Too sour, too bitter or too weak.
8. **One coffee fact**, with its source.

**Small explanations everywhere.** Any coffee word or setting gets one plain sentence next to it.

## Features, in the order they arrive

Chosen by the owner. The order keeps each release finished and polished.

**Built:** the homepage with the menu, Make your own, Fix my coffee and What do you feel like?,
the coffee machine, and:

- **A page for each of the 188 coffees** (size, amounts, beans, grind, taste, steps, history, sources).
- **Today's coffee**, beside the quote. The cup starts as an espresso, and a button pours today's
  coffee. It follows the time of day and the season, worked out from the visitor's own clock and time zone.
  It never suggests alcohol, and late at night it suggests milky coffees.
- **Compare** (`/compare/`). Any two coffees, drawn flat at the same scale, because a page has only one 3D cup.
  The address keeps the pair, so it can be shared.
- **The family tree** (`/family/`). Grouped by how coffees are made, not by which came first.
- **Machine care** (`/care/`). A job is only ever due after it has been done once. The homepage shows what's
  due, and a calendar file adds repeating reminders. It's all kept in the visitor's own browser.
- **Your own amounts, on every coffee.** Under the name are taste buttons, like Stronger, Milkier or Foamier, and
  Default, which goes back to the recipe. Every taste starts from the recipe, so taps never add up. Tastes that go
  together can both be on, like Stronger and Foamier, and opposites swap. In a full cup, more of one thing means a
  little less of the rest. Every amount beside the cup has − and + (on phones, tap an amount and use
  the big − and +). The cup changes, one line says what it does and when it has become another coffee, and the whole
  recipe follows: grams, ml, spoons and how long the shot runs. Going to another coffee starts from its default.
- **Search that forgives spelling**, on the homepage and in Compare. It only guesses when nothing fits, and says so.
  It also knows other names, like cafetiere for French press.
- **Share.** The link carries the visitor's own amounts, or the tastes they picked. Each coffee has a picture for chat
  apps. The site is only files, with no server, so the picture shows the coffee's own recipe, not the changed amounts.
- **About, Contact and Privacy**, the only links at the bottom of every page. The About starts with the reader's problem, then what Pour Beans does about it. People can suggest a coffee or report a mistake by email.
- **Guides and popular comparisons**, so people can find the answers with a search. A dozen full pages, not hundreds of thin
  ones, because search engines punish those.
- **A page for wrong addresses**: an empty cup, a guess at the coffee that was meant, and a link to the menu.
- **Get the app.** Installs the website on a phone or laptop, with no store and no fees. One tap in Chrome and Edge, and the
  right steps for every other browser. It needs the internet: the owner chose not to have it work offline, which also
  means the app is always up to date.
- **Brewmate** (`/brewmate/`), with six modes, all on fixed rules:
  - **Problems:** 141 things that go wrong, with the first thing to do, and similar problems. The search forgives spelling.
  - **Questions:** short answers with sources, one for every coffee, and the difference between any two.
  - **Suggest a coffee:** from words or taps, out of all 188 coffees. It knows ingredients, countries, nicknames, allergies and vegan drinks, and says what doesn't fit. Alcohol only comes up when someone asks for it.
  - **What can I make?** 107 things to tick, and what one more thing would add. And **Measure for me.**
  - **Fix my espresso** (version 1). Asks about a real espresso, one question at a time, and gives the one
  thing to change. There's no typing. It uses fixed rules, not an AI model, so it's free to run and can't make
  things up. It remembers the last shot in the visitor's own browser and compares the next one with it. It can
  open the machine set close to the real shot. Espresso only, and a barista still needs to check the advice.

**Build now**

1. **Milk school and latte art practice.** Steam milk to the right texture and temperature, then
   practise pouring.

**Later**

- **Barista short course**, with a quiz after each lesson. Lessons reuse the machine, Milk school
  and the drink pages.
- **Brewmate, version 2: the chatbot**, where people type. Each answer from an AI model costs a little money, so decide
  on a limit or a budget before building it.
- The shot you pull goes into your drink. Brew with me. Favourites.
- Beginner and barista modes. Order rush, the memory game.
- Info page: coffee facts, world map, dictionary, bean and grind guides.
- Coffee journal and shot log, caffeine guide, cost per cup, printable recipe cards.

**Not planned:** accounts, social feed, shop.

## The first drinks

The owner is preparing a much larger list. The menu has 188, and each has its own page with sourced amounts.
They still need tasting and checking by a barista.

Twelve, chosen to cover many cups and ways of making coffee. Cup sizes and recipes are
researched before they are used.

| Drink | Cup | What it adds to the engine |
| --- | --- | --- |
| Espresso | Small shot glass | Crema, small scale |
| Macchiato | Small espresso cup | A spoon of foam |
| Americano | Mug | Clear water, mixing |
| Cortado | Small straight glass | Equal parts |
| Flat white | Ceramic cup | See inside, thin foam |
| Cappuccino | Round cup and saucer | Thick foam, heart |
| Latte | Tall glass | Different latte art |
| Mocha | Glass mug | Thick chocolate |
| Pour-over (V60) | Dripper and server | Dripping instead of pouring |
| South Indian filter coffee | Steel tumbler and davara | Steel, froth from pouring back and forth |
| Turkish coffee | Cezve and small cup | Grounds that settle |
| Iced latte | Tall glass | Ice, condensation |

## Build order

Each step ends with something you can see and approve before the next one starts.

### 1. Three cups
Espresso glass, cappuccino cup and iced latte glass, on a bare test page with buttons to
switch between them.
**Done when** the amounts look right in every cup, the change between cups is smooth, it
holds 60 fps on a real phone, and the page-change question above is answered.

### 2. Design
Homepage first, as a real working page. Then the drink page, the machine and make your own.
**Done when** you have approved each screen.

### 3. Measurements
The size picker maths, tested against the check values. Each source is opened and confirmed.
**Done when** all tests pass and every number has a source.

### 4. One perfect drink
Cappuccino with every part of a drink page listed under "Build now".
**Done when** you wouldn't change anything about it. Every later drink copies its standard.

### 5. The coffee machine
First the shot maths with tests, then a plain version with sliders to check it feels right,
then the full 3D machine.
**Done when** each control visibly changes the shot in the right direction, a beginner can
pull a good shot with the guide, and it holds 60 fps on a real phone.

### 6. The other eleven
In small groups, each with its cup, recipe, taste and sourced history.
**Done when** each one passes the detail checklist below.

### 7. Launch
Real phones, slow connections, keyboard and screen readers, link pictures and the home screen
icon tried on the real address, offline support. A few baristas and beginners try it first.
**Done when** it is live on a free address.

## Detail checklist, for every drink

- [ ] Right cup, right size, right fill level
- [ ] Colours compared with photos of the real drink
- [ ] Pour order and speed match how it is really made
- [ ] Amounts correct at the smallest and largest size
- [ ] Steps make sense to a beginner, and satisfy a barista
- [ ] History has a source, and disputed stories say so
- [ ] Labels never cover the cup, on phone or desktop
- [ ] Smooth on a mid-range phone

## Still needed from the owner

1. The full coffee list, even if rough
2. A check on a real phone, ideally a mid-range Android
