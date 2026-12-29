// The time loop as pure functions: a journey of 39 steps, the Meteor as life bar, six stations in a ring, the reunion.
import {
  FINAL, HEROES, ITEMS, KINDS, PLACES, RING, STATIONS, BREEDS, hero, item,
  type BreedId, type HeroId, type ItemId, type Kind, type StationId,
} from './content'
import { shareOf, soldOut, speak as say, startBook, type Book, type Turn as Line } from './duel'
import { TENTH, childOf, complete, makePuzzle, rng, shuffle, starsOf, type Puzzle } from './puzzles'

// --- Numbers ----------------------------------------------------------------

/** One level, by whatever means, makes an obstacle this much shorter. */
export const BASE = 1.35
/** Three steps per place: two on the route you take, then the boss. */
export const PER_PLACE = 3
export const STEPS = PLACES.length * PER_PLACE
const FIRST_COST = 12
/** Length of every leg compared with a normal obstacle. */
export const LEGS = { road: [1, 1.4], side: [1.2, 1.2], detour: [0.9, 1.1], quest: [1, 20], short: [5, 0] }
/** Share of all the time that a route takes just for walking, however strong the group is. So once the obstacles are easy, the shortcut is the better way. */
export const WALK = { road: 0.1, side: 0.1, detour: 0.15, quest: 0, short: 0 }
/** The newest place and the ones right before it are always played. Older ones are skipped once every route there together takes less than this share of the time. */
export const SKIP = { keep: 5, share: 0.01 }
/** Crates on a route, in normal deliveries. */
const LOAD = { road: 1.2, side: 1.5, detour: 0, quest: 0, short: 0 }
/** Crates of a boss compared with a normal way. */
const LOOT = 0.7
const HOURS = 100
/** A skill halves the time. */
const SKILL = Math.log(2) / Math.log(BASE)
const PRACTICE = 1.1
export const FORT_BONUS = 1.12
export const STAR = 0.1
/** A wrong attack costs this share of the fight. */
export const OUCH = 0.5
/** Every rescue makes the Meteor this much faster. */
export const FASTER = 0.9
/** The reunion shows up once this step has been reached. */
export const REUNION_FROM = 9
/** Every journey without a new step makes the next one shorter, down to a limit: nobody has to watch the same road for long. */
export const HASTE = { step: 0.8, least: 0.35 }
export const MAX_AWAY = 9 * 3600
export const REST_SPEED = 12

export type TempoId = 'fast' | 'real'
export interface Tempo {
  /** Seconds until the Meteor falls if nobody stops. */
  runSec: number
  /** Crates on a normal way at the first place, and the growth per difficulty. */
  give: number
  giveGrowth: number
  /** Crates for the first round, and the growth per level. */
  price: number
  priceGrowth: number
  /** Known levels cost only this share. */
  again: number
  /** Difficulty of a step in levels: gentle at first, steeper on the way. */
  slope: number
  bend: number
  /** Levels per point of Déjà vu. */
  dejavu: number
  /** Points of Déjà vu at which one more station runs itself. Nothing is spent. */
  marks: number[]
  /** She is saved if the journey takes only this share of the time it would take with everything known when she died. */
  rescue: number
}
export const TEMPOS: Record<TempoId, Tempo> = {
  fast: { runSec: 14, give: 10.4, giveGrowth: 1.065, price: 16, priceGrowth: 1.39, again: 0.2, slope: 1.7, bend: 0.025, dejavu: 0.3, marks: [30, 60, 95, 130, 160, 185], rescue: 0.35 },
  real: { runSec: 150, give: 10, giveGrowth: 1.092, price: 16, priceGrowth: 1.31, again: 0.2, slope: 2.2, bend: 0.068, dejavu: 0.205, marks: [50, 100, 165, 235, 310, 380], rescue: 0.35 },
}

// --- The road ---------------------------------------------------------------

export type RouteType = 'road' | 'side' | 'detour' | 'quest' | 'short'

/** One leg of a route, or a boss. */
export interface Way {
  route: RouteType
  kind: Kind
  name: string
  /** Length compared with a normal obstacle. 0: the shortcut has no second leg. */
  m: number
  /** Share of all the time on top. */
  walk: number
  gives: StationId | null
  amount: number
  /** What lies at the end of a detour or a side quest. */
  find: ItemId | null
  /** What a side quest turns into once it is done. */
  after?: Way
}
export interface Step {
  i: number
  place: number
  /** A fork is the first leg of all routes, `leg` the second one: way 1 there goes on where way 1 of the fork began. */
  type: 'fork' | 'leg' | 'boss'
  /** Difficulty in levels. */
  t: number
  ways: Way[]
}

const worlds = new Map<string, Step[]>()
/** For tuning: forgets the roads made with other numbers. */
export const forgetWorlds = (): void => (worlds.clear(), done.clear())

/** The same road for the same seed, in every loop. */
export function worldOf(seed: number, tempo: TempoId = 'fast'): Step[] {
  const key = `${seed}/${tempo}`
  const known = worlds.get(key)
  if (known) return known
  const r = rng(seed * 100 + 7)
  const T = TEMPOS[tempo]
  const hard = (i: number) => T.slope * i + T.bend * i * i
  /** Crates every station has got so far: whoever has the least comes next. Later deliveries are bigger and count for more, or the first station would starve. */
  const dealt = perStation(() => 0)
  const looted = perStation(() => 0)
  const steps: Step[] = []
  // Every second place has something to find, the first one something that helps right away.
  const finds = shuffle(ITEMS.map((x) => x.id), r)
  finds.sort((a, b) => Number(item(b).kind === 'guards' || item(b).kind === 'errands') - Number(item(a).kind === 'guards' || item(a).kind === 'errands'))
  const later = shuffle(finds.slice(1), r)
  const hidden = new Map([[1, finds[0]], ...later.map((id, n): [number, ItemId] => [3 + 2 * n, id])])

  PLACES.forEach((place, p) => {
    const i = p * PER_PLACE
    const find = hidden.get(p) ?? null
    const routes: RouteType[] = p === 0 ? ['road', 'short'] : ['road', !find ? 'side' : item(find).stays ? 'quest' : 'detour', 'short']
    // The bottleneck is on the road, all the other legs are of different kinds.
    const jam = place.choke.kind
    const kinds = p === 0 ? shuffle<Kind>(['fights', 'guards'], r).sort((a) => (a === jam ? 1 : -1)) : [...shuffle(KINDS.filter((k) => k !== jam), r), jam]
    // The hard part of a side quest is something to train for: of its two obstacles the one whose station opens first.
    const opens = (k: Kind) => STATIONS[stationFor(k)].opens
    const questKinds = kinds.slice(1, 3).sort((a, b) => opens(b) - opens(a))
    const legs: Record<RouteType, Kind[]> = p === 0 ? { road: [kinds[0], jam], short: [jam], side: [], detour: [], quest: [] } : { road: [kinds[0], jam], side: [kinds[1], kinds[2]], detour: [kinds[1], kinds[2]], quest: questKinds, short: [kinds[r() < 0.5 ? 3 : 4]] }
    const used = new Set<StationId>()
    const pick = (): StationId => {
      const open = RING.filter((s) => STATIONS[s].opens <= i + 1 && !used.has(s))
      const closed = RING.filter((s) => STATIONS[s].opens > i + 1 && !used.has(s))
      const from = closed.length && p > 0 && r() < 0.2 ? closed : open.length ? open : closed
      const least = Math.min(...from.map((s) => dealt[s]))
      return shuffle(from.filter((s) => dealt[s] === least), r)[0]
    }
    // What the bottleneck calls for can usually be found on the road before it.
    const need = stationFor(jam)
    const must = STATIONS[need].opens <= i + 1 && (!dealt[need] || r() < 0.6) ? need : null
    const ways: Way[][] = [[], []]
    for (const route of routes) {
      const size = LOAD[route]
      const gives = !size ? null : route === 'road' && must ? must : pick()
      if (gives) {
        used.add(gives)
        dealt[gives] += size * T.giveGrowth ** hard(i)
      }
      for (const j of [0, 1]) {
        const kind = legs[route][j] ?? legs[route][0]
        const m = LEGS[route][j] * (LEGS[route][j] ? 0.9 + 0.2 * r() : 0)
        const name = route === 'road' && j === 1 ? place.choke.name : m ? place.ways[kind] : ''
        const crates = gives && j === 0 ? gives : null
        ways[j].push({
          route, kind, name, m, walk: j === 1 ? WALK[route] : 0, gives: crates, amount: crates ? Math.round(T.give * size * T.giveGrowth ** hard(i)) : 0,
          find: j === 1 && (route === 'detour' || route === 'quest') ? find : null,
        })
      }
    }
    // Afterwards a side quest is a side road for whoever has got the least so far. The other places stay as they are.
    const quest = routes.indexOf('quest')
    if (quest >= 0) {
      const gives = RING.filter((s) => STATIONS[s].opens <= i + 1 && !used.has(s)).sort((a, b) => dealt[a] - dealt[b])[0]
      for (const j of [0, 1]) {
        const w = ways[j][quest]
        w.after = { ...w, route: 'side', m: LEGS.side[j], walk: j ? WALK.side : 0, gives: j ? null : gives, amount: j ? 0 : Math.round(T.give * LOAD.side * T.giveGrowth ** hard(i)), find: null, after: undefined }
      }
    }
    steps.push({ i, place: p, type: 'fork', t: hard(i), ways: ways[0] })
    steps.push({ i: i + 1, place: p, type: 'leg', t: hard(i + 1), ways: ways[1] })
    // Bosses are on every road: they feed every station once, the newest first, and then whoever has got the least, so that there is always more than one game to play.
    const open = RING.filter((s) => STATIONS[s].opens <= i + 3)
    const loot = open.sort((a, b) => Math.min(1, looted[a]) - Math.min(1, looted[b]) || (looted[a] ? dealt[a] - dealt[b] : STATIONS[b].opens - STATIONS[a].opens))[0]
    looted[loot]++
    dealt[loot] += LOOT * T.giveGrowth ** hard(i + 2)
    steps.push({
      i: i + 2, place: p, type: 'boss', t: hard(i + 2),
      ways: [{ route: 'road', kind: 'fights', name: place.boss.name, m: 1, walk: 0, gives: loot, amount: Math.round(T.give * LOOT * T.giveGrowth ** hard(i + 2)), find: null }],
    })
  })
  worlds.set(key, steps)
  return steps
}

