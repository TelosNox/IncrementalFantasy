// The six small games as pure functions. Every round ends with 0 to 4 stars.
import { BREEDS, JOBS, hero, type BreedId, type HeroId, type Kind, type OrbType, type StationId } from './content'
import { kingReady, lengthOf, makeStage, shareOf, type Book, type StagePuzzle } from './duel'
import { rng, shuffle, type Rng } from './random'

export { rng, shuffle, type Rng }

// --- Reactor: which doors are worth it? -------------------------------------

/** What is special about a door. New ones turn up as the Reactor gets better. */
export type DoorRule = 'left' | 'alone' | 'crowd'
export const LEFT_BONUS = 5
export const CROWD_BONUS = 2

export interface Door {
  /** It opens if the people in front of it bring all of these; the same symbol twice takes two people. */
  asks: Kind[]
  loot: number
  rule: DoorRule | null
}
export interface RaidPuzzle {
  type: 'raid'
  /** More doors than five people can open. */
  doors: Door[]
  crew: HeroId[]
  /** Door of every crew member. */
  at: number[]
  /** The most that can be carried out. */
  best: number
}

/** Which of the symbols on a door are covered, in the order they are shown. */
export function covered(p: RaidPuzzle, door: number): boolean[] {
  const brought = p.crew.flatMap((id, i) => (p.at[i] === door ? hero(id).skills : []))
  return p.doors[door].asks.map((k) => {
    const i = brought.indexOf(k)
    if (i >= 0) brought.splice(i, 1)
    return i >= 0
  })
}
export const inside = (p: RaidPuzzle, door: number): number => p.at.filter((d) => d === door).length
export const opens = (p: RaidPuzzle, door: number): boolean => covered(p, door).every(Boolean) && (p.doors[door].rule !== 'alone' || inside(p, door) === 1)

/** What every door brings as things stand. */
export function doorLoot(p: RaidPuzzle): number[] {
  const open = p.doors.map((_, d) => opens(p, d))
  return p.doors.map(({ loot, rule }, d) => (!open[d] ? 0 : loot + (rule === 'left' && open[d - 1] ? LEFT_BONUS : 0) + (rule === 'crowd' ? CROWD_BONUS * inside(p, d) : 0)))
}
export const raidLoot = (p: RaidPuzzle): number => doorLoot(p).reduce((a, b) => a + b, 0)

/** Every way to send five people through the doors: what it brings, and which doors open. */
function everyRaid(p: RaidPuzzle, visit: (loot: number, open: string) => void): void {
  const n = p.doors.length
  const q = { ...p, at: [0, 0, 0, 0, 0] }
  for (let k = 0; k < n ** 5; k++) {
    for (let i = 0, v = k; i < 5; i++, v = Math.floor(v / n)) q.at[i] = v % n
    const loot = doorLoot(q)
    visit(loot.reduce((a, b) => a + b, 0), loot.map((x) => (x ? 1 : 0)).join(''))
  }
}

