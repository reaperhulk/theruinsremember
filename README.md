<p align="center">
  <img src="logo.png" alt="The Ruins Remember" width="400" />
</p>

<h1 align="center">The Ruins Remember</h1>

<p align="center">
  <strong><a href="https://langui.sh/theruinsremember">Play it now</a></strong>
</p>

A clicker incremental about the last survivors of humanity crash-landing on a new planet and rebuilding civilization from scratch — only to discover that someone has done all of this before.

![The ten eras, from a camp beside a crashed ship to the Multiverse](docs/eras.jpg)

Everything you see and hear is drawn and synthesized in code: apart from its icons, the game has no image or audio files.

## The Story

Survivors of the Great Collapse establish humanity's last hope on an untamed world. As they build, they find strange metal in the soil. Geometric patterns in the bedrock. Foundations laid in perfect rows beneath millennia of dirt. The ruins are too precise, too familiar.

Across 10 eras — from Planetfall through Industrialization, the Digital Age, the Space Age, and beyond to the Multiverse — the player uncovers a single terrible truth: every civilization reaches this point. Every civilization builds these same things. Every civilization falls.

Prestige isn't just a mechanic. It's the cycle itself.

## How It Works

- **Dig.** Click the ruins to recover salvage. Nothing digs or buys for you at the start.
- **Unearth relics.** Something is buried under every dig. Enough digs break its crust and free it: thirty relics from ten eras, kept on a shelf across every cycle, each making your digging a little stronger. The three of one era tell a story together, and are worth more when found again. Your favorite can stand by the ring for everyone to see.
- **Strike the seams.** While you dig, a bright crack sometimes opens in the crust. Hit it before it closes for the worth of several digs, and hit the next one too: each in a row is worth more.
- **Open geodes.** Now and then a relic you know lies in crystal, with a minute and a half of production around it.
- **Build.** Twenty buildings across ten eras, from Scavengers to the Echo of Yourself. Each costs 15% more than the last of its kind, and every one you own keeps working, including while you're away.
- **Improve.** Over 700 improvements: a boost for every building every few purchases of it, kinships that let neighboring buildings strengthen each other, hand tools that add a share of production to every dig, chronicle and archivist entries for each era, and 177 discoveries. A discovery turns up at least each time a cycle doubles its salvage, with a piece of the story.
- **Catch glimmers.** Every few minutes a memory glimmers in the ruins. Catch it for a cache of salvage, seventy-seven seconds of ×7 production, cheaper buildings, looser earth, a minute that is worth more the more you have of one building, another when the last civilization comes back to help, thirteen seconds where every dig also recovers ten seconds of production, or a trail of lights to follow. Now and then two appear at once and you choose which to take.
- **Reach new eras.** Each era is revealed by how much this civilization has recovered, with its own chapter, scene, music and discoveries. The journal can take you back to see and hear any era you have reached.
- **Let the cycle turn.** Everything returns to the ruins, and what you recovered becomes memories. They multiply all production forever (ten memories already make you about 2.6× faster), and buy permanent lessons such as a head start, starting buildings and better offline production. The cycle screen shows how much faster you'll be before you commit, and from the second turn on you can bury the plans for one building, which the next civilization builds for half the price.
- **Leave a name.** When a cycle turns you can say what your civilization should be called. The next one will keep finding it on doorsteps and road signs.
- **Come to a crossroads.** From the second cycle on, each era asks a question with two answers: keep the furnaces burning all night, or send everyone home for supper. Each gives something and costs something, and the road you leave is closed until the cycle turns. Every era has a second question for later cycles.
- **Take a vow.** Once you have turned the cycle twice and learned the Starter Kit, you can live a cycle under a rule: no improvements, no salvage from digging, twenty minutes on the clock. Keep one of the eight vows until its goal era and it changes every cycle after.
- **Remember.** After the first cycle the ruins become personal: the camp is where you left it, the notes are in your handwriting, the last cycle's buildings stand half buried in the scene, and every place is seen in a different light. Each era tells you how much sooner you got there. Build the Echo of Yourself to learn the final truth and choose the message the next civilization will find carved into the ruins. The Stats tab keeps a cut through the ground, with a layer for every civilization so far. There is one more page for whoever finds everything.
- **Talk to people.** Point at anyone around the ring and they say something. An old woman comes by every few minutes; point at her and she tells you what she would build next. Look up, too: things pass behind the ruins, and stranger ones once you have been here before.
- **Pet the dog.** It does its rounds in front of the ring, and digs when you do. Some days it has found something of its own. There is a cat as well, asleep in the ring, which may allow it.
- **Play the old stones.** The four broken columns around the ring sound when they are struck. Strike one and wait: the place plays its own short tune. Play it back, with taps or with E, R, T and Y, and it is yours for good. Every era has a different one.
- **Come back for the festivals.** Lamps, bells, a parcel and two days of paper crowns at midwinter, flowers in March, garlands in June, and carved lanterns at the end of October.
- **Sit a while.** The ruins can fill the window, with their weather, their music and nothing to do, or wander through every age you have reached. Press Z, or use the button in the Chronicle.
- **Achievements.** 191 of them, each worth +1% production.

A first cycle takes about three hours of steady play. Each one after it goes faster and further: played without a break, the Multiverse is about five hours in, and in one-minute visits every ten minutes, about a day. Finding everything takes many more cycles than that.

The game saves by itself, installs like an app and works offline. Options lists the keyboard shortcuts, and lets you carry a save to another device, where it goes on earning from the moment you copied it.

Players of the original resource-management version begin with bonus memories for how far their civilizations reached. Their old save is left untouched.

## The Experiment

This game was built entirely through AI coding agents, primarily [Claude Code](https://docs.anthropic.com/en/docs/claude-code) and Codex. No human wrote any of the code directly. The human's role was limited to:

- Describing the initial concept and iteration plan
- Playtesting and providing feedback ("the end of era 4 takes too long", "upgrades feel pointless", "the canvas should be more relevant")
- Asking for research ("look on the internet for how best to balance incrementals")
- Requesting iterations ("do it again", "200 more iterations")
- Naming the game

Everything else — architecture, engine design, data balancing, CSS, canvas rendering, story writing, bug fixing, performance optimization, accessibility — was designed and implemented by the agent across 300+ commits and hundreds of iterative improvement cycles.

After those cycles a review found the game had drifted away from its brief. Measured only by simulated players optimizing for fewer actions, it had automated clicking and purchasing away and grown two dozen side systems. It was rebuilt as a clicker on a single-currency engine. The era art, soundtrack and story were kept, and simulated personas now check pacing against explicit targets instead of minimizing input.

The agent researched incremental game design best practices (drawing from Cookie Clicker, Antimatter Dimensions, A Dark Room, Trimps, Synergism, and others), audited its own work repeatedly, simulated playthroughs to find dead spots, and fixed its own bugs.

The game continues to evolve through automated playtesting and player feedback. If you find something broken or have a suggestion, [file an issue](https://github.com/reaperhulk/theruinsremember/issues).

## Running Locally

```bash
npm install
npm run dev
```

## Testing

```bash
npm run test:quality   # lint, unit tests, pacing contract, build, asset budget
npm run test:pacing    # eight simulated personas against the pacing contract
npm run test:browser   # real-input browser smoke test (needs npm run dev running)
```

`scripts/pacing.mjs` simulates eight attention patterns: newcomer, engaged, optimizer, background tab, check-in, offline returner, completionist and minimalist. It reports when each reaches every era and first turns the cycle. Use `--capture` and `--baseline` to compare balance changes before and after on identical seeds.