const done = new Map<string, Step[]>()
/** The road as it is by now: every side quest that is done is a side road. */
export function roadOf(g: Pick<Game, 'seed' | 'tempo' | 'kept'>): Step[] {
  const world = worldOf(g.seed, g.tempo)
  const prizes = ITEMS.filter((x) => x.stays && g.kept.includes(x.id)).map((x) => x.id)
  if (!prizes.length) return world
  const key = `${g.seed}/${g.tempo}/${prizes}`
  const known = done.get(key)
  if (known) return known
  const road = world.map((step) => {
    const prize = world[step.place * PER_PLACE + 1].ways.find((w) => w.after)?.find
    return prize && prizes.includes(prize) ? { ...step, ways: step.ways.map((w) => w.after ?? w) } : step
  })
  done.set(key, road)
  return road
}

export const placeName = (step: number): string => (step >= STEPS ? FINAL.name : PLACES[Math.floor(step / PER_PLACE)].name)

// --- State ------------------------------------------------------------------

/** What a journey is for: crates, or getting as far as possible. */
export type Plan = 'farm' | 'push'
export type SceneId = 'intro' | 'meteor' | 'reunion' | 'loss' | 'rescue'
export type PerStation<T> = Record<StationId, T>
export type Posts = Partial<PerStation<HeroId>>

/** Why a journey ends. */
export interface Stop {
  step: number
  kind: Kind
  need: number
  left: number
}

export interface Run {
  phase: 'train' | 'walk' | 'choose' | 'fall'
  /** Next step, hours left before it. */
  i: number
  h: number
  budget: number
  /** Seconds left and in total of the current phase. */
  left: number
  total: number
  way: number
  cost: number
  /** The ways of this journey, one per step. A change of plan counts from the next train on. */
  ways: number[]
  stop: Stop | null
  haul: PerStation<number>
  /** Who got on the train. */
  team: HeroId[]
  /** What helps on this journey: what is yours for good, and what was found on the way. */
  items: ItemId[]
}

export interface Game {
  version: 1
  seed: number
  tempo: TempoId
  /** Seconds played. */
  clock: number
  runs: number
  /** Steps passed at best since the last reunion, and ever. */
  best: number
  top: number
  /** Steps a reunion has already paid for. */
  paid: number
  /** Routes you insist on, by place. Everywhere else the plan decides. */
  pins: Partial<Record<number, number>>
  plan: Plan
  /** Attacks that failed, by step. */
  tried: Record<number, number[]>
  practice: Record<Kind, number>
  dejavu: number
  reunions: number
  rescues: number
  /** Arrived at the end of Disc 1 at least once, and the share of the time that saves her from then on. */
  lost: boolean
  goal: number
  /** Best share of the time left on arrival. */
  arrival: number
  /** Journeys since the last new step. */
  same: number
  levels: PerStation<number>
  /** Highest level ever: known levels are cheap. */
  ever: PerStation<number>
  supplies: PerStation<number>
  goods: PerStation<number>
  /** Levels the last answer is still good for. */
  steady: PerStation<number>
  /** Rounds played by hand. */
  rounds: PerStation<number>
  puzzles: Partial<PerStation<Puzzle>>
  /** Stations that run without you, in the order you picked them. */
  auto: StationId[]
  /** Who works where: everybody beyond the five who are with you. */
  posts: Posts
  team: HeroId[]
  /** Everything found so far. */
  finds: ItemId[]
  /** What helps from the train on, because it stays for good. */
  kept: ItemId[]
  flock: BreedId[]
  /** Pairs that turned out to make nothing new. */
  duds: string[]
  /** Lines and comebacks for the theater. */
  book: Book
  /** A long job of the bar: crates that come back after some runs. */
  errand: { crates: number; runs: number } | null
  /** Saved-up seconds, only in the real tempo. */
  rest: number
  scene: SceneId | null
  run: Run
}

export function perStation<T>(f: (s: StationId) => T): PerStation<T> {
  return Object.fromEntries(RING.map((s) => [s, f(s)])) as PerStation<T>
}
const perKind = (n: number): Record<Kind, number> => Object.fromEntries(KINDS.map((k) => [k, n])) as Record<Kind, number>

export function newGame(seed: number, tempo: TempoId = 'fast'): Game {
  const g: Game = {
    version: 1, seed, tempo, clock: 0, runs: 0, best: 0, top: 0, paid: 0, pins: {}, plan: 'push', tried: {},
    practice: perKind(0), dejavu: 0, reunions: 0, rescues: 0, lost: false, goal: 0, arrival: 0, same: 0,
    levels: perStation(() => 0), ever: perStation(() => 0), supplies: perStation(() => 0), goods: perStation(() => 0), steady: perStation(() => 0), rounds: perStation(() => 0),
    puzzles: {}, auto: [], posts: {}, team: ['claude', 'barrel', 'tofa'], finds: [], kept: [], flock: ['milk', 'dark', 'white'], duds: [], book: startBook(seed), errand: null,
    rest: 0, scene: 'intro', run: null as unknown as Run,
  }
  board(g)
  return g
}

// --- What makes obstacles shorter -------------------------------------------

