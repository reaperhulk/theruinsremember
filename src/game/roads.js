// Crossroads: once a cycle has turned, each era from Industrialization on brings
// a question with two answers. Each gives something and takes something, and
// taking one road closes the other until the cycle turns. Nothing is paid,
// nothing is chosen for the player, and a question waits until answered.
// Every era has two questions, so that later cycles are not asked the same
// things: see `getQuestion`. `voices` is what people say about it afterwards.
const FIRST = {
  2: {
    question: 'The furnaces could burn all night. The cook wants everyone home for supper.',
    roads: [
      {
        name: 'Keep the fires in', effect: 'All production +6%, but relics take half as many digs again.', production: 1.06, relicDigs: 1.5,
        voices: ['The night furnaces are beautiful, you know. Come and see them before you go to bed.', 'I asked the cook for a second supper. The cook asked me whose idea the night shift was.'],
      },
      {
        name: 'Home for supper', effect: 'Relics come loose with 40% fewer digs.', relicDigs: 0.6,
        voices: ['We finish at six now. I had forgotten I had a brother.', 'The furnaces were cold this morning. So what? It was a very good pie.'],
      },
    ],
  },
  3: {
    question: 'Only one person can stay awake tonight, and two things want watching.',
    roads: [
      {
        name: 'Watch the machines', effect: 'While you are away, another 25% of production carries on, but glimmers appear 20% less often.', away: 0.25, glimmers: 0.8,
        voices: ['Nothing happened on my watch. I wrote it all down.', 'You can go home, you know. I have the machines. They have me.'],
      },
      {
        name: 'Watch the ruins', effect: 'Glimmers appear 25% more often, but buildings cost 4% more.', glimmers: 1.25, buildings: 1.04,
        voices: ['I saw one last night! It was right there, and then it was looking at me.', 'I am supposed to be guarding the bricks. Somebody has been walking off with the bricks.'],
      },
    ],
  },
  4: {
    question: 'The new drills are faster. The old hands say a shovel tells you things.',
    roads: [
      {
        name: 'Use the drills', effect: 'All production +6%, but digging is half as effective.', production: 1.06, digs: 0.5,
        voices: ['Marvellous things, these drills. My teeth have not stopped since Tuesday.', 'My grandfather would have hated it. He would have wanted a turn first.'],
      },
      {
        name: 'Keep the shovels', effect: 'Each dig also recovers another 1% of your salvage per second, but production −4%.', hands: 1, production: 0.96,
        voices: ['You feel that? Clay, clay, clay, then somebody’s doorstep. A drill never tells you that.', 'It isn’t slow. It’s thorough.'],
      },
    ],
  },
  5: {
    question: 'There is timber left for one more thing before the dust season.',
    roads: [
      {
        name: 'A workshop', effect: 'Improvements cost 25% less, but buildings 5% more.', improvements: 0.75, buildings: 1.05,
        voices: ['There is a smell of glue all day and nobody minds. That is how you know it’s a workshop.', 'We have made a better hammer. We made it with the old hammer. It was a bit sad.'],
      },
      {
        name: 'More houses', effect: 'Buildings cost 6% less, but improvements 25% more.', buildings: 0.94, improvements: 1.25,
        voices: ['I have a door now! I keep going in and out of it.', 'I asked for a hammer. They said, live in your lovely house and use your shoe.'],
      },
    ],
  },
  6: {
    question: 'The beacons say to wait here a while. The pilots would rather look around.',
    roads: [
      {
        name: 'Wait by the beacon', effect: 'Glimmer effects last 30% longer, but glimmers appear 15% less often.', gifts: 1.3, glimmers: 0.85,
        voices: ['We sat there till the light went round twice. You see more if you don’t get up.', 'I thought waiting would be boring. It is boring. I recommend it.'],
      },
      {
        name: 'Look around', effect: 'Glimmers come in twos, with a choice, twice as often, but their effects are 10% shorter.', pairs: 2, gifts: 0.9,
        voices: ['Two of them at once! And you can only pick one, and I still think about the other.', 'The beacon is still talking to itself back there. I waved at it.'],
      },
    ],
  },
  7: {
    question: 'The star gives more light than anybody can use. Somebody asks what it is for.',
    roads: [
      {
        name: 'For working by', effect: 'All production +8%, but striking a seam is worth half as many digs.', production: 1.08, strikes: 0.5,
        voices: ['It is noon here all day. I have been to lunch four times.', 'So much light, and all of us looking at our hands.'],
      },
      {
        name: 'For looking closer', effect: 'Striking a seam is worth twice as many digs, but production −5%.', strikes: 2, production: 0.95,
        voices: ['Hold it up to the sun. There, a line, thin as a hair. Hit it there.', 'You see every scratch in this light. Some of them are writing.'],
      },
    ],
  },
  8: {
    question: 'Every delegate votes, and it is a tie. They all look at you.',
    roads: [
      {
        name: 'A holiday', effect: 'Glimmers appear 30% more often, but production −5%.', glimmers: 1.3, production: 0.95,
        voices: ['Nobody told the delegates how a holiday works. One of them has been standing in the lake since noon.', 'It is only one day. Everybody has agreed to keep having it.'],
      },
      {
        name: 'A building program', effect: 'Buildings cost 7% less, but glimmers appear 15% less often.', buildings: 0.93, glimmers: 0.85,
        voices: ['We voted for a building. Then we voted for what sort. Then it was winter.', 'Every delegate wanted a window, so there are four hundred windows.'],
      },
    ],
  },
  9: {
    question: 'Halfway across the bridge there is a bench, and room on it for one.',
    roads: [
      {
        name: 'Somebody stays', effect: 'While you are away, another 25% of production carries on, but production −5%.', away: 0.25, production: 0.95,
        voices: ['I don’t mind. It’s a good bench, and somebody ought to be here when they come back.', 'People leave me sandwiches. I have not had the heart to say how many.'],
      },
      {
        name: 'Walk on together', effect: 'All production +10%, but glimmer effects are 20% shorter.', production: 1.1, gifts: 0.8,
        voices: ['We all fit, if nobody swings their arms.', 'Somebody looked back at the bench. Then everybody did. It was only a bench.'],
      },
    ],
  },
};

