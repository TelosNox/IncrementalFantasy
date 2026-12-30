// The kinds of puzzle on the map as pure functions. Every node has one fixed puzzle of its own.
// What changes from one time to the next is the group: more people, more marbles, a can opener.
import type { Kind } from '../journey/content'
import { bestValue, lessIsMore as fewer, starsFor as starsOf, type HeroId, type Lure, type Story, type Worm } from '../squelch/puzzles'
import { bestValue as bestFar, lessIsMore as quicker, starsFor as starsFar, type Puzzle as Far } from '../shore/puzzles'

export type { HeroId }
export type MarbleId = 'fire' | 'spark' | 'opener' | 'echo' | 'double' | 'finale' | 'twin'

/** What the group brings along. */
export interface Party {
  crew: HeroId[]
  marbles: MarbleId[]
  /** Swings go through steel. */
  opener?: boolean
}

// --- Reactor: who goes through which door? ----------------------------------

/** The two symbols everybody brings to a door. */
export const SYMBOLS: Record<HeroId, [Kind, Kind]> = {
  claude: ['fights', 'talk'],
  barrel: ['guards', 'terrain'],
  tofa: ['errands', 'fights'],
  airis: ['talk', 'terrain'],
  herring: ['guards', 'errands'],
  wifi: ['terrain', 'errands'],
  vincent: ['fights', 'guards'],
  cider: ['errands', 'talk'],
}
/** Brings more if the door to the left is open too, or opens for a single person only. */
export type DoorRule = 'left' | 'alone'
export const LEFT = 5
export interface Door { asks: Kind[]; loot: number; rule?: DoorRule }
export interface Reactor { type: 'reactor'; doors: Door[]; goals: Goals }

/** Values for one, two and three stars. */
export type Goals = [number, number, number]

/** Which symbols of a door are covered, in the order they are shown. `at` is the door of everybody in the crew, -1 is nowhere. */
export function covered(p: Reactor, crew: HeroId[], at: number[], door: number): boolean[] {
  const brought = crew.flatMap((id, i) => (at[i] === door ? SYMBOLS[id] : []))
  return p.doors[door].asks.map((k) => {
    const i = brought.indexOf(k)
    if (i >= 0) brought.splice(i, 1)
    return i >= 0
  })
}
/** What every door brings as things stand. */
export function doorLoot(p: Reactor, crew: HeroId[], at: number[]): number[] {
  const open = p.doors.map(({ rule }, d) => covered(p, crew, at, d).every(Boolean) && (rule !== 'alone' || crew.filter((_, i) => at[i] === d).length === 1))
  return p.doors.map(({ loot, rule }, d) => (open[d] ? loot + (rule === 'left' && open[d - 1] ? LEFT : 0) : 0))
}

// --- Forge: in which order? -------------------------------------------------

export interface MarbleDef { id: MarbleId; name: string; color: string; about: string }
export const MARBLES: Record<MarbleId, MarbleDef> = {
  fire: { id: 'fire', name: 'Fire', color: '#ff6a5a', about: '+5' },
  spark: { id: 'spark', name: 'Spark', color: '#ffd34f', about: '+3 per marble before it' },
  opener: { id: 'opener', name: 'Opener', color: '#5ad6d6', about: '+6 in the first hole' },
  echo: { id: 'echo', name: 'Echo', color: '#58d98c', about: 'repeats the last' },
  double: { id: 'double', name: 'Double', color: '#62b6ff', about: 'next one ×2' },
  finale: { id: 'finale', name: 'Finale', color: '#c08cff', about: '+9 in the last hole' },
  twin: { id: 'twin', name: 'Twin', color: '#ff9ed2', about: '+4 here and opposite' },
}
export interface Forge { type: 'forge'; sockets: number; /** It has to balance on its middle hole: what one side has more than the other does not count. */ even?: boolean; goals: Goals }
/** What is in every hole, from left to right. Holes may stay empty: then the next marble simply comes after the one before. */
export type Sword = (MarbleId | null)[]
/** Puts a marble into this hole. Whoever was in there goes where it came from, or out. */
export function putIn(order: Sword, id: MarbleId, to: number): Sword {
  const next = Array.from({ length: Math.max(order.length, to + 1) }, (_, i) => order[i] ?? null), from = next.indexOf(id)
  if (from >= 0) next[from] = next[to]
  next[to] = id
  return next
}
/** The others stay where they are. */
export const takeOut = (order: Sword, id: MarbleId): Sword => order.map((m) => (m === id ? null : m))

