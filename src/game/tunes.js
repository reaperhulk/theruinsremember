// Each place has a tune, kept by its four old stones. Strike one and the ring
// plays the tune; strike them in that order and it is known for good.
// The stones are numbered from left to right. `pitch` below gives how high
// each one sounds, from 0.
export const TUNES = {
  1: { notes: [0, 1, 3], name: 'Three Notes', text: 'Somebody whistled this on the ship, before the crash. They said they had made it up.' },
  2: { notes: [0, 2, 0], name: 'The Shift Song', text: 'The furnace crew hum it to keep time. Each of them learned it from one of the others.' },
  3: { notes: [3, 1, 0, 2], name: 'Start-up', text: 'It is the sound the first machine made when it was switched on. Nobody had given it a sound.' },
  4: { notes: [0, 1, 2, 3], name: 'Through the Boots', text: 'There is no air to carry it. Everybody hears it through their boots.' },
  5: { notes: [1, 1, 2, 0], name: 'Skipping Song', text: 'The children skip rope to it. It has words, and the words are directions.' },
  6: { notes: [0, 3, 1, 2], name: 'The Rest', text: 'The beacons send it between messages. The manual calls it a pause.' },
  7: { notes: [2, 1, 3, 1, 0], name: 'The Long Way Round', text: 'It takes eleven minutes to go around the shell. By the time it is back it has a harmony.' },
  8: { notes: [3, 3, 1, 2, 1], name: 'Oldest Lullaby', text: 'Every world has it for its oldest lullaby, and each thinks it is the only one.' },
  9: { notes: [0, 2, 3, 1, 0], name: 'What the Dark Hums', text: 'There is nothing out here to hum it. It is a little flat, as if the nothing were shy.' },
  10: { notes: [0, 1, 3, 2, 0, 1], name: 'The Rest of It', text: 'It begins with the first three notes. You could have gone on from there the whole time.' },
};
// The tallest stone is the lowest, as with bells.
export const pitch = stone => [0, 2, 1, 3][stone];