// Asked from the third civilization on, turn and turn about with the first.
const SECOND = {
  2: {
    question: 'The new railway can go around the old wall, or through it.',
    roads: [
      {
        name: 'Around the wall', effect: 'Glimmers stay 50% longer before they fade, but production −2%.', patience: 1.5, production: 0.98,
        voices: ['The train goes the long way round. It adds a minute. I like the minute.', 'We asked the wall first. It didn’t say anything, so we went around.'],
      },
      {
        name: 'Through the wall', effect: 'Buildings cost 4% less, but relics take 30% more digs.', buildings: 0.96, relicDigs: 1.3,
        voices: ['There were pictures on that wall. Now there is a very straight railway.', 'We kept the bricks. They are holding up the station clock.'],
      },
    ],
  },
  3: {
    question: 'An old machine in the archive asks, politely, to be switched off.',
    roads: [
      {
        name: 'Switch it off', effect: 'Its parts make improvements cost 20% less, but caches hold 25% less.', improvements: 0.8, caches: 0.75,
        voices: ['It said thank you. I have been thinking about that since Thursday.', 'We used the parts. It wanted us to. It left a list.'],
      },
      {
        name: 'Ask it to stay', effect: 'It knows where things are buried: caches hold twice as much, but production −3%.', caches: 2, production: 0.97,
        voices: ['It said one more day. That was in spring. It has taken up chess.', 'It knows where everything is. It just likes to be asked.'],
      },
    ],
  },
  4: {
    question: 'Something on the far side of the moon is singing.',
    roads: [
      {
        name: 'Sing back', effect: 'Glimmers come in twos, with a choice, twice as often, but digging is 20% less effective.', pairs: 2, digs: 0.8,
        voices: ['I can only do the low part. It turns out they needed a low part.', 'Nobody told the cook it was a duet.'],
      },
      {
        name: 'Listen', effect: 'Glimmer effects last 25% longer, but glimmers appear 10% less often.', gifts: 1.25, glimmers: 0.9,
        voices: ['Shh. No, it’s gone. No. There.', 'I have written it all down. It is forty minutes long and mostly about boats.'],
      },
    ],
  },
  5: {
    question: 'A ship comes in with nobody aboard. The hold is full and the kettle is warm.',
    roads: [
      {
        name: 'Open the hold', effect: 'Caches hold twice as much, but glimmer effects are 10% shorter.', caches: 2, gifts: 0.9,
        voices: ['Spoons. Forty thousand spoons. We have never been so rich.', 'We left a note to say what we took. Then we left a spoon on the note.'],
      },
      {
        name: 'Wait for the crew', effect: 'While you are away, another 25% of production carries on, but production −4%.', away: 0.25, production: 0.96,
        voices: ['I keep the kettle going. It seems only polite.', 'Somebody moved the cups last night. I’m not worried. They washed them.'],
      },
    ],
  },
  6: {
    question: 'It is two hundred years to the next star. You could sleep, or you could keep a school.',
    roads: [
      {
        name: 'Sleep', effect: 'While you are away, another 30% of production carries on, but digging is 30% less effective.', away: 0.3, digs: 0.7,
        voices: ['I dreamt I was awake. It was a very long shift.', 'They woke me up to ask if I was comfortable.'],
      },
      {
        name: 'Keep a school', effect: 'Improvements cost 25% less, but production −4%.', improvements: 0.75, production: 0.96,
        voices: ['Today we learned what rain was. Nobody believed it.', 'My teacher’s teacher spelled it wrong, so that is how it’s spelled.'],
      },
    ],
  },
  7: {
    question: 'There is one panel left over. Everybody remembers counting them.',
    roads: [
      {
        name: 'Put it up anyway', effect: 'All production +7%, but buildings cost 4% more.', production: 1.07, buildings: 1.04,
        voices: ['It fits. That is what worries me.', 'One too many, and it’s the only one that never needs cleaning.'],
      },
      {
        name: 'Hang it by the ring', effect: 'Digging is 40% more effective, but production −4%.', digs: 1.4, production: 0.96,
        voices: ['You can see your face in it. Now and then you see it a bit early.', 'I do my hair in it. Don’t tell the engineers.'],
      },
    ],
  },
  8: {
    question: 'The oldest world sends a present. The label says not to open it.',
    roads: [
      {
        name: 'Open it', effect: 'Glimmers appear 20% more often and caches hold 50% more, but buildings cost 5% more.', glimmers: 1.2, caches: 1.5, buildings: 1.05,
        voices: ['There was another box inside. We are on the sixth.', 'There was a smaller label on the inside. It said: well, now you know.'],
      },
      {
        name: 'Leave it shut', effect: 'All production +8%, but glimmers appear 15% less often.', production: 1.08, glimmers: 0.85,
        voices: ['I walk past it every morning. It has started to look smug.', 'We gave it a room. It has the best room.'],
      },
    ],
  },
  9: {
    question: 'The bridge hums at night. Somebody has worked out which note, and it is a little flat.',
    roads: [
      {
        name: 'Tune it', effect: 'Striking a seam is worth twice as many digs, but production −4%.', strikes: 2, production: 0.96,
        voices: ['An eighth of a turn on one bolt. The dogs are much happier.', 'Everybody digs in time now. Nobody agreed to it.'],
      },
      {
        name: 'Let it hum', effect: 'Glimmer effects last 25% longer, but relics take 30% more digs.', gifts: 1.25, relicDigs: 1.3,
        voices: ['It hums, I hum. We don’t discuss it.', 'I came out here to complain about the noise. That was four nights ago.'],
      },
    ],
  },
};