function makeRaid(r: Rng, level: number, heroes: HeroId[]): RaidPuzzle {
  const num = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const sizes = level < 2 ? [2, 3, 3] : level < 6 ? [2, 2, 3, 3] : [2, 3, 3, 3]
  const rules: DoorRule[] = level < 8 ? [] : level < 14 ? ['left'] : level < 20 ? shuffle<DoorRule>(['left', 'alone'], r) : shuffle<DoorRule>(['left', 'alone', 'crowd'], r).slice(0, 2)
  let spare: RaidPuzzle | null = null
  for (let tries = 0; tries < 300; tries++) {
    const crew = shuffle(heroes, r).slice(0, 5)
    const has = [...new Set(crew.flatMap((id) => hero(id).skills))]
    const doors: Door[] = shuffle(sizes, r).map((size) => {
      const asks = shuffle(has, r).slice(0, size)
      if (level >= 4 && size > 2 && r() < 0.4) asks[1] = asks[0]
      return { asks: asks.sort(), loot: size * 2 + num(0, 4), rule: null }
    })
    for (const rule of rules) {
      const free = doors.map((_, d) => d).filter((d) => !doors[d].rule && (rule !== 'left' || d > 0))
      const door = doors[free[Math.floor(r() * free.length)]]
      door.rule = rule
      if (rule !== 'alone') continue
      door.asks = [...hero(crew[num(0, 4)]).skills].sort()
      door.loot = num(5, 9)
    }
    const p: RaidPuzzle = { type: 'raid', doors, crew, at: shuffle([0, 1, 2, num(0, doors.length - 1), num(0, doors.length - 1)], r), best: 0 }
    // The best of every set of doors: worth a thought only if another set comes close, and if there is no way to open them all.
    const sets = new Map<string, number>()
    let ways = 0
    everyRaid(p, (loot, open) => {
      sets.set(open, Math.max(sets.get(open) ?? 0, loot))
      if (loot > p.best) {
        p.best = loot
        ways = 0
      }
      if (loot === p.best) ways++
    })
    if (!p.best || [...sets.keys()].some((open) => !open.includes('0')) || raidLoot(p) > p.best / 2) continue
    // Half of the time the richest door is a trap.
    const rich = doors.reduce((a, d, i) => (d.loot > doors[a].loot ? i : a), 0)
    if (level > 1 && r() < 0.6 && [...sets].some(([open, loot]) => loot === p.best && open[rich] === '1')) continue
    spare ??= p
    const close = [...sets.values()].filter((v) => v < p.best && v >= p.best * 0.7).length
    if (close >= 2 && ways <= (level < 2 ? 12 : 6)) return p
  }
  return spare!
}

/** How good an answer with a clear best is. */
const shareStars = (q: number): number => (q >= 1 ? 4 : q >= 0.85 ? 3 : q >= 0.7 ? 2 : q >= 0.5 ? 1 : 0)

// --- Forge: in which order? -------------------------------------------------

export interface Orb {
  type: OrbType
  n: number
}

export interface ForgePuzzle {
  type: 'forge'
  /** The first three are in the sword, the rest lies on the bench. */
  orbs: Orb[]
}

/** What Poison takes from the next Materia. */
const POISON = 5

/** What every Materia in the sword adds, from left to right. */
export function forgeSteps(orbs: Orb[]): number[] {
  const out: number[] = []
  const sword = orbs.slice(0, 3)
  const mixed = new Set(sword.map((o) => o.type)).size === 3
  let mult = 1
  let last = 0
  let less = 0
  sword.forEach((o, i) => {
    if (o.type === 'double') {
      mult *= 2
      less = 0
      out.push(0)
      return
    }
    const base = {
      fire: o.n, poison: o.n, echo: last, opener: i === 0 ? o.n : 0, finale: i === 2 ? o.n : 0,
      ice: sword[i - 1]?.type === 'fire' ? 2 * o.n : o.n, rainbow: mixed ? o.n : 0,
    }[o.type]
    const v = Math.max(0, base * mult - less)
    mult = 1
    less = o.type === 'poison' ? POISON : 0
    if (v) last = v
    out.push(v)
  })
  return out
}
export const forgeValue = (orbs: Orb[]): number => forgeSteps(orbs).reduce((a, b) => a + b, 0)

export function bestForge(orbs: Orb[]): number {
  let best = 0
  for (const a of orbs) for (const b of orbs) for (const c of orbs) if (a !== b && b !== c && a !== c) best = Math.max(best, forgeValue([a, b, c]))
  return best
}

