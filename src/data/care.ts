// Looking after a coffee machine: what to clean, how, and how often. A machine's own manual always comes first.
export type Gear = 'espresso' | 'grinder' | 'drip' | 'press' | 'moka';
export interface Task {
  id: string;
  gear: Gear;
  name: string;
  /** Days between one time and the next. 0 means every time you use it, so there is nothing to remind you of. */
  every: number;
  often: string;
  why: string;
  steps: string[];
  /** Read this before you start. */
  careful?: string;
  /** Parts of the drawing that light up. */
  parts: string[];
}

export const gear: { id: Gear; name: string }[] = [
  { id: 'espresso', name: 'Espresso machine' }, { id: 'grinder', name: 'Grinder' }, { id: 'drip', name: 'Filter machine' },
  { id: 'press', name: 'French press' }, { id: 'moka', name: 'Moka pot' },
];

export const tasks: Task[] = [
  {
    id: 'espresso-use', gear: 'espresso', name: 'Rinse and wipe', every: 0, often: 'Every time', parts: ['wand', 'basket'],
    why: 'Milk dries hard in minutes, and old coffee oil makes the next cup taste stale.',
    steps: ['Wipe the steam wand with a damp cloth straight after steaming, then let out a short burst of steam to clear the inside.', 'Knock out the used coffee, and rinse the basket and its handle.', 'Run a little water with no coffee in, to wash loose grounds off the top.', 'At the end of the day, empty the drip tray.'],
    careful: 'The wand is very hot. Use a thick cloth.',
  },
  {
    id: 'espresso-week', gear: 'espresso', name: 'Wash the loose parts', every: 7, often: 'Every week', parts: ['tray', 'tank', 'body'],
    why: 'Standing water and old coffee are where smells start.',
    steps: ['Wash the drip tray with warm soapy water.', 'Empty the water tank, rinse it, and fill it with fresh water.', 'Wipe the outside with a soft damp cloth.', 'If your manual says you can backflush, do it once with plain water: put in the basket with no holes, and run the pump for a few seconds at a time.'],
  },
  {
    id: 'espresso-month', gear: 'espresso', name: 'Deep clean the coffee side', every: 30, often: 'Every month', parts: ['group', 'basket', 'wand'],
    why: 'Rinsing doesn’t remove coffee oil. A cleaner made for espresso machines does.',
    steps: ['Mix espresso machine cleaner with hot water, using the amount on its label.', 'Soak the metal basket and the round metal screen for 15 to 20 minutes, then rinse them well.', 'Unblock the holes in the steam tip.', 'If your manual says you can backflush, do it with cleaner, then again with plain water until no foam is left.', 'Make one shot and throw it away.'],
    careful: 'Only backflush if your manual says you can. Many small machines don’t have the valve for it.',
  },
  {
    id: 'espresso-scale', gear: 'espresso', name: 'Remove the limescale', every: 90, often: 'Every 3 to 6 months', parts: ['tank', 'body'],
    why: 'Hard water leaves chalk inside. It slows the water down, and in time it can break the machine.',
    steps: ['Read what your manual says about descaling. If your machine tells you when, follow the machine.', 'Take the water filter out of the tank, if there is one.', 'Fill the tank with descaler and water, mixed as the label says.', 'Run it through the coffee side and the steam wand.', 'Rinse the tank, fill it with fresh water, and run all of it through.', 'Make one shot and throw it away.'],
    careful: 'Use a descaler, not vinegar. Some machines with large boilers should only be descaled by a technician.',
  },
  {
    id: 'espresso-year', gear: 'espresso', name: 'Change the rubber seal and the screen', every: 365, often: 'Every year', parts: ['group'],
    why: 'The seal is called a group gasket. It gets hard with heat, and then water leaks around the handle.',
    steps: ['Order the seal and screen made for your exact machine.', 'Switch the machine off, unplug it, and let it cool completely.', 'Follow your manual to take out the old seal and screen, and wipe the space behind them.', 'Press in the new ones, then run some water to check for leaks.', 'If you’d rather not, a technician can do it as part of a yearly service.'],
    careful: 'Change it sooner if it leaks.',
  },
  {
    id: 'grinder-week', gear: 'grinder', name: 'Brush it out', every: 7, often: 'Every week', parts: ['hopper', 'chute'],
    why: 'Beans leave oil behind, and old grounds hide in the spout.',
    steps: ['Unplug the grinder.', 'Take out any beans, and wipe the bean holder with a dry cloth.', 'Brush the spout where the coffee comes out.'],
    careful: 'Never put water inside a grinder. The metal parts rust.',
  },
  {
    id: 'grinder-month', gear: 'grinder', name: 'Clean it with tablets', every: 30, often: 'Every month', parts: ['burrs'],
    why: 'Grinder cleaning tablets soak up oil you can’t reach with a brush.',
    steps: ['Empty the bean holder.', 'Grind the amount of tablets the packet says, on a medium setting.', 'Grind 20 to 30 g of beans to push out the last of it, and throw that coffee away.'],
    careful: 'Don’t use rice. It’s harder than coffee, and can damage the grinder.',
  },
  {
    id: 'grinder-deep', gear: 'grinder', name: 'Open it up', every: 120, often: 'Every 3 to 6 months', parts: ['burrs', 'hopper'],
    why: 'The burrs are the two rings that crush the beans. Packed grounds between them make the grind uneven.',
    steps: ['Unplug the grinder, and take off the bean holder.', 'Take out the top burr the way your manual shows. Take a photo first, so it goes back the same way.', 'Brush both burrs and the space around them with a dry brush.', 'Put it back together, and check your grind setting with one shot.'],
    careful: 'Burrs are sharp.',
  },
  {
    id: 'drip-use', gear: 'drip', name: 'Wash the jug and basket', every: 0, often: 'Every time', parts: ['jug', 'basket'],
    why: 'A brown film in the jug is old coffee oil, and you can taste it.',
    steps: ['Throw away the used paper and coffee.', 'Wash the jug and the basket with warm soapy water.', 'Leave the lid of the tank open, so it dries.'],
  },
  {
    id: 'drip-scale', gear: 'drip', name: 'Remove the limescale', every: 45, often: 'Every month or two', parts: ['tank', 'body'],
    why: 'Chalk from hard water makes the machine slower and cooler, so the coffee gets weaker.',
    steps: ['Fill the tank with descaler, or with half white vinegar and half water if your manual allows it.', 'Start it, and switch it off halfway. Wait 30 to 45 minutes.', 'Switch it on again and let it finish.', 'Run it twice more with fresh water, until the smell has gone.'],
    careful: 'Check your manual first. Some makers don’t allow vinegar.',
  },
  {
    id: 'press-use', gear: 'press', name: 'Wash it', every: 0, often: 'Every time', parts: ['glass', 'filter'],
    why: 'Fine grounds stay in the metal filter and go stale.',
    steps: ['Scoop out the grounds. Put them in the bin or the compost, because they can block a sink.', 'Add warm water and a little mild soap, and push the plunger up and down 4 or 5 times.', 'Rinse it well and let it dry.'],
  },
  {
    id: 'press-month', gear: 'press', name: 'Take the filter apart', every: 30, often: 'About once a month', parts: ['filter'],
    why: 'Oil builds up between the layers, where a quick wash can’t reach.',
    steps: ['Unscrew the plunger from the filter.', 'Wash each layer with warm soapy water, and scrub it gently with a soft brush.', 'Dry everything, and put the layers back in the same order.'],
  },
  {
    id: 'moka-use', gear: 'moka', name: 'Rinse and dry it', every: 0, often: 'Every time', parts: ['top', 'funnel', 'base'],
    why: 'Most moka pots are aluminium, which goes dull and marked if it stays wet.',
    steps: ['Let it cool, then unscrew it.', 'Wash all of the parts with warm water.', 'Dry them fully, and store it without screwing it tight.'],
    careful: 'Never open it while it’s hot, because there is still pressure inside.',
  },
];

