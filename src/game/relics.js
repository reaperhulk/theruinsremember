// Relics: things buried in the ruins that only digging by hand can free.
// Three from each era, found again and again but new only once.
export const RELICS = [
  { id: 'compass', era: 1, name: 'Survivor’s Compass', text: 'It points at the crash site. It was made long before there was a crash.' },
  { id: 'tag', era: 1, name: 'Crew Tag', text: 'Your surname. A blood type that is also yours.' },
  { id: 'mug', era: 1, name: 'Dented Mug', text: 'Chipped on the rim, exactly where yours is chipped.' },
  { id: 'gear', era: 2, name: 'Worn Gear', text: 'Its teeth are ground down by centuries of use. It fits the machine you finished this week.' },
  { id: 'wrench', era: 2, name: 'Labelled Wrench', text: 'There is tape around the handle, and your initials on the tape.' },
  { id: 'lamp', era: 2, name: 'Miner’s Lamp', text: 'It was still warm when you dug it out.' },
  { id: 'reel', era: 3, name: 'Data Reel', text: 'Forty minutes of a meeting you have next Thursday.' },
  { id: 'chip', era: 3, name: 'Etched Chip', text: 'Under a microscope the circuit spells an address, on a street nobody has named yet.' },
  { id: 'radio', era: 3, name: 'Field Receiver', text: 'It picks up one station. The announcer is reading your search history.' },
  { id: 'visor', era: 4, name: 'Cracked Helmet', text: 'The breath fogged inside it has never dried.' },
  { id: 'patch', era: 4, name: 'Mission Patch', text: 'Mission 412. You have flown eleven.' },
  { id: 'key', era: 4, name: 'Docking Key', text: 'It opens every airlock you have built, and one you have not.' },
  { id: 'seed', era: 5, name: 'Glass Seed', text: 'Planted in red soil, it grew the tree from your grandmother’s yard.' },
  { id: 'core', era: 5, name: 'Core Sample', text: 'Ice, iron, ash. Ice, iron, ash. The bands are evenly spaced.' },
  { id: 'rover', era: 5, name: 'Tin Rover', text: 'A child’s toy. The wheels are packed with dust from a world nobody has landed on.' },
  { id: 'chart', era: 6, name: 'Folded Star Chart', text: 'Your route is already inked. Someone has crossed out the last stop.' },
  { id: 'glass', era: 6, name: 'Drift Glass', text: 'On the way out, the sand falls up.' },
  { id: 'beacon', era: 6, name: 'Silent Beacon', text: 'It has been answering a question since before anyone asked.' },
  { id: 'mirror', era: 7, name: 'Collector Mirror', text: 'It reflects the sun half a second early.' },
  { id: 'diadem', era: 7, name: 'Solar Diadem', text: 'Too hot to wear. Inside the band is one engraved word: again.' },
  { id: 'ember', era: 7, name: 'Bottled Ember', text: 'A piece of a star that went out. Nobody has told it.' },
  { id: 'gavel', era: 8, name: 'Speaker’s Gavel', text: 'The handle is worn to the shape of your palm.' },
  { id: 'mask', era: 8, name: 'Delegate’s Mask', text: 'Twelve species recognized the face. None could say from where.' },
  { id: 'treaty', era: 8, name: 'Unsigned Treaty', text: 'Every signature is in place but yours. The ink is still wet.' },
  { id: 'lantern', era: 9, name: 'Void Lantern', text: 'It casts the shadows of things that are not in the room.' },
  { id: 'knot', era: 9, name: 'Knot of Space', text: 'A loop with no ends. Pull it, and something very far away moves.' },
  { id: 'bell', era: 9, name: 'Quiet Bell', text: 'Ring it and you remember every bell you have ever heard.' },
  { id: 'prism', era: 10, name: 'Split Prism', text: 'White light goes in. Eleven of you come out.' },
  { id: 'ledger', era: 10, name: 'The Ledger', text: 'A list of civilizations, one to a page. Yours is on every page.' },
  { id: 'carving', era: 10, name: 'Carved Hand', text: 'Stone, life-sized, reaching up. It was waiting for you to take it.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

// Digs needed to free a relic: quick at first, then steady work.
export const RELIC_FIRST_DIGS = 25;
export const RELIC_DIGS_STEP = 10;
export const RELIC_MAX_DIGS = 250;
// After the first few, how often the next relic is one nobody has found yet
// (while any are left in the eras reached). The rest are familiar.
export const RELIC_EASY_FINDS = 3;
export const RELIC_NEW_CHANCE = 0.35;
// Freeing one is worth this many digs, plus this much production the first time.
export const RELIC_REWARD_DIGS = 15;
export const RELIC_REWARD_SECONDS = 30;
// Every different relic found makes digging this much stronger, forever.
export const RELIC_DIG_BONUS = 0.02;

// Seams: while the player digs, a weak point sometimes shows in the crust.
// Striking it is worth several digs, and more for every one struck in a row.
export const SEAM_FROM_CLICKS = 12;
export const SEAM_CHANCE = 0.16;      // per dig, while none is open
export const SEAM_SECONDS = 2.5;      // before it closes and the run ends
export const SEAM_DIGS = 2;           // worth of the first strike, one more for each in a row
export const SEAM_MAX_CHAIN = 6;
export const SEAM_PROGRESS = 3;       // digs of loosening