export const tempo = (g: Game): Tempo => TEMPOS[g.tempo]
export const stationFor = (k: Kind): StationId => RING.find((s) => STATIONS[s].helps === k)!
export const supplier = (s: StationId): StationId => RING[(RING.indexOf(s) + RING.length - 1) % RING.length]
export const customer = (s: StationId): StationId => RING[(RING.indexOf(s) + 1) % RING.length]
export const isOpen = (g: Game, s: StationId): boolean => g.top >= STATIONS[s].opens
export const heroes = (g: Game): HeroId[] => HEROES.slice(0, Math.min(HEROES.length, 5 + g.reunions)).map((h) => h.id)
/** Everybody without a post. That is always five: three on the train, two at home, and all of them in the reactor. */
export const CREW = 5
export const travellers = (g: Game): HeroId[] => heroes(g).filter((h) => !Object.values(g.posts).includes(h))
/** Whoever has a post at a station cuts its obstacle to this share, without a seat on the train. */
export const POST = 4
export const fits = (h: HeroId, s: StationId): boolean => hero(h).skills.some((k) => k === STATIONS[s].helps)

/** Levels a station counts for on the road. */
export const worth = (g: Game, s: StationId): number => g.levels[s] + (isOpen(g, s) ? STATIONS[s].start : 0)

/** Where the help against one obstacle comes from, as factors. */
export function helpAgainst(g: Game, k: Kind): { station: number; team: number; practice: number; post: number; finds: number; dejavu: number; all: number } {
  const station = BASE ** worth(g, stationFor(k))
  const team = 2 ** g.team.filter((h) => hero(h).skills.includes(k)).length
  const practice = BASE ** (PRACTICE * Math.log(1 + g.practice[k] / 10))
  const dejavu = dejavuFactor(g)
  const finds = cutOf(k, g.kept)
  const post = g.posts[stationFor(k)] ? POST : 1
  return { station, team, practice, post, finds, dejavu, all: station * team * practice * post * finds * dejavu }
}
export const dejavuFactor = (g: Game, points = g.dejavu): number => BASE ** (points * tempo(g).dejavu)
export const budgetOf = (g: Game): number => HOURS * FORT_BONUS ** worth(g, 'fort') * FASTER ** g.rescues

/** Hours the obstacle on a leg takes right now, with these things at hand, without walking. */
function fight(g: Game, step: Step, way: Way, things: ItemId[] = g.kept): number {
  if (!way.m) return 0
  const power = worth(g, stationFor(way.kind)) + SKILL * g.team.filter((h) => hero(h).skills.includes(way.kind)).length +
    PRACTICE * Math.log(1 + g.practice[way.kind] / 10) + g.dejavu * tempo(g).dejavu
  return (FIRST_COST * way.m * BASE ** (step.t - power)) / cutOf(way.kind, things) / (g.posts[stationFor(way.kind)] ? POST : 1)
}
/** The newest place there is to play. */
export const front = (g: Game): number => Math.min(PLACES.length - 1, Math.floor(g.top / PER_PLACE))
/** A side quest that is still to be done. */
const isQuest = (w: Way | undefined): boolean => w?.route === 'quest'
/** No trouble any more: the train goes straight through and takes everything along, from all routes. Only a side quest is something to go for on purpose. */
export function skipped(g: Game, place: number): boolean {
  if (place > front(g) - SKIP.keep) return false
  const there = roadOf(g).slice(place * PER_PLACE, (place + 1) * PER_PLACE)
  if (isQuest(there[0].ways[g.pins[place] ?? 0])) return false
  const most = SKIP.share * budgetOf(g)
  let sum = 0
  for (const step of there) for (const w of step.ways) if (!isQuest(w) && (sum += fight(g, step, w)) >= most) return false
  return true
}
/** Ways that count at a step: all of them if the place is skipped. */
const taken = (step: Step, way: number, all: boolean): Way[] => (all ? step.ways.filter((w) => !isQuest(w)) : [step.ways[way]])
/** Hours a leg costs right now, with these things at hand. */
export const costOf = (g: Game, step: Step, way: Way, things: ItemId[] = g.kept): number =>
  !way.m || skipped(g, step.place) ? 0 : fight(g, step, way, things) + way.walk * budgetOf(g)
const cutOf = (kind: Kind, things: ItemId[]): number => things.reduce((f, id) => (item(id).kind === kind ? f * item(id).cut : f), 1)

interface Pass { step: Step; way: number; cost: number; all: boolean }
interface Trip { passes: Pass[]; left: number; stop: Stop | null; things: ItemId[] }

/** From here to the Meteor along these ways. */
function trip(g: Game, ways: number[], from: number, hours: number): Trip {
  const out: Trip = { passes: [], left: hours, stop: null, things: [...g.kept] }
  for (const step of roadOf(g).slice(from)) {
    const way = step.ways[ways[step.i]]
    const all = skipped(g, step.place)
    const cost = all ? 0 : costOf(g, step, way, out.things)
    if (cost >= out.left) {
      out.stop = { step: step.i, kind: way.kind, need: cost, left: out.left }
      break
    }
    out.left -= cost
    out.passes.push({ step, way: ways[step.i], cost, all })
    for (const w of taken(step, ways[step.i], all)) if (w.find && !out.things.includes(w.find)) out.things.push(w.find)
  }
  return out
}

/** Every place with the hours of its routes and its boss, before anything found on the way helps. */
interface Stretch { routes: { legs: [number, number]; kinds: [Kind, Kind]; walk: number; way: Way; finds: boolean }[]; boss: number; find: ItemId | null; pin: number | null; all: boolean }
function stretches(g: Game): Stretch[] {
  const world = roadOf(g)
  const budget = budgetOf(g)
  return PLACES.map((_, p) => {
    const [fork, leg, boss] = world.slice(p * PER_PLACE, (p + 1) * PER_PLACE)
    const all = skipped(g, p)
    const pin = g.pins[p]
    return {
      routes: fork.ways.map((w, j) => {
        const second = leg.ways[j]
        return { legs: all ? [0, 0] : [fight(g, fork, w), fight(g, leg, second)], kinds: [w.kind, second.kind], walk: all ? 0 : (w.walk + second.walk) * budget, way: w, finds: !!second.find }
      }),
      boss: all ? 0 : fight(g, boss, boss.ways[0]),
      find: leg.ways.find((w) => w.find && (!all || !isQuest(w)))?.find ?? null,
      pin: pin !== undefined && fork.ways[pin] && !all ? pin : null,
      all,
    }
  })
}

interface Course { routes: number[]; places: number; left: number; score: number; /** Hours of the chosen route, by place. */ spent: number[]; cuts: Record<Kind, number>[] }

/** The fastest way that picks up exactly these things, and goes where you insist on it. */
function course(road: Stretch[], budget: number, fetch: Set<ItemId>): Course {
  const out: Course = { routes: [], places: 0, left: budget, score: 0, spent: [], cuts: [] }
  const cuts = perKind(1)
  let on = true
  for (const { routes, boss, find, pin, all: free } of road) {
    const total = (j: number) => routes[j].legs[0] / cuts[routes[j].kinds[0]] + routes[j].legs[1] / cuts[routes[j].kinds[1]] + routes[j].walk
    /** How far the time that is left goes on this route if it is not enough. */
    const partial = (j: number) => {
      const [a, b] = routes[j].kinds
      const first = routes[j].legs[0] / cuts[a]
      return out.left <= first ? out.left / first : 1 + (out.left - first) / (routes[j].legs[1] / cuts[b] + routes[j].walk)
    }
    const open = pin !== null ? [pin] : free ? [0] : routes.map((_, j) => j).filter((j) => (routes[j].finds ? !!find && fetch.has(find) : !(find && fetch.has(find))))
    let best = open.reduce((a, j) => (total(j) < total(a) ? j : a))
    if (on && total(best) >= out.left) best = open.reduce((a, j) => (partial(j) > partial(a) ? j : a))
    const all = total(best)
    const first = routes[best].legs[0] / cuts[routes[best].kinds[0]]
    out.routes.push(best)
    out.spent.push(all)
    out.cuts.push({ ...cuts })
    // Only from here on: what lies at the end of the detour does not help on the detour.
    if (find && (free || routes[best].finds)) cuts[item(find).kind] *= item(find).cut
    if (!on) continue
    for (const h of [first, all - first, boss / cuts.fights]) {
      if (h >= out.left && on) {
        out.score += Math.min(0.99, out.left / h)
        on = false
      }
      if (!on) break
      out.left -= h
      out.score++
    }
    if (on) out.places++
  }
  if (on) out.score += out.left / budget
  return out
}