/** What Twin adds, and once more in the hole opposite. */
export const TWIN = 4

/** What every marble adds in its own hole, from left to right. */
function ownSteps(sockets: number, order: Sword): number[] {
  let mult = 1
  let last = 0
  let before = -1
  return order.map((id, i) => {
    if (!id) return 0
    before++
    if (id === 'double') return (mult *= 2), 0
    const v = { fire: 5, spark: 3 * before, opener: i ? 0 : 6, echo: last, finale: i === sockets - 1 ? 9 : 0, twin: TWIN }[id] * mult
    mult = 1
    if (v) last = v
    return v
  })
}
/** What Twin adds at the other end, even if nothing is in there. In the middle there is no other end. */
export function opposite({ sockets }: Pick<Forge, 'sockets'>, order: Sword): { at: number; adds: number } | null {
  const i = order.indexOf('twin'), at = sockets - 1 - i
  return i < 0 || at === i ? null : { at, adds: ownSteps(sockets, order)[i] }
}
/** What every hole of the sword adds. */
export function forgeSteps(p: Pick<Forge, 'sockets'>, order: Sword): number[] {
  const own = ownSteps(p.sockets, order), twin = opposite(p, order)
  return Array.from({ length: p.sockets }, (_, i) => (own[i] ?? 0) + (twin?.at === i ? twin.adds : 0))
}
/** Both sides of the middle, and what does not count because one of them is heavier. */
export function sides(p: Pick<Forge, 'sockets' | 'even'>, order: Sword): { left: number; right: number; lost: number } {
  const steps = forgeSteps(p, order), half = p.sockets >> 1, sum = (all: number[]) => all.reduce((a, b) => a + b, 0)
  const [left, right] = [sum(steps.slice(0, half)), sum(steps.slice(p.sockets - half))]
  return { left, right, lost: p.even ? Math.abs(left - right) : 0 }
}

// --- Bar: who is served next? -----------------------------------------------

export interface Guest {
  name: string
  art: string
  /** How long the drink takes, how long they wait at most, and what they pay. */
  takes: number
  waits: number
  tip: number
  /** Pays more when served right after this guest. */
  friend?: number
}
export const FRIEND = 4
export interface Bar { type: 'bar'; guests: Guest[]; goals: Goals }

export interface Served { guest: number; from: number; to: number; tip: number }
/** What somebody changes behind the bar, just by being there. */
export const BAR_HELP: Partial<Record<HeroId, string>> = { tofa: 'every drink 1 quicker', airis: 'everybody waits 1 longer', herring: 'the first drink takes no time' }
/** How long the drink takes, unless it is the free one. */
export const pours = (p: Bar, crew: HeroId[], guest: number): number => Math.max(1, p.guests[guest].takes - (crew.includes('tofa') ? 1 : 0))
export const takes = (p: Bar, crew: HeroId[], guest: number, turn: number): number => (crew.includes('herring') && turn === 0 ? 0 : pours(p, crew, guest))
export const waits = (p: Bar, crew: HeroId[], guest: number): number => p.guests[guest].waits + (crew.includes('airis') ? 1 : 0)
/** One guest after the other. Whoever has waited too long leaves without paying, but the drink was poured. */
export function serve(p: Bar, crew: HeroId[], order: number[]): Served[] {
  let t = 0
  return order.map((guest, turn) => {
    const from = t
    t += takes(p, crew, guest, turn)
    const { tip, friend } = p.guests[guest]
    return { guest, from, to: t, tip: t > waits(p, crew, guest) ? 0 : tip + (turn && friend === order[turn - 1] ? FRIEND : 0) }
  })
}

