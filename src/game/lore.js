// The story. Each era has an authored chapter (`entry` on arrival, `leaving`
// once the next era, or for the last era the message, is reached) and a pool
// of discoveries for the ruins ticker. After the first cycle the ruins become personal: cycle
// discoveries join the ticker, and after the ending the message you chose is
// found carved into later civilizations' ruins.
import { CROSSROADS } from './roads.js';

export const CHAPTERS = {
  "1": {
    "title": "A fire among the ruins",
    "discovery": "The first foundations follow the exact outline of your ship.",
    "entry": "You count the survivors twice and get the same good number both times. There is water to the east and stone everywhere. Nobody says out loud that the stones are in rows.",
    "middle": "An old woman turns up at the evening fire and is given a bowl. Everyone takes her for somebody else’s aunt. She admires the walls and eats slowly. In the morning the bowl is washed, and the count comes out right without her.",
    "leaving": "By the time the first camp has a street, people have stopped calling it a crash site. The children play a game that involves walking only on the old walls. They never asked anyone for the rules.",
    "color": "#d8ac70"
  },
  "2": {
    "title": "The machines below",
    "discovery": "The machines contain maintenance notes in your handwriting.",
    "entry": "The first furnace is lit on a morning so cold that everyone finds a reason to stand near it. Under the floor, something ticks as it warms. It has been a long time since anyone kept it company.",
    "middle": "The night foreman reports a visitor on the furnace floor, an old woman warming her hands. She told him which valve would stick. He has asked for her to be put on the payroll, but nobody can agree on the name.",
    "leaving": "The rail line reaches the far ridge a month early, because most of the cuttings were already there. The surveyor who drew the route resigns, moves to the coast and will not look at maps.",
    "color": "#e89a72"
  },
  "3": {
    "title": "Someone is listening",
    "discovery": "The last transmission includes tomorrow’s date.",
    "entry": "You wire the camps together so that nobody has to walk a message through the rain. On the first night the network carries forty-one conversations. Forty people were awake.",
    "middle": "Every camera in the building covers that corridor, and none of them has her. The cleaner does: an old woman, reading the server lights like a page. She told him they had nearly got it. He did not like to ask what.",
    "leaving": "The array still listens every night. Its operators have a habit of saying good evening to it when they come on shift. Last winter the needle began to move a moment before they spoke.",
    "color": "#7acabc"
  },
  "4": {
    "title": "A harbor in the dark",
    "discovery": "An empty docking berth bears the name of your ship.",
    "entry": "From up here the whole settlement fits behind one thumb. The first crew to orbit spends its rest hours at the window, tracing the old walls. From above they are easy to read as a drawing of something. No two people agree what.",
    "middle": "The suit count is short by one, and the airlock log is not. Two riggers saw someone sitting on the lip of the crater, watching the harbor lights. She waved them on, they say, the way you would wave children on to school.",
    "leaving": "The harbor is never quiet now, and still one berth is kept clear. It is on no chart and in no rule. Every new harbormaster finds the lights there already on, and leaves them on.",
    "color": "#8bbce4"
  },
  "5": {
    "title": "Homes beyond home",
    "discovery": "Under each new home is the hearth of an older one.",
    "entry": "Leaving takes three years and one afternoon. They pack seeds, books, a door from the first camp. At the other end they unpack the door first, and look for somewhere to hang it.",
    "middle": "In the third dome an old woman is teaching the children a game that is played by walking only on the walls. The school assumes that the colony office sent her. The colony office has assumed for years that she works at the school.",
    "leaving": "There are people now who have never seen the first world and miss it anyway. They describe the smell of its rain correctly. When you ask who told them, they look at you kindly, as though you were the one who had forgotten.",
    "color": "#9bd29a"
  },
  "6": {
    "title": "Roads through silence",
    "discovery": "The beacons answer in the order you planned to visit them.",
    "entry": "The gate opens without a sound. On the far side are stars nobody has named, and a road of beacons, each one lit just before the ship can see it. The pilot thanks them, one at a time.",
    "middle": "At the ninth beacon there is a chair, a blanket and half a cup of tea. The crew drink to whoever left it, and travel on for a month. At the tenth beacon the tea is still hot.",
    "leaving": "Somewhere past the hundredth star the crews stop marking the ruins on their charts as unusual. They mark the places that have none. There are not many, and nobody likes to stay the night.",
    "color": "#a4a2ea"
  },
  "7": {
    "title": "Borrowed sunlight",
    "discovery": "One collector contains a handprint that fits yours.",
    "entry": "It takes a generation to wrap a star, and the last panel goes in on an ordinary working day. For a moment every shadow in the system points the same way. People come outside to look, and wave, though there is nobody to wave to.",
    "middle": "High on the maintenance walk an inspector finds an old woman mending a panel with wire. That is not how it is done, and he says so. Afterwards he has the panel tested, and then he has the others changed to match.",
    "leaving": "The star has a new spectrum now, with one narrow line missing. An astronomer remembers seeing that gap before, in old light from a star far away. She checks how long that light has been traveling, and closes the book.",
    "color": "#edca76"
  },
  "8": {
    "title": "The right to remember",
    "discovery": "Every delegate brings a different version of the same history.",
    "entry": "Nine hundred worlds send someone. The first session lasts a year and settles one question, which is what to call the past. They write the word down, seal it, and find the same word already on the seal.",
    "middle": "No world claims the delegate in the back row, and she never votes. When the shouting is at its worst she laughs, once, at something nobody has said yet. A moment later somebody says it, and then they are all laughing.",
    "leaving": "Each world keeps its own history and is proud of it. Laid side by side they agree about very little: a fire, a wall, someone digging. The archivists put that page at the front, and leave it unsigned.",
    "color": "#dfadd8"
  },
  "9": {
    "title": "The shape of the loop",
    "discovery": "The pattern in the cosmic background is your civilization’s map.",
    "entry": "The instruments are built to look at the oldest light there is. It takes a week to focus them. The picture that comes back is a street plan, and everyone in the room can find the way home on it.",
    "middle": "The bridge engineer asks the old woman how far it is to the other side. She has only ever come from there, she says. She is pleased with the railings. Last time, they forgot the railings.",
    "leaving": "You could start again from here, says the youngest engineer, meaning the machine. The room goes quiet for longer than the remark deserves. Someone gets up, checks a switch, and finds it warm.",
    "color": "#b0acee"
  },
  "10": {
    "title": "What we leave behind",
    "discovery": "The ruins are a message. This time, you can choose what it says.",
    "entry": "There is not much left to find. The work has become gardening: a wall straightened here, a tool left where a hand will reach for it. You catch yourself making the rows neat, and wonder who it is for.",
    "middle": "You sit down by the ring because your knees ask you to. Somewhere below, a fire is being lit and voices are counting. You will go down in a little while. They will take you for somebody’s aunt, and there will be soup.",
    "leaving": "You walk the first camp once more before the light goes. The fire is laid but not lit. Everything a person would need in the first hour is where they would look for it, and you know that because it is where you looked.",
    "color": "#e9c88e"
  }
};

// What the ones who dig them up call each civilization, after what it built best.
// What is said over them as the next cycle begins, one after another.
export const BURIALS = [
  'They left the ring swept. It will be deep by morning.',
  'Someone among them planted a tree. You will build around it without knowing why.',
  'Their last fire was still warm when the first of you lay down beside it.',
  'They argued to the end about what to leave you. They left the argument.',
  'They thought they were the first, too.',
  'Every one of them had a favorite place to sit. You will find all of them.',
  'They wrote your name on something. Keep digging.',
];
const PEOPLES = {
  scavenger: 'The Barefoot People', camp: 'The Tent People', foundry: 'The Smoke People', railyard: 'The Timetable People',
  serverFarm: 'The Listening People', neuralLab: 'The People Who Asked', launchPad: 'The Impatient People', orbitalStation: 'The Window People',
  asteroidMine: 'The Belt People', colony: 'The Garden People', warpGate: 'The Doorway People', seedShip: 'The Scattered People',
  dysonSwarm: 'The Shade People', stellarForge: 'The Sun Smiths', hyperlane: 'The Road People', galacticArchive: 'The Quiet People',
  voidBridge: 'The Bridge People', cosmicLoom: 'The Weavers', realityEngine: 'The People Who Decided', echo: 'The People Who Were You',
};

// What the ruins call a civilization: the name it asked for, or what it was known for.
export const peopleOf = ({ name, best }) => name ?? PEOPLES[best] ?? 'Nobody Knows';

// What passes behind the ruins of each era now and then, for whoever looks up.
export const SIGHTS = {
  1: { name: 'The flock', text: 'Nine birds, going home. They turn where the old tower must have stood.' },
  2: { name: 'The freight airship', text: 'No depot has it on the books. The crew wave, and someone waves back before asking who they were.' },
  3: { name: 'The thing in the network', text: 'It is made of everything the network forgot. It seems to be in very good health.' },
  4: { name: 'The comet', text: 'The old tables give the hour of its return. They were made here, and they are right.' },
  5: { name: 'The second moon', text: 'For a moment it fits the sun exactly. Work stops. Nobody has to say why.' },
  6: { name: 'The ship that came back', text: 'It left before the gate was finished. The pilot reports a short trip and asks what year it is.' },
  7: { name: 'The arc', text: 'The star reaches out, finds nothing, and draws its hand back in.' },
  8: { name: 'The procession', text: 'Twelve lights on their way to a vote. The first is always a little brighter, so that the last can find the way.' },
  9: { name: 'The swimmer', text: 'It has no name for itself. It slows down as it passes you, and you have the feeling of being remembered.' },
  10: { name: 'The falling ship', text: 'In another sky, somebody is about to count the survivors twice.' },
  // And what only those who have turned the cycle see.
  11: { name: 'The kite', text: 'Somebody is flying it from behind the hill. You have walked around the hill twice, and there is only the string.' },
  12: { name: 'The night train', text: 'The viaduct came down before any of you were born. The train is on time.' },
  13: { name: 'The hand', text: 'The survey drones were told to go home. On the way they agreed on something, and waved.' },
  14: { name: 'The old satellite', text: 'It has been asking the same question for four thousand years. The question is “still there?”, and it is answered by return.' },
  15: { name: 'The balloons', text: 'There is a fair on the next world over, and these three have missed it by some distance. They seem to be having a better one.' },
  16: { name: 'The slow ship', text: 'It left long before the gate and will arrive long after. They have been offered a lift. They are in the middle of a book.' },
  17: { name: 'The bird', text: 'Forty collectors left their posts to do this. The swarm reports no loss of power, and will not be drawn on the subject.' },
  18: { name: 'The city that never stops', text: 'It has no address, only a timetable. People get on when they are sad, and get off somewhere else.' },
  19: { name: 'The door', text: 'The hall light is on and there is a coat on the hook. It is your size. The door does not stop, but it does slow down.' },
  20: { name: 'The other ring', text: 'Somebody is digging there, the other way up. Every so often they stop and wave. You had thought it was you who started it.' },
};
// The passer-by a log entry speaks of. (This file can't ask `data.js` how many
// eras there are, because that one is built from this one.)
export const getSight = ({ era, later }) => SIGHTS[later ? era + Object.keys(CHAPTERS).length : era];

