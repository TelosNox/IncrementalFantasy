// The six boards of the trial: two of every new kind, as they would come up in the second chapter.
import { JOINS, type HeroId, type Lure, type Puzzle, type Story, type Worm } from './puzzles'

export type BoardId = 'life' | 'mess' | 'pond' | 'toll' | 'farm' | 'wood'
export type Crew = 3 | 4 | 5 | 6
export interface Board {
  id: BoardId
  /** How many people are there the first time. */
  crew: Crew
  puzzle: Puzzle
  /** The best anybody can do with three, four, five and six people. A test checks it. */
  best: Record<Crew, number>
}
export const CREWS: Crew[] = [3, 4, 5, 6]
export const crewOf = (n: Crew): HeroId[] => JOINS.slice(0, n)

/** Only Wi-Fi helps here. Red Herring comes in at the officers' mess, the one place that takes two helpers. */
const life: Story = {
  type: 'story', name: 'Claude’s life story', goals: [24, 32, 45], twice: 6,
  lines: [
    { size: 3, plain: 'I grew up in a small village.', brag: 'I grew up in a castle. A small one.' },
    { size: 5, plain: 'We had a water tank.', brag: 'We had a lake. On stilts.' },
    { size: 2, plain: 'I took the train to the city.', brag: 'I took the train. First class.' },
    { size: 4, plain: 'I applied at the company.', brag: 'The company applied to me.' },
    { size: 12, plain: 'They gave me a mop.', brag: 'They made me a general. On day one.' },
    { size: 6, plain: 'I worked in the basement.', brag: 'I worked on a floor that does not exist.' },
    { size: 11, plain: 'Once I saw the great Severance.', brag: 'Severance wanted my autograph.' },
    { size: 9, plain: 'We drove to my village.', brag: 'I drove. With my eyes closed.' },
    { size: 7, plain: 'There was a dragon on the road.', brag: 'There was a dragon. I told it off.' },
    { size: 10, plain: 'Then the village burned down.', brag: 'I put the fire out. By staring at it.' },
  ],
}
const mess: Story = {
  type: 'story', name: 'The officers’ mess', goals: [28, 40, 48], twice: 7, barks: 8,
  lines: [
    { size: 2, plain: 'I am new here.', brag: 'I am new, but you have heard of me.' },
    { size: 4, plain: 'This is my uniform.', brag: 'I designed this uniform.' },
    { size: 12, plain: 'I came on foot.', brag: 'I swam here. Pulling the ship.' },
    { size: 7, plain: 'I can march in step.', brag: 'I invented the left foot.' },
    { size: 5, plain: 'I like the soup.', brag: 'I caught the soup myself.' },
    { size: 11, plain: 'I have seen the president.', brag: 'The president calls me Dad.' },
    { size: 8, plain: 'I was in a fight once.', brag: 'I won a war once. Before breakfast.' },
    { size: 9, plain: 'I have a sword.', brag: 'My sword outranks all of you.' },
    { size: 1, plain: 'I get seasick.', brag: 'I hardly ever get seasick.' },
    { size: 6, plain: 'I should be going.', brag: 'I should go. The sea is waiting for me.' },
  ],
}
/** One trap: it gets stuck between the trees in the middle while we go around. */
const pond: Worm = {
  type: 'worm', name: 'The duck pond', w: 7, h: 5, start: [0, 1], exit: [6, 0], hole: [6, 1], goals: [20, 16, 10],
  trees: [[0, 0], [2, 0], [3, 2], [2, 3], [5, 3]], friends: [[1, 2], [1, 4], [3, 1], [4, 1], [2, 2]],
}
/** Two traps: it comes from below, no single place holds it long enough, and hiding in the corner leads nowhere. */
const toll: Worm = {
  type: 'worm', name: 'The Toll Worm', w: 8, h: 6, start: [0, 2], exit: [7, 3], hole: [2, 5], goals: [20, 16, 10],
  trees: [[0, 0], [3, 1], [5, 1], [6, 1], [6, 2], [1, 3], [3, 3], [4, 3], [1, 4], [0, 5], [3, 5]], friends: [[6, 5], [2, 1], [4, 0], [2, 2], [5, 3]],
}
const farm: Lure = {
  type: 'lure', name: 'The farm', w: 7, h: 5, home: [6, 2], goals: [9, 6, 4],
  trees: [[0, 0], [6, 0], [0, 1], [4, 1], [5, 1], [1, 2]], birds: [[1, 1], [2, 2], [5, 4], [6, 1]],
}
const wood: Lure = {
  type: 'lure', name: 'The edge of the wood', w: 8, h: 6, home: [7, 2], goals: [9, 6, 4],
  trees: [[5, 0], [0, 1], [4, 1], [6, 2], [4, 3], [2, 4], [4, 4], [6, 4], [1, 5]], birds: [[1, 0], [7, 0], [2, 5], [1, 2]],
}

export const BOARDS: Board[] = [
  { id: 'life', crew: 3, puzzle: life, best: { 3: 33, 4: 39, 5: 46, 6: 46 } },
  { id: 'mess', crew: 5, puzzle: mess, best: { 3: 30, 4: 36, 5: 44, 6: 51 } },
  { id: 'farm', crew: 3, puzzle: farm, best: { 3: 6, 4: 4, 5: 3, 6: 3 } },
  { id: 'wood', crew: 4, puzzle: wood, best: { 3: 7, 4: 5, 5: 4, 6: 4 } },
  { id: 'pond', crew: 3, puzzle: pond, best: { 3: 13, 4: 11, 5: 9, 6: 9 } },
  { id: 'toll', crew: 3, puzzle: toll, best: { 3: 13, 4: 12, 5: 9, 6: 9 } },
]
export const board = (id: BoardId): Board => BOARDS.find((b) => b.id === id)!

export const NAMES: Record<HeroId, string> = { claude: 'Claude', tofa: 'Tofa', airis: 'Air is...', barrel: 'Barrel', wifi: 'Wi-Fi', herring: 'Red Herring', vincent: 'Vin Cent', cider: 'Cider' }
export const RULE: Record<Puzzle['type'], string> = {
  story: 'Claude tells it from top to bottom. Click to exaggerate. Each exaggeration must beat the last one above it, or they yawn.',
  worm: 'You take one step, then it takes two: sideways first. Trees stop it, and so do your friends.',
  lure: 'Click a square to put down greens. The closest bird that sees them in a straight line runs there. Get Banana into the stable.',
}
/** What is new about a story as soon as somebody is there. */
export const HABITS: Partial<Record<HeroId, string>> = {
  barrel: 'Barrel falls asleep every time two sentences in a row get no applause. Then everybody forgets the last exaggeration.',
  wifi: 'Wi-Fi sells one sentence twice.',
  herring: 'Red Herring barks once. Everybody forgets.',
}
