// The boards of the trial: two of every new kind, as they would come up in the third chapter.
import type { Attic } from './attic'
import type { Claw, Plush } from './claw'
import type { Duel } from './duel'
import type { Fire } from './fire'
import { JOINS, type HeroId, type Puzzle } from './puzzles'
import type { Square } from './square'

export type BoardId = 'village' | 'ends' | 'attic' | 'loft' | 'grabber' | 'bigone' | 'matinee' | 'evening' | 'jelly' | 'slime' | 'thing'
export type Crew = 3 | 4 | 5 | 6
export interface Board {
  id: BoardId
  /** How many people are there the first time. */
  crew: Crew
  puzzle: Puzzle
  /** The best anybody can do with three, four, five and six people. A test checks it. */
  best: Record<Crew, number>
  /** Goes up when a board is replaced. Stars from the old one do not count for the new one. */
  edition?: number
}
export const CREWS: Crew[] = [3, 4, 5, 6]
export const crewOf = (n: Crew): HeroId[] => JOINS.slice(0, n)
/** Nobody has to be good for something everywhere. In the attic and in a fight only one of those who join later has a part, and the others watch. In the village Vin Cent has a rule of his own, and Cider does what Barrel does. */
export function takesPart(p: Puzzle, id: HeroId): boolean {
  if (p.type !== 'duel' && JOINS.indexOf(id) < 3) return true
  if (p.type === 'attic') return id === 'barrel' ? !!p.barrel : id === 'cider' && !!p.cider
  if (p.type === 'duel') return p.help.who === id || ['claude', 'airis', 'barrel'].includes(id)
  return true
}
/** The groups that make a difference: the first three, and then with everybody who has a part. */
export const crewsFor = (p: Puzzle): Crew[] => CREWS.filter((n, i) => !i || takesPart(p, JOINS[n - 1]))
/** Everybody to be seen. Tofa is seasick: she is only up for a fight. */
export function peopleIn(p: Puzzle, n: Crew): HeroId[] {
  const here = crewOf(n).filter((id) => takesPart(p, id))
  return p.type === 'duel' ? ['claude', 'tofa', ...here.slice(1)] : here
}

/** One fire in the middle. Whoever saves the right one of the houses next to it, round after round, does well. */
const village: Fire = {
  type: 'fire', name: 'Nibble, by night', goals: [7, 13, 17],
  map: ['.######', '#.#.###', '###*###', '#######', '.#####.'], barrel: [0, 1], vincent: [0, 3], cider: [1, 4],
}
/** Two fires, and saving only houses right next to them is not enough. */
const ends: Fire = {
  type: 'fire', name: 'Fire at both ends', goals: [7, 12, 17],
  map: ['######.', '*#.####', '#######', '.##.##*', '#.#####'], barrel: [6, 1], vincent: [5, 1], cider: [4, 2],
}
/** One dead end is right behind the tile Barrel holds. With him Claude gets out of it again, and the other one is the end of the way. */
const attic: Attic = {
  type: 'attic', name: 'The Ancient Attic', goals: [5, 7, 9],
  map: ['... . ', '****.*', '*.. . ', '@*  **'], barrel: [4, 1],
}
/** Two dead ends again, top right and bottom right. The gap above Cider catches the eye, but it takes a throw to the side: into the corner, and back out on foot. */
const loft: Attic = {
  type: 'attic', name: 'The loft above it', goals: [6, 8, 11],
  map: ['..*@**', '.. .* ', '.**** ', '  * . ', '....**'], cider: [3, 4],
}
/** There are only two shrooms, both in the last pile. Who sees that has five ways to go on. */
const grabber: Claw = { type: 'claw', name: 'Claw-o-Matic', goals: [2, 3, 4], coins: 8, piles: ['BBj', 'sBg', 'sjjs', 'sj', 'jmsm'] }
/** There is only one jellyfish, at the bottom of the fourth pile, and two of the first five wish for it. After that there are ten ways. */
const bigone: Claw = { type: 'claw', name: 'The Big One', goals: [2, 3, 4], coins: 7, tips: true, piles: ['BsB', 'gsB', 'Bm', 'sgmj', 'mss'] }
/** Only the two rules. Red Herring is the one everybody asks for. */
const matinee: Square = {
  type: 'square', name: 'The matinee', goals: [5, 9, 20],
  foes: [
    { name: 'Conan the Traffic Cone', art: 'guard', asks: ['talk', 'fights'], loot: 5 }, { name: 'The Safe Bet', art: 'safeguard', asks: ['guards', 'guards', 'talk'], loot: 8 },
    { name: 'Cousin Bale', art: 'kindlebale', asks: ['guards', 'errands'], loot: 7 }, { name: 'Decaf Dan', art: 'caffiend', asks: ['talk', 'errands'], loot: 4 },
  ],
}
/** With a break. In the end all five go down, and what is left over tells what to strike out. */
const evening: Square = {
  type: 'square', name: 'The main event', goals: [6, 11, 31], gap: 2,
  foes: [
    { name: 'The Cardboard Champion', art: 'blando', asks: ['fights'], loot: 2 }, { name: 'The Bed Sheet', art: 'boolinen', asks: ['talk', 'talk', 'talk'], loot: 9 },
    { name: 'The Boxer', art: 'bandbox', asks: ['fights', 'talk', 'errands'], loot: 7 }, { name: 'Short Fuse', art: 'shortfuse', asks: ['fights', 'guards', 'errands'], loot: 9 },
    { name: 'Ferret Bueller', art: 'pilferret', asks: ['errands'], loot: 4 },
  ],
}