function makeForge(r: Rng, level: number): ForgePuzzle {
  const size = level < 1 ? 3 : level < 6 ? 4 : 5
  const num = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  for (;;) {
    // Something new every few levels, and the newest is always among them at first.
    const extra = (['ice', 'poison', 'rainbow'] as OrbType[]).slice(0, level < 7 ? 0 : level < 13 ? 1 : level < 19 ? 2 : 3)
    const pool: OrbType[] = ['fire', 'fire', 'double', 'echo', 'opener', 'finale', ...extra]
    const fresh = [7, 13, 19].some((at) => level >= at && level < at + 3) ? extra.slice(-1) : []
    const types: OrbType[] = level < 1 ? ['fire', 'double', 'echo'] : [...fresh, ...shuffle(pool.filter((t) => !fresh.includes(t)), r)].slice(0, size)
    const range: Record<OrbType, [number, number]> = { fire: [4, 9], double: [0, 0], echo: [0, 0], opener: [7, 12], finale: [7, 12], ice: [4, 8], poison: [10, 14], rainbow: [8, 13] }
    const orbs = shuffle(types.map((type): Orb => ({ type, n: num(...range[type]) })), r)
    const best = bestForge(orbs)
    if (best > 0 && forgeStars({ type: 'forge', orbs }) <= 1) return { type: 'forge', orbs }
  }
}

const forgeStars = (p: ForgePuzzle): number => shareStars(forgeValue(p.orbs) / bestForge(p.orbs))

// --- Fort Condo: where does everybody stand? --------------------------------

export type Pt = [number, number]
export const FORT = { w: 14, h: 7 }
export const BALCONIES: Pt[] = [[2, 6], [4.5, 4.5], [7, 3.5], [9.5, 4.5], [12, 6]]

export interface FortPuzzle {
  type: 'fort'
  /** The way of the Meteor, one dot per moment. */
  path: Pt[]
  /** Balcony of Cider, Barrel and Vin Cent. */
  at: number[]
}

/** Thrower 0 throws far, 1 close, 2 straight up. */
export function reaches(thrower: number, balcony: number, [x, y]: Pt): boolean {
  const [bx, by] = BALCONIES[balcony]
  const d = Math.hypot(x - bx, y - by)
  if (thrower === 0) return d >= 3.4 && d <= 5.2 && y < by
  if (thrower === 1) return d <= 2.6
  return Math.abs(x - bx) <= 1.05 && y < by
}
export const fortHits = (p: FortPuzzle): boolean[] => p.path.map((dot) => p.at.some((b, t) => reaches(t, b, dot)))
const countHits = (p: FortPuzzle): number => fortHits(p).filter(Boolean).length

function everyFort(p: FortPuzzle): number[] {
  const out: number[] = []
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) if (a !== b && b !== c && a !== c) out.push(countHits({ ...p, at: [a, b, c] }))
  return out
}