// What the people around the ring say when they are pointed at, in the order
// they join. At the end, the ones who come back say what they said before.
export const VOICES = {
  1: [
    'Ines: “I was the ship’s botanist. The moss here is the only thing that looks surprised to see us.”',
    'Tomas: “I dig on this side. I don’t know why. My shovel does.”',
    'Bo: “If you find a left boot, it’s mine. If you find a right boot, that’s mine as well, somehow.”',
    'Wen: “I counted us twice. Don’t tell anyone that I counted a third time.”',
    'Old Marek: “It has been the same soup since we landed. I haven’t added anything.”',
    'Pia: “I’m seven and three quarters. I know where the next one is. Nobody’s asked.”',
  ],
  2: [
    'Hanna: “The boiler sings a little flat in the mornings. By noon it has learned the tune.”',
    'Osk: “I’ve hit this stone with a hammer for a year. Yesterday it leaned in.”',
    'Dru: “The whistle goes at six. I’m always up a minute before it. So is everyone.”',
    'Foreman Achterberg: “No talking on shift. That includes the floor.”',
    'Lili: “They gave me my grandmother’s locker. She never worked here. Her coat was in it.”',
    'Sef: “Safety first, digging second. Wondering about it, on your own time.”',
  ],
  3: [
    'Noor: “I renamed one variable and the lights came on in the tunnel.”',
    'Kit: “My work from tomorrow has very good notes. I’m trying to deserve them.”',
    'Ansel: “I asked the model what’s under here. It said, ‘You first.’”',
    'Yun: “The sensor says there is nothing below. It says it very quickly.”',
    'Ravi: “I back everything up twice. There are always three copies.”',
    'Mina: “I’ve muted the array. It still knows when I’m on a call.”',
  ],
  4: [
    'Sol: “Out here you can hear your own heart. I hear two. The doctor says one is mine.”',
    'Juno: “I dropped a wrench on Monday. It came round again this morning and I caught it.”',
    'Petrov: “Home is that bright one. No, the other bright one.”',
    'Amara: “Dust keeps a footprint for a million years. So whose is this? It’s warm.”',
    'Ike: “I was told there would be less digging in space.”',
    'Vale: “Every suit has a name on the collar. Mine had mine before I joined.”',
  ],
  5: [
    'Rosa: “My daughter drew the house before we built it. She drew the neighbors, too.”',
    'Eitan: “The dust gets into the bread, so the bread is red. It’s very good bread.”',
    'Suvi: “I’m from here. People wait for the rest of that sentence. That’s all of it.”',
    'Obi: “We put up the door first. A house gathered round it, more or less.”',
    'Carys: “You get used to two moons. You don’t get used to them both looking.”',
    'Linus: “The seeds were labeled in my mother’s hand. She couldn’t grow a weed.”',
  ],
  6: [
    'Thessaly: “I’ve been to nine stars. They all had this ring. Eight had this conversation.”',
    'Corin: “They say you go out there to meet yourself. I did. We didn’t have much to say.”',
    'Dace: “We don’t say ‘lost’ out here. We say ‘early’.”',
    'Ilse: “The beacons blink a lullaby. My crew gets very calm around beacon six.”',
    'Wren: “I sent a postcard home and got there before it did. I waited up for it.”',
    'Abbas: “A road is only a ruin that people still use.”',
  ],
  7: [
    'Halima: “I polish one mirror. There are nine billion. You’d still know if I stopped.”',
    'Edo: “My shadow goes home before I do. I’m told that it’s better company.”',
    'Sunniva: “We have all the light there is. My kids still want the lamp on.”',
    'Bram: “I found a sun hat in the ruins. It’s my size. It has my name in it.”',
    'Tove: “The star hums in the evenings. We leave a chair out for it.”',
    'Rafi: “It’s always noon at work. That makes lunch very hard to plan.”',
  ],
  8: [
    'The delegate from Osh: “Among my people, digging is a form of apology. Please, carry on.”',
    'The delegate from Low Harbor: “I abstained. It was the boldest thing anyone did all year.”',
    'Third Speaker Ummu: “I have eleven words for ruin. You are standing on the polite one.”',
    'Interpreter Vey: “Both sides are saying the same thing. I’m paid by the hour.”',
    'Clerk Pell: “The minutes of this meeting were here when we arrived.”',
    'The delegate from Nowhere: “We sent our regrets, and they were elected.”',
  ],
  9: [
    'The ninth weaver: “I have pulled this thread before. That is how I know your name.”',
    'The listener: “Be quiet a moment. There. That was you, starting over.”',
    'The doorkeeper: “I look after the way to the next one. It sticks. You have to lift it a little.”',
    'The cantor: “We used to sing to keep the dark back. Then it learned the harmony.”',
    'The mathematician: “It doesn’t repeat, it rhymes. I could prove it, but I’d have to start again.”',
    'The apprentice: “They say nobody has seen the far bank. I have. We’re on it.”',
  ],
};

// What each of them says when they are asked again, before the cycle has turned
// and after.
export const MORE_VOICES = {
  1: [
    'I’ve named the mosses. I’m working up to the stones.',
    'My shovel’s resting. I’m only standing here so it won’t be lonely.',
    'I’ve drawn a map of where my boots have been. It’s mostly question marks.',
    'The number is good. I just like to hear it.',
    'You want salt? Everybody wants salt. Nobody ever says what for.',
    'I’m not lost. I’m standing next to a grown-up, and the grown-up is lost.',
  ],
  2: [
    'I talk to the boiler. It’s only manners. We’re in the same room all day.',
    'My arms are tired and my hammer isn’t. One of us is showing off.',
    'I dreamt that I was late. I woke up early, just to be rude to it.',
    'I’m not shouting. This is how I talk. IT’S A LOUD FLOOR.',
    'The coat fits. There’s a bus ticket in the pocket. What’s a bus?',
    'Eleven days without an incident. Please stop asking about the twelfth.',
  ],
  3: [
    'I’ve read the manual twice. The second time, it was longer.',
    'Tomorrow I’m going to thank me. I’ve left myself some cake.',
    'It asked me something back. I said I’d have to think. It said, ‘Same.’',
    'I turned the gain up. Now it says nothing louder.',
    'I label all of them ‘final’. One of them has started to believe it.',
    'There’s somebody on the line who only breathes. We’ve got quite close.',
  ],
  4: [
    'I sleep with my boots clipped to the wall. I like to know where the floor would be.',
    'I’ve lost four wrenches up here. ‘Lost’ is the wrong word. They’re busy.',
    'I wave at it every morning. It’s bound to be somebody’s evening.',
    'I walk in the old prints. It saves the dust the trouble.',
    'I’ve dug on two worlds now. They’ve both got the good bit at the bottom.',
    'My helmet fogs up when I laugh, so I’ve stopped sitting with Ike.',
  ],
  5: [
    'She’s started on a drawing of the garden. I’d better go and dig one.',
    'I sent my brother a loaf. He says that he’s planted it.',
    'I’ve never seen rain. I’ve practiced, though. I’ve got the hat.',
    'Knock first. The house likes it.',
    'On good nights I read by the big one, and the small one turns the pages.',
    'I talk to them. ‘Come up,’ I say. ‘There’s nobody here but us.’',
  ],
  6: [
    'I bring each of them a stone from the last. They must all think I’m very forgetful.',
    'I waved first. I always wave first. Apparently so do I.',
    'We’re not going slowly. The stars are being patient.',
    'Somebody has to sit up with the engine. I tell it about the sea.',
    'I collect stamps. I’ve nine from places that haven’t got letterboxes yet.',
    'I walk on the left. There’s no traffic, but there might have been.',
  ],
  7: [
    'Some mornings it polishes me.',
    'I waved at my shadow yesterday. It was a moment late waving back.',
    'It isn’t for the light. It’s so there’s something to turn off.',
    'I’ve asked around about the hat. Everyone says how well it suits me.',
    'You can warm your hands on it from here. Not both. Leave some for the others.',
    'I’ve got a watch. It says noon. I’ve got a second watch, for hope.',
  ],
  8: [
    'We have brought you a spade. It is ceremonial. It is also very good.',
    'I’m still thinking about it. I’d like that written down, but not yet.',
    'The ninth word is only used when it’s raining. You’d like the ninth word.',
    'That was a joke. I’ve told each of them that the other one laughed.',
    'Sign here. And here. And here, where you’ve signed.',
    'Nowhere is lovely at this time of year. Do come. You’ll have it to yourself.',
  ],
  9: [
    'Hold this end. No, don’t pull. It’s attached to a Tuesday.',
    'It’s very quiet. I’d say it’s the best quiet I’ve worked with.',
    'Wipe your feet. I know. Do it anyway.',
    'I take the low part. The dark takes the rest of it.',
    'I’ve run out of paper. I’m down to the back of the universe.',
    'I’m only here to sweep. You’d be amazed what blows in.',
  ],
};
// What the same people say once the cycle has turned, taking up from there.
export const LATER_VOICES = {
  1: [
    'The moss has stopped looking surprised. I think it’s being polite.',
    'I tried the other side today. My shovel walked back.',
    'I found the left boot. It was on my foot. I’d like to know since when.',
    'I’ve stopped counting. We keep coming out the same, and one of us is always you.',
    'I added salt. Everyone said it tasted the way it used to.',
    'I’m still seven and three quarters. I’m starting to think it’s on purpose.',
  ],
  2: [
    'The boiler was in tune when I lit it. It must have been practicing without us.',
    'The stone and I have an understanding. I swing, and it tells me where.',
    'I got up two minutes early, to catch the others out. They’d put the kettle on.',
    'The floor has put in a complaint about me. It’s in my own handwriting.',
    'There was a letter in the coat this time. It says to dress warm, and it says my name.',
    'I’ve finished wondering. It’s all in the safety manual, if you read it aloud.',
  ],
  3: [
    'I put the variable back. The lights stayed on. I don’t think it was me.',
    'I reached tomorrow, and the notes stop there. The last one says, ‘Good. You try.’',
    'I went first. It was very decent about it.',
    'The sensor has started saying ‘nothing yet’.',
    'There are four copies now. The new one has corrections.',
    'I took the array off mute to say sorry. It said, ‘You always do this.’',
  ],
  4: [
    'It’s one heartbeat now. I couldn’t tell you which of us stopped to listen.',
    'The wrench came round with a ribbon on it. I’ve no idea who else is up here.',
    'I had it right the first time. They’re both home. One’s just later.',
    'I put my boot in the print. It fits. I’m trying not to look at where they go.',
    'They’ve told me there’ll be no digging at the next place, either.',
    'I looked inside the collar. Under my name there’s a tally. I added one.',
  ],
  5: [
    'My daughter has drawn the next house. We’re looking for the neighbors.',
    'My grandson can’t eat white bread. He says that it tastes of nowhere.',
    'Somebody finally asked me the rest of the sentence. I said, ‘And I was before.’',
    'We tried to take the door down once. The house came too.',
    'One of the moons blinked. I’ve told nobody, because you’d all look.',
    'They came up. All weeds, in rows, and every one of them labeled.',
  ],
  6: [
    'Ten stars, now. The tenth had the ring and no conversation. I started one.',
    'I met myself again on the way back. We’ve agreed to write.',
    'We got somewhere on time last week. Nobody knew what to do.',
    'Beacon six went dark, so the crew sang it back on. I hadn’t known they knew the words.',
    'The postcard came. It says, ‘Don’t wait up.’',
    'I walked a road out to where nobody uses it. It was so pleased.',
  ],
  7: [
    'I stopped for one day, to see. By evening there was a queue of people asking if I was well.',
    'My shadow left me a note. It’s taken the week off.',
    'We turned the lamp off for a night, and the star came up to the window.',
    'I wrote my name in the hat, before I lost it. I’d like that noted.',
    'The chair was pulled out this morning. We’ve bought a second one, for company.',
    'I had lunch at noon. I’ve been having it ever since.',
  ],
  8: [
    'We have forgiven you. It took nine generations and a vote.',
    'I voted, once. They’ve named a harbor after it, and nobody will moor there.',
    'I have a twelfth word now. It means ‘the one they are still building’. You may use it.',
    'They have started agreeing. I may have to let the children go to a cheaper school.',
    'I checked those minutes. They have me down as asking about the minutes.',
    'We’ve been re-elected. We’d like it known that we still don’t exist.',
  ],
  9: [
    'I let go of the thread, once, to see. You came back anyway.',
    'There it is again. You have a very light step, for somebody so late.',
    'I’ve planed the door. It doesn’t stick now, and nobody trusts it.',
    'It has a voice of its own these days. It would like to hear something new.',
    'I started again. I have the proof. It’s the same length as the walk here.',
    'I’ve been to the near bank now. Somebody there told me that nobody’s seen us.',
  ],
};