// For each era its two questions, and all four roads in one list. A save keeps
// a road's place in that list.
export const CROSSROADS = Object.fromEntries(Object.keys(FIRST).map(era => [era, {
  questions: [FIRST[era].question, SECOND[era].question],
  roads: [...FIRST[era].roads, ...SECOND[era].roads],
}]));

// Every road there is, by its key in `walked`.
export const ROADS = Object.fromEntries(Object.entries(CROSSROADS).flatMap(([era, { roads }]) => roads.map((road, which) => [`${era}:${which}`, road])));

// Which of an era's questions this cycle asks, and the places of its two
// answers. Each question comes two cycles running, so that the other answer can
// be tried, and only half of the eras change their question at a time.
export function getQuestion(era, cycles) {
  const which = Math.floor((cycles - 1 + (era % 2)) / 2) % 2;
  return { question: CROSSROADS[era].questions[which], answers: [which * 2, which * 2 + 1] };
}

const SUMS = new Set(['away', 'hands']);
const NO_ROADS = { production: 1, relicDigs: 1, glimmers: 1, improvements: 1, buildings: 1, gifts: 1, pairs: 1, strikes: 1, digs: 1, caches: 1, patience: 1, away: 0, hands: 0 };

// Everything the roads taken change. `roads` is { era: which }.
const cache = new WeakMap();
export function getRoadEffects(roads) {
  let effects = cache.get(roads);
  if (effects) return effects;
  effects = { ...NO_ROADS };
  for (const [era, which] of Object.entries(roads)) {
    const { name: _name, effect: _effect, voices: _voices, ...changes } = CROSSROADS[era].roads[which];
    for (const [key, value] of Object.entries(changes)) effects[key] = SUMS.has(key) ? effects[key] + value : effects[key] * value;
  }
  cache.set(roads, effects);
  return effects;
}
