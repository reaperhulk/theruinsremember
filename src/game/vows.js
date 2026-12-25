// Vows: a cycle lived under a rule. Reach the goal era with the vow unbroken
// and it changes every cycle after it. A vowed cycle inherits no salvage.
export const VOWS = [
  { id: 'bareHands', name: 'Vow of Simplicity', rule: 'Improvements can’t be bought.', goal: 5, reward: 'Improvements cost 15% less.' },
  { id: 'silence', name: 'Vow of Stillness', rule: 'Digging recovers no salvage, though relics still come loose.', goal: 6, reward: 'Digging is twice as strong.' },
  { id: 'scarcity', name: 'Vow of Restraint', rule: 'No more than 25 of any building.', goal: 7, reward: 'Buildings cost 10% less.' },
  { id: 'darkness', name: 'Vow of Darkness', rule: 'No glimmers appear.', goal: 7, reward: 'Glimmers appear 25% more often.' },
  { id: 'amnesia', name: 'Vow of Forgetting', rule: 'Memories don’t multiply production.', goal: 6, reward: 'Memories are 25% more powerful.' },
  { id: 'haste', name: 'Vow of Haste', rule: 'Reach the goal within 20 minutes of the cycle turning.', goal: 6, limit: 20 * 60, reward: 'Each cycle begins with another 1% of the last one’s salvage.' },
  { id: 'onePath', name: 'Vow of the Narrow Path', rule: 'Only one of the two buildings of each era can be built.', goal: 8, reward: 'What two buildings teach each other counts twice.' },
  { id: 'passingOn', name: 'Vow of Passing On', rule: 'Only buildings of the newest two eras reached produce.', goal: 9, reward: 'Buildings older than the newest two eras produce 50% more.' },
];
export const VOW_BY_ID = Object.fromEntries(VOWS.map(v => [v.id, v]));
export const VOW_BUILDING_LIMIT = 25;
// The Vow of Passing On: how many eras count as new, and its reward for the rest.
export const VOW_NEW_ERAS = 2;
export const VOW_OLDER_BONUS = 1.5;