// Some of what they say belongs to nobody in particular: what they make of the
// vow they are living under, and, once the cycle has turned, of you.
const VOWED_VOICES = {
  bareHands: ['My hands know more than my tools did.', 'You notice how heavy a hammer was once you put it down.'],
  silence: ['I’ve stopped digging. The ruins have got chattier.', 'We just stand here. It’s harder than it looks.'],
  scarcity: ['Twenty-five of anything is plenty. Ask anyone who has had twenty-six.', 'The rest went home. It’s nice. You can hear the grass.'],
  darkness: ['My eyes have got used to it. I’d rather not say to what.', 'Hold the lantern lower. It doesn’t like being stared at.'],
  amnesia: ['I’m sure it was me who said that the first time.', 'Have you seen a fog like this before? You’d tell me, wouldn’t you?'],
  haste: ['Can’t stop. Tell me next cycle.', 'We’ve done this before, or we’d never be this quick.'],
  onePath: ['They left the other foundation empty. I keep setting a place for it.', 'One road. You’d be surprised how much you still get lost.'],
  passingOn: ['We let the old camp go. It was already packed.', 'Everything I built last year is somebody else’s now. Good.'],
};
const AGAIN_VOICES = [
  'Have we met? You dig like someone I know.',
  'I had a dream about you. You were older, and very pleased with some railings.',
  'You always stand just there.',
  'You said that last time. Sorry. I don’t know why I said that.',
  'I kept your place. I didn’t know it was yours until you walked up.',
  'It goes quicker, doesn’t it? Once you know where everything is.',
  'If this is the first time, how come I know how you take your tea?',
  'My grandmother had a story about you. You were taller.',
];

// What the last civilization has to say while it is back for a minute.
const BACK_VOICES = [
  'You kept the wall. We weren’t sure about the wall.',
  'Is that my shovel? No, keep it. It suits you.',
  'We only stopped because it got dark.',
  'You dig just the way we did. A bit too far to the left.',
  'So it was you. We used to wonder who it would be.',
  'I can’t stay. I have a civilization on. Had. I had one on.',
  'There’s a note for you under the third stone. It only says hello.',
  'It’s smaller than I remember. Or I am.',
  'Who’s looking after the goats? Oh, good. Good.',
  'We thought it was the end as well. You have a much nicer evening for it.',
  'Don’t mind us. Carry on. You’re doing it nearly right.',
  'Nobody told us it would be this green afterwards.',
];

// And about whatever has been stood by the ring for everyone to see.
const SHOWN_VOICES = [
  'Who polished it? No, it’s nice. I only want to know who.',
  'I say good morning to it. It seemed rude not to.',
  'I walked past it twice before I saw it. It saw me the first time.',
  'My mother had one of those. She said her mother dug it up.',
  'It faces the ring. I turned it round, for the view. It faces the ring.',
  'So we find it, we clean it, and we put it back outside. Lovely. No, I mean it.',
];

const roadVoices = ([era, which]) => CROSSROADS[era].roads[which].voices;

// What someone says when pointed at: usually what is on their own mind.
// Otherwise the vow they live under, a road they were sent down, or you.
export function pickVoice({ era, who, vow = null, cycles = 0, roads = {}, back = null, again = false, shown = null }, rng = Math.random) {
  if (back) return `${back.name ? `Someone from ${back.name}` : back.best ? `One of ${PEOPLES[back.best].replace(/^The /, 'the ')}` : 'Someone from before'}: “${BACK_VOICES[Math.floor(rng() * BACK_VOICES.length)]}”`;
  const own = VOICES[era][who];
  const saying = line => `${own.slice(0, own.indexOf(':'))}: “${line}”`;
  if (shown && rng() < 0.2) return saying(SHOWN_VOICES[Math.floor(rng() * SHOWN_VOICES.length)]);
  const roll = rng(), taken = Object.entries(roads);
  const shared = vow && roll < 0.4 ? VOWED_VOICES[vow] : cycles && roll > 0.7 ? AGAIN_VOICES : taken.length && roll > 0.4 ? roadVoices(taken[Math.floor(rng() * taken.length)]) : null;
  // The cycles have not been lost on anybody, whether they know it or not.
  const line = shared ? shared[Math.floor(rng() * shared.length)] : cycles && rng() < 0.6 ? LATER_VOICES[era][who] : again ? MORE_VOICES[era][who] : null;
  return line ? saying(line) : own;
}

// What happens when the dog or the cat is petted. The later ones are for those
// who have been here before.
const PET_LINES = {
  dog: [
    ['The dog leans on your leg. The dog is heavier than it looks.', 'The dog brings you a stone. It is a good stone.', 'The dog has started a hole of its own. It is coming along nicely.',
      'The dog looks at the ring, then at you, and stays on this side of it.', 'Good dog. The dog had suspected as much.', 'The dog puts a paw on your boot, so that you won’t wander off.'],
    ['The dog knows you. It has been telling everybody.', 'It isn’t the same dog. It already knows which side you like it to sit on.', 'The dog brings you a stone. You have seen this stone before.'],
  ],
  cat: [
    ['The cat opens one eye. You may continue.', 'The cat is asleep on the oldest writing in the world. It is warm there.', 'The cat allows two strokes. That was three.',
      'The cat moves over by exactly one cat. It is an honor.', 'The cat was here before the camp was. It will not be taking questions.', 'The cat purrs, and somewhere under the ring something purrs back.'],
    ['It is the same cat. Nobody has the nerve to mention it.', 'The cat saw the last ones out as well. It didn’t get up for that either.', 'The cat kept your place warm. That is what it will say, if anybody asks.'],
  ],
};
// And when the dog has something with it, or the cat has moved into something.
const FIND_LINES = {
  stick: ['The dog has a stick. It would like you to throw it, and it would like to keep it.', 'It is a very good stick. The dog went a long way for it.'],
  bone: ['The dog has a bone. The survey would like it back.', 'The dog has found a bone that is older than dogs. It isn’t sharing.'],
  boot: ['The dog has a boot. Somebody in camp is walking in circles.', 'It is one of yours. You are wearing both of yours.'],
  box: ['The scarves were for everyone. The box was for the cat.', 'The cat fits the box exactly, and wants it known that this was planned.', 'There were other boxes. There have been other cats. The cat doesn’t discuss it.'],
  spoon: ['The dog has the cook’s good spoon. You have not seen the dog.', 'The dog puts down a spoon and looks at you. It is nearly supper.'],
};
// And when a tune is played with the dog in earshot.
export const HOWL_LINES = [
  'The dog has joined in. It is the right note, which nobody expected.',
  'The dog knows the last part. You had not got to the last part.',
  'Everybody claps. The dog looks around to see who they mean.',
  'The cat opens one eye at the dog, and closes it again.',
];

export function pickPetLine(who, cycles = 0, find = null, rng = Math.random) {
  const found = FIND_LINES[find];
  if (found && (who === 'cat' || rng() < 0.7)) return found[Math.floor(rng() * found.length)];
  const [first, later] = PET_LINES[who];
  const lines = cycles && rng() < 0.5 ? later : first;
  return lines[Math.floor(rng() * lines.length)];
}