/** The fastest way of all: every choice of things to fetch, and the quickest routes in between. */
function fastest(g: Game, road: Stretch[]): { best: Course; fetch: Set<ItemId> } {
  const budget = budgetOf(g)
  const things = road.filter((q) => !q.all && q.pin === null).map((q) => q.find).filter((id): id is ItemId => !!id && !item(id).stays)
  let best: Course | null = null
  let fetch = new Set<ItemId>()
  for (let n = 0; n < 1 << things.length; n++) {
    const some = new Set(things.filter((_, k) => n & (1 << k)))
    const q = course(road, budget, some)
    if (!best || q.score > best.score + 1e-9) {
      best = q
      fetch = some
    }
  }
  return { best: best!, fetch }
}

/** A route per place as a way per step. */
const spread = (routes: number[]): number[] => routes.flatMap((j) => [j, j, 0])

/** What a crate is worth to a station: the share of its next level. So those that lag behind come first. */
function valuesOf(g: Game): PerStation<number> {
  const most = Math.max(...RING.filter((s) => isOpen(g, s)).map((s) => priceOf(g, s)))
  return perStation((s) => (isOpen(g, s) ? 1 / priceOf(g, s) : 0.3 / most))
}

/** The way the plan wants at every step. */
export function waysFor(g: Game, plan: Plan = g.plan): number[] {
  const road = stretches(g)
  const { best, fetch } = fastest(g, road)
  // On the way to a side quest nothing else counts.
  if (plan === 'push' || road.some(({ pin, routes }) => pin !== null && isQuest(routes[pin].way))) return spread(best.routes)
  // Farming: end the journey a little earlier, spend the time on routes with crates, keep what brings the most levels.
  const budget = budgetOf(g)
  const world = roadOf(g)
  const values = valuesOf(g)
  const worthOf = (w: Way) => (w.gives ? w.amount * values[w.gives] : 0)
  let ways = best.routes
  let most = -1
  for (const base of fetch.size ? [best, course(road, budget, new Set())] : [best]) {
    let spent = 0
    let loot = 0
    // So many places all the way to the boss, and maybe the crates on the first leg of the next one.
    for (let full = 0; full <= road.length; full++) {
      if (full) {
        const p = full - 1
        spent += base.spent[p] + road[p].boss / base.cuts[Math.min(full, road.length - 1)].fights
        if (spent >= budget) break
        loot += worthOf(world[p * PER_PLACE + 2].ways[0]) + worthOf(road[p].routes[base.routes[p]].way)
      }
      const offers = road.slice(0, full).flatMap(({ routes: all, pin, all: free }, p) => {
        if (free || pin !== null || all[base.routes[p]].finds) return []
        return all.flatMap((q, j) => {
          const more = worthOf(q.way) - worthOf(all[base.routes[p]].way)
          if (more <= 0 || isQuest(q.way)) return []
          const hours = q.legs[0] / base.cuts[p][q.kinds[0]] + q.legs[1] / base.cuts[p][q.kinds[1]] + q.walk
          return [{ p, j, extra: Math.max(0, hours - base.spent[p]), more }]
        })
      }).sort((a, b) => a.extra / a.more - b.extra / b.more)
      /** The next place, as far as its crates: they are on the first leg. */
      const last = full < road.length && full * PER_PLACE < g.top ? (road[full].pin !== null ? [road[full].pin!] : road[full].routes.map((_, j) => j)).filter((j) => worthOf(road[full].routes[j].way) > 0 && !isQuest(road[full].routes[j].way)) : []
      for (const more of [-1, ...last]) {
        let spare = budget - spent
        let haul = loot
        const routes = [...base.routes]
        if (more >= 0) {
          const q = road[full].routes[more]
          spare -= q.legs[0] / base.cuts[full][q.kinds[0]] + q.way.walk * budget
          if (spare <= 0) continue
          routes[full] = more
          haul += worthOf(q.way)
        }
        const got = new Map<number, { extra: number; more: number }>()
        for (const o of offers) {
          const had = got.get(o.p) ?? { extra: 0, more: 0 }
          if (o.more <= had.more || o.extra - had.extra >= spare) continue
          spare -= o.extra - had.extra
          haul += o.more - had.more
          routes[o.p] = o.j
          got.set(o.p, o)
        }
        if (haul >= most) {
          most = haul
          ways = routes
        }
      }
    }
  }
  // Pushing on brings crates, too. Farming never brings less. What nobody has seen yet does not count.
  const value = (all: number[]) => trip(g, all, 0, budget).passes.filter(({ step }) => step.i < g.top).reduce((n, { step, way, all: free }) => n + taken(step, way, free).reduce((m, w) => m + worthOf(w), 0), 0)
  let worth = value(spread(ways))
  const least = value(spread(best.routes))
  if (least >= worth) [ways, worth] = [best.routes, least]
  // The estimate above misses something now and then, so look at every other route once more, place by place.
  for (let better = true; better; ) {
    better = false
    for (let p = 0; p < road.length && p * PER_PLACE < g.top; p++) {
      if (road[p].all || road[p].pin !== null) continue
      for (const [j, q] of road[p].routes.entries()) {
        if (j === ways[p] || isQuest(q.way)) continue
        const other = ways.with(p, j)
        const v = value(spread(other))
        if (v > worth + 1e-9) [ways, worth, better] = [other, v, true]
      }
    }
  }
  return spread(ways)
}

export interface Look {
  /** Steps the next journey gets through. */
  steps: number
  left: number
  budget: number
  haul: PerStation<number>
  stop: Stop | null
  ways: number[]
  /** Hours of every step on the way, also of those it does not get to. */
  costs: number[]
}

/** How far that is, with the share of the next obstacle the time would cover: 7.4 is step 7 and 40 % of what step 8 needs. */
export const reach = (l: Look): number => (l.stop ? l.steps + Math.min(0.99, l.stop.left / l.stop.need) : l.steps + l.left / l.budget)

/** The next journey from the train to the Meteor, with whatever `change` alters. */
export function look(g: Game, change: Partial<Game> = {}): Look {
  const q = { ...g, ...change }
  const ways = waysFor(q)
  const t = trip(q, ways, 0, budgetOf(q))
  const free = trip(q, ways, 0, Infinity)
  const out: Look = { steps: t.passes.length, left: t.left, budget: budgetOf(q), haul: perStation(() => 0), stop: t.stop, ways, costs: free.passes.map((p) => p.cost) }
  for (const p of t.passes) {
    // Nobody knows what lies beyond.
    if (p.step.i >= q.top) break
    for (const way of taken(p.step, p.way, p.all)) if (way.gives) out.haul[way.gives] += way.amount
  }
  return out
}

