// The six boards of the trial: two of every new kind, as they would come up in the second chapter.
import { JOINS, type Fort, type HeroId, type Load, type Puzzle, type Worm } from './puzzles'

export type BoardId = 'pond' | 'toll' | 'condo' | 'wall' | 'boat' | 'hold'
export interface Board {
  id: BoardId
  /** How many people are there the first time. */
  crew: Crew
  puzzle: Puzzle
  /** The best anybody can do with three, four, five and six people. A test checks it. */
  best: Record<Crew, number>
}
export type Crew = 3 | 4 | 5 | 6
export const CREWS: Crew[] = [3, 4, 5, 6]
export const crewOf = (n: Crew): HeroId[] => JOINS.slice(0, n)

const pond: Worm = {
  type: 'worm', name: 'The duck pond', w: 7, h: 5, start: [0, 0], exit: [6, 0], hole: [4, 1], goals: [16, 12, 9],
  trees: [[2, 1], [1, 4], [5, 1], [4, 2], [2, 3], [3, 1], [5, 2], [4, 3]],
}
const toll: Worm = {
  type: 'worm', name: 'The Toll Worm', w: 9, h: 6, start: [0, 0], exit: [8, 0], hole: [7, 2], goals: [20, 14, 10],
  trees: [[2, 1], [6, 2], [6, 1], [1, 0], [8, 5], [8, 1], [2, 2], [4, 1], [5, 3], [6, 5], [4, 5], [6, 4], [7, 5], [1, 3]],
}
const condo: Fort = {
  type: 'fort', name: 'Fort Condo', w: 8, h: 5, goals: [26, 36, 64],
  path: [[0, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [6, 3], [7, 3]],
  houses: [[4, 3], [3, 3], [0, 1], [7, 2], [7, 4], [6, 2], [0, 4], [1, 1]],
}
const wall: Fort = {
  type: 'fort', name: 'The sea wall', w: 8, h: 5, goals: [44, 65, 105],
  path: [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2], [4, 2], [4, 1], [5, 1], [6, 1], [6, 0], [7, 0]],
  houses: [[1, 4], [0, 4], [3, 1], [4, 0], [4, 3], [2, 4], [3, 4], [0, 3]],
}
const boat: Load = {
  type: 'load', name: 'The leaky boat', w: 5, h: 4, goals: [42, 56, 68], beams: [[3, 1], [1, 0]],
  crates: [
    { cells: [[0, 1], [1, 1], [0, 2], [0, 0], [2, 1]], worth: 12 },
    { cells: [[0, 1], [1, 1], [1, 0], [2, 1], [3, 1]], worth: 9 },
    { cells: [[3, 0], [2, 0], [1, 0], [0, 0]], worth: 10 },
    { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], worth: 7 },
    { cells: [[1, 0], [1, 1], [2, 1], [0, 1]], worth: 11 },
    { cells: [[1, 1], [0, 1], [1, 0]], worth: 8 },
    { cells: [[1, 0], [1, 1], [0, 0]], worth: 7 },
    { cells: [[1, 0], [1, 1], [2, 0], [0, 0], [2, 1]], worth: 16, by: 'wifi' },
  ],
}
const hold: Load = {
  type: 'load', name: 'The ship’s hold', w: 5, h: 4, goals: [40, 53, 62], beams: [[2, 2], [0, 2]],
  crates: [
    { cells: [[0, 1], [0, 0], [0, 2], [1, 0], [1, 2]], worth: 11 },
    { cells: [[1, 0], [1, 1], [1, 2], [0, 1], [2, 1]], worth: 10 },
    { cells: [[1, 2], [0, 2], [0, 1], [0, 0]], worth: 9 },
    { cells: [[1, 1], [1, 0], [0, 1], [0, 2]], worth: 9 },
    { cells: [[1, 2], [1, 1], [0, 1], [1, 0]], worth: 8 },
    { cells: [[1, 1], [0, 1], [1, 0]], worth: 7 },
    { cells: [[1, 0], [1, 1], [0, 0]], worth: 7 },
    { cells: [[2, 1], [1, 1], [1, 0], [0, 1], [2, 2]], worth: 16, by: 'wifi' },
  ],
}

export const BOARDS: Board[] = [
  { id: 'pond', crew: 3, puzzle: pond, best: { 3: 11, 4: 9, 5: 5, 6: 5 } },
  { id: 'toll', crew: 3, puzzle: toll, best: { 3: 13, 4: 12, 5: 9, 6: 7 } },
  { id: 'condo', crew: 4, puzzle: condo, best: { 3: 30, 4: 40, 5: 67, 6: 92 } },
  { id: 'wall', crew: 5, puzzle: wall, best: { 3: 36, 4: 48, 5: 75, 6: 117 } },
  { id: 'boat', crew: 5, puzzle: boat, best: { 3: 48, 4: 57, 5: 65, 6: 72 } },
  { id: 'hold', crew: 6, puzzle: hold, best: { 3: 42, 4: 52, 5: 58, 6: 65 } },
]
export const board = (id: BoardId): Board => BOARDS.find((b) => b.id === id)!

export const NAMES: Record<HeroId, string> = { claude: 'Claude', tofa: 'Tofa', airis: 'Air is...', barrel: 'Barrel', wifi: 'Wi-Fi', herring: 'Red Herring' }
/** What everybody is good for in every game. */
export const HELP: Record<Puzzle['type'], Record<HeroId, string>> = {
  worm: {
    claude: 'steps through a tree',
    tofa: 'jumps two squares',
    airis: 'makes it half as fast for 3 steps',
    barrel: 'holds it: it stays put',
    wifi: 'lures it back to its hole',
    herring: 'false trail: it runs away',
  },
  fort: {
    claude: '4 on all squares around',
    tofa: '2 up to two squares away',
    airis: 'all others hit +2 around her',
    barrel: '×2 right next to him',
    wifi: '3 on her row and column',
    herring: '×2 on the 3 steps up to him',
  },
  load: {
    claude: 'saws out one beam: click it',
    tofa: 'turns one crate: click ↻',
    airis: 'next to her flower: +2',
    barrel: 'carries one: drop it here',
    wifi: 'has found one more crate',
    herring: 'one square may stick out',
  },
}
export const RULE: Record<Puzzle['type'], string> = {
  worm: 'You take one step, then the worm takes two: sideways first. Trees stop it.',
  fort: 'They all walk up the path. Every step hurts by everybody who reaches it.',
  load: 'Every crate on board brings its Bills. This side up!',
}