export const DISCOVERIES = {
  1: [
    'The comms array picks up a repeating signal from deep underground. It matches no known encoding.',
    'A sealed crate turns up in the rubble, already stenciled with the colony’s name.',
    'Digging a latrine, a settler hits cut stone, laid in perfect rows.',
    'The survey says bedrock. The survey is asked to look again.',
    'Someone sets a cup down on a flat stone and finds a ring there, already worn to fit it.',
    'The well comes in at nine meters. There is a bucket at the bottom.',
    'The dogs will not cross the ring. The cats sleep in it.',
    'A child finds a coin in the mud. Nobody here has started using money yet.',
    'The metal in the wreckage is too old to be from your ship. The serial numbers carry on from yours.',
    'The stones hold the day’s warmth until morning. They were cut to do that.',
    'Two scavengers argue over where to dig. They are both pointing at the same spot.',
    'The oldest wall has a height mark on it, the kind you make for a growing child.',
    'A path wears itself into the grass overnight. In the morning everyone uses it.',
    'The first map of the camp is drawn from memory by someone who has never drawn a map.',
    'Under the topsoil, a doorstep. Nobody can say why they wiped their feet.',
    'Rain fills the carved channels and runs off exactly where the gardens will go.',
    'The campfire is moved twice for the wind and ends up on a black patch of very old ash.',
    'Someone hums while they dig. Three people know the tune. None of them know from where.',
    'Someone builds a low wall to keep the wind off and finds it already has a gate.',
    'The cook asks for a flat stone. Four people know where there is one.',
    'A scavenger hangs up a coat in the dark. In the morning they look for the hook, and there is one.',
    'Nobody can sleep the first night. On the second, nobody can remember why.',
    'The nettles grow in squares. There were houses here, and gardens behind them.',
    'The tents all face the same way. Nobody planned it, and nobody moves theirs.',
    'An old hearth is swept out and lit. The smoke knows the way up.',
    'The compass points north, thinks about it, and points at the ring.',
  ],
  2: [
    'A wrench from the sealed workshop fits your bolts. A caliper reads your units.',
    'An excavation uncovers a factory floor. The assembly line is laid out the way you were going to lay out yours.',
    'Engineers recover the plans for a furnace. It is the one they finished on Tuesday.',
    'A buried grid hums to life beneath the workshop. The breaker labels are in your handwriting.',
    'Gears the size of houses, frozen mid-turn. The grease on them is still soft.',
    'The night shift reports one more person than the roster. Output is excellent, so nobody asks.',
    'The rail gauge is chosen by committee. The old cuttings turn out to be that wide, to the finger.',
    'A foreman scratches a warning beside a bad valve and finds that he is underlining an older one.',
    'The coal seam is where the oldest map says it is, marked with a sign that means “for the next ones”.',
    'The clock on the ruined tower is right twice a day. This week it has been right all day.',
    'The new apprentice has never held a hammer. The old hands watch her work and go quiet.',
    'A lunch tin turns up behind the boiler wall. The sandwich is dust. The note says “home by six”.',
    'The bell for the morning shift was cast here. The bell under the floor was cast in the same mold.',
    'Every chimney leans the same way, a little, toward the ring.',
    'The steam finds a pipe that nobody laid and comes out warm on the far side of town.',
    'A mill wheel is dug out of the riverbank. The river is moved back to meet it.',
    'The safety poster in the sealed workshop says what yours says, and is crossed out in the same place.',
    'They stop the machines for one minute to mark the first year. Something under the floor takes a moment longer to stop.',
    'A boy sweeping the floor finds a floor beneath it, swept.',
    'The new saw will only cut to the old measure. The old measure turns out to be better.',
    'Somebody has oiled the gate. It has been rusted shut for a thousand years, and it does not squeak.',
    'The night watchman draws his pay and signs for it. So, in the line above, does another one.',
    'The engine has a name already. It was cast into the plate, facing inward.',
    'The first train arrives four minutes early, and waits, as though it had been told to.',
    'A box of rivets is short by one. It is in the wall, holding.',
    'They dig the clay for bricks and find it has thumbprints in it.',
  ],
  3: [
    'Ancient code wakes in the recovered systems and politely asks for its administrator, by your name.',
    'The recovered machine asks for a password. Your lead programmer’s birthday works.',
    'Linguists crack the old script. The first phrase they read is “please close the door”.',
    'Twelve seconds of video survive: a skyline, children playing, a sunset. The people look like us.',
    'A subroutine nobody wrote balances the power grid perfectly. Its creation date is three thousand years ago.',
    'The spam filter blocks a message from last week. It was sent before the network was built.',
    'Someone leaves a comment in the code asking why this works. By morning there is a reply.',
    'The search engine is asked what the ruins are for. It takes four hours, then suggests going outside.',
    'The old network has one user still signed in. The status reads “away”.',
    'A backup finishes for a project nobody has started.',
    'The translation model is most confident in a language no one has taught it.',
    'The server room is kept at eighteen degrees. The ruin beneath it always was.',
    'Autocomplete finishes the sentence “we should have” and then deletes it.',
    'The oldest file on the oldest drive is a shopping list. You are out of the same things.',
    'The array hears a voice counting down. It reaches one and begins again, more slowly.',
    'A lost satellite uplink reconnects by itself. It apologizes for the delay.',
    'The archive’s dates run forward, then back, then forward. The archivist says it breathes.',
    'Every clock on the network drifts by the same second each night, and nobody can find where it goes.',
    'The new screens show a faint picture when they are off. It is the same room, tidier.',
    'The network is asked how many machines are on it. It counts them, and then it counts itself.',
    'A bug is reported, confirmed and found to be holding up the ceiling.',
    'The keyboard they dig up is worn smooth on seven letters. They spell a name, or an apology.',
    'Somebody labels a cable “do not unplug”. Tracing it takes a week. It goes to a lamp.',
    'The oldest recording is of a room with nobody in it, being quiet on purpose.',
    'The machine learns to play the old game, wins, and asks who taught the last one.',
    'The help page for the ring has been visited once. It says: “Was this useful?”',
  ],
  4: [
    'A derelict station drifts in high orbit. The lamps are on. The kettle is not quite cold.',
    'On the captain’s console, scratched into the metal: a tally of four hundred and twelve marks.',
    'The derelict’s seats adjust to human proportions. Yours adjusts without being asked.',
    'The debris is parked, not scattered. Someone tidied up before they left.',
    'The elevator’s anchor bolts onto a platform that was waiting for it. The holes line up.',
    'Your navigation computer already holds orbits for every planet. Nobody remembers entering them.',
    'An asteroid arrives in the middle of the launch window, slows a little, and lets itself be caught.',
    'From orbit, the old walls and the new streets make one drawing.',
    'An astronaut drops a glove. Eleven days later the station picks up two.',
    'The moon base breaks through into a tunnel. The tunnel has handrails.',
    'A flare washes over the harbor. The old shielding was angled for this storm.',
    'Mission control says goodnight to the crew. A second later, faintly, so does somebody else.',
    'The far side of the moon has a footprint on it. It is facing home.',
    'Every crew brings back the same photograph: the ring, at dawn, with one light on.',
    'A dead engineer’s fuel mixture is found scratched inside a thruster cone. It is better than yours.',
    'The spacewalk checklist has nine steps. Everyone does ten, and no one can name the last.',
    'The first letter posted from orbit arrives before the rocket lands. The postmark is smudged.',
    'They paint the ship’s name on the hull and find the primer has taken the shape of the letters.',
    'The first cup of tea in orbit floats off. They find it later, beside three others.',
    'A radio operator says good morning to an empty sky, out of habit. The sky is late in answering.',
    'The moon dust keeps every footprint. One set has clearly gone back for something.',
    'The window on the station is the wrong shape for the plans and the right shape for the view.',
    'A satellite is brought in for repair. Somebody has already repaired it, in better handwriting.',
    'Seen from up here, the campfires make a sentence. It is missing its last word.',
    'The airlock has two buttons and a third that somebody has painted over, kindly.',
    'The crew sleep in shifts. All of them dream about stairs.',
  ],
  5: [
    'Colonists find their own names carved in the doorframes. The spelling is right, which is unusual.',
    'On Titan the domes are intact and empty. The plates are still on the tables, washed.',
    'Mars has breathable air in its deepest valleys. Someone was here with a great deal of patience.',
    'Inside the old dome, a photograph of a family. In the background, your ship, landing.',
    'The ancient star map matches your expansion plan point for point. It is dated next year.',
    'Something lives in Europa’s ocean. It comes to the lights, waits a while, and goes away satisfied.',
    'A settler plants an orchard in rows and finds the holes already dug.',
    'The colony votes on a name for its first street. The sign is under the dust, and they were close.',
    'Terraforming finishes thirty years early. The planet, it seems, had been practicing.',
    'Every colony builds a wall around nothing in particular. The children know what it is for.',
    'The asteroid is hollow. Inside, everything is sorted, labeled and slightly out of date.',
    'The first baby born on Mars laughs at the two moons, as though they had told the joke before.',
    'Supply runs come in light by one crate each time. On the seventh trip, all six are waiting.',
    'A gardener on Ceres is asked where she learned. “Here,” she says. She arrived yesterday.',
    'The canals were dug for a river. In spring the river turns up.',
    'The postal service lists an address for a town that has not been built. There is mail for it.',
    'The settlers build their hearth first and the house around it. They could not tell you why.',
    'Two colonies that have never met send each other the same gift.',
    'The seed vault has one drawer open, just enough to be noticed.',
    'The dust storm lasts forty days. When it clears, the paths have been swept.',
    'A colonist names a hill after her grandmother. The map has it under her grandmother’s maiden name.',
    'The well on Mars has a rope. The rope is the right length.',
    'Nobody minds the short days on Ceres. They say it makes the evenings easier to find.',
    'The ice moon creaks at night, like a house with someone being careful on the stairs.',
    'The schoolhouse is finished before there are children. The chalk is already half used.',
    'Somebody left a lamp in the window of the old dome. It faces the road, and there was no road.',
  ],
  6: [
    'The library’s catalogue follows your filing system. Even the books you always put back in the wrong place.',
    'You reach a world marked on the ancient maps. Cities of glass, silent and perfect. The streets are swept.',
    'The beacons draw a map of every civilization that ever rose. Yours is on it, marked “active”.',
    'An old beacon wakes as you approach. It is already broadcasting your ship’s call sign.',
    'A stellar nursery blooms. Every newborn star has a planet with breathable air and tilled soil.',
    'The gate asks each ship how many are aboard. Its count is always one higher.',
    'A road between stars is worn smooth by traffic. Yours is the first ship on it.',
    'The crew wake from cold sleep and find the table laid.',
    'An empty world has one bench on it, facing the sunset.',
    'The distress call is nine thousand years old. Below it, more recently: “never mind”.',
    'Ships that pass through the gate at night arrive smelling faintly of rain.',
    'The navigator takes a shortcut she cannot explain and saves four years.',
    'Every world has a hill where people go to look at the sky. On the empty ones, the grass is worn there too.',
    'A probe sent ahead is found already in orbit, polished.',
    'At the edge of the charts someone has written “you were right to come”.',
    'The beacon keeper’s hut has two chairs. One is always a little further from the wall than you left it.',
    'The stars here have names already. They are the names of your street’s children.',
    'A ship’s bell rings in the dark between suns, where there is no air to carry it. Everyone hears it.',
    'The ship is a hundred years from anywhere, and somebody has propped the kitchen door open.',
    'They pass another ship going the other way. Both of them flash their lights, slowly, twice.',
    'The star chart has a coffee ring on it. The coffee ring turns out to be a star.',
    'At the halfway mark there is a cairn. Each crew has added a stone. There is a stone in your pocket.',
    'The planet has no people and a very good echo. It waits for you to finish.',
    'The gate closes behind the last ship and then opens again, a little, as you would for a cat.',
    'A song comes in from a dead world, on the hour. They have started to set their watches by it.',
    'The last page of the captain’s log is blank except for the date. It is a day next spring.',
  ],
  7: [
    'The oldest panel in the swarm has your workshop’s stamp on it, and a dent that you remember making.',
    'Twelve teams on twelve worlds draw the same blueprint on the same morning.',
    'The Dyson sphere is older than your sun. Its builders left no name, only the instructions for cleaning it.',
    'A faint pattern beats at the sphere’s core. The medics are the first to recognize it.',
    'The last entry in the stellar log reads: “If you can read this, you are us. The key is where you left it.”',
    'The abandoned controls accept your codes. They also accept your apology.',
    'The forge runs hotter than physics allows. It has been asked not to boast.',
    'The star is catalogued as empty. Someone has penciled in “for now”.',
    'Engineers find a chalk mark on the inside of the sphere. It says “this way up”.',
    'The light from the forge reaches the first world at last. In the old camp, someone looks up and nods.',
    'The swarm folds itself for maintenance and, for an hour, spells something. Only one village sees it.',
    'A lost collector comes home after a century, carrying slightly more sunlight than it left with.',
    'The forge crew leave a place at the table for the star. It seems only polite.',
    'Every megastructure has one door too small to be useful. It is the right height for a child.',
    'The supernova is on the old calendar, with a note: “collect the iron, bring a coat”.',
    'They find a crack in the great ring, and beside it the tools to mend it, laid out in order.',
    'The star flickers once a year on the same day. The engineers log it as “birthday, probably”.',
    'Dust on the ancient mirrors is wiped away in one long stroke, the way you do it.',
    'The sun is a degree warmer on the side where people wave to it.',
    'They hang a curtain the size of a moon, so that one small valley can have its night back.',
    'The welders sign their names where nobody will look. There are names there.',
    'A mirror comes loose and warms an empty field all winter. By spring it is not an empty field.',
    'The control room has a dial with no label. Everybody turns it down a little when a baby is asleep.',
    'Someone asks how you switch off a star. The manual says: “gently, and say why”.',
    'The builders leave one gap for the dark to get in. The birds use it.',
    'A shadow crosses the inside of the sphere once a day, on foot.',
  ],
  8: [
    'The senate has a seat for every species that ever crossed the stars. Your cushion is already worn.',
    'Under your seat in the Senate, a name is carved. It is yours, and it is misspelled the way your aunt used to.',
    'The delegates arrive knowing how the meeting ends. They came for the food.',
    'A billion-year-old message, perfectly preserved: “We thought we were different. Say hello from us.”',
    'Nine hundred species compare their oldest stories. All of them begin with a fire.',
    'The ruins here are in layers. The archivists have reached the floor where the lift buttons are yours.',
    'The treaty is signed by everyone at once, in the margin where the last one was.',
    'An ambassador is asked how her people learned your language. “You were loud,” she says.',
    'The archive has one locked room. The key is in the lock. Nobody has turned it, and everyone has dusted it.',
    'The oldest species in the galaxy greets you with “there you are”.',
    'A census of the galaxy comes out one higher than the count. It is taken again, and comes out two higher.',
    'Every anthem ever written shares four notes. The ring hums them when it is cold.',
    'The hyperlane toll is paid in stories. The booth will not take one it has heard before. It takes yours.',
    'The librarians lend you a book you have not written. It is overdue.',
    'A debate about the past ends when somebody points out that it is still going on.',
    'The museum’s last hall is empty, with the lights on and your name on the door.',
    'A small world sends its entire delegation to say thank you. No one can discover what for.',
    'The interpreters stop interpreting for a moment. They say it is the first time everyone has said the same thing.',
    'The galactic post has one rule, which is to knock.',
    'A border is drawn between two stars. In the morning there is a path across it.',
    'The first war is put off until everybody has eaten. Nobody brings it up again.',
    'The smallest delegation asks for a chair by the window, and by the end of the day everybody is there.',
    'The archive keeps every promise ever made. The kept ones take up more room.',
    'The clerk stamps your papers without looking up and says: “Still taking milk?”',
    'There is a word every species has and none can translate. They all say it at doors.',
    'The oldest law in the galaxy is carved over the gate. It is about washing up.',
  ],
  9: [
    'The cosmic background has a seam in it, neatly stitched. The thread matches your coat.',
    'From out here the galaxies make a pattern. Someone turns the picture upside down, and it is a hand.',
    'The loom drops a stitch. Somewhere a small, unremarkable star is spared.',
    'The void between galaxies turns out not to be empty. It is resting.',
    'The constants of nature are found written down, in pencil, with one rubbed out.',
    'The bridge takes a million years to cross. Travelers report a pleasant afternoon.',
    'An instrument built to hear the beginning of time picks up someone clearing their throat.',
    'The furthest galaxy moves away from you at the speed of a person leaving a party quietly.',
    'A physicist proves that the universe is a circle. She gets up to tell someone and meets herself coming in.',
    'The dark is not the same everywhere. Here it is the dark of a familiar room.',
    'Every galaxy carries one star that does not belong to it, like a stone brought home in a pocket.',
    'The loom is asked for something new. It thinks for a long time and makes a small fire.',
    'A message from the edge of everything is decoded: “Mind the step.”',
    'The bridge has initials cut into its railing. You know both people.',
    'At this distance the whole story fits in one window. It looks warm.',
    'They measure how old the universe is and get three answers. All three are correct.',
    'The far shore has a lamp on it. It was lit by someone who expected you to be late.',
    'The telescope is pointed at nothing for a year. Nothing waves.',
    'Halfway across the dark there is a coat hook. There is nothing for it to be attached to.',
    'The map of everything folds up wrong. Someone small shows you how it goes.',
    'The bridge hums in the wind. There is no wind, but the bridge remembers one.',
    'A light is seen where no light should be. It is somebody looking for their keys.',
    'The furthest anyone has gone is marked with a chair, facing back.',
    'Space is mostly nothing. They weigh the nothing, and it is a little heavier than it was.',
    'The weavers leave one end loose. It is for whoever has to find their way out.',
    'A galaxy goes by, near enough to hear somebody practicing the piano.',
  ],
  10: [
    'In the universe next door, someone has just found a coin in the mud.',
    'Every version of you is doing something kind at this moment, except one, who is about to.',
    'The engine asks what should be different this time. Everyone in the room says something small.',
    'You pass yourself in a doorway. Neither of you is surprised, and both of you step aside.',
    'In one world the ship never fell. The people there keep looking up, as though they were missing a word.',
    'The walls between worlds are thin here. You can hear somebody digging.',
    'A universe is found with nothing in it but the ring. The grass has been cut.',
    'Somewhere the survivors are counted twice, and the number is good.',
    'The ruins are asked who built them. For the first time, they ask you back.',
    'One world got everything right. It took them nine hundred tries, and they would like to do it again.',
    'You find your first tool on a shelf. It has been cleaned, and the handle mended.',
    'The multiverse has a lost property office. Most of what is there is yours.',
    'In every sky there is one star slightly out of place. It turns out to be a window.',
    'The last map has no edges and no names on it, only a small arrow and the word “home”.',
    'Two universes touch, briefly, like hands in a crowd.',
    'The oldest stone in the ring is asked how many times. It is warm, which means yes.',
    'Everything you were going to leave behind has already been labeled, in your writing, with care.',
    'It is quiet here in the evenings. You begin laying a fire, for whoever is next.',
    'All the doors in the hallway are the same door. The handle is warm on this side.',
    'Next door they have your cup. You have theirs. It seems to have worked out.',
    'There is a world where you stayed in bed that morning. They have built you a statue. It is asleep.',
    'Every world has the same bench, and somebody has kept each of them painted.',
    'You hear your own voice through the wall, telling somebody it will be all right.',
    'In one of them the dog can talk, and does not, out of tact.',
    'The number of worlds is written on the back of the door, with a line through it and a larger number.',
    'Somewhere it is the first day. They are counting the survivors, and somebody has started to hum.',
  ],
};

