import { CRAFT } from './craft.js';
import { DISCOVERY_UPGRADES } from './lore.js';
import { RELICS } from './relics.js';

// Static definitions for the clicker. Everything is priced in one currency,
// salvage, recovered from the ruins by hand and by the things you build.

export const ERA_NAMES = {
  1: 'Planetfall',
  2: 'Industrialization',
  3: 'Digital Age',
  4: 'Space Age',
  5: 'Solar System',
  6: 'Interstellar',
  7: 'Dyson Era',
  8: 'Galactic',
  9: 'Intergalactic',
  10: 'Multiverse',
};
export const ERA_COUNT = 10;

// Every building costs 15% more than the last one of its kind.
export const COST_SCALE = 1.15;

// Two buildings per era. Each costs roughly an order of magnitude more than
// the one before it and pays back more slowly, so the newest building is
// usually the best purchase only once it has become affordable.
export const BUILDINGS = [
  { id: 'scavenger', era: 1, name: 'Scavenger', plural: 'Scavengers', cost: 15, sps: 0.1, description: 'Picks through the wreckage so your hands can rest.' },
  { id: 'camp', era: 1, name: 'Salvage Camp', plural: 'Salvage Camps', cost: 100, sps: 1, description: 'A fire, a tarp, and a crew that sorts what the ruins give up.' },
  { id: 'foundry', era: 2, name: 'Foundry', plural: 'Foundries', cost: 1100, sps: 8, description: 'Melts buried alloys into something useful. The molds were already here.' },
  { id: 'railyard', era: 2, name: 'Rail Yard', plural: 'Rail Yards', cost: 12000, sps: 47, description: 'The old tracks run exactly where you planned to lay new ones.' },
  { id: 'serverFarm', era: 3, name: 'Server Farm', plural: 'Server Farms', cost: 130000, sps: 260, description: 'Wakes the buried network one rack at a time.' },
  { id: 'neuralLab', era: 3, name: 'Neural Lab', plural: 'Neural Labs', cost: 1.4e6, sps: 1400, description: 'Trains minds on archives that already contain their answers.' },
  { id: 'launchPad', era: 4, name: 'Launch Pad', plural: 'Launch Pads', cost: 2e7, sps: 7800, description: 'Lifts salvage crews to the debris ring above.' },
  { id: 'orbitalStation', era: 4, name: 'Orbital Station', plural: 'Orbital Stations', cost: 3.3e8, sps: 44000, description: 'Docks at a berth that bears the name of your ship.' },
  { id: 'asteroidMine', era: 5, name: 'Asteroid Mine', plural: 'Asteroid Mines', cost: 5.1e9, sps: 260000, description: 'Every rock has been mined before. Some tunnels are still lit.' },
  { id: 'colony', era: 5, name: 'Colony', plural: 'Colonies', cost: 7.5e10, sps: 1.6e6, description: 'A new home, built on the hearth of an older one.' },
  { id: 'warpGate', era: 6, name: 'Warp Gate', plural: 'Warp Gates', cost: 1e12, sps: 1e7, description: 'Opens roads through silence to ruins around other stars.' },
  { id: 'seedShip', era: 6, name: 'Seed Ship', plural: 'Seed Ships', cost: 1.1e13, sps: 6.5e7, description: 'Carries survivors to worlds that are waiting for them.' },
  { id: 'dysonSwarm', era: 7, name: 'Dyson Swarm', plural: 'Dyson Swarms', cost: 1.1e14, sps: 4.3e8, description: 'Borrows sunlight. One collector bears a handprint that fits yours.' },
  { id: 'stellarForge', era: 7, name: 'Stellar Forge', plural: 'Stellar Forges', cost: 2.1e15, sps: 2.9e9, description: 'Smelts the ruins of whole systems.' },
  { id: 'hyperlane', era: 8, name: 'Hyperlane', plural: 'Hyperlanes', cost: 2.6e16, sps: 2.1e10, description: 'Joins a galaxy of ruins into one excavation.' },
  { id: 'galacticArchive', era: 8, name: 'Galactic Archive', plural: 'Galactic Archives', cost: 3.1e17, sps: 1.5e11, description: 'Every delegate brings a different version of the same history.' },
  { id: 'voidBridge', era: 9, name: 'Void Bridge', plural: 'Void Bridges', cost: 1.5e19, sps: 1.1e12, description: 'Spans the dark between galaxies. The far end is already built.' },
  { id: 'cosmicLoom', era: 9, name: 'Cosmic Loom', plural: 'Cosmic Looms', cost: 8e20, sps: 8.3e12, description: 'Reweaves the background radiation into a map of your civilization.' },
  { id: 'realityEngine', era: 10, name: 'Reality Engine', plural: 'Reality Engines', cost: 4e22, sps: 6.4e13, description: 'Salvages the universes next door.' },
  { id: 'echo', era: 10, name: 'Echo of Yourself', plural: 'Echoes of Yourself', cost: 2e24, sps: 5.1e14, description: 'You were the ruins all along. Now you can help.' },
];
export const BUILDING_BY_ID = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));