// --- Boss: one move after the other -----------------------------------------

/** open: nothing. spikes: hurt whoever swings. slam: hits unless Barrel stops it, and then it stands open for a round. Nobody else can, not even Air is... front: swings bounce off. back: swings count twice. yawn: whoever moves falls asleep. heap: fallen to pieces, nothing hits. asleep: hits count twice. nod: falls asleep if nobody is loud. */
export type Move = 'open' | 'spikes' | 'slam' | 'front' | 'back' | 'yawn' | 'heap' | 'asleep' | 'nod'
/** What only this one boss does. heap: falls to pieces after every hit. sleeper: sleeps from the start until somebody is loud. fuse: goes off if nobody steps on it. */
export type Quirk = 'heap' | 'sleeper' | 'fuse'
export interface Boss { type: 'boss'; name: string; art: string; hp: number; moves: Move[]; quirk?: Quirk; /** The only one of the helpers who takes part. The others watch. */ helper?: HeroId; goals: Goals; /** Rounds after which it gives up out of boredom. */ limit: number }

export interface Act { name: string; about: string }
/** Vin Cent and Cider only join where four fight and one helps from the side. */
export type Actor = Exclude<HeroId, 'vincent' | 'cider'>
/** Everybody has exactly one thing they do. */
export const ACTS: Record<Actor, Act> = {
  claude: { name: 'Swing', about: 'the big sword' },
  barrel: { name: 'Bash', about: 'stops a slam' },
  tofa: { name: 'Wind up', about: 'next swing ×2' },
  airis: { name: '“Excuse me?”', about: 'it listens for 2 rounds' },
  herring: { name: 'False trail', about: 'next round it turns away. Every 4 rounds' },
  wifi: { name: 'Pinch', about: 'steals its next move' },
}
/** Claude, Tofa, Air is... and Barrel take part everywhere, and of these never more than one with a rule of their own. */
export const HELPERS: HeroId[] = ['wifi', 'herring']
/** Who takes part in this fight. */
export const fighters = (p: Boss, crew: HeroId[]): Actor[] => (crew as Actor[]).filter((id) => !p.helper || id === p.helper || !HELPERS.includes(id))
export interface Fight {
  hp: number; round: number; hits: number; ready: boolean; stunned: boolean; turned: boolean
  /** Moves Wi-Fi has stolen so far. */
  stolen: number
  /** In pieces for this round. */
  heap: boolean
  dozes: boolean
  /** Rounds until it goes off. */
  fuse: number
  /** In which round somebody can move again. */ asleep: Partial<Record<HeroId, number>>
}
export const HIT = 2
export const SLEEP = 2
/** So many rounds from one false trail to the next. With less, going round in circles would beat every boss, whatever it does. */
export const TRAIL = 4
/** The fuse burns for so many rounds. Going off counts as so many hits. */
export const FUSE = 5
export const BOOM = 2
/** Everybody else moves quietly. */
export const LOUD: HeroId[] = ['claude', 'barrel']
export const startFight = (p: Boss): Fight => ({ hp: p.hp, round: 0, hits: 0, ready: false, stunned: false, turned: false, stolen: 0, heap: false, dozes: p.quirk === 'sleeper', fuse: FUSE, asleep: {} })
/** What it would do in that round if nobody interfered. */
export const moveAt = (p: Boss, round: number): Move => p.moves[round % p.moves.length]
/** What it does right now. */
export const moveNow = (p: Boss, f: Fight): Move => (f.heap ? 'heap' : f.dozes ? 'asleep' : f.turned ? 'back' : f.stunned ? 'open' : moveAt(p, f.round + f.stolen))
/** What it is going to do in so many rounds, as things stand. */
export const moveIn = (p: Boss, f: Fight, rounds: number): Move => (rounds ? moveAt(p, f.round + f.stolen + rounds) : moveNow(p, f))
const drowsy = (m: Move): boolean => m === 'asleep' || m === 'nod'
/** What comes next, and what that depends on. Whoever sleeps goes on sleeping while everybody is quiet, and whoever falls to pieces does so when hit. The move in the list passes meanwhile. */
export function nextUp(p: Boss, f: Fight): [when: string, then: Move][] {
  const now = moveNow(p, f), then = moveIn(p, f, 1)
  return drowsy(now) ? [['loud', then], ['quiet', 'asleep']] : p.quirk === 'heap' && now !== 'heap' ? [['hit', 'heap'], ['else', then]] : [['', then]]
}
/** What Wi-Fi's pinch takes away. Wi-Fi is quiet: what the boss sleeps through is gone anyway, so it is the one after that. */
export const prey = (p: Boss, f: Fight): Move => moveIn(p, f, drowsy(moveNow(p, f)) ? 2 : 1)
export const SWING = 4
export const canAct = (f: Fight, id: HeroId): boolean => (f.asleep[id] ?? 0) <= f.round
export const overAt = (p: Boss, f: Fight): boolean => f.hp <= 0 || f.round >= p.limit