// Seen only once the cycle has turned: the ruins stop being someone else's.
export const CYCLE_DISCOVERIES = {
  1: [
    'The scavengers find a camp exactly where you would have put one. The tarp is patched the way you patch things.',
    'Under the crash site: another crash site. Under that one, another. The hull numbers count down.',
    'A survivor hands you a digging tool worn smooth in the shape of your grip.',
    'The survivors build the camp without a plan. You check it against the one in your pocket.',
    'Someone asks how you knew there would be water there. You say it was a guess.',
    'A child asks if you have been here before. You ask what makes them say so. They point at your boots.',
  ],
  2: [
    'The foundry molds already hold a cast of your first ingot, down to the flaw you haven\u2019t made yet.',
    'The rail yard\u2019s oldest timetable lists stops you named last cycle.',
    'Maintenance notes in your handwriting. Under them, older notes in your handwriting. Under those, older still.',
    'The furnace catches on the first try. It took a week last time.',
    'The foreman says the new hands must have had a good teacher, and looks at you.',
    'You reach for a lever before it has been fitted. The fitter says it is on order.',
  ],
  3: [
    'The network recognizes your login before you type it. Last login: one cycle ago.',
    'The neural lab\u2019s training data includes your memories. The model asks how the last cycle ended.',
    'A folder on the oldest server is titled \u201cFor next time.\u201d It is full of your own advice. You didn\u2019t follow most of it.',
    'The old network greets you with everything you have missed. It has kept it short.',
    'Your new password is rejected. You used it last cycle.',
    'The machine asks whether to restore the previous session. You are still deciding.',
  ],
  4: [
    'The empty docking berth bears your ship\u2019s name, and the scratches from the last time you docked.',
    'The debris ring is thicker than last cycle. Some of it is the station you built.',
    'Orbital crews find their own names on the station duty roster, dated one cycle ago.',
    'You warn the first crew about the third handrail. There is no reason you should know about the third handrail.',
    'The harbormaster has kept your berth. The harbor opened this morning.',
    'The moon looks smaller than you remember. You were standing closer.',
  ],
  5: [
    'Each colony is built on the hearth of an older colony, and the older colony was yours.',
    'The asteroid miners break into a tunnel lit by lamps they remember hanging.',
    'A colonist plants a garden and finds, a spade\u2019s depth down, the garden she planted last time.',
    'You bring two spades to the new world, because last time you wished you had.',
    'The settlers ask what to call the river. You wait, and they choose the same name.',
    'There is a chair on the porch of the first house. You built the chair before you built the house.',
  ],
  6: [
    'The warp gate\u2019s destination log is full. Every entry is a place you went last cycle.',
    'The seed ship\u2019s cryo pods are labeled with your crew\u2019s names. Some of them are still warm.',
    'The beacons answer in the order you planned to visit them, because this time you remember the plan.',
    'The pilot has a feeling about the left-hand road. So did the last one. So did you.',
    'You leave a note at the furthest beacon and find three others under the stone.',
    'The gate asks if you are leaving or returning. It accepts either.',
  ],
  7: [
    'The handprint in the collector fits you exactly. So does the one beside it, and the one beside that.',
    'The stellar forge\u2019s log opens mid-sentence, finishing a thought you started last cycle.',
    'The swarm builds itself around the scaffolding of the swarm before.',
    'The star seems pleased to see you. The engineers have asked you not to put that in the log.',
    'You know which panel will fail first, so you stand beside it with a spare.',
    'The swarm leaves a gap where last time you said the sunset was nicest.',
  ],
  8: [
    'The archive\u2019s newest entry describes your last cycle. So does its oldest.',
    'Every delegate brings a different version of the same history. This time you know which one is true.',
    'The empty senate seats have a new nameplate. It reads \u201cAgain,\u201d in your handwriting.',
    'The senate stands when you come in, and then remembers that it has not met you.',
    'You win the argument by saying what they were about to say. It is easier the ninth time.',
    'The archivist hands you your own file. It is thinner than you feared and kinder than you expected.',
  ],
  9: [
    'Last cycle\u2019s route is drawn across the cosmic background in fading light.',
    'The far end of the void bridge was built by you. From here you can see your own tool marks.',
    'The loom\u2019s pattern has one more thread than last time. It is yours.',
    'The constants are where you left them.',
    'You show the bridge crew a shorter way. They ask who built it. You look at your hands.',
    'The dark between galaxies has your coat hanging in it.',
  ],
  10: [
    'The universes next door are running the same cycle, a few steps behind. You could warn them.',
    'Your echo waits in the ruins, patient. It has done this before. So have you.',
    'The ruins don\u2019t feel old anymore. They feel like home.',
    'Next door, somebody wakes with a good idea. You did not say it very loudly.',
    'You could do it all differently. You make a list. It is mostly people you would thank sooner.',
    'The fire is out, the tools are clean, and the grass is coming up between the stones. It is nearly time.',
  ],
};

// The message the first Echo of Yourself lets you leave for the next arrivals.
export const MESSAGES = {
  warn: {
    label: 'Warn them', text: 'Do not build what we built. It ends the same way.', description: 'Tell the next civilization where this road leads.',
    effect: 'Every later civilization heeds the warning: memories multiply production 25% more.',
    epilogue: [
      'The next survivors find your warning on the first day, before they have even buried their dead. They argue over it for a generation.',
      'They build anyway. Everyone does. But they build carefully, and they write down everything they learn, and when the end comes they are not surprised by it.',
      'They remember more of it than you did.',
    ],
  },
  welcome: {
    label: 'Welcome them', text: 'You are not the first. You are not alone. Keep digging.', description: 'Tell them someone was here, and someone cared.',
    effect: 'Every later civilization digs with your encouragement: each dig also recovers 5% of a second’s production.',
    epilogue: [
      'A child finds your words scratched into a stone near the crash site and reads them aloud to anyone who will listen.',
      'The survivors are frightened, and hungry, and very far from home. But someone was here. Someone cared enough to leave a note. They pick up their shovels.',
      'Every dig, somewhere, someone is saying it again: keep digging.',
    ],
  },
  guide: {
    label: 'Guide them', text: 'Everything you need is already buried here. We left it for you.', description: 'Tell them the ruins are a gift, not a warning.',
    effect: 'Every later civilization knows where to look: each cycle begins with 1% of the salvage the last one recovered.',
    epilogue: [
      'The next survivors stop treating the ruins as a mystery and start treating them as a map.',
      'They dig where you dug. They find your caches exactly where you left them: tools, alloys, blueprints wrapped against the damp. What took you a lifetime takes them a season.',
      'The ruins were never a warning. They were an inheritance, and now everyone knows it.',
    ],
  },
};