// Salvage earned this run that reveals each era: the price of its first building.
export const ERA_THRESHOLDS = Object.fromEntries(
  Object.keys(ERA_NAMES).map(era => [era, BUILDINGS.find(b => b.era === Number(era)).cost]),
);
ERA_THRESHOLDS[1] = 0;

// Each tier doubles one building's output. Owning enough of it reveals the
// upgrade. Tiers come every few purchases through the counts a run actually
// reaches, and each costs about TIER_PRICE of that building at that count.
const TIER_PRICE = 10;
export const TIER_BONUS = 1.2;
// The opening buildings (Eras 1–2) get bigger steps so the first minutes move quickly.
export const EARLY_TIER_BONUS = 1.5;
export const tierBonus = building => (building.era <= 2 ? EARLY_TIER_BONUS : TIER_BONUS);
// The first twelve are named for each building in craft.js.
const TIERS = [
  { owned: 1 },
  { owned: 5 },
  { owned: 10 },
  { owned: 15 },
  { owned: 20 },
  { owned: 25 },
  { owned: 30 },
  { owned: 35 },
  { owned: 40 },
  { owned: 45 },
  { owned: 50 },
  { owned: 60 },
  { owned: 70, name: 'Second Nature', text: 'They stopped thinking about it some time ago. It got better.' },
  { owned: 80, name: 'Worn Grooves', text: 'The work has worn a path, and the path now does some of the work.' },
  { owned: 90, name: 'Perfect Recall', text: 'Everything that went wrong once, going right.' },
  { owned: 100, name: 'The Pattern Holds', text: 'A hundred of them. From above, they are not in rows after all.' },
  { owned: 125, name: 'Muscle of Ages', text: 'The strength seems to come up through the floor.' },
  { owned: 150, name: 'Old as the Stars', text: 'Some of these were here when you arrived. You had not liked to say.' },
  { owned: 175, name: 'Always Built', text: 'There is no record of anyone deciding to begin.' },
  { owned: 200, name: 'Built Before', text: 'You find the plans. They are for the next fifty.' },
  { owned: 250, name: 'Inevitable', text: 'If you stopped, somebody else would come and finish.' },
  { owned: 300, name: 'Beyond Counting', text: 'They count them anyway. It is a festival.' },
  { owned: 350, name: 'Part of the Land', text: 'New maps show them as hills.' },
  { owned: 400, name: 'The Ground Itself', text: 'You are not standing on the ruins. You are standing on these.' },
  // Added later. A tier's place in this list is part of its id, so new ones go last.
  { owned: 225, name: 'Grandmother’s Way', text: 'It takes longer, and it is right.' },
  { owned: 275, name: 'No Other Way', text: 'Every shortcut has been tried. They all lead here.' },
  { owned: 325, name: 'Before the Word for It', text: 'People were doing this before they could tell each other that they were.' },
];

export const TIER_COUNTS = TIERS.map(tier => tier.owned).sort((a, b) => a - b);

