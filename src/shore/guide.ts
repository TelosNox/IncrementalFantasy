// How the new games work, told the first time: one short line at a time, and what it is about glows meanwhile.
// It explains rules. Which answer is a good one is for the player to find out.
import type { GuideStep } from '../grid/guide'
import type { Puzzle } from './puzzles'

export const GAMES: Record<Puzzle['type'], GuideStep[]> = {
  fire: [
    { text: 'Every round the fire jumps to all houses next to it: left, right, above and below.', show: 'none' },
    { text: 'But first you make one house safe, for good. Click any house, near the fire or far away.', show: 'pieces', on: 'move' },
    { text: 'The small flames show what burns next. Go on until there are none.', show: 'none', on: 'goal' },
    { text: 'Every house that is still there counts. The arrow takes one round back.', show: 'stars' },
  ],
  attic: [
    { text: 'The floor is rotten: every tile Claude leaves is gone.', show: 'none' },
    { text: 'Click a tile next to him. He picks up what is on it.', show: 'none', on: 'move' },
    { text: 'It ends where there is no way on. The arrow takes one step back.', show: 'none', on: 'move' },
    { text: 'The more he finds, the more stars. For three it takes everything.', show: 'stars' },
  ],
  claw: [
    { text: 'Everybody wishes for two kinds of plush.', show: 'asks' },
    { text: 'The claw only ever gets the top one of a pile. Click a pile.', show: 'pieces', on: 'move' },
    { text: 'Every grab costs a coin, also for what nobody wishes for.', show: 'time' },
    { text: 'Whoever gets both is happy. The more happy friends, the more stars.', show: 'stars' },
  ],
  duel: [
    { text: 'One of you moves per round. You see what everybody would do right now.', show: 'pieces', on: 'move' },
    { text: 'This is all it is going to do, round by round. Whoever moved shows up there, too.', show: 'next', on: 'move' },
    { text: 'One friend helps from the side, in the round with the picture.', show: 'time' },
    { text: 'Getting hit costs 2 more rounds. The fewer rounds, the more stars.', show: 'stars' },
  ],
  square: [
    { text: 'Every foe shows its weak spots. Hit them all, and it goes down.', show: 'time' },
    { text: 'Everybody hits two kinds. Click a box to send somebody in, until a foe goes down.', show: 'pieces', on: 'goal' },
    { text: 'Whoever fought sits out the next fight. After that they are ready again.', show: 'pieces' },
    { text: 'Every foe that goes down brings applause. The more applause, the more stars.', show: 'stars' },
  ],
}