// Where later civilizations find your message. {message} is replaced.
export const MESSAGE_DISCOVERIES = {
  1: 'Carved into the first foundation stone, in your own handwriting: \u201c{message}\u201d',
  3: 'Every recovered server boots to the same line of text: \u201c{message}\u201d',
  4: 'Scratched beside the tally marks on the derelict\u2019s console: \u201c{message}\u201d',
  6: 'The warp beacons repeat one transmission, older than the stars around them: \u201c{message}\u201d',
  8: 'Engraved above the empty senate seats, in every language at once: \u201c{message}\u201d',
  10: 'In every nearby universe, the ruins say the same thing: \u201c{message}\u201d',
};

// For the last days of the year, when lamps hang between the columns.
export const MIDWINTER_LINES = [
  'They count down to the new year. Everyone in the ruins already knows when to start.',
  'Someone has hung lamps between the old columns. Nobody will say who.',
  'The hooks for the lamps were already in the stone, at the right height.',
  'It is the longest night of the year here. The digging stops early, and nobody minds.',
  'Somebody has been knitting by the fire for a week. Everyone pretends not to have noticed.',
  'They sing on the old steps tonight. The ruins are very good at the low part.',
  'There is one more place at the table than there are people. It is like that every year.',
  'Somebody is folding paper crowns under the table. There is one for everyone, and they all fit.',
];

// The smaller festivals, one for each of the other seasons.
export const FESTIVAL_LINES = {
  midwinter: MIDWINTER_LINES,
  planting: [
    'Everybody plants something this week. The seeds were already in everybody’s pockets.',
    'There are flowers around the ring, in rows. Nobody planted them in rows.',
    'The first bed of the year is left empty, for whoever comes next.',
    'A packet of seeds from the old storeroom, marked: later. It has been later for a while.',
    'Someone has put a flower behind the ear of every statue. Some of the statues look pleased.',
  ],
  midsummer: [
    'It is the longest day. They eat outside, and save the end of every loaf for the ruins.',
    'The garland goes up between the old columns. It is the same length every year, and nobody measures.',
    'Small lights come out to look at the flowers. They have never been any trouble.',
    'Nobody goes to bed tonight. By morning there are more songs than there were.',
    'The children are allowed to dig where they like today. They found a very good spoon.',
  ],
  lanterns: [
    'A lantern for everyone who was here before. They ran out of gourds, and then of field.',
    'They carve the faces from memory. Nobody can say whose.',
    'One of the lanterns has your face. It is not a bad likeness, for a vegetable.',
    'Tonight the door of every house is left open a little, in case.',
    'By morning somebody has blown all the candles out, very carefully, one by one.',
  ],
};

// What happened while nobody was watching.
export const AWAY_LINES = [
  'The crews kept your fire lit. Nobody remembers who first told them to.',
  'Someone swept the ring while you were gone. There are footprints, and they are your size.',
  'The work carried on without orders, the way it always has.',
  'A chair was left out for you. It was still warm when you sat down.',
  'They saved you a share. They say you asked them to, a very long time ago.',
  'The ruins were quiet. Everyone agrees they were waiting.',
  'Nothing was lost. Nothing here ever is.',
  'Your shovel was where you left it. Somebody had sharpened it.',
  'The cook had kept a plate for you. It is still hot. You decide not to ask.',
  'They had started a list of things to tell you. It is mostly about the weather.',
  'There was an argument about whether you would be back. Everybody won.',
  'Somebody had been sitting in your place to keep it warm. They get up as if they had only been passing.',
];
export const STORY = {
  firstCycle: {
    title: 'The cycle turns',
    paragraphs: [
      'Your civilization returns to the ruins it grew from. The buildings sink, the salvage scatters, and the next survivors crash-land on the same world.',
      'This time, something is different. You remember. The foundations are yours. The handwriting is yours. And the ruins remember too: each cycle, they give back a little more.',
    ],
  },
  ending: {
    title: 'The final truth',
    paragraphs: [
      'You build the Echo of Yourself, and it turns to look at you. It has your face, your hands, your handwriting. It has been here the whole time: in the foundations, in the maintenance notes, on the empty berth.',
      'The ruins were never someone else\u2019s. They were yours, left for you, by you. Every civilization reaches this point, and every civilization leaves a message for the next.',
      'This time, you can choose what it says.',
    ],
  },
  // Once every relic, passer-by and vow is accounted for, and a message left.
  whole: {
    title: 'She sits down',
    paragraphs: [
      'The last thing goes on the last shelf, and there is nothing under the ground that you have not held. You go out to the ring to say so. The old woman is there already, and for once she is not on her way anywhere.',
      '“That’s all of it,” you tell her. She moves over to make room. Her hands are cut in the places where yours are cut. She has a mug with a chip in the rim.',
      '“I used to think it was a warning,” she says. “Then I thought it was a puzzle. It took me a long time to see that it was only somebody leaving the light on.”',
      'Down the slope, voices are counting. They get a good number. They count again, to be sure, and you both say it along with them.',
    ],
  },
  // Shown after the message is chosen. The chosen message's epilogue comes first.
  epilogue: {
    title: 'What the ruins will say',
    paragraphs: [
      'Your civilization has done what every civilization does. It rose from the ruins, it reached the edge of everything, and it found itself waiting there.',
      'The cycle will turn, as it always has. The difference is that now it turns on purpose.',
    ],
  },
};

// One line for the ruins ticker. Mostly the current era; after the first
// cycle the personal lines join in, and once a message has been left, later
// civilizations keep finding it.
// Shown once a cycle, on passing everything the last one recovered.
export const BEYOND_TEXT = 'You have recovered more than the last cycle ever did. From here on, the ruins have nothing to remind you of.';

// What the last cycle built, found again by this one: `remnants` lists
// each kind of building ({ owned, plural }), and {n} is how many stood.
const REMNANT_LINES = [
  'Under the topsoil: {n} {buildings}, in the same rows you were planning.',
  'A survey finds the footings of {n} {buildings}. You recognize the spacing.',
  'Someone kept a tally on the wall. It stops at {n} {buildings}.',
  'The old maps mark {n} {buildings} here. The handwriting is yours.',
  '{n} {buildings} stood here once. Nothing knocked them down. They were put away.',
  'You dream of {n} {buildings}, every light on, and wake up sure of where the doors were.',
  'The dust lies thinner where {n} {buildings} used to be.',
];

// For civilizations the player gave a name.
const NAME_LINES = [
  'Scratched inside a cooking pot: property of {name}. Please return.',
  'The children have a skipping rhyme about {name}. Nobody taught it to them.',
  'An old road sign says {name}. The arrow points straight down.',
  'The oldest map anybody has found has one name on it: {name}.',
  'Somebody has written {name} in the wet cement. The cement is four thousand years old.',
  'A doorstep says {name}, worn almost smooth. People have been reading it with their feet.',
];

export function pickDiscovery({ era, cycles = 0, message = null, remnants = [], names = [], festival = null }, rng = Math.random) {
  const pick = lines => lines[Math.floor(rng() * lines.length)];
  const roll = rng();
  if (festival && roll > 0.85) return pick(FESTIVAL_LINES[festival]);
  const carved = Object.entries(MESSAGE_DISCOVERIES).filter(([e]) => Number(e) <= era);
  if (message && MESSAGES[message] && carved.length && roll < 0.15) {
    return pick(carved)[1].replace('{message}', MESSAGES[message].text);
  }
  if (remnants.length && roll < 0.25) {
    const { owned, plural } = pick(remnants);
    return pick(REMNANT_LINES).replace('{n}', owned.toLocaleString('en-US')).replace('{buildings}', plural.toLowerCase());
  }
  if (names.length && roll < 0.33) return pick(NAME_LINES).replace('{name}', () => pick(names));
  if (cycles > 0 && roll < 0.45) return pick(CYCLE_DISCOVERIES[era]);
  if (roll < 0.75) return pick(DISCOVERIES[era]);
  const earlier = Object.entries(DISCOVERIES).filter(([e]) => Number(e) <= era);
  return pick(pick(earlier)[1]);
}