// Kinships: what two neighboring buildings teach each other. Owning enough of
// both reveals one, and both then produce more. The bonus is fixed, never per
// building owned, so old buildings help new ones without running away.
export const KIN_BONUS = 1.2;
const KIN_OLDER = 15;
const KIN_NEWER = 8;
const KINSHIPS = [
  ['railyard', 'serverFarm', 'The Timetable', 'The network keeps the trains’ old schedule. It never lost it.'],
  ['serverFarm', 'neuralLab', 'Something to Read', 'The labs ask the servers one question a day, and like the answers.'],
  ['neuralLab', 'launchPad', 'A Trajectory by Heart', 'Nobody taught the labs orbital mechanics.'],
  ['launchPad', 'orbitalStation', 'The Same Bolts', 'Every docking clamp fits a rocket you had not designed yet.'],
  ['orbitalStation', 'asteroidMine', 'Falling Upward', 'Ore arrives at the station by itself, on tracks nobody laid.'],
  ['asteroidMine', 'colony', 'Hollow Homes', 'The deepest tunnels already have doors, at the right height.'],
  ['colony', 'warpGate', 'Letters Home', 'Mail comes through the gate addressed to houses still being built.'],
  ['warpGate', 'seedShip', 'The Way Is Known', 'The ships stop asking the gates for directions.'],
  ['seedShip', 'dysonSwarm', 'A Garden Facing the Sun', 'The seeds open toward the swarm before it is lit.'],
  ['dysonSwarm', 'stellarForge', 'Borrowed and Returned', 'What the forges burn, the collectors catch again.'],
  ['stellarForge', 'hyperlane', 'Rails, Once More', 'The lanes are laid at the gauge of your first rail yard.'],
  ['hyperlane', 'galacticArchive', 'Every Road a Shelf', 'Travelers arrive remembering books they have not opened.'],
  ['galacticArchive', 'voidBridge', 'Footnotes in the Dark', 'The archive has always had a wing on the far side.'],
  ['voidBridge', 'cosmicLoom', 'Warp and Weft', 'Seen from far enough away, the bridges are thread.'],
  ['cosmicLoom', 'realityEngine', 'The Pattern Next Door', 'Pull one strand here and another sky straightens.'],
  ['realityEngine', 'echo', 'Both Sides of the Glass', 'You wave. For once, you wave first.'],
];

const CLICK_DOUBLERS = [
  { id: 'callousedHands', name: 'Calloused Hands', cost: 100, clicks: 1, description: 'Digging is twice as effective.' },
  { id: 'steadyGrip', name: 'Steady Grip', cost: 500, clicks: 50, description: 'Digging is twice as effective.' },
  { id: 'practicedEye', name: 'Practiced Eye', cost: 10000, clicks: 250, description: 'Digging is twice as effective.' },
];
// Late click upgrades add a share of production to every click, so clicking
// keeps pace with the economy instead of fading into a rounding error.
const CLICK_SHARES = [
  ['muscleMemory', 'Muscle Memory', 5e4],
  ['instinct', 'Instinct', 5e6],
  ['secondNature', 'Second Nature', 5e8],
  ['handsThatRemember', 'Hands That Remember', 5e10],
  ['theSameMotion', 'The Same Motion', 5e12],
  ['everyHandBefore', 'Every Hand Before', 5e14],
  ['oneHand', 'One Hand', 5e16],
];

// Three chronicle upgrades per era raise all production by 10% each.
const CHRONICLE_NAMES = {
  1: ['Crash Log', 'Survivor Tallies', 'The First Foundation'],
  2: ['Maintenance Notes', 'Familiar Handwriting', 'Buried Works'],
  3: ['Recovered Packets', 'Tomorrow’s Date', 'The Listening Array'],
  4: ['Debris Charts', 'The Empty Berth', 'Orbital Harbor'],
  5: ['Colony Registers', 'Older Hearths', 'Living Sanctuary'],
  6: ['Beacon Logs', 'Planned Routes', 'Wayfinder'],
  7: ['Collector Manifests', 'The Handprint', 'Solar Crown'],
  8: ['Delegate Histories', 'The Same History', 'Hall of Voices'],
  9: ['Background Maps', 'The Loop’s Shape', 'Constant Observatory'],
  10: ['Parallel Notes', 'The Message', 'What We Leave Behind'],
};

// A discovery appears each time a cycle's recovered salvage doubles.
const DISCOVERY_VALUE = 1.02;
const DISCOVERY_PRICE = 0.25;

// Chronicle upgrades per era, in order.
const CHRONICLE_VALUES = [1.1, 1.15, 1.2];

// Archivists turn achievements into growth, one per era from Industrialization:
// each multiplies all production by (1 + ARCHIVE_RATE × achievements).
export const ARCHIVE_RATE = 0.003;
const ARCHIVIST_NAMES = {
  2: 'Foundry Archivists', 3: 'Network Archivists', 4: 'Orbital Archivists', 5: 'Colony Archivists',
  6: 'Beacon Archivists', 7: 'Solar Archivists', 8: 'Galactic Archivists', 9: 'Void Archivists', 10: 'The Last Archivist',
};