export const sources = [
  { name: 'Seattle Coffee Gear: maintenance schedule', url: 'https://www.seattlecoffeegear.com/blogs/learning-center/espresso-machine-maintenance-schedule' },
  { name: 'Seattle Coffee Gear: descaling', url: 'https://www.seattlecoffeegear.com/blogs/scg-blog/how-to-descale-a-breville-espresso-machine' },
  { name: 'Seattle Coffee Gear: grinders', url: 'https://www.seattlecoffeegear.com/blogs/learning-center/how-to-clean-coffee-grinder' },
  { name: 'La Marzocco', url: 'https://home.lamarzoccousa.com/tech-tips-for-home-espresso-machines/' },
  { name: 'Breville: grinders', url: 'https://www.breville.com/en-us/blog/coffee-and-espresso/how-to-clean-a-coffee-grinder' },
  { name: 'Breville: coffee makers', url: 'https://www.breville.com/en-us/blog/coffee-and-espresso/how-to-clean-coffee-maker' },
  { name: 'Stumptown Coffee: moka pots', url: 'https://www.stumptowncoffee.com/blogs/news/how-to-brew-in-a-moka-pot' },
];

// ---------- what is due ----------
/** What a visitor owns, and the last day they did each task, as day numbers. Kept in their own browser. */
export interface Care { gear: Gear[]; done: Record<string, number> }
export const KEY = 'beans-care';
export function read(saved: string | null): Care {
  try {
    const { gear: owned, done } = JSON.parse(saved ?? '') as Care;
    return { gear: gear.map((g) => g.id).filter((id) => owned.includes(id)), done: Object.fromEntries(Object.entries(done).filter(([id, day]) => tasks.some((t) => t.id === id) && Number.isFinite(day))) };
  } catch { return { gear: ['espresso', 'grinder'], done: {} }; }
}
/** Days until a task is due. Nothing is due until it has been done once, so nobody is nagged on their first visit. */
export const daysLeft = (task: Task, care: Care, today: number) => (task.every && task.id in care.done ? care.done[task.id] + task.every - today : undefined);
export const due = (care: Care, today: number) => tasks.filter((t) => care.gear.includes(t.gear) && (daysLeft(t, care, today) ?? 1) <= 0);
const days = (n: number) => (n === 1 ? '1 day' : `${n} days`);
export function say(left: number | undefined, task: Task) {
  if (left === undefined) return 'Not started';
  return left === task.every ? 'Done today' : left > 1 ? `Due in ${days(left)}` : left === 1 ? 'Due tomorrow' : left === 0 ? 'Due today' : `${days(-left)} late`;
}