/** One round: what somebody does, against what the boss does. */
export function act(p: Boss, f: Fight, id: HeroId, opener = false): Fight {
  const plain = moveNow(p, f)
  // It listens to Air is..., unless it is in pieces or asleep anyway. Once its arm is up only Barrel can stop it: she has to speak a round earlier.
  const now = id === 'airis' && plain !== 'heap' && plain !== 'asleep' && plain !== 'slam' ? 'open' : plain
  const move = opener && now === 'front' ? 'open' : now
  let { hp, hits, ready } = f
  if (id === 'claude') {
    hp -= (move === 'front' || move === 'heap' ? 0 : move === 'back' || move === 'asleep' ? 2 : 1) * SWING * (ready ? 2 : 1)
    ready = false
    if (move === 'spikes') hits++
  }
  if (id === 'barrel') hp -= move === 'heap' ? 0 : move === 'asleep' ? 2 : 1
  if (id === 'tofa') ready = true
  if (move === 'slam' && id !== 'barrel' && hp > 0) hits++
  // Barrel stands on the fuse, and it has to be lit again.
  let fuse = id === 'barrel' ? FUSE : f.fuse - 1
  if (p.quirk === 'fuse' && !fuse && hp > 0) hits += BOOM
  if (!fuse) fuse = FUSE
  const rest = Math.max(move === 'yawn' && id !== 'airis' ? 1 + SLEEP : 0, id === 'herring' ? TRAIL : 0)
  const asleep = rest ? { ...f.asleep, [id]: f.round + rest } : f.asleep
  // Whoever is stopped in the middle of a slam stands there for a round.
  const stunned = id === 'airis' ? plain !== 'slam' : id === 'barrel' && move === 'slam'
  return {
    hp, hits, ready, stunned, asleep, fuse, turned: id === 'herring', round: f.round + 1, stolen: f.stolen + (id === 'wifi' ? 1 : 0),
    heap: p.quirk === 'heap' && hp < f.hp, dozes: (plain === 'asleep' || plain === 'nod') && !LOUD.includes(id),
  }
}
/** Rounds plus the time every hit has cost. Less is better. */
export const fightTime = (f: Fight): number => f.round + HIT * f.hits

// --- All of them ------------------------------------------------------------

export type Puzzle = Reactor | Forge | Bar | Boss | Story | Worm | Lure | Far
/** The door of everybody, the guests in order, the marbles in order, or who moves in which round. The games of the later chapters check every move themselves, so there it is what came out. */
export type Answer = number[] | Sword | HeroId[] | number
/** The games of the third chapter. */
export const isFar = (p: Puzzle): p is Far => ['fire', 'attic', 'claw', 'square', 'duel'].includes(p.type)
/** The games of the second and the third chapter. */
export const isNew = (p: Puzzle): p is Story | Worm | Lure | Far => p.type === 'story' || p.type === 'worm' || p.type === 'lure' || isFar(p)
/** Where it is about being quick, and not about getting a lot. */
export const lessIsMore = (p: Puzzle): boolean => p.type === 'boss' || (isFar(p) ? quicker(p) : isNew(p) && fewer(p))

