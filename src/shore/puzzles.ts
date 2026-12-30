// Four new kinds of puzzle for the third chapter, as pure functions: a fire to stop, a floor that disappears, and two booths at the Fizz Saucer. And its first boss.
// Every board is fixed and every game has one rule. Nobody has a button of their own, except for the four who fight a boss: whoever is there simply changes the board.
import type { HeroId } from '../journey/content'
import { bestAttic, type Attic } from './attic'
import { bestClaw, type Claw } from './claw'
import { bestDuel, type Duel } from './duel'
import { bestFire, type Fire } from './fire'
import { bestSquare, type Square } from './square'

export type { HeroId }
export type XY = [x: number, y: number]
/** Values for one, two and three stars. */
export type Goals = [number, number, number]
/** In the order in which they come along in this chapter. The others are seasick. */
export const JOINS: HeroId[] = ['claude', 'airis', 'herring', 'barrel', 'vincent', 'cider']

export type Puzzle = Fire | Attic | Claw | Square | Duel
/** A boss is about being quick, everything else about getting a lot. */
export const lessIsMore = (p: Puzzle): boolean => p.type === 'duel'
export const starsFor = (p: Puzzle, value: number): number => p.goals.filter((goal) => (lessIsMore(p) ? value <= goal : value >= goal)).length
export const bestValue = (p: Puzzle, crew: HeroId[]): number =>
  (p.type === 'fire' ? bestFire(p, crew) : p.type === 'attic' ? bestAttic(p, crew) : p.type === 'claw' ? bestClaw(p, crew) : p.type === 'duel' ? bestDuel(p, crew) : bestSquare(p, crew)).value