function makeFort(r: Rng): FortPuzzle {
  for (;;) {
    const flip = r() < 0.5
    const from: Pt = [14 + r(), r() * 2.5 - 0.5]
    const to: Pt = [r() * 5 - 1, 2 + r() * 4.5]
    const bend: Pt = [3 + r() * 9, r() * 5 - 1]
    const path = Array.from({ length: 14 }, (_, i): Pt => {
      const t = i / 13
      const x = (1 - t) ** 2 * from[0] + 2 * t * (1 - t) * bend[0] + t * t * to[0]
      const y = (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * bend[1] + t * t * to[1]
      return [flip ? 14 - x : x, y]
    })
    const p: FortPuzzle = { type: 'fort', path, at: shuffle([0, 1, 2, 3, 4], r).slice(0, 3) }
    const all = everyFort(p).sort((a, b) => b - a)
    // Worth a look: the best places beat the usual ones clearly, and the start is not among the good ones.
    if (all[0] >= 8 && all[0] - all[30] >= 3 && countHits(p) <= all[0] - 3) return p
  }
}
export const bestFort = (p: FortPuzzle): number => Math.max(...everyFort(p))

// --- Choco Ranch: which two make the missing one? ---------------------------

export interface RanchPuzzle {
  type: 'ranch'
  pair: [BreedId | null, BreedId | null]
  /** Nothing left to discover: a customer wants one you have bred before. */
  order: BreedId | null
}

export const childOf = (a: BreedId, b: BreedId): BreedId | null =>
  BREEDS.find((q) => q.parents && ((q.parents[0] === a && q.parents[1] === b) || (q.parents[0] === b && q.parents[1] === a)))?.id ?? null

/** Bred birds that are still missing although both parents are here. */
export const riddles = (flock: BreedId[]): BreedId[] =>
  BREEDS.filter((b) => b.parents && !flock.includes(b.id) && b.parents.every((q) => flock.includes(q))).map((b) => b.id)

function makeRanch(r: Rng, flock: BreedId[]): RanchPuzzle {
  const bred = BREEDS.filter((b) => b.parents && flock.includes(b.id)).map((b) => b.id)
  return { type: 'ranch', pair: [null, null], order: riddles(flock).length || !bred.length ? null : bred[Math.floor(r() * bred.length)] }
}

// --- Bar: which job? --------------------------------------------------------

export type JobType = 'quick' | 'long' | 'rare'
export interface Job {
  type: JobType
  name: string
  stars: number
  /** Long jobs close the bar for so many runs. */
  runs: number
  /** Rare jobs bring something for another station. */
  gift: { station: StationId; what: 'crates' | 'goods' } | null
}
export interface BarPuzzle {
  type: 'bar'
  jobs: Job[]
  pick: number | null
}

function makeBar(r: Rng, open: StationId[]): BarPuzzle {
  const one = (list: string[]) => list[Math.floor(r() * list.length)]
  const others = open.filter((s) => s !== 'bar')
  const station = others[Math.floor(r() * others.length)] ?? 'raid'
  return {
    type: 'bar',
    pick: null,
    jobs: [
      { type: 'quick', name: one(JOBS.quick), stars: r() < 0.5 ? 1 : 2, runs: 0, gift: null },
      { type: 'long', name: one(JOBS.long), stars: 4, runs: r() < 0.5 ? 2 : 3, gift: null },
      { type: 'rare', name: one(JOBS.rare), stars: 0, runs: 0, gift: { station, what: r() < 0.5 ? 'crates' : 'goods' } },
    ],
  }
}

// --- All of them ------------------------------------------------------------

export type Puzzle = RaidPuzzle | ForgePuzzle | FortPuzzle | RanchPuzzle | BarPuzzle | StagePuzzle

/** Every so many levels a station needs you, whatever else it can do by itself. */
export const TENTH = 10

export interface PuzzleInput {
  seed: number
  round: number
  level: number
  heroes: HeroId[]
  open: StationId[]
  book: Book
  flock: BreedId[]
}

export function makePuzzle(s: StationId, q: PuzzleInput): Puzzle {
  const r = rng(q.seed * 7919 + q.round * 104729 + s.charCodeAt(0) * 131 + s.charCodeAt(1))
  switch (s) {
    case 'raid': return makeRaid(r, q.level, q.heroes)
    case 'forge': return makeForge(r, q.level)
    case 'fort': return makeFort(r)
    case 'ranch': return makeRanch(r, q.flock)
    case 'bar': return makeBar(r, q.open)
    case 'stage': return makeStage(r, (q.level + 1) % TENTH === 0 && kingReady(q.book), q.book, q.heroes)
  }
}

/** Can the round be finished as it stands? */
export function complete(p: Puzzle): boolean {
  if (p.type === 'ranch') return !!p.pair[0] && !!p.pair[1]
  if (p.type === 'bar') return p.pick !== null
  if (p.type === 'stage') return p.turns.length === lengthOf(p)
  return true
}

/** Stars for the puzzle as it stands right now, 0 to 4. */
export function starsOf(p: Puzzle, seed: number, flock: BreedId[]): number {
  switch (p.type) {
    case 'raid': return shareStars(raidLoot(p) / p.best)
    case 'forge': return forgeStars(p)
    case 'fort': return Math.max(0, 4 - (bestFort(p) - countHits(p)))
    case 'ranch': {
      if (!p.pair[0] || !p.pair[1]) return 0
      const child = childOf(p.pair[0], p.pair[1])
      return child && (!flock.includes(child) || child === p.order) ? 4 : 1
    }
    case 'bar': return p.pick === null ? 0 : p.jobs[p.pick].stars
    case 'stage': return [0.2, 0.45, 0.7, 0.95].filter((x) => shareOf(p) >= x).length
  }
}