const ECHO_UPGRADES = [
  { id: 'faintResonance', name: 'Faint Resonance', cost: 777777, echoes: 7, description: 'Glimmers appear twice as often and linger twice as long.' },
  { id: 'clearResonance', name: 'Clear Resonance', cost: 77777777, echoes: 27, description: 'Glimmers appear twice as often and linger twice as long.' },
  { id: 'lastingEcho', name: 'Lasting Glimmer', cost: 7.7e9, echoes: 77, description: 'Glimmer effects last twice as long.' },
];

function buildUpgrades() {
  const list = [];
  for (const building of BUILDINGS) {
    for (const [index, tier] of TIERS.entries()) {
      const [name, text] = CRAFT[building.id][index] ?? [];
      list.push({
        id: `${building.id}:${index + 1}`,
        kind: 'building',
        building: building.id,
        name: name ?? `${building.plural}: ${tier.name}`,
        text: text ?? tier.text,
        cost: Math.ceil(building.cost * TIER_PRICE * COST_SCALE ** tier.owned),
        description: `${building.plural} produce ${Math.round((tierBonus(building) - 1) * 100)}% more.`,
        requires: { building: building.id, owned: tier.owned },
      });
    }
  }
  for (const [older, newer, name, text] of KINSHIPS) {
    const [a, b] = [older, newer].map(id => BUILDINGS.find(building => building.id === id));
    list.push({
      id: `kin:${older}:${newer}`,
      kind: 'kin',
      pair: [older, newer],
      era: b.era,
      name,
      text,
      cost: Math.ceil(b.cost * TIER_PRICE * COST_SCALE ** KIN_NEWER),
      description: `${a.plural} and ${b.plural} produce ${Math.round((KIN_BONUS - 1) * 100)}% more.`,
      requires: { both: { [older]: KIN_OLDER, [newer]: KIN_NEWER } },
    });
  }
  for (const doubler of CLICK_DOUBLERS) {
    list.push({ id: doubler.id, kind: 'clickDouble', name: doubler.name, cost: doubler.cost, description: doubler.description, requires: { clicks: doubler.clicks } });
  }
  for (const [id, name, cost] of CLICK_SHARES) {
    list.push({ id, kind: 'clickShare', name, cost, description: 'Each dig also recovers 1% of your salvage per second.', requires: { earned: cost / 5 } });
  }
  for (const [era, names] of Object.entries(CHRONICLE_NAMES)) {
    const base = BUILDINGS.find(b => b.era === Number(era)).cost;
    names.forEach((name, index) => list.push({
      id: `chronicle:${era}:${index + 1}`,
      kind: 'global',
      era: Number(era),
      value: CHRONICLE_VALUES[index],
      name,
      cost: Math.max(50, base * [3, 30, 300][index]),
      description: `All production +${Math.round((CHRONICLE_VALUES[index] - 1) * 100)}%.`,
      requires: { era: Number(era), earned: Math.max(20, base * [1, 10, 100][index]) },
    }));
  }
  for (const [era, name] of Object.entries(ARCHIVIST_NAMES)) {
    const base = BUILDINGS.find(b => b.era === Number(era)).cost;
    list.push({
      id: `archivist:${era}`,
      kind: 'archive',
      era: Number(era),
      name,
      cost: base * 20,
      description: `All production +${ARCHIVE_RATE * 100}% for every achievement you have.`,
      requires: { era: Number(era), achievements: Number(era) * 5 },
    });
  }
  for (const discovery of DISCOVERY_UPGRADES) {
    list.push({
      id: `discovery:${discovery.doubling}`,
      kind: 'discovery',
      era: Object.keys(ERA_THRESHOLDS).map(Number).filter(era => ERA_THRESHOLDS[era] <= 2 ** discovery.doubling).pop(),
      value: DISCOVERY_VALUE,
      name: discovery.name,
      text: discovery.text,
      cost: Math.ceil(2 ** discovery.doubling * DISCOVERY_PRICE),
      description: `All production +${Math.round((DISCOVERY_VALUE - 1) * 100)}%.`,
      requires: { earned: 2 ** discovery.doubling },
    });
  }
  for (const upgrade of ECHO_UPGRADES) {
    list.push({ id: upgrade.id, kind: 'echo', name: upgrade.name, cost: upgrade.cost, description: upgrade.description, requires: { echoes: upgrade.echoes } });
  }
  return list;
}