/** What a change does to a journey that pushes on, with everything it makes slower counted in. */
export interface Effect {
  steps: number
  /** Steps and shares of a step more or less. */
  gain: number
  /** If it ends at the same step: the share of all the time that is left there on top. */
  saves: number
}
export function effect(own: Look, l: Look): Effect {
  const left = (q: Look) => (q.stop ? q.stop.left : q.left) / q.budget
  return { steps: l.steps - own.steps, gain: reach(l) - reach(own), saves: l.steps === own.steps ? left(l) - left(own) : 0 }
}
/** Somebody from home for somebody on the train. */
export interface Trade extends Effect { into: HeroId; out: HeroId }
export function tradesFor(g: Game): Trade[] {
  const own = look(g, { plan: 'push' })
  const home = travellers(g).filter((h) => !g.team.includes(h))
  return home.flatMap((into) => g.team.map((out) => ({ into, out, ...effect(own, look(g, { plan: 'push', team: g.team.map((h) => (h === out ? into : h)) })) })))
}
/** A side quest that is still to be done. */
export interface Quest extends Effect {
  place: number
  way: number
  id: ItemId
  /** The journey that goes for it would get there. */
  ready: boolean
  /** Hours all of it takes, and hours left when the group gets there. */
  need: number
  left: number
}
/** Every side quest at a known place, and what a push would be like with the prize. */
export function questsFor(g: Game): Quest[] {
  const own = look(g, { plan: 'push' })
  const road = roadOf(g)
  return road.filter((s) => s.type === 'fork' && s.i < g.top).flatMap((s) => {
    const way = s.ways.findIndex((w) => w.route === 'quest')
    if (way < 0) return []
    const l = look(g, { plan: 'push', pins: { ...g.pins, [s.place]: way } })
    const id = road[s.i + 1].ways[way].find!
    const left = Math.max(0, l.budget - l.costs.slice(0, s.i).reduce((a, b) => a + b, 0))
    return [{ place: s.place, way, id, ready: l.steps > s.i + 1, need: l.costs[s.i] + l.costs[s.i + 1], left, ...effect(own, look(g, { plan: 'push', kept: [...g.kept, id] })) }]
  })
}

/** Hours of every route at a place on a journey along these ways, leg by leg, and of the boss behind them. */
export function hoursAt(g: Game, place: number, ways: number[] = waysFor(g)): { legs: [number, number][]; boss: number } {
  const road = roadOf(g)
  const [fork, leg, boss] = road.slice(place * PER_PLACE)
  const found = (steps: number) => [...new Set([...g.kept, ...road.slice(0, steps).flatMap((s) => s.ways[ways[s.i]].find ?? [])])]
  const before = found(fork.i)
  return { legs: fork.ways.map((w, j) => [costOf(g, fork, w, before), costOf(g, leg, leg.ways[j], before)]), boss: costOf(g, boss, boss.ways[0], found(boss.i)) }
}

/** How many more levels of a station, and nothing else, get the group past this step? Null if even a lot of them do not. */
export function levelsPast(g: Game, s: StationId, step: number, plan: Plan = 'push', most = 60): number | null {
  const past = (n: number) => look(g, { plan, levels: { ...g.levels, [s]: g.levels[s] + n } }).steps > step
  if (past(0)) return 0
  if (!past(most)) return null
  let short = 0
  let enough = most
  while (enough - short > 1) {
    const mid = (short + enough) >> 1
    if (past(mid)) enough = mid
    else short = mid
  }
  return enough
}

// --- The journey ------------------------------------------------------------

export type GameEvent =
  | { type: 'paid'; hours: number; kind: Kind }
  | { type: 'found'; item: ItemId; first: boolean }
  | { type: 'crates'; station: StationId; amount: number }
  | { type: 'skip'; places: number; crates: number }
  | { type: 'new'; step: number }
  | { type: 'open'; station: StationId }
  | { type: 'ouch'; text: string; hours: number }
  | { type: 'fall' }
  | { type: 'auto'; station: StationId; level: number; known: boolean }
  | { type: 'parcel'; crates: number }
  | { type: 'arrive'; share: number; saved: boolean }
export type Emit = (e: GameEvent) => void

/** Length of a journey compared with one on new ground. */
export const haste = (g: Game): number => Math.max(HASTE.least, HASTE.step ** g.same)

const NEW_STEP_SEC = 1.6
const KNOWN_STEP_SEC = 0.12
const TRAIN_SEC = 0.5
const FALL_SEC = 1.3
const FIRST_FALL_SEC = 2.5

/** Everybody back on the train. */
function board(g: Game): void {
  g.run = {
    phase: 'train', i: 0, h: budgetOf(g), budget: budgetOf(g), left: TRAIN_SEC, total: TRAIN_SEC, way: 0, cost: 0, ways: waysFor(g), stop: null,
    haul: perStation(() => 0), team: [...g.team], items: [...g.kept],
  }
}

/** The game as the group on the road sees it. */
const onRoad = (g: Game): Game => ({ ...g, team: g.run.team, kept: g.run.items })

/** Time away is saved up and then played faster, up to two nights of it. A short break is just played on. */
export function away(g: Game, seconds: number): void {
  if (seconds > 5) g.rest = Math.min(2 * MAX_AWAY, g.rest + Math.min(seconds, MAX_AWAY))
}

/** Lets time pass. The Meteor only moves while the group does. */
export function advance(g: Game, dt: number, emit: Emit = () => {}): void {
  g.clock += dt
  let t = dt
  while (!g.scene && g.run.phase !== 'choose') {
    const r = g.run
    const speed = g.rest > 0 ? REST_SPEED : 1
    if (r.left > t * speed) {
      r.left -= t * speed
      if (speed > 1) g.rest = Math.max(0, g.rest - t * (speed - 1))
      return
    }
    t -= r.left / speed
    if (speed > 1) g.rest = Math.max(0, g.rest - (r.left / speed) * (speed - 1))
    r.left = 0
    if (r.phase === 'train') {
      r.ways = waysFor(onRoad(g))
      begin(g, emit)
    }
    else if (r.phase === 'walk') settle(g, emit)
    else landed(g, emit)
  }
}

export const currentStep = (g: Game): Step | null => roadOf(g)[g.run.i] ?? null
export const isNew = (g: Game, step: number): boolean => step >= g.top

function begin(g: Game, emit: Emit): void {
  const r = g.run
  skip(g, emit)
  const step = currentStep(g)
  if (!step) return arrive(g, emit)
  const road = onRoad(g)
  const fresh = isNew(g, step.i) && step.type !== 'leg'
  // At a new fork the shortest first leg counts, everywhere else the way that was planned.
  // A side quest only counts as a way if there is time for all of it.
  const costs = step.ways.map((w, j) => (fresh && w.route === 'quest' ? offer(g, j).cost : costOf(road, step, w)))
  const way = fresh ? costs.indexOf(Math.min(...costs)) : r.ways[step.i]
  if (costs[way] >= r.h) return fall(g, { step: step.i, kind: step.ways[way].kind, need: costs[way], left: r.h }, emit)
  // New forks and new bosses wait for you. Everything known runs by itself.
  if (fresh) {
    r.phase = 'choose'
    r.left = r.total = 0
    return
  }
  walk(g, way, costs[way])
}

function walk(g: Game, way: number, cost: number): void {
  const r = g.run
  const T = tempo(g)
  const leg = currentStep(g)!.ways[way]
  Object.assign(r, { way, cost, phase: 'walk' })
  r.total = r.left = Math.max(isNew(g, r.i) && leg.m ? NEW_STEP_SEC : 0, (KNOWN_STEP_SEC + (T.runSec * cost) / r.budget) * haste(g))
}

/** What a new route or a boss costs, leg by leg, and whether there is time to set out. */
export function offer(g: Game, way: number): { cost: number; legs: number[]; ok: boolean } {
  const step = currentStep(g)!
  const road = onRoad(g)
  const legs = [costOf(road, step, step.ways[way])]
  if (step.type === 'fork') {
    const next = roadOf(g)[step.i + 1]
    if (next.ways[way].m) legs.push(costOf(road, next, next.ways[way]))
  }
  return { cost: legs.reduce((a, b) => a + b, 0), legs, ok: (step.ways[way].route === 'quest' ? legs[0] + legs[1] : legs[0]) < g.run.h }
}

