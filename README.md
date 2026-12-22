# Negotiation Table

A game about reading people and making deals. A storm has taken the sea wall at Grayling Quay, and you're the one who has to talk to everybody before the winter tides.

**Play it: https://zach-shirley.github.io/negotiation-table/** (desktop or phone, no install, no account)

**Status:** complete and playable from start to finish.

## What it is

- Sixteen negotiations across one winter, from a crane rental to a missing boat in the fog, a four-way council vote and an offer for the whole harbour.
- After the first, every negotiation has its own rule. The baker says yes to things she can't afford. The ferry pilot settles one term at a time and the order matters. The banker has a printed form, and each question you answer earns one change to it. At the quarry a bad deal is already signed, and you mend it a line or two at a time. The doctor won't look at an offer until you can say what she needs. A crew and an owner won't sit in the same room, so you carry terms between them. In the storm, options disappear while you talk.
- Fifteen people. Each has private priorities, a walk-away line, something they'd rather not mention and their own way of talking. Some of them mislead you. Each has one small habit that gives it away.
- Every deal has several linked parts. You see what each part is worth to you, never what it's worth to them. Some deals suit everyone. Some look fine and are quietly terrible.
- Ask, tell the truth, bluff, make a first offer, bundle terms, show two offers at once, wait, give a last offer, or leave.
- Trust, bluffs that were found out, and last offers you didn't mean all follow you to the next table. So does the state of the town: purse, sea wall, people, independence.
- After each table, a review plots every deal that was possible, shows where yours landed, what you never learned, who misled you and which moves changed trust.
- Six endings.

## How the other side thinks

There is no AI service and no network traffic. Each person is a small set of rules in [`src/rules/mind.js`](src/rules/mind.js) that sees only two things: their own private facts, and what has been said out loud at the table. They work out what you want from what you tell them and from what you give up first.

Their walk-away line is fixed before you sit down and never moves. What moves is how much more than that they hold out for. If you lose, it wasn't rigged at the last second, and the review shows you the numbers.

## Run it yourself

Any static file server works. With Node 20 or later:

```
npm start      # http://localhost:8391
npm test       # rules tests, about fifteen seconds
```

Plain JavaScript modules: no build step and no dependencies. All art is drawn in code and all sound is made in the browser.

## What was tested

- **Fairness:** a test swaps your private numbers and checks that everyone at every table behaves identically. Another checks that nobody's limit moves and nobody signs below it, across several hundred games.
- **Each table's own rule** has a test, and no two tables may share one.
- **Group tables:** played from 60 different starting moods each to check that there are enough moves to finish.
- **The review's sums:** recalculated by separate code for every table and compared.
- **Five ways of playing** (honest, aggressive, soft, bluffing, analytical) at every table, plus three attempts at shortcuts. None is best everywhere. In short: honest and analytical play do well on average, aggression wins big or gets thrown out, soft play gets friendly bad deals, and bluffing pays until people start comparing notes. Numbers are in [`reports/balance.md`](reports/balance.md).
- **The page:** a script plays all sixteen tables to an ending with real button presses on a desktop, a phone and a sideways phone, and checks saving, reloading, damaged saves, button sizes and errors.

The whole season also plays through in Firefox 148 and in WebKit 26.4 on Windows. That WebKit has no sound and is not Safari on an iPhone.

**Not tested:** a physical phone, real Safari, screen readers, how it sounds to a person, and how hard it feels to people. The players in the reports are scripts. The length is an estimate of one and a half to two hours; nobody has timed it.

## Known limits

- The people are consistent. Play a table again the same way and it goes the same way.
- Group tables are harder than one-to-one tables.
- Saves live in one browser.

## Credits

Directed by Zach Shirley. Design, writing, code, art and testing were done with AI (Claude).

All rights reserved; source is public to read.