export const UPGRADES = buildUpgrades();
export const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

// Glimmers are the ruins' golden moments: a memory surfacing for a few
// seconds. Click one before it fades. (Internally they are still `echo`, so
// saves and ids stay stable.)
export const ECHO_EFFECTS = {
  cache: { name: 'Recovered Cache', weight: 40, description: 'A sealed cache of salvage.' },
  remembrance: { name: 'Remembrance', weight: 40, duration: 77, production: 7, short: 'production ×7', description: 'Production ×7 for 77 seconds.' },
  // One glimmer leads to another: each step appears somewhere new, briefly, and
  // is worth its number times this many seconds of production.
  trail: { name: 'Trail of Light', weight: 8, steps: 7, stepSeconds: 20, lifetime: 6, description: 'It moved. Follow it: seven lights, each worth more than the last.' },
  looseEarth: { name: 'Loose Earth', weight: 8, duration: 20, digs: 5, short: 'digs loosen relics ×5', description: 'For 20 seconds, every dig loosens a relic five times as fast.' },
  familiarGround: { name: 'Familiar Ground', weight: 8, duration: 30, discount: 0.75, short: 'buildings −25%', description: 'You have built here before. Buildings cost 25% less for 30 seconds.' },
  // One kind of building, the more of it the likelier, works as one. Its worth
  // follows how many there are, so building more of them while it lasts helps.
  goodCompany: { name: 'Good Company', weight: 10, duration: 60, perBuilding: 0.05, from: 15, most: 80, short: '+5% per building of one kind', description: 'One kind of building works as one: for 60 seconds, production +5% for each of them, up to 80. Build more while it lasts.' },
  // Only from the second cycle on: whoever dug here last comes back to help, and
  // the more they left behind the more of them there are.
  lastCrew: { name: 'The Last Crew', weight: 10, duration: 60, perLeft: 0.01, most: 500, short: '+1% per building they left', description: 'Whoever dug here before you is back, and has brought a pick. For 60 seconds, production +1% for every building they left, up to 500.' },
  // Each dig during Ancient Hands also recovers this many seconds of base
  // production. Bounded by how fast anyone can click, and unaffected by other
  // buffs, so it can't eclipse the rest of the economy.
  ancientHands: { name: 'Ancient Hands', weight: 10, duration: 13, clickSeconds: 10, short: '+10s of production per dig', description: 'For 13 seconds, every dig also recovers 10 seconds of production.' },
};
// Now and then the ruins remember a thing two ways: two glimmers appear, each
// showing what it gives, and taking one lets the other go.
export const PAIR_CHANCE = 0.2;
export const PAIR_FROM = 10;
export const PAIR_LIFETIME = 1.5;
export const ECHO_SPAWN_MIN = 300;
export const ECHO_SPAWN_MAX = 900;
export const ECHO_LIFETIME = 13;

// Letting the cycle turn converts lifetime salvage into memories. Memories
// multiply all production (see getMemoryMultiplier) and can also be spent
// once on the lessons below.
export const MEMORY_DIVISOR = 1e11;

// Lessons are bought with memories and kept forever. Spending memories never
// lowers their production bonus.
export const MEMORY_UPGRADES = [
  { id: 'patientRuins', name: 'Patient Ruins', cost: 1, description: 'While you are away, the ruins keep producing at 25% instead of 10%.' },
  { id: 'starterKit', name: 'Starter Kit', cost: 3, description: 'Each cycle begins with 10 Scavengers, 10 Salvage Camps and 5 Foundries.' },
  { id: 'headStart', name: 'Head Start', cost: 5, description: 'Each cycle begins with 0.1% of the salvage your last cycle recovered, so the opening eras fly by.' },
  { id: 'rememberedHands', name: 'Remembered Hands', cost: 8, description: 'Digging is twice as effective, and every dig also recovers 1% of your salvage per second.' },
  { id: 'echoSense', name: 'Glimmer Sense', cost: 10, description: 'Glimmers appear 50% more often.' },
  { id: 'ancestralDiscount', name: 'Ancestral Discount', cost: 25, description: 'Buildings cost 10% less.' },
  { id: 'rememberedBlueprints', name: 'Remembered Blueprints', cost: 50, description: 'Building improvements cost half as much.' },
  { id: 'lingeringEcho', name: 'Lingering Glimmer', cost: 100, description: 'Glimmer effects last 50% longer.', requires: 'echoSense' },
  { id: 'ruinsWait', name: 'The Ruins Wait', cost: 150, description: 'While you are away, production continues at 50%.', requires: 'patientRuins' },
  { id: 'deepMemory', name: 'Deep Memory', cost: 300, description: 'Memories are 50% more powerful.' },
  { id: 'thePattern', name: 'The Pattern', cost: 500, description: 'All improvements cost 25% less.', requires: 'ancestralDiscount' },
  { id: 'resonance', name: 'Resonance', cost: 1000, description: 'Each achievement adds 2% to production instead of 1%.' },
  { id: 'unbrokenChain', name: 'Unbroken Chain', cost: 2000, description: 'All production +50%.' },
  { id: 'inheritance', name: 'Inheritance', cost: 2000, description: 'Each cycle begins with 1% of the salvage your last cycle recovered instead of 0.1%.', requires: 'headStart' },
  { id: 'nothingIsLost', name: 'Nothing Is Lost', cost: 7500, description: 'While you are away, production continues at full strength.', requires: 'ruinsWait' },
  { id: 'deeperMemory', name: 'Deeper Memory', cost: 25000, description: 'Memories are twice as powerful as they began.', requires: 'deepMemory' },
];