export function choose(g: Game, way: number): boolean {
  const step = currentStep(g)
  if (g.scene || g.run.phase !== 'choose' || step?.type !== 'fork' || !step.ways[way]) return false
  const o = offer(g, way)
  if (!o.ok) return false
  g.run.ways[step.i] = g.run.ways[step.i + 1] = way
  walk(g, way, o.legs[0])
  return true
}

/** Picks an attack against a new boss. A wrong one costs time, then you may try again. */
export function attack(g: Game, a: number, emit: Emit = () => {}): boolean {
  const step = currentStep(g)
  const r = g.run
  if (g.scene || r.phase !== 'choose' || step?.type !== 'boss' || a < 0 || a > 2 || g.tried[step.i]?.includes(a)) return false
  const boss = PLACES[step.place].boss
  const { cost } = offer(g, 0)
  if (a === boss.right) {
    walk(g, 0, cost)
    return true
  }
  g.tried[step.i] = [...(g.tried[step.i] ?? []), a]
  const hours = Math.min(r.h, cost * OUCH)
  r.h -= hours
  emit({ type: 'ouch', text: boss.fails[a], hours })
  if (r.h <= cost) fall(g, { step: step.i, kind: 'fights', need: cost, left: r.h }, emit)
  return true
}

/** Whatever lies on a leg. */
function collect(g: Game, way: Way, emit: Emit): void {
  const r = g.run
  if (way.gives) {
    g.supplies[way.gives] += way.amount
    r.haul[way.gives] += way.amount
    emit({ type: 'crates', station: way.gives, amount: way.amount })
  }
  if (way.find) {
    const first = !g.finds.includes(way.find)
    if (first) g.finds.push(way.find)
    if (item(way.find).stays && !g.kept.includes(way.find)) {
      g.kept.push(way.find)
      // Done once and for all: from now on the plan decides here again.
      delete g.pins[currentStep(g)!.place]
    }
    if (!r.items.includes(way.find)) {
      r.items.push(way.find)
      emit({ type: 'found', item: way.find, first })
    }
  }
}

/** The train goes straight through the places that are no trouble any more. */
function skip(g: Game, emit: Emit): void {
  const r = g.run
  const road = roadOf(g)
  let places = 0
  let crates = 0
  while (road[r.i]?.type === 'fork' && skipped(onRoad(g), road[r.i].place)) {
    for (const step of road.slice(r.i, r.i + PER_PLACE)) {
      g.practice[step.ways[0].kind]++
      for (const w of taken(step, 0, true)) {
        collect(g, w, emit)
        crates += w.amount
      }
    }
    r.i += PER_PLACE
    places++
  }
  if (r.i > g.best) g.best = r.i
  if (places) emit({ type: 'skip', places, crates })
}

function settle(g: Game, emit: Emit): void {
  const r = g.run
  const step = currentStep(g)!
  const way = step.ways[r.way]
  r.h -= r.cost
  if (way.m) {
    g.practice[way.kind]++
    emit({ type: 'paid', hours: r.cost, kind: way.kind })
  }
  collect(g, way, emit)
  r.i++
  if (r.i > g.best) g.best = r.i
  if (r.i > g.top) {
    const before = RING.filter((s) => isOpen(g, s))
    g.top = r.i
    g.same = 0
    emit({ type: 'new', step: r.i })
    for (const s of RING) if (isOpen(g, s) && !before.includes(s)) emit({ type: 'open', station: s })
    const place = Math.floor(g.top / PER_PLACE)
    for (const b of BREEDS) if (b.place !== undefined && b.place <= place && !g.flock.includes(b.id)) g.flock.push(b.id)
  }
  work(g, emit)
  begin(g, emit)
}

/** Seconds the Meteor needs for the last bit. */
export const plunge = (g: Game): number => (g.runs === 0 ? FIRST_FALL_SEC : FALL_SEC * (0.5 + haste(g) / 2))

/** The hours that are left go into the obstacle that is too much. So every journey takes about the same time, wherever it ends. */
function fall(g: Game, stop: Stop | null, emit: Emit): void {
  const r = g.run
  r.phase = 'fall'
  r.stop = stop
  r.left = r.total = plunge(g) + (stop ? ((tempo(g).runSec * r.h) / r.budget) * haste(g) : 0)
  emit({ type: 'fall' })
}

/** White light, train. */
function landed(g: Game, emit: Emit): void {
  g.runs++
  g.same++
  if (g.errand && --g.errand.runs <= 0) {
    g.supplies.bar += g.errand.crates
    emit({ type: 'parcel', crates: g.errand.crates })
    g.errand = null
  }
  board(g)
  if (g.runs === 1) g.scene = 'meteor'
}

/** The end of Disc 1. The first time she dies, whoever is in time saves her. */
function arrive(g: Game, emit: Emit): void {
  const share = g.run.h / g.run.budget
  g.arrival = Math.max(g.arrival, share)
  const saved = g.lost && share >= g.goal
  emit({ type: 'arrive', share, saved })
  if (!g.lost) {
    g.lost = true
    // Clearly earlier than possible right now, even once all known levels are back; in steps of five percent.
    const best = lookAhead(g)
    const known = best.stop ? share : Math.max(share, best.left / best.budget)
    g.goal = Math.max(0.5, Math.min(0.95, Math.ceil((1 - (1 - known) * tempo(g).rescue) * 20) / 20))
    g.scene = 'loss'
  } else if (saved) {
    // The big scene once; after that she is saved in passing, until the Meteor gets too fast.
    if (++g.rescues === 1) g.scene = 'rescue'
  }
  fall(g, null, emit)
}

/** Ends a story scene; the reunion ends with `remember`. */
export function closeScene(g: Game): void {
  if (g.scene === 'reunion') return
  g.scene = null
}

// --- Stations ---------------------------------------------------------------

/** `known` levels come back by themselves, everything `ready` needs you. */
export type Desk = 'locked' | 'known' | 'away' | 'steady' | 'poor' | 'ready'

/** A good answer is good for more than one level: for so many more, by stars, the station goes on with it alone. */
export const HOLDS = [0, 0, 1, 2, 3]
/** The theater takes the longest and is good for the most: a perfect show for so many more. But every tenth level is a show of its own. */
export const SHOW = 9
/** The next level nobody but you can do, at the latest. */
export const nextTenth = (g: Game, s: StationId): number => (Math.floor(g.levels[s] / TENTH) + 1) * TENTH
/** Levels a round is good for on top of the one you get, as it stands or with so many stars. */
export function holds(g: Game, s: StationId, n = stars(g, s), share?: number): number {
  const p = g.puzzles[s]
  if (p?.type !== 'stage') return HOLDS[n]
  // The one it is played for may be a tenth itself, so count from there.
  const level = g.levels[s] + 1
  // A share of the room there is, so that every line counts to the end. Nobody opens a new show for the last two levels before a tenth.
  const room = Math.min(SHOW, TENTH - 1 - (level % TENTH))
  const more = Math.ceil(room * (share ?? shareOf(p)) - 1e-9)
  return room - more <= 2 ? room : more
}
/** Stations whose stars pay back crates instead. */
export const PAYS: Record<StationId, boolean> = { raid: false, forge: false, fort: false, ranch: false, bar: true, stage: false }

export function priceOf(g: Game, s: StationId, helper = false): number {
  const T = tempo(g)
  const known = g.levels[s] < g.ever[s]
  const p = T.price * T.priceGrowth ** g.levels[s] * (known ? T.again : (helper ? 2 : 1) * (g.goods[s] > 0 ? 0.5 : 1))
  return Math.max(1, Math.ceil(p))
}