export function valueOf(p: Puzzle, party: Party, answer: Answer): number {
  if (isNew(p)) return answer as number
  if (p.type === 'reactor') return doorLoot(p, party.crew, answer as number[]).reduce((a, b) => a + b, 0)
  if (p.type === 'forge') return forgeSteps(p, answer as Sword).reduce((a, b) => a + b, 0) - sides(p, answer as Sword).lost
  if (p.type === 'bar') return serve(p, party.crew, answer as number[]).reduce((n, s) => n + s.tip, 0)
  let f = startFight(p)
  for (const id of answer as HeroId[]) if (!overAt(p, f)) f = act(p, f, id, party.opener)
  return f.hp > 0 ? p.limit * 2 : fightTime(f)
}
/** Bosses are about being quick, everything else about getting a lot. */
export const starsFor = (p: Puzzle, value: number): number => isFar(p) ? starsFar(p, value) : isNew(p) ? starsOf(p, value) : p.goals.filter((goal) => (p.type === 'boss' ? value <= goal : value >= goal)).length
export const rate = (p: Puzzle, party: Party, answer: Answer): number => starsFor(p, valueOf(p, party, answer))

export interface Best { value: number; answer: Answer }
const known = new Map<string, Best>()

/** The best anybody could do with this group. */
export function bestOf(p: Puzzle, party: Party): Best {
  const key = JSON.stringify([p, p.type === 'forge' ? party.marbles : party.crew, p.type === 'boss' ? !!party.opener : 0])
  let best = known.get(key)
  if (!best) known.set(key, (best = isNew(p) ? ((value) => ({ value, answer: value }))(isFar(p) ? bestFar(p, party.crew) : bestValue(p, party.crew)) : p.type === 'boss' ? quickest(p, party) : richest(p, party)))
  return best
}

function richest(p: Reactor | Forge | Bar, party: Party): Best {
  let best: Best = { value: -1, answer: [] }
  const look = (answer: Answer) => {
    const value = valueOf(p, party, answer)
    if (value > best.value) best = { value, answer: [...(answer as number[])] as Answer }
  }
  if (p.type === 'reactor') {
    const at = party.crew.map(() => -1)
    const go = (i: number): void => {
      if (i === at.length) return look(at)
      for (let d = -1; d < p.doors.length; d++) {
        at[i] = d
        go(i + 1)
      }
    }
    go(0)
  } else {
    // With few marbles an empty hole can be worth something: it moves the others to where they work.
    const all: (number | MarbleId | null)[] = p.type === 'bar' ? p.guests.map((_, i) => i) : [...party.marbles, null]
    const size = p.type === 'bar' ? all.length : p.sockets
    const go = (order: (number | MarbleId | null)[]): void => {
      look(order as Answer)
      if (order.length < size) for (const x of all) if (x === null || !order.includes(x)) go([...order, x])
    }
    go([])
  }
  return best
}

/** Round by round, keeping every different state once. */
function quickest(p: Boss, party: Party): Best {
  let best: Best = { value: p.limit * 2, answer: [] }
  const crew = fighters(p, party.crew)
  let states = new Map<string, { f: Fight; answer: HeroId[] }>([['', { f: startFight(p), answer: [] }]])
  for (let round = 0; round < p.limit; round++) {
    const next: typeof states = new Map()
    for (const { f, answer } of states.values()) {
      for (const id of crew) {
        if (!canAct(f, id)) continue
        const q = act(p, f, id, party.opener)
        const all = [...answer, id]
        if (q.hp <= 0) {
          if (fightTime(q) < best.value) best = { value: fightTime(q), answer: all }
          continue
        }
        const key = JSON.stringify([q.hp, q.ready, q.stunned, q.turned, q.stolen % p.moves.length, p.quirk && [q.heap, q.dozes, q.fuse], Object.entries(q.asleep).filter(([, until]) => until > q.round)])
        const had = next.get(key)
        if (!had || had.f.hits > q.hits) next.set(key, { f: q, answer: all })
      }
    }
    states = next
  }
  return best
}