// A lesson without an end, for when the others are learned: each level costs
// more memories than the last and raises all production by the same share.
export const DEPTH = { name: 'The Long Memory', requires: 'resonance', cost: 5000, scale: 2.5, bonus: 1.1 };
export const MEMORY_UPGRADE_BY_ID = Object.fromEntries(MEMORY_UPGRADES.map(u => [u.id, u]));

// What owning 50, 100, 150 and 200 of a building is called.
const COLLECTION_NAMES = {
  scavenger: ['Many Hands', 'A Hundred Pairs of Boots', 'Nothing Left Unturned', 'The Whole Village'],
  camp: ['Tent City', 'Smoke on Every Hill', 'Kettles in Chorus', 'One Long Supper'],
  foundry: ['The Sky Is Orange', 'Margaret’s Sisters', 'Iron Weather', 'Never Gone Out'],
  railyard: ['Mind the Trains', 'All Change', 'Every Town but One', 'The Line Has No End'],
  serverFarm: ['Warm Aisles', 'Herb Garden', 'Out of Names', 'Uptime Eternal'],
  neuralLab: ['Second Thoughts', 'Eleven Million Spoons', 'A Roomful of Opinions', 'It Understood the Joke'],
  launchPad: ['Rush Hour', 'Peanuts for Everyone', 'A Hole in Every Cloud', 'Up Is Crowded'],
  orbitalStation: ['New Constellations', 'The Bean Festival', 'Visible by Day', 'A Second Sky'],
  asteroidMine: ['Goodbye, Big Alan', 'The Belt Is Loose', 'Mushroom Season', 'Rock Bottom'],
  colony: ['Nice to Have Neighbors', 'A Hundred Harvests', 'Everyone’s Tuesday Rain', 'Grandchildren of Dust'],
  warpGate: ['Doors Everywhere', 'Left the Gate Open', 'Nowhere Is Far', 'Already There'],
  seedShip: ['A Handful of Seeds', 'All the Ship’s Cats', 'Windblown', 'Orchards in the Dark'],
  dysonSwarm: ['Partly Cloudy', 'Bring a Lamp', 'More Mirror Than Sky', 'A Star of One’s Own'],
  stellarForge: ['Sun Smiths', 'Heavy Metal', 'Too Hot to Name', 'The Night Is Under Repair'],
  hyperlane: ['Scenic Route', 'Are We Nearly There', 'All Roads', 'The Road Home'],
  galacticArchive: ['Quiet, Everyone', 'Overdue', 'It Is Written', 'The Last Shelf'],
  voidBridge: ['Halfway', 'Pie at the Midpoint', 'No Far Side', 'The Void Is Mostly Bridge'],
  cosmicLoom: ['Loose Threads', 'A Blanket for Everything', 'The Color of Thursday', 'Sewn Shut'],
  realityEngine: ['Plausible', 'More Birds Still', 'All of the Above', 'Reality, Revised'],
  echo: ['Plenty of Company', 'A Hundred of You', 'Everyone Here Is You', 'All Together Now'],
};