/** Somebody is on stage right now. */
const onStage = (g: Game): boolean => g.puzzles.stage?.type === 'stage' && g.puzzles.stage.turns.length > 0
/** The theater runs without you for good. Not before the last show is over. */
export const closed = (g: Game): boolean => soldOut(g.book) && !onStage(g)

/** What a station can do right now. */
export function deskOf(g: Game, s: StationId): Desk {
  if (!isOpen(g, s)) return 'locked'
  if (g.levels[s] < g.ever[s]) return 'known'
  if (s === 'bar' && g.errand) return 'away'
  if (g.steady[s] > 0 || (s === 'stage' && closed(g))) return 'steady'
  return g.supplies[s] < priceOf(g, s) ? 'poor' : 'ready'
}

export function puzzleOf(g: Game, s: StationId): Puzzle {
  // Assigned first and read back: in the page the state hands out its own watched copy, and only changes to that one show.
  if (!g.puzzles[s])
    g.puzzles[s] = makePuzzle(s, {
      seed: g.seed, round: g.rounds[s], level: g.levels[s], heroes: travellers(g), open: RING.filter((q) => isOpen(g, q)), book: g.book, flock: g.flock,
    })
  return g.puzzles[s]!
}
export const stars = (g: Game, s: StationId): number => starsOf(puzzleOf(g, s), g.seed, g.flock)
/** What the stars of a round pay back, rounded up so that every star counts. */
export const refund = (price: number, n: number): number => Math.ceil(price * n * STAR - 1e-9)

/** One level up. Only new levels use up a delivery and send one on. */
function raise(g: Game, s: StationId, price: number): void {
  const known = g.levels[s] < g.ever[s]
  g.supplies[s] -= price
  g.levels[s]++
  // Who comes on stage depends on the level.
  if (s === 'stage' && !onStage(g)) delete g.puzzles.stage
  if (known) return
  if (g.goods[s] > 0) g.goods[s]--
  g.goods[customer(s)]++
}

export const isDud = (g: Game, a: BreedId, b: BreedId): boolean => g.duds.includes([a, b].sort().join('+'))

export interface Result {
  station: StationId
  level: number
  stars: number
  price: number
  back: number
  /** The parents and the new bird, a gift for another station, crates that come later. */
  pair: [BreedId, BreedId] | null
  found: BreedId | null
  /** An order that was right. */
  sold: BreedId | null
  gift: { station: StationId; what: 'crates' | 'goods'; amount: number } | null
  later: { crates: number; runs: number } | null
}

/** Finishes a round: always one level up, a good choice pays part of the price back. */
export function play(g: Game, s: StationId): Result | null {
  const p = puzzleOf(g, s)
  if (deskOf(g, s) !== 'ready' || !complete(p)) return null
  const price = priceOf(g, s)
  const n = stars(g, s)
  const back = PAYS[s] ? refund(price, n) : 0
  const more = holds(g, s, n)
  const out: Result = { station: s, level: g.levels[s] + 1, stars: n, price, back, pair: null, found: null, sold: null, gift: null, later: null }
  raise(g, s, price)
  if (p.type === 'ranch') {
    const [a, b] = (out.pair = p.pair as [BreedId, BreedId])
    const child = childOf(a, b)
    if (child && !g.flock.includes(child)) g.flock.push((out.found = child))
    else if (child && child === p.order) out.sold = child
    else if (!child && !isDud(g, a, b)) g.duds.push([a, b].sort().join('+'))
  } else if (p.type === 'stage') {
    g.book.shows++
  } else if (p.type === 'bar') {
    const job = p.jobs[p.pick!]
    if (job.runs) g.errand = out.later = { crates: back, runs: job.runs }
    if (job.gift) {
      const amount = job.gift.what === 'goods' ? 2 : Math.max(5, Math.round(price * 0.6))
      g[job.gift.what === 'goods' ? 'goods' : 'supplies'][job.gift.station] += amount
      out.gift = { ...job.gift, amount }
    }
  }
  if (!out.later) g.supplies[s] += back
  if (!PAYS[s]) g.steady[s] = more
  g.rounds[s]++
  delete g.puzzles[s]
  return out
}

/** The next line in the theater, yours or a comeback of yours. */
export function speak(g: Game, choice: number | null): Line | null {
  const p = puzzleOf(g, 'stage')
  if (p.type !== 'stage' || deskOf(g, 'stage') !== 'ready') return null
  return say(p, g.book, choice)
}

/** A station can run itself from this level on: first you should get to know it. */
export const TAKE_OVER = 5
/** It stops before every tenth level nobody has reached yet. The puzzles get harder, and those are yours, once each. */
export { TENTH }
/** Does the next level of this station need you? */
export const yours = (g: Game, s: StationId): boolean => !(s === 'stage' && closed(g)) && (!g.auto.includes(s) || (g.levels[s] >= g.ever[s] && (g.levels[s] + 1) % TENTH === 0))

/** Whatever you know comes back by itself as soon as the crates are there. A station that runs itself also finds new levels, at double the price. */
export function work(g: Game, emit: Emit = () => {}): void {
  for (const s of RING) {
    if (!isOpen(g, s)) continue
    const known = () => g.levels[s] < g.ever[s]
    while (known() && g.supplies[s] >= priceOf(g, s)) {
      raise(g, s, priceOf(g, s))
      emit({ type: 'auto', station: s, level: g.levels[s], known: true })
    }
    // Nobody walks out in the middle of a show.
    if (s === 'stage' && onStage(g)) continue
    const forever = s === 'stage' && closed(g)
    while (!known() && (g.steady[s] > 0 || forever) && g.supplies[s] >= priceOf(g, s)) {
      raise(g, s, priceOf(g, s))
      if (g.steady[s] > 0) g.steady[s]--
      emit({ type: 'auto', station: s, level: g.levels[s], known: false })
    }
    if (known() || g.steady[s] > 0 || yours(g, s) || g.supplies[s] < priceOf(g, s, true)) continue
    raise(g, s, priceOf(g, s, true))
    emit({ type: 'auto', station: s, level: g.levels[s], known: false })
  }
}

// --- The class reunion ------------------------------------------------------

/** Pays only for what is new since the last one: a point per new step and per new level. */
export function gainOf(g: Game): { steps: number; levels: number; all: number } {
  const steps = Math.max(0, g.best - g.paid)
  const levels = RING.reduce((n, s) => n + Math.max(0, g.levels[s] - g.ever[s]), 0)
  return { steps, levels, all: steps + levels }
}
export const reunionOpen = (g: Game): boolean => g.top >= REUNION_FROM || g.reunions > 0
export const canReunite = (g: Game): boolean => reunionOpen(g) && !g.scene && gainOf(g).all > 0
const afterReunion = (g: Game): Partial<Game> => ({
  dejavu: g.dejavu + gainOf(g).all, reunions: g.reunions + 1, levels: perStation(() => 0), practice: perKind(0), pins: {},
})
/** The furthest journey once every known level is back: with the group as it is, or after a reunion. */
const allLevels = (g: Game): PerStation<number> => perStation((s) => Math.max(g.ever[s], g.levels[s]))
export const lookAhead = (g: Game): Look => look(g, { plan: 'push', levels: allLevels(g) })
export const lookAfter = (g: Game): Look => look(g, { ...afterReunion(g), plan: 'push', levels: allLevels(g) })
/** Steps and share of the time a reunion has to bring to be worth it. */
export const WORTH = { steps: 3, share: 0.2 }
/** After so many journeys without a new step, a single one is worth it, too. */
const PATIENCE = 80
/** Does a reunion get you clearly further than going on? At the end of the road the time left counts instead of steps. */
export function reunionPays(g: Game, now = lookAhead(g), then = lookAfter(g)): boolean {
  if (then.steps < STEPS) return then.steps >= Math.max(now.steps, g.best) + (g.same > PATIENCE ? 1 : WORTH.steps)
  const before = now.left / now.budget
  const later = then.left / then.budget
  return now.steps < STEPS || later >= before + WORTH.share || (g.lost && later >= g.goal && before < g.goal)
}