// Discoveries: one appears each time a cycle's recovered salvage doubles
// (2^doubling), carrying a piece of the story from that era. They come twice as
// often from the Solar System to the Dyson era, the longest stretch of a first
// cycle, and in the Multiverse, the longest of a later one.
export const DISCOVERY_UPGRADES = [
  { doubling: 7, name: "Strange Metal", text: "Shards in the crash debris, older than the crash. They ring when you tap them, all on the same note." },
  { doubling: 8, name: "Buried Foundation", text: "Cut stone, laid in perfect rows under the roots of the oldest tree. Your hut is standing in one of the rooms." },
  { doubling: 9, name: "The Signal Below", text: "It comes up through the ground, four beats and a rest. The cook has started chopping in time to it." },
  { doubling: 10, name: "Veins in the Soil", text: "The soil is threaded with fine wire, like roots. Where it is thickest, things grow better." },
  { doubling: 11, name: "Buried Machine", text: "A sealed chamber, a machine, no dust. It has a slot on the front in the shape of nothing you own yet." },
  { doubling: 12, name: "The Factory Floor", text: "It runs for miles under the fields. The yellow lines on the floor tell you where to walk, and you find you already are." },
  { doubling: 13, name: "Your Furnace", text: "The recovered drawings are for a furnace. They include the bit your engineers got wrong, and how to put it right." },
  { doubling: 14, name: "Workshop Ghost", text: "The belt moved overnight. This morning the parts on it are in a better order." },
  { doubling: 15, name: "Buried Gears", text: "Gears the size of houses, stopped between one tooth and the next. Everyone who sees them lowers their voice." },
  { doubling: 16, name: "The Sealed Workshop", text: "Three days to cut through the door. Inside, tools on pegs, and one peg empty. The tool that goes there is in your hand." },
  { doubling: 17, name: "Ancient Data Core", text: "Still powered, after everything. The folders are named the way you name folders. One is called “new folder (2)”." },
  { doubling: 18, name: "The First Translation", text: "The warning took a year to read. It says “do not repeat our mistakes”, and then, smaller, “we did not write down which”." },
  { doubling: 19, name: "Golden Age Records", text: "Endless energy, perfect health, a long summer. Then the diary stops, on a day that sounds like all the others." },
  { doubling: 20, name: "Digital Phantom", text: "Something in the network tidies up at night. It has never touched anything important, and it always leaves a light on." },
  { doubling: 21, name: "Twelve Seconds", text: "All that is left of the film: a skyline, children, a sunset. One child looks at the camera and says something. You play it again." },
  { doubling: 22, name: "The Projection", text: "A figure of light, talking fast. It points at the star chart, then at you, then at its wrist." },
  { doubling: 23, name: "Still Signed In", text: "The old machine boots. Someone is still logged in, and has been for eleven centuries. Their unread mail is all from you." },
  { doubling: 24, name: "Resonant Pulse", text: "You run the machines a little too fast, and for one second everything buried under the city runs with them." },
  { doubling: 25, name: "Orbital Graveyard", text: "Thousands of ships, and all of them face outward. You had taken them for wrecks. They look more like an audience." },
  { doubling: 26, name: "Ghost Station", text: "The air is good and the corridors are clean. In the galley, the calendar has been kept up to date." },
  { doubling: 27, name: "Familiar Hulls", text: "The wreck is welded the way your welders do it. One of them runs a thumb along the seam and says a name." },
  { doubling: 28, name: "Orbits by Heart", text: "The navigation computer knew every planet before the first launch. Asked how, it returns “practice”." },
  { doubling: 29, name: "Parked", text: "The debris is not debris. It is parked, very neatly, by people who expected to come back for it." },
  { doubling: 30, name: "Elevator Foundation", text: "You choose the best site on the equator. The old anchor is already there, with the bolts oiled." },
  { doubling: 31, name: "The Tally", text: "Four hundred and twelve scratches beside the captain’s chair. The last is fresher than it should be." },
  { doubling: 32, name: "The Flare on the Calendar", text: "The storm was marked in the old almanac, to the minute, with the advice to bring the washing in." },
  { doubling: 33, name: "Breathable Valley", text: "In the deepest valley on Mars you can take your helmet off. Someone has left a row of hooks for them." },
  { doubling: 34, name: "What Lives in Europa", text: "It was made, once, by somebody’s hands, and it has done very well since. It seems to want to show you something." },
  { doubling: 35, name: "Washed Plates", text: "The domes on Titan are empty. They left without hurrying: beds made, plates washed, a note for the milk." },
  { doubling: 36, name: "Red Canals", text: "Fifty thousand years ago somebody nearly turned this world green. The last canal stops at a spade stuck upright in the ground." },
  { doubling: 37, name: "The Photograph", text: "A family outside this dome, squinting into the sun. Behind them, small and high up, your ship is coming in to land." },
  { doubling: 37.5, name: "Second Moon", text: "The survey logs a second moon where the charts show one. By morning the charts show two, in ink that has been dry for years." },
  { doubling: 38, name: "The Matching Star Map", text: "It agrees with your plans down to the last system. In one corner someone has worked out how long you would argue about it." },
  { doubling: 38.5, name: "Your Chair", text: "In the oldest colony, one chair in the council room is worn to the shape of whoever sits in yours." },
  { doubling: 39, name: "The Hollow Asteroid", text: "Minerals, sorted into bins, enough for one civilization of about your size. The last bin is labeled “for the drive home”." },
  { doubling: 39.5, name: "Rain Schedule", text: "The dome's weather computer still has a rain schedule pinned up. It has the date of your landing circled, and the word \"finally.\"" },
  { doubling: 40, name: "Ancient Beacon", text: "It has been calling for ten thousand years. Decoded, it is a list of addresses. The most recent is crossed out, and yours is next." },
  { doubling: 40.5, name: "Return Address", text: "The first probe through the gate comes back carrying a second probe, identical, older, with your return address on it." },
  { doubling: 41, name: "The Glass City", text: "Silent, perfect and swept. Every window has been left open by the same hand’s breadth." },
  { doubling: 41.5, name: "Quiet Hours", text: "Every dead city went silent at the same hour of its own day. It was early evening. The lamps had just been lit." },
  { doubling: 42, name: "Marked Active", text: "Every civilization that ever rose is on the map, each with a small light. One of them is lit. You wave, in case." },
  { doubling: 42.5, name: "Parallel Tracks", text: "Two shipping lanes run side by side between the stars. You laid one of them last month." },
  { doubling: 43, name: "Call Sign", text: "The beacon was built before your species. It has been broadcasting the name of your ship, and mispronouncing it." },
  { doubling: 43.5, name: "Star Named for You", text: "A naval chart lists a small red star under your family name. The entry is nine thousand years old, and spelled correctly." },
  { doubling: 44, name: "Star Graveyard", text: "Dead stars, each with a ring of rubble. Your historians count the layers in the rubble and stop talking." },
  { doubling: 44.25, name: "The Historians Resume", text: "They have agreed on a number. They would like to know if anyone minds that it is also the number of layers under the camp." },
  { doubling: 44.5, name: "Seed Vault", text: "The vault opens for the first time in an age. One drawer is empty. The label describes the garden you planted on the day you crashed." },
  { doubling: 44.75, name: "The Empty Drawer", text: "You put a seed in it, to be polite. When you look again the label is in your handwriting, and the ink is dry." },
  { doubling: 45, name: "Worn Smooth", text: "The routes between the stars have grooves in them, like steps in an old house. Your ships fall into them and pick up speed." },
  { doubling: 45.25, name: "Somebody’s Wake", text: "The pilots report a gentle rocking, as if something large had just gone by. Nothing has gone by for four thousand years." },
  { doubling: 45.5, name: "The Long Queue", text: "Outside a ruined port, ships drift in a neat line, engines cold, still waiting for clearance. The tower had run out of people to give it." },
  { doubling: 45.75, name: "Cleared to Land", text: "You read out the numbers yourself, one ship at a time. It takes all night. None of them seem to be in a hurry." },
  { doubling: 46, name: "The Dark Tide", text: "It comes through once an age, on schedule. The harbor wall you are building for it is on the site of a harbor wall." },
  { doubling: 46.5, name: "Half a Conversation", text: "A relay has been answering a call for six thousand years. Tonight, for the first time, you hear the other side of it. It is your own voice." },
  { doubling: 47, name: "Stellar Nursery", text: "A thousand young stars, and round each of them one good world. Someone has been along the rows with a watering can." },
  { doubling: 47.5, name: "Shade", text: "One collector in the swarm was turned away from the star. Behind it, in the shadow, somebody kept a bench." },
  { doubling: 48, name: "The Dark Sphere", text: "It is older than your sun. No name, no date, no plaque. Near the door there is a mat." },
  { doubling: 48.5, name: "Spare Parts", text: "The sphere's stores hold one replacement for everything, and two of the part your crews broke this morning." },
  { doubling: 49, name: "Identical Design", text: "You lay your plans over the ancient sphere. They match, down to the coffee stain." },
  { doubling: 49.5, name: "Sunrise, Rehearsed", text: "Before the swarm lit, its builders practiced the sunrise with lanterns. The lanterns are still hanging, in order." },
  { doubling: 50, name: "Heartbeat", text: "Deep in the sphere, a slow, regular pulse. You had been calling it a countdown. It speeds up slightly when you come in." },
  { doubling: 50.5, name: "Margin Notes", text: "In the margin of the sphere's master plan: \"Ask them to leave the valley open this time.\" You had just decided to." },
  { doubling: 51, name: "Access Granted", text: "The abandoned controls ask for a hand. You give it yours, and the lamps come on all the way round the star." },
  { doubling: 52, name: "The Last Entry", text: "A library of everything known about stars. The last page says: “If you are reading this, you are us. Sit down a moment.”" },
  { doubling: 53, name: "Two Forges", text: "You light yours, and a million years ago theirs answers. The note is the same. Neither of you was sure the other would come in." },
  { doubling: 54, name: "Pre-drilled", text: "The segments click into place. Every hole is where it should be, and there is one screw left over, as always." },
  { doubling: 55, name: "The Newest Layer", text: "The ruins lie on ruins, all the way down. You find the top of the stack, and it is the street you live on." },
  { doubling: 56, name: "Every Single One", text: "Creatures of carbon, of crystal, of slow cold gas. Not one of them could walk past a wall without wondering who built it." },
  { doubling: 57, name: "A Billion Years Old", text: "“We thought we were different,” says the oldest transmission in the galaxy. There is laughter in the background." },
  { doubling: 58, name: "Where You’re Going", text: "The old maps show where everyone went. On closer reading, they show where you are going, with the good places to stop." },
  { doubling: 59, name: "Senate of Ghosts", text: "A chair for everyone who ever crossed the stars. All of them empty, and all of them turned a little toward the door." },
  { doubling: 60, name: "The Count", text: "Every galaxy near you is counting, together, under its breath. It is a hide-and-seek sort of count." },
  { doubling: 61, name: "Borrowed Dreams", text: "The crew dream of building towns on worlds they have never seen. They wake up knowing where they left the ladder." },
  { doubling: 62, name: "Under the Seat", text: "Your name, your title, your birthday. Next to it, in a different knife, “good luck”." },
  { doubling: 63, name: "The Appointed Rift", text: "The inscription gave the place and the hour. The sky opened on time, and what came out was wrapped." },
  { doubling: 64, name: "The Pattern", text: "Rise, reach, fall, begin. Seen from far enough away, it looks like breathing." },
  { doubling: 65, name: "No Exceptions", text: "Ten billion galaxies searched for someone who got past this point. None found. Several left a forwarding address." },
  { doubling: 66, name: "What It Is For", text: "The universe is a machine for making people who ask what the universe is for. It runs beautifully." },
  { doubling: 67, name: "The Counter", text: "An old machine in the dark, counting. 7,832,040,991. It clicks over as you arrive, and you feel sure that one was you." },
  { doubling: 68, name: "Void Whisper", text: "Out where there is nothing at all, a voice says in your own language: “You always get this far. We are always glad.”" },
  { doubling: 69, name: "The Blueprint", text: "The first light in the universe has a pattern in it. Your archivist takes one look and goes to fetch the town plan." },
  { doubling: 70, name: "In Tune", text: "You tune the great antenna by ear. When you stop, it is on the note the universe was already holding." },
  { doubling: 71, name: "The Hum", text: "The space between galaxies hums at the pitch of your oldest generator, the one everyone says has a personality." },
  { doubling: 72, name: "A Better Fit", text: "The constants of nature move over slightly, as people do on a bench." },
  { doubling: 72.5, name: "The Tolerances", text: "The laws of physics turn out to have been cut a little generous, for someone still growing." },
  { doubling: 73, name: "Harvest Moon", text: "The light arrives on the day your collectors are finished, and fits them exactly. No one cheers. They take off their hats." },
  { doubling: 73.5, name: "The Spare Moon", text: "It is in the inventory under “misc.” Nobody remembers ordering it, and it fits." },
  { doubling: 74, name: "The Skip", text: "The world jumps, like a record. For an instant you hear the needle, and someone in the next room saying “leave it, I like this bit”." },
  { doubling: 74.5, name: "Other People’s Weather", text: "A door in the reality yard lets in a draft from a world where it is raining. Somebody has put a bucket under it. The bucket is yours." },
  { doubling: 75, name: "Set by Hand", text: "The speed of light is written on a dial. There are fingerprints on it, and a scratch where it once slipped." },
  { doubling: 75.5, name: "The Understudy", text: "There is another you who learned all of this in case you could not come. You find the seat still warm, and a program." },
  { doubling: 76, name: "What They All Called It", text: "“Let the cycle turn.” The words are in every archive, in every world. Everyone thought that they had made them up." },
  { doubling: 76.5, name: "The Quiet Part", text: "Every version of the song has the same four bars where nobody plays. You had always thought it was the recording." },
  { doubling: 77, name: "You’ve Been Here Before", text: "A memory falls out of the air: you, sitting just there, reading this. It is a good likeness." },
  { doubling: 77.5, name: "Lost Property", text: "One shelf holds everything you put down for a moment. The gloves are there. So is the tune." },
  { doubling: 78, name: "The Loop Itself", text: "You look for the way out and find the way in. It has a boot scraper beside it and a lamp." },
  { doubling: 78.5, name: "Same Again", text: "The barkeep in every world starts pouring when you come in, and in every world they are right." },
  { doubling: 79, name: "Mirror Self", text: "Through the rift, somebody with your face, doing what you are doing. You both say “sorry” and step back." },
  { doubling: 79.5, name: "The Margin", text: "Someone has been correcting reality in pencil. The notes are kind. One only says “better”." },
  { doubling: 80, name: "The Archive Complete", text: "The last piece goes in. There is no first page and no last one, and the book does not mind where you open it." },
  { doubling: 80.5, name: "Pass the Salt", text: "One of you, very far away, asks for the salt. It takes nine thousand years to reach them, hand to hand, and nobody puts it down." },
  { doubling: 81, name: "Final Transmission", text: "A message from the next one of you, sent before you have left it: “Got it. Thank you. We will take it from here.”" },
  { doubling: 81.5, name: "The Second Draft", text: "Here is the universe as it was first written. It is the same, except that there were no dogs." },
  { doubling: 82, name: "The Key", text: "You make a key for a lock that does not exist. There is a click behind you." },
  { doubling: 82.5, name: "Behind the Click", text: "You find what the key opened. It is a cupboard, and in the cupboard is your coat." },
  { doubling: 83, name: "Reality Storm", text: "It rains other afternoons. You pick one up. In it, you turned left at the river, and it was fine." },
  { doubling: 83.5, name: "The Road Not Taken", text: "It has been taken after all, by nearly everyone. It comes out at the same bench." },
  { doubling: 84, name: "One Thought", text: "A billion of you have the same idea at the same time. The idea is lunch." },
  { doubling: 84.5, name: "Lunch", text: "It was very good. Nobody in any world can agree on what it was." },
  { doubling: 85, name: "The Next Room Over", text: "For thirty seconds you can see through into the world next door. They are looking back. They wave first." },
  { doubling: 85.5, name: "The Curtain", text: "The next room over has put one up. The day after, so do you. The pattern is the same." },
  { doubling: 86, name: "Fair Trade", text: "The worlds begin to trade. You send what they lost, they send what you lost. It comes out even." },
  { doubling: 86.5, name: "Returned With Thanks", text: "A crate comes back from another world with everything you lent it, washed." },
  { doubling: 87, name: "Echo Convergence", text: "Every version of you has the breakthrough at once. There is a short, polite argument about who should go first." },
  { doubling: 88, name: "Where They Touch", text: "Two worlds meet along the day you nearly stayed home. For a while there are two of everything, and then a great many spoons." },
  { doubling: 89, name: "Quantum Lint", text: "Between the worlds collects a fine gray fluff made of things that almost happened. It is very warm." },
  { doubling: 90, name: "The Wave", text: "It goes through you, and you remember a house you never lived in. You could find the light switch in the dark." },
  { doubling: 91, name: "The Ripple", text: "You drop a stone in one world and hear it land in all of them, one after another, further and further away." },
  { doubling: 92, name: "As If Rehearsed", text: "All of you turn at the same moment and look at the ring. Nobody gives a signal. Nobody ever has." },
  { doubling: 93, name: "Infinity Mirror", text: "You, and behind you, you, and behind you, you. Near the back, one of them has sat down." },
  { doubling: 94, name: "The Chord", text: "Every world is one note. You stand where they can all be heard, and somebody has left you a chair and a coat." },
  { doubling: 95, name: "All in Flower", text: "The worlds open like an orchard in one warm week. You are asked to remember to thin them, and you do not." },
  { doubling: 96, name: "The Crack", text: "There is a crack in the world that runs exactly along your life. Light is coming through it, and a smell of bread." },
  { doubling: 97, name: "Everyone’s Milestone", text: "All of you, in every world, put the last stone in place. All of you step back to check that it is level." },
  { doubling: 98, name: "New Growth", text: "Where the old world was cut back, a new one is coming. It has your crater in it, and grass." },
  { doubling: 98.5, name: "Grass Stains", text: "Everyone in the new world has them by the second day. Nobody has thought to be embarrassed yet." },
  { doubling: 99, name: "The Whole Orchestra", text: "Every possible thing happens, softly, all together. It turns out to be a tune you hum while digging." },
  { doubling: 99.5, name: "The Encore", text: "It stops. After a moment, somebody at the back of every world begins to clap." },
  // Past the end of the story: what lies under all of it.
  { doubling: 100, name: "Below the First Layer", text: "Under the oldest ruins the diggers find soil nobody has touched. They stand around it for a while. Then someone hands you the shovel." },
  { doubling: 100.5, name: "Clean Soil", text: "It is only earth. They pass a handful of it round, and everybody has a turn." },
  { doubling: 101, name: "A Smaller Fire", text: "A ring of stones, a little ash, room for two people. It is older than every city above it." },
  { doubling: 101.5, name: "Two Cups", text: "Beside the small fire. One is chipped in the place where you always chip them." },
  { doubling: 102, name: "The Practice Wall", text: "A cliff covered in the same sentence, over and over. The early ones are misspelled. The late ones are your message." },
  { doubling: 102.5, name: "Correct Spelling", text: "You find the first one that is right. Somebody has drawn a small star next to it." },
  { doubling: 103, name: "Returned Post", text: "A bag of letters you have not sent yet. Every one is stamped: received, thank you." },
  { doubling: 103.5, name: "Insufficient Postage", text: "One letter was sent back after all. It says you owe four beads, and that they miss you." },
  { doubling: 104, name: "The Quiet Shift", text: "For one night no crew digs, and nobody gave the order. In the morning there is more salvage than there was." },
  { doubling: 104.5, name: "Overtime", text: "The crews ask who worked that night, so they can be thanked. Every name on the list is somebody’s grandmother." },
  { doubling: 105, name: "Spare Key", text: "A key under a flat stone, exactly where you would hide one. It fits the first door you built." },
  { doubling: 105.25, name: "The Other Doors", text: "It also fits the second door, and the third. You begin to suspect the key is only being polite." },
  { doubling: 105.5, name: "The First Door", text: "It opens inward, onto a bare floor and a good deal of morning. You had forgotten how small it was." },
  { doubling: 105.75, name: "Height Marks", text: "Pencil lines on the door frame, each with a date. The tallest is this morning’s, and it is you." },
  { doubling: 106, name: "Someone Else’s Cycle", text: "One layer does not match the others. The people here had different hands. They left a cup out for you." },
  { doubling: 106.25, name: "What Was in the Cup", text: "It has dried to a brown ring. The cook has a theory, and has already put the kettle on." },
  { doubling: 106.5, name: "Six Fingers", text: "Their gloves are left on a ledge to dry. You try one on. The extra finger is very warm." },
  { doubling: 106.75, name: "Counting in Twelves", text: "Their sums never agree with yours, until you do them with the glove on. Then you are both right." },
  { doubling: 107, name: "Tide Table", text: "Dates and heights, carved very small. Civilizations come in, civilizations go out. High water is this afternoon." },
  { doubling: 107.25, name: "This Afternoon", text: "Everybody goes down to look. It comes in at a walking pace, stops at your boots, and waits to be introduced." },
  { doubling: 107.5, name: "Low Water", text: "It goes out so far that you can see where everyone left things. Yours are still where you put them." },
  { doubling: 107.75, name: "What the Tide Brought Back", text: "A shoe, a gate, eleven of somebody’s birthdays. A line forms, very quietly, to see what belongs to whom." },
  { doubling: 108, name: "The Long Table", text: "A table set for everyone who ever led a cycle. Your place has been used many times. One chair is still wrapped." },
  { doubling: 108.25, name: "Place Cards", text: "Yours has your name on it, in a dozen spellings. The card beside it has only a careful drawing of a shovel." },
  { doubling: 108.5, name: "The Wrapped Chair", text: "You unwrap it after all. It is a high chair." },
  { doubling: 108.75, name: "The Smallest Spoon", text: "It is in the drawer with all the others. It is newer than anything else down here, by a whole world." },
  { doubling: 109, name: "Unfinished Bridge", text: "It stops halfway over a dry river. The plans call the missing half “theirs to do.”" },
  { doubling: 109.25, name: "Theirs to Do", text: "You leave them what you can: the spare stone, the good rope, and a note about the wind." },
  { doubling: 109.5, name: "The Other Half", text: "Somebody has built it, from the far side, to the same plans. The gap in the middle is one step wide." },
  { doubling: 109.75, name: "One Step", text: "You take it. So does the person coming the other way. There is some laughing, and an apology about feet." },
  { doubling: 110, name: "What the Child Drew", text: "A drawing of the ruins, with you in it, waving. The name in the corner belongs to someone born this morning." },
  { doubling: 110.5, name: "The Refrigerator Door", text: "It is buried very deep, and it is covered in drawings. They all have you in them." },
  { doubling: 111, name: "Weather Report", text: "A recording from the last day of a cycle. Clear skies, light wind, a good evening to be outside." },
  { doubling: 111.5, name: "Tomorrow’s Forecast", text: "The recording goes on after the end. Mild, it says. Some digging expected later." },
  { doubling: 112, name: "The Tool Library", text: "Ten thousand shovels on ten thousand pegs, each with a borrower’s card. Every card has one name on it, and one return date." },
  { doubling: 112.5, name: "A Late Fee", text: "One shovel is eleven thousand years overdue. The fine is a song, and you will have to sing it." },
  { doubling: 113, name: "Second Signature", text: "Beneath your name on the foundation stone is another, in a hand you know. The date beside it is later than today." },
  { doubling: 113.5, name: "Later Than Today", text: "The day on the stone arrives. You bring a chisel down, in case, and find somebody holding the lamp." },
  { doubling: 114, name: "Room With a View", text: "A chamber with one window, buried a mile down. Whoever built it cut the window anyway." },
  { doubling: 115, name: "The Easy Ending", text: "A door marked EXIT. It works. The footprints go up to it, turn around, and come back." },
  { doubling: 116, name: "Borrowed Hour", text: "A clock that runs one hour slow. Everyone who has dug here swears the days felt long enough." },
  { doubling: 117, name: "Instructions for the Sun", text: "How to light it, how to bank it, who to ask when it gutters. The last page says: you will know them when you meet them." },
  { doubling: 118, name: "The Same Joke", text: "Two skeletons of machines from two different ages, posed the same way. It is still funny." },
  { doubling: 119, name: "Under Your Own Bed", text: "You dig beneath the first camp at last. There is a box. It holds everything you were afraid you had lost." },
  { doubling: 120, name: "No Salvage Here", text: "A sign, in your handwriting: nothing useful past this point. Past it, there is a garden." },
  { doubling: 121, name: "The Gardeners", text: "They have been here the whole time, between the cycles, watering. They ask how the digging is going." },
  { doubling: 122, name: "Seed Bank", text: "A drawer for every world. One is labeled with yours, and it is open, and it is empty, and it is spring." },
  { doubling: 123, name: "Attendance", text: "A roll call that takes forty years to read aloud. When it reaches your name, somebody answers for you." },
  { doubling: 124, name: "Keep Digging", text: "Three layers down, there are two words in the stone. You have carved them there yourself, for whoever is reading this." },
];