// Achievements add 1% to all production each.
// Each achievement measures something and is earned when it reaches its goal.
function buildAchievements() {
  const list = [];
  const add = (group, id, goal, name, description, measure) => list.push({ id, group, goal, name, description, measure });
  // Goals from a million up are read as words, not counted in zeros.
  const WORDS = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion'];
  const say = amount => { let left = amount, word = -2; while (left >= 1000 && word < WORDS.length - 1) { left /= 1000; word++; } return amount < 1e6 ? amount.toLocaleString('en-US') : `${Math.round(left)} ${WORDS[word]}`; };
  const plural = (count, word) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;
  const earned = [[1, 'First Find'], [1e3, 'A Useful Pile'], [1e5, 'Salvage Economy'], [1e6, 'Millionaire of Rubble'], [1e9, 'Billions Buried'],
    [1e12, 'Trillion-Year Midden'], [1e15, 'Deep Strata'], [1e18, 'Geological Record'], [1e21, 'Stellar Inventory'], [1e24, 'Galactic Ledger'], [1e27, 'Everything, Twice']];
  for (const [amount, name] of earned) add('salvage', `earned:${amount}`, amount, name, `Recover ${say(amount)} salvage in total.`, s => s.totalEarned);
  const rates = [[1, 'Trickle'], [10, 'Stream'], [100, 'River'], [1e3, 'Flood'], [1e5, 'Industry'], [1e7, 'Planetary'], [1e9, 'Stellar'], [1e11, 'Galaxy-Wide'], [1e13, 'Cosmic'], [1e15, 'Recursive']];
  for (const [amount, name] of rates) add('salvage', `rate:${amount}`, amount, name, `Reach ${say(amount)} salvage per second.`, (s, stats) => stats.sps);
  const clicks = [[1, 'Dig'], [100, 'Keep Digging'], [1000, 'Blistered'], [10000, 'Unrelenting'], [100000, 'The Hand Remembers']];
  for (const [amount, name] of clicks) add('digging', `clicks:${amount}`, amount, name, `Dig by hand ${amount === 1 ? 'once' : plural(amount, 'time')}.`, s => s.clicks);
  const clickEarned = [[1e3, 'Handful'], [1e6, 'Armful'], [1e9, 'Landslide'], [1e12, 'Hands of the Cycle']];
  for (const [amount, name] of clickEarned) add('digging', `clickEarned:${amount}`, amount, name, `Dig up ${say(amount)} salvage by hand.`, s => s.clickEarned);
  for (const building of BUILDINGS) {
    for (const [index, count] of [1, 50, 100, 150, 200].entries()) {
      add('buildings', `own:${building.id}:${count}`, count, count === 1 ? `First ${building.name}` : COLLECTION_NAMES[building.id][index - 1], `Own ${count} ${count === 1 ? building.name : building.plural}.`, s => s.buildings[building.id] || 0);
    }
  }
  for (const count of [100, 500, 1000, 2000]) add('building', `buildings:${count}`, count, `${count} Structures`, `Own ${count} buildings at once.`, (s, stats) => stats.buildingCount);
  for (const count of [20, 50, 100, 150]) add('building', `upgrades:${count}`, count, `${count} Improvements`, `Own ${count} improvements at once.`, s => Object.keys(s.upgrades).length);
  for (const [era, name] of Object.entries(ERA_NAMES)) {
    if (era !== '1') add('eras', `era:${era}`, Number(era), name, `Reach the ${name} era.`, s => s.highestEra);
  }
  for (const [count, name] of [[1, 'Caught the Light'], [7, 'Listening'], [27, 'Attuned'], [77, 'Resonant'], [777, 'Nothing Escapes You']]) {
    add('glimmers', `echoes:${count}`, count, name, `Catch ${plural(count, 'glimmer')}.`, s => s.echoesCaught);
  }
  for (const [count, name] of [[1, 'Something in the Dirt'], [10, 'A Shelf of Proof'], [20, 'Curator'], [RELICS.length, 'Nothing Left Buried']]) {
    add('digging', `relics:${count}`, count, name, count === 1 ? 'Free a relic from the ruins.' : `Find ${count} different relics.`, s => Object.keys(s.relics).length);
  }
  for (const [count, name] of [[1, 'A Clean Strike'], [100, 'A Good Eye'], [1000, 'Every Fault Line']]) {
    add('digging', `strikes:${count}`, count, name, `Strike ${count === 1 ? 'a bright seam' : `${count.toLocaleString('en-US')} bright seams`} in the crust.`, s => s.strikes);
  }
  add('digging', 'geode', 1, 'Light All the Way In', 'Open a geode.', s => s.geodes);
  for (const [count, name] of [[1, 'The Cycle Turns'], [5, 'Again'], [10, 'And Again'], [25, 'The Loop']]) {
    add('cycle', `cycles:${count}`, count, name, `Let the cycle turn ${count === 1 ? 'once' : plural(count, 'time')}.`, s => s.cycles);
  }
  add('cycle', 'otherWay', 1, 'The Other Way', 'At a crossroads, take the road you left last cycle.', s => (Object.entries(s.roads).some(([era, which]) => s.last?.roads?.[era] === (which ^ 1)) ? 1 : 0));
  for (const [count, name] of [[8, 'Well Traveled'], [16, 'No Straight Lines'], [32, 'Every Road There Is']]) {
    add('cycle', `roads:${count}`, count, name, `Take ${count} different roads at the crossroads.`, s => Object.keys(s.walked).length);
  }
  for (const [count, name] of [[1, 'A Promise Kept'], [3, 'Devout'], [6, 'By Every Rule'], [8, 'Nothing Left to Swear']]) {
    add('cycle', `vows:${count}`, count, name, `Keep ${plural(count, 'vow')}.`, s => Object.keys(s.vows).length);
  }
  // Moments of play rather than totals. All of them can be had in any cycle.
  add('moments', 'chain:10', 10, 'In One Breath', 'Strike 10 seams in a row without letting one close.', s => s.dig.chain);
  add('moments', 'chain:25', 25, 'The Stone Leads', 'Strike 25 seams in a row without letting one close.', s => s.dig.chain);
  add('moments', 'gifts:2', 2, 'Everything at Once', 'Have two glimmer effects at the same time.', s => s.buffs.length);
  add('moments', 'gifts:3', 3, 'All the Light There Is', 'Have three glimmer effects at the same time.', s => s.buffs.length);
  add('moments', 'company', 80, 'The More the Merrier', 'Have 80 of one building in good company.', s => (s.buffs.some(buff => buff.building) ? Math.max(...s.buffs.map(buff => s.buildings[buff.building] || 0)) : 0));
  add('moments', 'beyond', 1, 'Further Than Before', 'Recover more in a cycle than the cycle before it.', s => (s.last?.passed ? 1 : 0));
  add('moments', 'swift:5', 1, 'The Short Way', `Reach the ${ERA_NAMES[5]} era within 15 minutes of the cycle turning.`, s => (s.eraTimes[5] <= 900 ? 1 : 0));
  add('moments', 'swift:8', 1, 'You Know the Road', `Reach the ${ERA_NAMES[8]} era within an hour of the cycle turning.`, s => (s.eraTimes[8] <= 3600 ? 1 : 0));
  for (const [count, name] of [[1, 'Looking Up'], [5, 'Skywatcher'], [10, 'Nothing Passes Unseen'], [20, 'Old Acquaintances']]) {
    add('moments', `sights:${count}`, count, name, `Notice ${count === 1 ? 'something' : `${count} different things`} passing behind the ruins.`, s => Object.keys(s.sights).length);
  }
  for (const [count, name] of [[1, 'By Ear'], [5, 'Knows the Words'], [10, 'All of It by Heart']]) {
    add('moments', `songs:${count}`, count, name, `Play ${count === 1 ? 'a tune' : `${count} tunes`} back to the standing stones.`, s => Object.keys(s.songs).length);
  }
  add('moments', 'pet:dog', 1, 'Good Dog', 'Make friends with the dog by the ring.', s => (s.pets.dog ? 1 : 0));
  add('moments', 'pet:cat', 1, 'By Appointment', 'Be noticed by the cat.', s => (s.pets.cat ? 1 : 0));
  add('glimmers', 'trail', 1, 'Where It Was Leading', 'Follow a trail of light to its end.', s => s.trails);
  add('cycle', 'message', 1, 'The Ruins Remember', 'Leave a message for the next civilization.', s => (s.message ? 1 : 0));
  return list;
}

export const ACHIEVEMENT_GROUPS = { salvage: 'Salvage', digging: 'Digging', building: 'Building', eras: 'Eras', glimmers: 'Glimmers', moments: 'Moments', cycle: 'The cycle' };
export const ACHIEVEMENTS = buildAchievements();
export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, a]));