export function reunite(g: Game): boolean {
  if (!canReunite(g)) return false
  const next = afterReunion(g)
  for (const s of RING) g.ever[s] = Math.max(g.ever[s], g.levels[s])
  g.paid = Math.max(g.paid, g.best)
  Object.assign(g, next, { best: 0, supplies: perStation(() => 0), goods: perStation(() => 0), puzzles: {}, errand: null, scene: 'reunion' })
  board(g)
  return true
}

/** Stations that could run themselves. */
export const freeStations = (g: Game): StationId[] => RING.filter((s) => isOpen(g, s) && !g.auto.includes(s) && Math.max(g.ever[s], g.levels[s]) >= TAKE_OVER)
/** Déjà vu for the next one. */
export const nextMark = (g: Game): number | null => tempo(g).marks[g.auto.length] ?? null
/** How many more you may pick right now. */
export const owed = (g: Game): number => Math.min(freeStations(g).length, Math.max(0, tempo(g).marks.filter((m) => g.dejavu >= m).length - g.auto.length))
/** Whether these can be the stations that run themselves. At a reunion you may also take one away for another. */
export const autoOk = (g: Game, auto: StationId[]): boolean =>
  auto.length <= g.auto.length + owed(g) && new Set(auto).size === auto.length && auto.every((s) => g.auto.includes(s) || freeStations(g).includes(s))
/** The game right after a reunion, for the preview. */
export const reunited = (g: Game): Game => ({ ...g, ...afterReunion(g), ever: allLevels(g) })

/** Posts there are to fill: everybody beyond five has one. */
export const postsDue = (g: Game): number => Math.max(0, heroes(g).length - CREW)
export const postStations = (g: Game): StationId[] => RING.filter((s) => STATIONS[s].helps !== 'time' && isOpen(g, s))
export function postsOk(g: Game, posts: Posts): boolean {
  const who = Object.values(posts)
  return who.length === postsDue(g) && new Set(who).size === who.length && (Object.entries(posts) as [StationId, HeroId][]).every(([s, h]) => heroes(g).includes(h) && fits(h, s) && postStations(g).includes(s))
}
/** Gives a post to everybody too many, rather to those who are not on the train. */
function fillPosts(g: Game): void {
  while (travellers(g).length > CREW) {
    const spare = travellers(g).reverse().sort((a, b) => Number(g.team.includes(a)) - Number(g.team.includes(b)))
    const find = spare.flatMap((h) => postStations(g).filter((s) => !g.posts[s] && fits(h, s)).map((s): [StationId, HeroId] => [s, h]))[0]
    if (!find) break
    g.posts = { ...g.posts, [find[0]]: find[1] }
  }
  // Whoever has a post cannot travel.
  const pool = travellers(g)
  g.team = [...g.team.filter((h) => pool.includes(h)), ...pool.filter((h) => !g.team.includes(h))].slice(0, 3)
}
/** The furthest journey with these posts once every known level is back, with the best three of the others on the train. */
export function lookPosted(g: Game, posts: Posts): Look {
  const q: Game = { ...g, posts, plan: 'push', levels: allLevels(g) }
  const pool = travellers(q)
  const looks = pool.flatMap((a, i) => pool.slice(i + 1).flatMap((b, j) => pool.slice(i + j + 2).map((c) => look(q, { team: [a, b, c] }))))
  return looks.reduce((a, b) => (reach(b) > reach(a) ? b : a))
}

/** Ends the reunion: who works where, and what runs itself from now on. */
export function remember(g: Game, pick: { posts?: Posts; auto?: StationId[] } = {}): boolean {
  if (g.scene !== 'reunion') return false
  const { posts, auto = g.auto } = pick
  if (posts && !postsOk(g, posts)) return false
  if (!autoOk(g, auto)) return false
  if (posts) g.posts = { ...posts }
  g.auto = [...auto]
  fillPosts(g)
  // The five in the reactor may be others now.
  delete g.puzzles.raid
  g.scene = null
  board(g)
  return true
}

// --- Who and what travels ---------------------------------------------------

export function setTeam(g: Game, team: HeroId[]): boolean {
  const pool = travellers(g)
  if (team.length !== 3 || new Set(team).size !== 3 || team.some((h) => !pool.includes(h))) return false
  g.team = [...team]
  return true
}

export function setPlan(g: Game, plan: Plan): void {
  g.plan = plan
}

/** Insists on a route at a known place, or leaves it to the plan again. */
export function pin(g: Game, place: number, way: number | null): boolean {
  const s = roadOf(g)[place * PER_PLACE]
  if (!s || s.i >= g.top || (way !== null && !s.ways[way])) return false
  if (way === null) delete g.pins[place]
  else g.pins[place] = way
  return true
}

// --- Saving -----------------------------------------------------------------

export const serialize = (g: Game): string => JSON.stringify(g)

export function deserialize(text: string | null): Game | null {
  try {
    const g = JSON.parse(text ?? 'null') as Game | null
    // Fields that came later get their first value, so a save from an earlier build goes on.
    if (g?.version !== 1 || !g.run) return null
    const all: Game = { ...newGame(g.seed, g.tempo), ...g }
    // A journey from before there were routes starts over at the train.
    if (!g.run.ways) {
      board(all)
    }
    // There was a suitcase once. What stays for good does so without one.
    const old = (all as { suitcase?: string[] }).suitcase ?? []
    delete (all as { suitcase?: string[] }).suitcase
    all.finds = ITEMS.map((i) => i.id).filter((id) => all.finds.includes(id) || old.includes(id) || (id === 'cap' && old.includes('uniform')))
    all.kept = all.finds.filter((id) => item(id).stays)
    // Once a station that ran itself needed somebody there. Whoever suits it keeps the post.
    const helpers = (all as { helpers?: Posts }).helpers
    delete (all as { helpers?: Posts }).helpers
    if (helpers) {
      const were = Object.entries(helpers) as [StationId, HeroId][]
      all.auto = were.map(([s]) => s)
      for (const [s, h] of were) if (fits(h, s) && travellers(all).length > CREW) all.posts = { ...all.posts, [s]: h }
      for (const [, h] of were) {
        const s = postStations(all).find((q) => !all.posts[q] && fits(h, q))
        if (s && travellers(all).length > CREW && travellers(all).includes(h)) all.posts = { ...all.posts, [s]: h }
      }
    }
    if (all.scene !== 'reunion') fillPosts(all)
    if (all.puzzles.raid?.type === 'raid' && all.puzzles.raid.crew?.some((h) => !travellers(all).includes(h))) delete all.puzzles.raid
    // Once you chose a route for every place, and collected for one station at a time.
    const before = all as { route?: number[]; plan: string }
    const moved = !!before.route
    delete before.route
    if (before.plan !== 'push' && before.plan !== 'farm') before.plan = before.plan === 'own' || before.plan === 'far' ? 'push' : 'farm'
    // The obstacles have moved since then, so whoever is in the middle of it takes the next train.
    if (moved) board(all)
    // Once a guard asked the questions in the theater.
    delete (all as { script?: number[] }).script
    if (all.puzzles.stage?.type === 'stage' && !all.puzzles.stage.turns) delete all.puzzles.stage
    // The first shows were not counted: more lines than at the start mean there was one.
    all.book.shows ??= all.book.heard.length > startBook(all.seed).heard.length ? 1 : 0
    // The reactor asked for something else in earlier builds.
    if (all.puzzles.raid && !('best' in all.puzzles.raid)) delete all.puzzles.raid
    return all
  } catch {
    return null
  }
}
