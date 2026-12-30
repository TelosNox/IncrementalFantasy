// How everything works, told the first time it comes up: one short line at a time, and what it is about glows meanwhile.
// It explains rules. Which answer is a good one is for the player to find out.
import { GAMES as FAR } from '../shore/guide'
import type { Puzzle } from './puzzles'

/** What glows. */
export type Part = 'asks' | 'pieces' | 'next' | 'time' | 'stars' | 'ways' | 'level' | 'wait' | 'plan' | 'tasks' | 'quicker' | 'none'
export interface GuideStep {
  text: string
  show: Part
  /** Any move goes on to the next line, or only the one the line asks for. Without this somebody has to click. */
  on?: 'move' | 'goal'
}

/** The first time in front of every kind of task. */
export const GAMES: Record<Puzzle['type'], GuideStep[]> = {
  ...FAR,
  reactor: [
    { text: 'Every door shows the symbols it asks for.', show: 'asks' },
    { text: 'Everybody brings two symbols. Click somebody, or drag them to a door.', show: 'pieces', on: 'move' },
    { text: 'A door opens as soon as all its symbols are there. Open one.', show: 'asks', on: 'goal' },
    { text: 'More tea, more stars. And the more stars, the fewer hours it takes.', show: 'stars' },
  ],
  boss: [
    { text: 'This is what the boss does now, and what comes after that.', show: 'next' },
    { text: 'One of you moves per round. You see what everybody would do right now, and what it costs.', show: 'pieces', on: 'move' },
    { text: 'Whoever gets hit loses 2 more rounds. So look at what comes next.', show: 'next', on: 'move' },
    { text: 'Here it is the other way round: the fewer rounds, the more stars.', show: 'stars' },
  ],
  bar: [
    { text: 'Every drink takes a while, and nobody waits for ever. Click the guest you serve first.', show: 'pieces', on: 'move' },
    { text: 'This is the evening, hour by hour. Click who comes next.', show: 'time', on: 'move' },
    { text: 'Click somebody once more to send them away. You will hardly get everybody, so mind the tips.', show: 'stars' },
  ],
  forge: [
    { text: 'Every marble does something else. Click one to put it into the sword.', show: 'pieces', on: 'move' },
    { text: 'They work from left to right. Fill all the holes.', show: 'pieces', on: 'goal' },
    { text: 'The order matters. Drag a marble to another hole and watch the numbers.', show: 'time', on: 'move' },
    { text: 'The sharper the sword, the more stars.', show: 'stars' },
  ],
  story: [
    { text: 'Claude tells this from top to bottom. Click a sentence, and he exaggerates.', show: 'pieces', on: 'move' },
    { text: 'The number is the applause. The next exaggeration has to be larger, or they yawn.', show: 'pieces', on: 'move' },
    { text: 'So not every sentence can be one. The more applause, the more stars.', show: 'stars' },
  ],
  worm: [
    { text: 'Claude has to get to the way out. Take one step.', show: 'none', on: 'move' },
    { text: 'After every step of yours the snake takes two: sideways first, if it can.', show: 'none', on: 'move' },
    { text: 'Trees and friends stop it. Point at a square, and you see where it would go.', show: 'none', on: 'move' },
    { text: 'The fewer steps, the more stars. The arrow takes one back.', show: 'stars' },
  ],
  lure: [
    { text: 'Banana has to get into the stable. She runs to greens, but only in a straight line.', show: 'none' },
    { text: 'Click a square to put some down.', show: 'none', on: 'move' },
    { text: 'The fewer greens, the more stars. The arrow takes one back.', show: 'stars' },
  ],
}

/** The first two runs, right where somebody has to decide. */
export const MAP = {
  go: { text: 'Every way takes hours, and the Meteor does not wait. Click the next place, here or on the map.', show: 'ways' },
  level: { text: 'You have earned the first Bills. They raise the level of the group, and every level makes all ways quicker.', show: 'level' },
  stuck: { text: 'This is as far as you get today. Let the Meteor fall: it all starts again at the train, but you keep the level, and you know the way.', show: 'wait' },
  again: { text: 'Ways you know take only half as long. So this time you get farther.', show: 'ways' },
} satisfies Record<string, GuideStep>

/** The first time somebody can learn by heart. */
export const HEART: GuideStep[] = [
  { text: 'The first stops need no more clicks. Here you see which ones, and you can choose another way.', show: 'plan' },
  { text: 'A task you know by heart runs by itself, always with your best stars.', show: 'tasks' },
  { text: 'This makes ways shorter, on every run. Begin with whatever annoys you most.', show: 'quicker' },
]