// ---------- a calendar file ----------
const date = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10).replace(/-/g, '');
const plain = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
/** Calendar lines may be 75 bytes long at most. The rest goes on the next line, after a space. */
export function fold(line: string) {
  const out: string[] = [];
  let part = '', size = 0;
  for (const char of line) {
    const bytes = new TextEncoder().encode(char).length;
    if (size + bytes > 74) { out.push(part); part = ' '; size = 1; }
    part += char; size += bytes;
  }
  return [...out, part].join('\r\n');
}
/** One repeating, all-day reminder for each task. Opening a newer file replaces the old reminders. */
export function calendar(list: Task[], care: Care, today: number, page: string, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const events = list.filter((t) => t.every).flatMap((t) => {
    // Something never done, or late, starts tomorrow. Otherwise it starts when it's next due.
    const start = today + Math.max(1, daysLeft(t, care, today) ?? 1), name = `${gear.find((g) => g.id === t.gear)!.name}: ${t.name.toLowerCase()}`;
    return ['BEGIN:VEVENT', `UID:${t.id}@beans-machine-care`, `DTSTAMP:${stamp}`, `SEQUENCE:${today}`, `DTSTART;VALUE=DATE:${date(start)}`, `DTEND;VALUE=DATE:${date(start + 1)}`, `RRULE:FREQ=DAILY;INTERVAL=${t.every}`, 'TRANSP:TRANSPARENT',
      `SUMMARY:${plain(name)}`, `DESCRIPTION:${plain([...t.steps.map((s, i) => `${i + 1}. ${s}`), ...(t.careful ? [`Careful: ${t.careful}`] : [])].join('\n'))}`, `URL:${page}`, 'END:VEVENT'];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pour Beans//Machine care//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
