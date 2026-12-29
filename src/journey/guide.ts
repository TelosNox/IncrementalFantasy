// The first round of every station, one short line at a time. Doing it goes on by itself, so does "Next".
import type { StationId } from './content'
import { bestForge, complete, forgeValue, raidLoot, type Puzzle } from './puzzles'

export interface GuideStep {
  text: string | ((p: Puzzle) => string)
  /** The part of the game this is about; it glows meanwhile. */
  show: 'asks' | 'pieces' | 'best' | 'stars' | 'none'
  /** Any move in the game goes on to the next line. */
  move?: true
  /** So does this; if it is true already, nobody has to read the line. */
  goal?: (p: Puzzle) => boolean
}

const STARS: GuideStep = { text: 'The level is yours either way. A better answer stays good for up to four levels.', show: 'stars' }

export const GUIDE: Record<StationId, GuideStep[]> = {
  raid: [
    { text: 'A door opens once the people in front of it bring all its symbols.', show: 'asks' },
    { text: 'These five are with you. Each brings two symbols. Drag one of them to another door.', show: 'pieces', move: true },
    { text: (p) => `You cannot open them all, so pick. The best raid here brings ${p.type === 'raid' ? p.best : ''}.`, show: 'best', goal: (p) => p.type === 'raid' && raidLoot(p) === p.best },
    STARS,
  ],
  forge: [
    { text: 'The sword reads from left to right. Swap two Materia.', show: 'pieces', move: true },
    { text: 'Double needs something behind it, Echo something before it.', show: 'pieces', move: true },
    { text: (p) => `Order is everything. The best sword here has ${p.type === 'forge' ? bestForge(p.orbs) : ''}.`, show: 'best', goal: (p) => p.type === 'forge' && forgeValue(p.orbs) === bestForge(p.orbs) },
    STARS,
  ],
  fort: [
    { text: 'The Meteor comes along these dots. Light up as many as you can.', show: 'asks' },
    { text: 'Click a thrower, then a balcony. The colour shows the reach.', show: 'pieces', move: true },
    STARS,
  ],
  ranch: [
    { text: 'These birds are still missing. Their names are a hint.', show: 'asks' },
    { text: 'Pick two parents that could make one of them.', show: 'pieces', goal: complete },
    { text: 'A new bird is good for four levels, a wrong pair for one.', show: 'none' },
  ],
  bar: [
    { text: 'Quick pays now. Long pays more, but closes the bar. Rare helps another station.', show: 'pieces' },
  ],
  stage: [
    { text: 'He says a line, you pick the comeback that fits. The textbook shows what you know.', show: 'asks' },
    { text: 'No comeback? Throw the same line at somebody else. If he knows it, it is yours.', show: 'asks' },
    { text: 'You open every second time. Forgot what you know? Unfold your comebacks on stage.', show: 'none' },
    { text: 'The better the show, the longer it runs: up to nine more levels come by themselves.', show: 'none' },
  ],
}