/** The first boss on the far shore. Only Red Herring helps, early on, so that everybody sees what he is good for. */
const jelly: Duel = {
  type: 'duel', name: 'Her Jelliness', art: 'jellyphase', hp: 22, goals: [14, 11, 8],
  moves: ['front', 'spikes', 'spikes', 'slam'], help: { who: 'herring', round: 3 },
}
/** It makes everybody yawn. Cider only joins in the town behind it, so the rocket is there the second time. */
const slime: Duel = {
  type: 'duel', name: 'Slime of the Times', art: 'mitoslime', hp: 26, goals: [16, 13, 10],
  moves: ['spikes', 'yawn', 'slam', 'front'], help: { who: 'cider', round: 5 },
}
/** The end of the chapter. Everybody is there, and Vin Cent sits down with it. */
const thing: Duel = {
  type: 'duel', name: 'The Thing in the Attic', art: 'boolinen', hp: 28, goals: [18, 15, 12],
  moves: ['front', 'yawn', 'slam', 'spikes'], help: { who: 'vincent', round: 5 },
}

export const BOARDS: Board[] = [
  { id: 'village', crew: 3, puzzle: village, best: { 3: 16, 4: 17, 5: 18, 6: 19 }, edition: 2 },
  { id: 'ends', crew: 4, puzzle: ends, best: { 3: 14, 4: 16, 5: 18, 6: 19 }, edition: 2 },
  { id: 'attic', crew: 3, puzzle: attic, best: { 3: 8, 4: 9, 5: 9, 6: 9 }, edition: 4 },
  { id: 'loft', crew: 3, puzzle: loft, best: { 3: 10, 4: 10, 5: 10, 6: 11 }, edition: 5 },
  { id: 'grabber', crew: 3, puzzle: grabber, best: { 3: 3, 4: 4, 5: 4, 6: 4 }, edition: 4 },
  { id: 'bigone', crew: 4, puzzle: bigone, best: { 3: 2, 4: 3, 5: 4, 6: 4 }, edition: 4 },
  { id: 'matinee', crew: 3, puzzle: matinee, best: { 3: 12, 4: 17, 5: 20, 6: 24 }, edition: 4 },
  { id: 'evening', crew: 4, puzzle: evening, best: { 3: 13, 4: 15, 5: 22, 6: 31 }, edition: 4 },
  { id: 'jelly', crew: 3, puzzle: jelly, best: { 3: 9, 4: 7, 5: 7, 6: 7 }, edition: 3 },
  { id: 'slime', crew: 5, puzzle: slime, best: { 3: 13, 4: 11, 5: 11, 6: 9 } },
  { id: 'thing', crew: 6, puzzle: thing, best: { 3: 14, 4: 13, 5: 11, 6: 11 } },
]
export const board = (id: BoardId): Board => BOARDS.find((b) => b.id === id)!

export const NAMES: Record<HeroId, string> = { claude: 'Claude', tofa: 'Tofa', airis: 'Air is...', barrel: 'Barrel', wifi: 'Wi-Fi', herring: 'Red Herring', vincent: 'Vin Cent', cider: 'Cider' }
export const PLUSH: Record<Plush, { name: string; art: string }> = {
  slime: { name: 'slime', art: 'mitoslime' }, ghost: { name: 'ghost', art: 'boolinen' }, jelly: { name: 'jellyfish', art: 'jellyphase' }, shroom: { name: 'mushroom', art: 'funkus' }, bird: { name: 'big bird', art: 'choco_milk' },
}
export const RULE: Record<Puzzle['type'], string> = {
  fire: 'Every round you make any one house safe. Then the fire jumps to all houses next to it.',
  attic: 'Every tile you leave is gone. Try to find everything there is.',
  claw: 'Everybody wishes for two. The claw only ever gets the top one of a pile.',
  square: 'Hit all weak spots, and the foe goes down. Whoever fought sits out the next fight.',
  duel: 'One move per round. Getting hit costs 2 more rounds.',
}
/** What is new as soon as somebody is there. */
export function habit(p: Puzzle, id: HeroId): string {
  if (!takesPart(p, id)) return ''
  if (p.type === 'fire') return { barrel: 'Barrel stands in front of one house. It never burns.', vincent: 'Vin Cent sleeps in one house. If it catches fire he wakes up and puts out everything next to it.', cider: 'Cider does the same as Barrel, in front of another house.' }[id as string] ?? ''
  if (p.type === 'attic') return { barrel: 'Barrel holds up one tile. You can walk over it twice.', cider: 'Step onto Cider’s tile, and he throws you over one square, in any direction.' }[id as string] ?? ''
  if (p.type === 'duel') return { herring: 'Red Herring makes it look away once. Then the big swing counts ×2.', barrel: 'Barrel stops a slam. Then it stands wide open for a round.', vincent: 'Vin Cent has a drink with it. In that round it does nothing.', cider: 'Cider’s rocket lands in its round, whoever moves.' }[id as string] ?? ''
  // The two booths need no explanation: there everybody has two symbols, or two wishes, and they are there to be seen.
  return ''
}
