// The rules as pure functions on a plain state: walk from node to node until the Meteor falls, then again.
import { CHAPTERS, CHAPTER_IDS, ITEMS, LASTING, SKILLS, TRIALS, isStart, node, trialsOf, typeOf, type Chapter, type ChapterId, type ItemId, type NodeId, type SceneId, type TrialId } from './content'
import { MARBLES, SYMBOLS, bestOf, rate, starsFor, type Answer, type HeroId, type MarbleId, type Party } from './puzzles'
import type { Kind } from '../journey/content'

export const DAY = 100
/** Every bed of flowers holds the Meteor up for so long, for good. */
export const BED = 5
/** Hours of a puzzle by its stars. The same everywhere, and no level changes it. */
export const HOURS = [20, 10, 5, 1]
/** Ways everybody knows go twice as quickly after a class reunion. */
export const DEJA_VU = 0.5
export const TUNE = {
  /** Every level of the group makes all ways this much quicker. */
  strong: 1.22,
  /** A way nobody has been takes this much longer, as a share. */
  first: 1,
  /** What is left of a way for every time somebody has taught the others how to do it. */
  skill: 0.7,
  /** What is left of a way with a handcart. Only in the city: it sinks into the mud. */
  cart: 0.75,
  /** What is left of a road with a bird in a hurry or a buggy, and with hiking boots. */
  ride: 0.5, boots: 0.75,
  /** What is left of the hours of a puzzle once the group knows it by heart. */
  heart: 0.5,
  /** So many stops on a run leave one memory behind when the Meteor falls. */
  stops: 3,
  /** Bills to earn for the first level, and how much more for every next one. */
  price: 26, priceGrowth: 1.5,
}
/** Seconds. */
export const SEC = { walk: 1.1, work: 1, known: 0.45, show: 1.4, /** With something new to look at. */ proud: 2.4, fall: 2.6, pause: 0.25 }

// --- What can be learned by heart -------------------------------------------

/** How far the group walks by itself: so many stops with every class reunion. The first one more costs this, and every further one so much more. */
export const STEPS = { free: 3, price: 1, more: 1 }
export const PRACTICE_PRICE = [5, 7, 10]
/** Experience per second, all the time. */
export const PRACTICE = 0.4
export const TRAIN_PRICE = 4
export const SKILL_PRICE = [3, 5, 8]
/** So many runs have to end right in front of a new way until nothing about it is new any more. */
export const SCOUTS = 3
export const SANDWICH = 12
/** Milestones for the quickest run out of the city: how many hours it may take for the first one, how many less for every next one, and how much shorter each one makes all ways. */
export const MILES = { first: 60, step: 5, count: 10, each: 0.02 }
export const LEARN_PRICE: Partial<Record<NodeId, number>> = { villa: 5, jelly: 5, coal: 5, grabber: 5, matinee: 5, bigone: 6, evening: 6, nibble: 6, manor: 7, reactor4: 8, slime: 9, reactor1: 5, vaultron: 5, bar1: 5, forge1: 4, reactor2: 7, bridge: 7, bar2: 6, forge2: 5, reactor3: 9, pond: 5, life: 5, farm: 5, bale: 4, worm: 6, funkus: 6, wood: 6, pick: 5, mess: 9 }

export interface Result { stars: number; hours: number; bills: number; news: string[]; /** Found here for the first time. */ marble?: MarbleId }
/** A new way right in front of the group: what it would have taken, what was left, and what scouting takes off. */
export interface Scouted { id: NodeId; less: number; took: number; left: number }
export interface Run {
  at: NodeId
  to: NodeId | null
  /** Hours left. */
  h: number
  /** Hours it has taken so far. Not the same as what is missing above: beds of flowers and a sandwich only move the Meteor. */
  used: number
  phase: 'choose' | 'walk' | 'play' | 'work' | 'show' | 'fall'
  sec: number
  total: number
  path: NodeId[]
  /** The purse. Whatever is left is gone when the Meteor falls. */
  bills: number
  items: ItemId[]
  got: number
  result: Result | null
  scouted: Scouted[]
  /** What was missing in the end, the closest way first. Empty if somebody stopped although there was somewhere to go. */
  short: Lack[]
  /** Somebody has clicked on this run, so somebody is there to read what is missing. */
  byHand: boolean
  /** Memories this run left behind when the Meteor fell. */
  kept: number
  /** Nobody has to click at the train. Only ever true after a Meteor, so there is all the time in the world after a lesson or a class reunion. */
  auto: boolean
  /** Out of the chapter, after so many hours. */
  out?: number
}
export interface Game {
  chapter: ChapterId
  clock: number
  runs: number
  reunions: number
  /** Every bill ever earned since the last class reunion. The level of the group follows from it. */
  exp: number
  crew: HeroId[]
  suit: boolean
  /** Birds that wait in the stable. */
  eggs: ItemId[]
  /** Milestones of the other chapters. They make all ways shorter here, too. */
  elsewhere: number[]
  /** Later chapters somebody has already left. */
  beaten: number[]
  marbles: MarbleId[]
  /** Drawn on the map. */
  seen: NodeId[]
  /** How often everything was done. */
  done: Partial<Record<NodeId, number>>
  /** How often a puzzle was solved by hand. */
  hand: Partial<Record<NodeId, number>>
  stars: Partial<Record<NodeId, number>>
  /** Everything that happened for the first time, and what has been spent of it. */
  memories: number
  spent: number
  /** Stops bought on top of those every class reunion brings. The group walks that far from the train on. */
  steps: number
  /** Puzzles the group does by itself. */
  learned: NodeId[]
  practice: number
  /** How often everybody was taught what helps on the ways. */
  skills: Partial<Record<Kind, number>>
  /** Runs that ended right in front of a place nobody has been. */
  scouted: Partial<Record<NodeId, number>>
  /** After every Meteor the group sets off by itself. */
  train: boolean
  /** Which places the group visits by itself. Everything there is to decide is a place of its own, so there is nothing else to plan. */
  plan: NodeId[]
  /** Known by heart, but to be played by hand once more. */
  again: NodeId[]
  last: { path: NodeId[]; got: number; news: number; /** New ways this run ended in front of, and what that takes off. */ scouted?: Scouted[]; short?: Lack[]; kept?: number; out?: number } | null
  run: Run
  news: number
  scene: SceneId | null
  scenes: SceneId[]
  ended: boolean
  /** Hours of the quickest run out of the city. */
  best: number | null
  /** Won in challenges: in the bag on every run. */
  finds: ItemId[]
  /** Meteors it took, the last run included. */
  trials: Partial<Record<TrialId, number>>
  /** A challenge is a game of its own. The city stays as it is in the meantime. */
  trial: { id: TrialId; /** Runs it took, once it is done. */ won: number } | null
  aside?: Game
}

const newRun = (at: NodeId = 'train'): Run => ({ at, to: null, h: DAY, used: 0, phase: 'choose', sec: 0, total: 0, path: [], bills: 0, items: [], got: 0, result: null, scouted: [], short: [], byHand: false, kept: 0, auto: false })
export const newGame = (chapter: ChapterId = 1): Game => ({
  chapter, eggs: [], elsewhere: [], beaten: [], clock: 0, runs: 0, reunions: 0, exp: 0, crew: [...CHAPTERS[chapter].crew], suit: false, marbles: ['fire', 'spark', 'opener'], seen: [CHAPTERS[chapter].start, node(CHAPTERS[chapter].start).to[0]], done: {}, hand: {}, stars: {},
  memories: 0, spent: 0, steps: 0, learned: [], practice: 0, skills: {}, scouted: {}, train: false, plan: [], again: [], last: null, run: newRun(CHAPTERS[chapter].start), news: 0, scene: 'start', scenes: ['start'], ended: false, best: null, finds: [], trials: {}, trial: null,
})
const here = (g: Game): Chapter => CHAPTERS[g.chapter]
const startOf = (g: Game): NodeId => here(g).start
/** Where ways lead from a place. From the ship they lead to the first harbour, and to every other one that somebody has reached over land. */
export const exits = (g: Game, id: NodeId): NodeId[] => (isStart(id) ? node(id).to.filter((q, i) => !i || !!g.done[q]) : node(id).to)
/** Nobody has set off yet. */
export const atStart = (g: Game): boolean => g.run.at === startOf(g)
/** Marbles and milestones are yours in every chapter. What challenges have brought stays in the chapter it comes from. */
export function bring(g: Game, others: Game[]): void {
  for (const o of others) {
    g.marbles.push(...o.marbles.filter((id) => !g.marbles.includes(id)))
  }
  g.elsewhere = others.map(miles)
  g.beaten = others.filter((o) => o.ended && o.chapter > g.chapter).map((o) => o.chapter)
  if (atStart(g) && !g.run.to) g.run.items = [...g.finds]
  mend(g)
}

/** A game right behind the first class reunion, the way most people get there. Only to try out the second half. */
export function atReunion(): Game {
  const times = (n: number, ...ids: NodeId[]) => Object.fromEntries(ids.map((id) => [id, n]))
  const done = { ...times(10, 'gate', 'reactor1', 'vaultron', 'bar1', 'forge1'), ...times(5, 'roofs', 'loft', 'laundry', 'tunnel', 'reactor2'), ...times(3, 'dishes', 'toll', 'tools', 'gap'), ...times(1, 'cat', 'cart', 'queue', 'catwalk', 'bridge') }
  const g: Game = {
    ...newGame(), done, reunions: 1, runs: 12, clock: 1200, crew: ['claude', 'barrel', 'tofa'], marbles: [...newGame().marbles, 'echo', 'double', 'finale'], scene: 'reunion', scenes: ['start', 'meteor', 'tofa', 'reunion'],
    last: { path: ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1', 'dishes', 'forge1', 'toll', 'reactor2', 'gap', 'bridge'], got: 211, news: 3 },
    hand: { ...times(10, 'reactor1', 'vaultron', 'bar1', 'forge1'), reactor2: 5, bridge: 1 }, stars: { reactor1: 2, vaultron: 3, bar1: 2, forge1: 3, reactor2: 2, bridge: 1 },
  }
  g.memories = Object.keys(done).length + 1 + Object.values(g.stars).reduce((n, k) => n + k, 0)
  g.seen = [...new Set<NodeId>(['train', ...CHAPTERS[1].all.filter((id) => g.done[id]).flatMap((id) => [id, ...node(id).to])])]
  fill(g)
  return g
}

export type GameEvent = { type: 'bills'; n: number; at: NodeId } | { type: 'news'; text: string; at: NodeId } | { type: 'fall' } | { type: 'level'; n: number }
type Emit = (e: GameEvent) => void
const quiet: Emit = () => {}

// --- What something costs ---------------------------------------------------

export const party = (g: Game): Party => ({ crew: g.crew, marbles: g.marbles, opener: g.run.items.includes('opener') })
/** The level of the group, and how far it is to the next one. */
export function level(g: Game): { n: number; have: number; need: number } {
  let have = g.exp
  for (let n = 0; ; n++) {
    const need = Math.round(TUNE.price * TUNE.priceGrowth ** n)
    if (have < need) return { n, have, need }
    have -= need
  }
}
/** How many times quicker the group is on its way. */
export const strength = (g: Game): number => TUNE.strong ** level(g).n
export const isKnown = (g: Game, id: NodeId): boolean => g.reunions > 0 && !!g.done[id]
/** Whether the group knows what a place is: it was there, or it has met the bird that waits there. */
export const isNamed = (g: Game, id: NodeId): boolean => !!g.done[id] || isStart(id) || (typeOf(id) === 'bird' && !missing(g, id))
export const isLearned = (g: Game, id: NodeId): boolean => g.learned.includes(id)
/** In this challenge the first answer stands. */
export const isStrict = (g: Game): boolean => !!g.trial && !!TRIALS[g.trial.id].strict
/** Known by heart means as well as ever, whatever it took back then: a can opener is only needed until the stars are there. */
export const runsItself = (g: Game, id: NodeId): boolean => isLearned(g, id) && !g.again.includes(id) && !tooSlow(g, id)
/** What somebody knows would come after the Meteor, but a better answer would not. Nobody loses a run to an old answer: this time it is done by hand. */
export const tooSlow = (g: Game, id: NodeId): boolean =>
  isLearned(g, id) && !isStrict(g) && hoursOf(g, id, g.stars[id] ?? 0) > g.run.h && hoursOf(g, id, possible(g, id)) <= g.run.h
export const has = (g: Game, item: ItemId): boolean => (item === 'suit' ? g.suit : LASTING.includes(item) ? g.eggs.includes(item) : g.run.items.includes(item))
/** Hours until the Meteor falls, on a new run. */
export const dayOf = (g: Game): number => DAY + BED * (g.done.garden ?? 0)
/** Side quests are over at some point, and nobody buys or builds what is always in the bag. A challenge has no side quests: what they bring would be gone afterwards. */
export function isOver(g: Game, id: NodeId): boolean {
  const n = node(id)
  if (g.trial && (n.once || n.times)) return true
  return (g.done[id] ?? 0) >= (n.once ? 1 : (n.times?.length ?? Infinity)) || !!(n.flat && n.gives && g.finds.includes(n.gives))
}
/** Not allowed in this challenge. */
export const isClosed = (g: Game, id: NodeId): boolean => !!g.trial && ((!!TRIALS[g.trial.id].free && !!node(id).cost) || TRIALS[g.trial.id].closes === typeOf(id))
/** Milestones for a run out of the city that took so long. */
export const milesFor = (hours: number | null): number => (hours === null ? 0 : Math.min(MILES.count, Math.max(0, Math.floor((MILES.first - hours) / MILES.step) + 1)))
export const miles = (g: Game): number => milesFor(g.best)
/** The hours a run may take for that milestone, counted from one. */
export const mileAt = (n: number): number => MILES.first - (n - 1) * MILES.step
/** What is missing to go there. Nothing, or one of these. */
export const missing = (g: Game, id: NodeId): ItemId[] | null => {
  const needs = asks(g, id)
  return needs && !needs.some((item) => has(g, item)) ? needs : null
}
/** What opens a way. What only another chapter has to offer is not mentioned before somebody has it. */
export const asks = (g: Game, id: NodeId): ItemId[] | undefined => {
  const { needs } = node(id)
  return needs?.filter((item) => has(g, item) || LASTING.includes(item) || here(g).all.some((q) => node(q).gives === item))
}
/** What is left of all ways after the milestones of every chapter. */
export const shorter = (g: Game): number => [miles(g), ...g.elsewhere].reduce((n, m) => n * (1 - MILES.each * m), 1)
/** What is left of a road with whatever helps there. */
export const onRoad = (g: Game): number => (has(g, 'banana') || has(g, 'buggy') ? TUNE.ride : 1) * (has(g, 'boots') ? TUNE.boots : 1)
/** Hours of a way for everybody who has been there. */
function usual(g: Game, id: NodeId): number {
  const n = node(id)
  if (n.flat) return n.hours
  const hours = n.times ? n.times[Math.min(g.done[id] ?? 0, n.times.length - 1)] : n.hours
  return (hours / strength(g)) * shorter(g) * TUNE.skill ** (g.skills[n.skill!] ?? 0) * (isKnown(g, id) && !n.times ? DEJA_VU : 1) * (has(g, 'cart') && g.chapter === 1 ? TUNE.cart : 1) * (n.road ? onRoad(g) : 1)
}
/** Hours on top the first time. Every run that ends right in front of it takes a part of that off, so nobody is stuck there for long. */
export function strange(g: Game, id: NodeId): number {
  const n = node(id)
  return g.done[id] || n.once || n.times || n.puzzle || n.flat ? 0 : usual(g, id) * TUNE.first * Math.max(0, 1 - (g.scouted[id] ?? 0) / SCOUTS)
}
/** New ways right in front of the group, and how many hours quicker they get if the run ends here. */
export const scouting = (g: Game): Scouted[] =>
  exits(g, g.run.at).filter((id) => strange(g, id) > 0 && !missing(g, id)).map((id) => ({ id, less: (usual(g, id) * TUNE.first) / SCOUTS, took: hoursOf(g, id), left: g.run.h }))
/** Hours a node takes, with that many stars. */
export function hoursOf(g: Game, id: NodeId, stars = 0): number {
  const n = node(id)
  if (n.puzzle) return HOURS[stars] * (isLearned(g, id) ? TUNE.heart : 1)
  return usual(g, id) + strange(g, id)
}
export const billsOf = (id: NodeId, stars = 0): number => {
  const { bills } = node(id)
  return typeof bills === 'number' ? bills : bills[stars]
}
/** The most stars this group could get there now. */
export function possible(g: Game, id: NodeId): number {
  const p = node(id).puzzle
  return p ? starsFor(p, bestOf(p, party(g)).value) : 0
}
/** What keeps this group from so many stars there: a can opener, a marble, somebody who has not joined yet, or the challenge. */
export type WhyNot = 'opener' | 'marble' | 'friend' | 'trial'
export function whyNot(g: Game, id: NodeId, stars: number): WhyNot | null {
  const p = node(id).puzzle
  if (!p || possible(g, id) >= stars) return null
  if (p.type === 'forge') return 'marble'
  // The can opener comes from this chapter's own shop.
  if (p.type === 'boss' && CHAPTERS[g.chapter].all.includes('tools') && starsFor(p, bestOf(p, { ...party(g), opener: true }).value) >= stars) return isClosed(g, 'tools') ? 'trial' : 'opener'
  const { crew, only } = g.trial ? TRIALS[g.trial.id] : {}
  return crew || only ? 'trial' : 'friend'
}
/** Stars this group could get by now at places it knows, but never did. */
export const inReach = (g: Game): number => here(g).all.filter((id) => node(id).puzzle && g.done[id]).reduce((n, id) => n + Math.max(0, possible(g, id) - (g.stars[id] ?? 0)), 0)
/** The stars to count on: what somebody knows by heart, or what you have done before. */
export const likely = (g: Game, id: NodeId): number => (runsItself(g, id) ? (g.stars[id] ?? 0) : Math.min(g.stars[id] ?? 0, possible(g, id)))
/** The most stars on this visit. */
export const atBest = (g: Game, id: NodeId): number => (runsItself(g, id) ? likely(g, id) : possible(g, id))

/** Bills to pay there. Some places take whatever there is. */
export const costOf = (g: Game, id: NodeId): number => (node(id).broke ? g.run.bills : (node(id).cost ?? 0))

export interface Option {
  id: NodeId
  /** Bills to pay there, or lost there. */
  cost: number
  /** Something is missing to go there at all: one of these. */
  needs: ItemId[] | null
  /** At the best, and with the stars to count on. */
  least: number
  hours: number
  bills: number
  /** There is enough time and money, if it goes well. */
  ok: boolean
  /** This challenge does not allow it. */
  closed?: true
}
/** A place and all known ones behind it that nobody gets to in another way: whoever goes there wants to know what the whole detour takes and brings. */
export function detour(g: Game, id: NodeId): NodeId[] {
  const out = [id]
  for (let at = id; g.done[at] && !node(at).puzzle && node(at).to.length === 1; out.push(at)) {
    const next = node(at).to[0]
    if (!g.done[next] || node(next).puzzle || here(g).all.filter((q) => node(q).to.includes(next)).length > 1) break
    at = next
  }
  return out
}
/** Been there on this run: a side quest leads back to where it began, and nobody does anything twice. */
export const isBack = (g: Game, id: NodeId): boolean => g.run.path.includes(id)
/** Where the group could go from a node. */
export const optionsFrom = (g: Game, from: NodeId): Option[] =>
  exits(g, from).filter((id) => (isBack(g, id) ? !!node(from).once : !isOver(g, id))).map((id) => {
    if (isBack(g, id)) return { id, cost: 0, needs: null, least: 0, hours: 0, bills: 0, ok: true }
    const needs = missing(g, id)
    const cost = costOf(g, id)
    const least = hoursOf(g, id, atBest(g, id))
    const stars = likely(g, id)
    return { id, cost, needs, least, hours: hoursOf(g, id, stars), bills: billsOf(id, stars), ok: !needs && !isClosed(g, id) && least <= g.run.h && cost <= g.run.bills, ...(isClosed(g, id) && { closed: true as const }) }
  })
export const options = (g: Game): Option[] => (g.run.phase === 'choose' ? optionsFrom(g, g.run.at) : [])
/** The run as it would be behind the next place, with that many stars. The one rule for what comes and goes. */
export function behind(g: Game, id: NodeId, stars: number): Pick<Run, 'at' | 'h' | 'used' | 'bills' | 'items' | 'path'> {
  const { gives } = node(id)
  const needs = asks(g, id)
  const { run } = g
  const items = [...run.items]
  // Planks are only used up if nothing else would do.
  if (needs?.includes('planks') && !node(id).spares && !needs.some((item) => item !== 'planks' && has(g, item))) items.splice(items.indexOf('planks'), 1)
  if (gives && !LASTING.includes(gives) && (gives === 'planks' || !items.includes(gives))) items.push(gives)
  const hours = hoursOf(g, id, stars)
  const h = run.h - hours
  return { at: id, h: gives === 'sandwich' ? Math.min(dayOf(g), h + SANDWICH) : h, used: run.used + hours, bills: run.bills - costOf(g, id) + billsOf(id, stars), items, path: [...run.path, id] }
}

// --- On the way -------------------------------------------------------------

function timer(g: Game, phase: Run['phase'], sec: number): void {
  Object.assign(g.run, { phase, sec, total: sec })
}
const show = (g: Game, id: SceneId): void => {
  if (g.scenes.includes(id)) return
  g.scenes.push(id)
  g.scene = id
}
export function closeScene(g: Game): void {
  g.scene = null
}

/** Somebody says where to go. */
export function go(g: Game, id: NodeId): boolean {
  const went = walk(g, id)
  if (went) g.run.byHand = true
  return went
}
function walk(g: Game, id: NodeId): boolean {
  const o = options(g).find((q) => q.id === id)
  if (g.scene || !o?.ok) return false
  Object.assign(g.run, { to: id, result: null })
  timer(g, 'walk', isKnown(g, id) || (g.done[id] ?? 0) > 2 ? SEC.known : SEC.walk)
  return true
}

function arrive(g: Game): void {
  const id = g.run.to!
  if (isBack(g, id)) {
    Object.assign(g.run, { at: id, to: null })
    return timer(g, 'choose', 0)
  }
  const n = node(id)
  if (n.joins && !g.trial && !g.crew.includes(n.joins)) {
    g.crew.push(n.joins)
    show(g, n.joins as SceneId)
  }
  if (!n.puzzle) return work(g, 0)
  if (runsItself(g, id)) return work(g, likely(g, id))
  timer(g, 'play', 0)
}

/** The answer to the puzzle the group stands in front of. */
export function solve(g: Game, answer: Answer): number | null {
  const id = g.run.to
  const p = id && node(id).puzzle
  if (g.run.phase !== 'play' || !p) return null
  const stars = rate(p, party(g), answer)
  g.run.byHand = true
  g.hand[id] = (g.hand[id] ?? 0) + 1
  g.again = g.again.filter((q) => q !== id)
  work(g, stars)
  // In a challenge everything is new, but only once.
  if (g.trial && !isLearned(g, id)) g.learned.push(id)
  return stars
}

function work(g: Game, stars: number): void {
  const id = g.run.to!
  g.run.result = { stars, hours: hoursOf(g, id, stars), bills: billsOf(id, stars) - costOf(g, id), news: [] }
  timer(g, 'work', node(id).puzzle || !isKnown(g, id) ? SEC.work : SEC.known)
}

function remember(g: Game, text: string, emit: Emit, n = 1): void {
  if (g.trial) return
  g.memories += n
  g.news++
  g.run.result!.news.push(text)
  emit({ type: 'news', text, at: g.run.at })
}

/** Everything earned makes the group better. */
function learnBy(g: Game, n: number, emit: Emit): void {
  const before = level(g).n
  g.exp += n
  const now = level(g).n
  if (now > before) emit({ type: 'level', n: now })
}

function finish(g: Game, emit: Emit): void {
  const id = g.run.to!
  const n = node(id)
  const r = g.run.result!
  if (r.hours > g.run.h) return fall(g, emit, [{ id, bills: 0, hours: r.hours - g.run.h }])
  Object.assign(g.run, behind(g, id, r.stars), { to: null })
  const first = !g.done[id]
  g.done[id] = (g.done[id] ?? 0) + 1
  if (r.bills > 0) {
    g.run.got += r.bills
    emit({ type: 'bills', n: r.bills, at: id })
    learnBy(g, r.bills, emit)
  }
  if (first) remember(g, n.once ? 'Side quest done' : 'New on the map', emit, n.once ? 2 : 1)
  if (n.times) r.news.push(`From now on every run lasts ${BED} h longer`)
  const had = g.stars[id] ?? 0
  if (r.stars > had) {
    g.stars[id] = r.stars
    remember(g, `${'★'.repeat(r.stars)} for the first time`, emit, r.stars - had)
  }
  if (n.gives && LASTING.includes(n.gives) && !has(g, n.gives)) {
    if (n.gives === 'suit') g.suit = true
    else g.eggs.push(n.gives)
    show(g, n.gives as SceneId)
  }
  if (n.marble && !g.trial && r.stars >= n.marble.stars && !g.marbles.includes(n.marble.id)) {
    g.marbles.push(n.marble.id)
    r.marble = n.marble.id
    emit({ type: 'news', text: `New marble: ${MARBLES[n.marble.id].name}`, at: id })
  }
  for (const next of n.to) if (!g.seen.includes(next)) g.seen.push(next)
  if (n.milestone === 'end') out(g)
  if (g.trial?.won) return timer(g, 'choose', 0)
  if (n.milestone && first) return reunite(g, n.milestone)
  const look = !!n.once || !!n.times || (!!n.puzzle && !isLearned(g, id))
  timer(g, look ? 'show' : 'choose', !look ? 0 : n.puzzle && r.news.length ? SEC.proud : SEC.show)
}

/** Out of the city. What counts is how long it took, not what is left. */
function out(g: Game): void {
  const { used, result } = g.run
  if (g.trial) {
    g.trial.won = g.runs + 1
    g.scene = 'won'
    return
  }
  const had = miles(g)
  g.run.out = used
  result!.news.push(`Out of ${here(g).place} in ${Math.ceil(used - 1e-6)} h`)
  if (g.best !== null && used >= g.best) return
  if (g.best !== null) result!.news.push('Your quickest run so far')
  g.best = used
  if (miles(g) > had) g.scene = 'miles'
}
/** A run at the train, with everything that is always in the bag. */
const fresh = (g: Game): Run => ({ ...newRun(startOf(g)), h: dayOf(g), items: [...g.finds] })

/** The story decides when everybody meets. The level is gone, everything learned stays. */
function reunite(g: Game, scene: SceneId): void {
  show(g, scene)
  if (scene === 'end') {
    g.ended = true
    return again(g)
  }
  g.reunions++
  g.exp = 0
  again(g)
}
function again(g: Game): void {
  const { got, scouted, short, kept, out } = g.run
  if (g.run.path.length) g.last = { path: [...g.run.path], got, news: g.news, scouted, short, kept, ...(out !== undefined && { out }) }
  g.news = 0
  g.runs++
  g.run = fresh(g)
  const { limit } = g.trial ? TRIALS[g.trial.id] : {}
  if (limit && g.runs >= limit) g.scene = 'lost'
  // Every bed takes much longer than the last one, so the plan only holds for one of them. The next one is a new decision.
  g.plan = g.plan.filter((id) => !node(id).times || !g.last?.path.includes(id))
  fill(g)
}

/** Everything that was still ahead, and what was missing for it. */
const shorts = (g: Game): Lack[] =>
  stuck(g) ? options(g).flatMap((o) => lacking(g, o.id, o.least) ?? []).sort((a, b) => Number(!!(a.needs || a.closed || a.bills)) - Number(!!(b.needs || b.closed || b.bills)) || a.hours - b.hours) : []
function fall(g: Game, emit: Emit, short = shorts(g)): void {
  g.run.short = short
  g.run.scouted = scouting(g)
  for (const { id, less } of g.run.scouted) {
    g.scouted[id] = (g.scouted[id] ?? 0) + 1
    emit({ type: 'news', text: `Scouted: −${Math.max(1, Math.round(less))} h`, at: id })
  }
  g.run.h = 0
  g.run.to = null
  timer(g, 'fall', SEC.fall)
  emit({ type: 'fall' })
}

// --- Challenges -------------------------------------------------------------

/** One more challenge opens with every later chapter. Whatever somebody has won before stays open. */
export const isOpen = (g: Game, id: TrialId): boolean => g.ended && TRIALS[id].chapter === g.chapter && (!!g.trials[id] || trialsOf(g.chapter).indexOf(id) < g.beaten.length)
const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game
/** A game of its own from level 0, with everything that makes the group quicker. What it does by itself stays at home: the plan was made for the city, and every task is solved anew. The city stands still in the meantime. */
export function startTrial(main: Game, id: TrialId, crew: HeroId[] = main.crew): Game | null {
  const { crew: n, only } = TRIALS[id]
  if (main.trial || !isOpen(main, id) || main.scene || (n && (crew.length !== n || crew.some((who) => !main.crew.includes(who))))) return null
  const g: Game = { ...clone(main), aside: clone(main), trial: { id, won: 0 }, clock: 0, runs: 0, exp: 0, memories: 0, spent: 0, news: 0, last: null, again: [], plan: [], learned: [], stars: {} }
  if (n) g.crew = main.crew.filter((who) => crew.includes(who))
  if (only) g.crew = [...only]
  g.run = fresh(g)
  return g
}
/** Back to the city, exactly where it was left. */
export function leaveTrial(g: Game): Game {
  const { aside: main, trial } = g
  if (!main || !trial) return g
  if (trial.won) {
    const { gives } = TRIALS[trial.id]
    main.trials[trial.id] = Math.min(trial.won, main.trials[trial.id] ?? Infinity)
    if (!main.finds.includes(gives)) {
      main.finds.push(gives)
      if (atStart(main) && !main.run.to) main.run.items = [...main.finds]
      mend(main)
    }
  }
  return main
}

/** Nothing left to do on this run. */
export function giveUp(g: Game): boolean {
  if (g.scene || !['choose', 'play'].includes(g.run.phase) || atStart(g)) return false
  fall(g, quiet)
  return true
}

// --- Plan -------------------------------------------------------------------

/** The last place of this run that counts for the plan. What somebody only does now and then is no reason to leave the planned way. */
const placeOf = (g: Game): NodeId => g.run.path.filter((id) => !node(id).once && (!node(id).times || g.plan.includes(id))).at(-1) ?? startOf(g)
/** Where the group walks by itself. */
export const planned = (g: Game): NodeId[] => g.plan
/** What comes next by itself. It only matters that the group stands on the planned way, not how it got there. */
export function nextStop(g: Game): NodeId | null {
  const plan = planned(g)
  const at = placeOf(g)
  return (isStart(at) ? plan[0] : plan.includes(at) && plan[plan.indexOf(at) + 1]) || null
}
/** The closest place where the group is back on its plan and goes on by itself, if it is not on it now. */
export function rejoins(g: Game): NodeId | null {
  const at = placeOf(g)
  const ends = planned(g).slice(0, -1)
  if (isStart(at) || planned(g).includes(at)) return null
  const next: NodeId[] = [at]
  for (const from of next) for (const id of node(from).to) {
    if (!g.done[id] || node(id).once || isOver(g, id) || isClosed(g, id) || isBack(g, id)) continue
    if (ends.includes(id)) return id
    if (!next.includes(id)) next.push(id)
  }
  return null
}
/** A new plan from the train on. It must be a way that exists. */
export function setPlan(g: Game, plan: NodeId[]): boolean {
  let at = startOf(g)
  for (const id of plan) {
    if (!g.done[id] || isOver(g, id) || isClosed(g, id) || !node(at).to.includes(id)) return false
    at = id
  }
  if (plan.length > stepsOf(g)) return false
  g.plan = plan
  return true
}

// --- Spending ---------------------------------------------------------------

export type Lesson = NodeId | Kind | 'train' | 'practice'
/** How many stops the group can walk by itself. */
export const stepsOf = (g: Game): number => g.reunions * STEPS.free + g.steps
/** As much of a way as the group can walk by itself. */
export const trim = (g: Game, way: NodeId[]): NodeId[] => way.slice(0, stepsOf(g))
/** Where a planned way could go on from there. */
const onwards = (g: Game, from: NodeId): NodeId[] => (g.reunions ? exits(g, from).filter((id) => g.done[id] && !node(id).once && !isOver(g, id) && !isClosed(g, id)) : [])
export const nextStops = (g: Game, plan: NodeId[] = g.plan): NodeId[] => onwards(g, plan.at(-1) ?? startOf(g))
/** The planned way, led through a place that is not on it. Everything in front of the last fork that leads there stays, and behind the place the old way goes on as soon as the two meet. */
export function through(g: Game, plan: NodeId[], id: NodeId): { way: NodeId[]; /** Which stop the place would be. */ stop: number; /** Old stops there is no room for any more. */ lost: NodeId[] } | null {
  if (isStart(id) || plan.includes(id)) return null
  // The fewest stops. If there are several such ways, the one with the most in common with the plan, and then the one that asks for the least.
  const found = new Map<NodeId, { way: NodeId[]; cost: number } | null>()
  const find = (at: NodeId): { way: NodeId[]; cost: number } | null => {
    if (at === id) return { way: [], cost: 0 }
    if (!found.has(at)) {
      const ways = onwards(g, at).flatMap((next) => {
        const rest = find(next)
        return rest ? [{ way: [next, ...rest.way], cost: rest.cost + 100 + (plan.includes(next) || g.plan.includes(next) ? 0 : 10) + (node(next).needs ? 3 : 0) + (node(next).cost ? 2 : 0) }] : []
      })
      found.set(at, ways.sort((a, b) => a.cost - b.cost)[0] ?? null)
    }
    return found.get(at)!
  }
  for (let k = plan.length; k >= 0; k--) {
    const rest = find(plan[k - 1] ?? startOf(g))
    if (!rest) continue
    let way = [...plan.slice(0, k), ...rest.way]
    const stop = way.length
    for (;;) {
      const next = nextStops(g, way)
      const old = [plan, g.plan].map((p) => p.slice(p.findIndex((q) => !way.includes(q) && next.includes(q)))).find((p) => next.includes(p[0]) && !way.includes(p[0]))
      // Until the two meet nobody has to click as long as there is only one way.
      if (!old && next.length !== 1) break
      way = [...way, ...(old ?? next)]
    }
    return { way: trim(g, way), stop, lost: way.slice(stepsOf(g)).filter((q) => plan.includes(q)) }
  }
  return null
}
/** Memories this run leaves behind if the Meteor falls now. Before the first class reunion nobody remembers a run. */
export const leaves = (g: Game): number => (g.reunions && !g.trial ? Math.floor(g.run.path.length / TUNE.stops) : 0)
/** Stops the group could walk by itself, but nobody has said where to. */
export const stopsLeft = (g: Game): number => stepsOf(g) - g.plan.length
/** What one more stop costs. It does not matter where it will be. */
export const stepPrice = (g: Game): number => STEPS.price + g.steps * STEPS.more
/** One more stop, as soon as all others have a place and there is somewhere to go. */
export const canBuyStep = (g: Game): boolean => !g.trial && stopsLeft(g) < 1 && nextStops(g).length > 0
export function buyStep(g: Game): boolean {
  if (!canBuyStep(g) || free(g) < stepPrice(g)) return false
  g.spent += stepPrice(g)
  g.steps++
  fill(g)
  return true
}
/** Where the next stop is. That costs nothing. */
export function addStop(g: Game, id: NodeId): boolean {
  if (!nextStops(g).includes(id) || stopsLeft(g) < 1) return false
  g.plan = [...g.plan, id]
  fill(g)
  return true
}
/** A plan ends where its way does. */
function mend(g: Game): void {
  const end = g.plan.findIndex((id, i) => !here(g).all.includes(id) || !g.done[id] || isOver(g, id) || isClosed(g, id) || !node(g.plan[i - 1] ?? startOf(g)).to.includes(id))
  if (end < 0) return
  g.plan = g.plan.slice(0, end)
  fill(g)
}
/** Nobody has to be asked as long as there is only one way to go. In a challenge somebody has to begin with a plan first. */
function fill(g: Game): void {
  if (g.trial && !g.plan.length) return
  for (let next = nextStops(g); next.length === 1 && stopsLeft(g) > 0; next = nextStops(g)) g.plan = [...g.plan, next[0]]
}
const KINDS = Object.keys(SKILLS) as Kind[]
export const isSkill = (what: Lesson): what is Kind => (KINDS as Lesson[]).includes(what)
/** Who can teach it. */
export const teachers = (g: Game, what: Kind): HeroId[] => g.crew.filter((id) => SYMBOLS[id].includes(what))
export const free = (g: Game): number => g.memories - g.spent
/** How often everybody has learned that, and how often they can. Null for what is learned once. */
export const progress = (g: Game, what: Lesson): { have: number; of: number } | null =>
  what === 'practice' ? { have: g.practice, of: PRACTICE_PRICE.length } : isSkill(what) ? { have: g.skills[what] ?? 0, of: SKILL_PRICE.length } : null
/** What there is nothing more to learn about. */
export const mastered = (g: Game): Lesson[] => ([...KINDS, 'practice'] as Lesson[]).filter((w) => { const p = progress(g, w)!; return p.have >= p.of })
/** What a lesson costs, or null if there is nothing (more) to learn. */
export function lessonPrice(g: Game, what: Lesson): number | null {
  if (!g.reunions || g.trial) return null
  if (what === 'train') return g.train || !g.plan.length ? null : TRAIN_PRICE
  if (what === 'practice') return PRACTICE_PRICE[g.practice] ?? null
  if (isSkill(what)) return teachers(g, what).length ? (SKILL_PRICE[g.skills[what] ?? 0] ?? null) : null
  return g.plan.includes(what as NodeId) && !isLearned(g, what as NodeId) ? (LEARN_PRICE[what as NodeId] ?? null) : null
}
export function learn(g: Game, what: Lesson): boolean {
  const price = lessonPrice(g, what)
  if (price === null || free(g) < price) return false
  g.spent += price
  if (what === 'train') g.train = true
  else if (what === 'practice') g.practice++
  else if (isSkill(what)) g.skills[what] = (g.skills[what] ?? 0) + 1
  else g.learned.push(what as NodeId)
  takeOver(g)
  return true
}
/** Learned right in front of the task: then nobody has to do it by hand once more. */
function takeOver(g: Game): void {
  const id = g.run.to
  if (g.run.phase === 'play' && id && runsItself(g, id)) work(g, likely(g, id))
}
/** Somebody knows it by heart, but the next time you play it yourself, or not after all. */
export function toggleAgain(g: Game, id: NodeId): void {
  if (isLearned(g, id) && !isStrict(g)) g.again = g.again.includes(id) ? g.again.filter((q) => q !== id) : [...g.again, id]
  takeOver(g)
}
/** Hours of the last run on ways of that kind, now and after one more lesson. */
export function skillHelps(g: Game, what: Kind): { now: number; then: number } {
  const now = (g.last?.path ?? []).filter((id) => node(id).skill === what && !node(id).once).reduce((n, id) => n + usual(g, id), 0)
  return { now, then: now * TUNE.skill }
}
/** Hours of the last run on the ways behind the first forge, without and with a handcart. */
export function cartHelps(g: Game): { now: number; then: number } {
  const path = g.last?.path ?? []
  const now = path.slice(path.indexOf('forge1') + 1).filter((id) => path.includes('forge1') && node(id).skill && !node(id).once).reduce((n, id) => n + usual(g, id), 0)
  return { now, then: now * TUNE.cart }
}
/** Everything that can be learned right now, paid for or not. */
export const lessons = (g: Game): Lesson[] => ([...g.plan, 'train', ...KINDS, 'practice'] as Lesson[]).filter((w) => lessonPrice(g, w) !== null)

// --- Time -------------------------------------------------------------------

/** Nothing happens until somebody decides. */
export const waiting = (g: Game): boolean => !!g.scene || g.run.phase === 'play' || (g.run.phase === 'choose' && !coming(g))
/** Where the group goes on its own now, without being asked. */
export function coming(g: Game): Option | null {
  if (g.run.phase !== 'choose' || (atStart(g) && !g.run.auto)) return null
  const next = nextStop(g)
  return (next && !surprise(g) && options(g).find((o) => o.id === next && o.ok)) || null
}
/** Something new within reach at a planned stop: nobody walks past that without being asked. */
export const surprise = (g: Game): Option | null => (nextStop(g) ? (options(g).find((o) => o.ok && !g.done[o.id]) ?? null) : null)
/** What is missing to go on as planned. The group then stops and asks, it never does something else instead. */
export interface Lack { id: NodeId; closed?: true; needs?: ItemId[]; bills: number; hours: number }
const lacking = (g: Game, id: NodeId, hours: number): Lack | null => {
  const l = { id, needs: missing(g, id) ?? undefined, bills: Math.max(0, costOf(g, id) - g.run.bills), hours: Math.max(0, hours - g.run.h) }
  if (isClosed(g, id)) return { ...l, closed: true }
  return l.needs || l.bills || l.hours ? l : null
}
export function lack(g: Game): Lack | null {
  const next = nextStop(g)
  if (g.run.phase !== 'choose' || atStart(g) || node(g.run.at).once || !next || surprise(g) || coming(g)) return null
  return lacking(g, next, hoursOf(g, next, atBest(g, next)))
}
/** One stop of a plan, before anybody goes there. */
export interface Step { id: NodeId; hours: number; /** Bills behind it. */ purse: number; /** Hours left behind it. */ h: number; lack: Lack | null }
/** How a plan would go from the train on, with the stars everybody has had before. It ends where something is missing. */
export function forecast(g: Game, plan: NodeId[] = planned(g)): Step[] {
  let sim: Game = { ...g, run: fresh(g) }
  const out: Step[] = []
  for (const id of plan) {
    const stars = likely(sim, id)
    const hours = hoursOf(sim, id, stars)
    const l = lacking(sim, id, hours)
    if (!l) sim = { ...sim, run: { ...sim.run, ...behind(sim, id, stars) } }
    out.push({ id, hours, purse: sim.run.bills, h: sim.run.h, lack: l })
    if (l) break
  }
  return out
}
/** Nothing is within reach any more. */
export const stuck = (g: Game): boolean => g.run.phase === 'choose' && !atStart(g) && !options(g).some((o) => o.ok)

export function advance(g: Game, dt: number, emit: Emit = quiet): void {
  g.clock += dt
  // Not in a challenge: there it would pay to do nothing for a while.
  if (g.practice && !g.scene && !g.trial) learnBy(g, PRACTICE * g.practice * dt, emit)
  if (g.scene) return
  let left = dt
  while (left > 0 && !g.scene) {
    const { run } = g
    if (run.phase === 'play') return
    if (run.phase === 'choose') {
      const next = coming(g)
      if (next) walk(g, next.id)
      // Whoever plays sees what is missing for which way, and ends the run. A run without a single click also ends without one.
      else if (stuck(g) && (!run.byHand || !options(g).length)) fall(g, emit)
      else return
      continue
    }
    const step = Math.min(left, run.sec)
    run.sec -= step
    left -= step
    if (run.sec > 1e-9) return
    if (run.phase === 'walk') arrive(g)
    else if (run.phase === 'work') finish(g, emit)
    else if (run.phase === 'show') timer(g, 'choose', 0)
    else if (run.phase === 'fall') {
      // Even a day without anything new leaves something behind, the more the farther it went.
      g.run.kept = leaves(g)
      g.memories += g.run.kept
      again(g)
      g.run.auto = g.train
      show(g, 'meteor')
    }
  }
}

// --- How far it is ----------------------------------------------------------

/** Stops from the start of the chapter on the shortest way over land: nobody lands at the second harbour before they have walked there. */
export const STOPS: Record<NodeId, number> = (() => {
  const next = CHAPTER_IDS.map((k) => CHAPTERS[k].start)
  const out = Object.fromEntries(next.map((id) => [id, 0])) as Record<NodeId, number>
  for (const at of next) for (const id of isStart(at) ? node(at).to.slice(0, 1) : node(at).to) if (!(id in out)) (out[id] = out[at] + 1), next.push(id)
  return out
})()
/** The next class reunion: which stop it is, and how far anybody has come. */
export function milestone(g: Game): { stop: number; best: number } | null {
  const { all } = here(g)
  const next = all.filter((id) => node(id).milestone && !g.done[id]).sort((a, b) => STOPS[a] - STOPS[b])[0]
  return next ? { stop: STOPS[next], best: Math.max(0, ...all.filter((id) => g.done[id]).map((id) => STOPS[id])) } : null
}

// --- Saving -----------------------------------------------------------------

export const serialize = (g: Game): string => JSON.stringify(g)
export function deserialize(text: string | null): Game | null {
  try {
    const old = JSON.parse(text ?? 'null') as (Partial<Game> & { levels?: Record<string, number>; bills?: number; route?: number; jar?: number }) | null
    if (!old?.run || !old.crew || typeof old.run.at !== 'string') return null
    // Until 26.12. there was a sword for one run, and some places could be done in two ways.
    const { levels, bills, route, habits, jar = 0, ...g } = old as typeof old & { habits?: unknown }
    void [route, habits]
    const { sword, bought, pay, ...run } = old.run as Run & { sword?: unknown; bought?: unknown; pay?: unknown }
    void [sword, bought, pay]
    const chapter = old.chapter ?? 1
    const all: Game = { ...newGame(chapter), ...g, chapter, run: { ...newRun(), ...run } }
    all.run.items = all.run.items.filter((id) => id in ITEMS)
    // Until 28.12. finds worked in every chapter. What is in the bag may stay there until the Meteor falls.
    all.finds = all.finds.filter((id) => trialsOf(chapter).some((t) => TRIALS[t].gives === id))
    if (old.aside) all.aside = deserialize(JSON.stringify(old.aside)) ?? undefined
    if (!all.aside) all.trial = null
    const paid = (prices: number[], n: number) => prices.slice(0, n).reduce((a, b) => a + b, 0)
    // Until 29.12. every run could start with a few Bills. That was hardly ever worth it, so those memories come back.
    all.spent -= paid([4, 6, 9], jar)
    // Until 27.12. nobody counted how long a run took.
    if (run.used === undefined) all.run.used = dayOf(all) - all.run.h + (all.run.items.includes('sandwich') ? SANDWICH : 0)
    // Until 26.12. every hero had a level of their own, and bills were kept.
    if (levels) all.exp = Object.values(levels).reduce((n, k) => n + Array.from({ length: k }, (_, i) => 12 * 1.45 ** i).reduce((a, b) => a + b, 0), bills ?? 0)
    // The map has changed since then: places that are gone, and ways that lead somewhere else.
    const known = (id: NodeId): boolean => here(all).all.includes(id)
    const only = <T>(of: Partial<Record<NodeId, T>>): Partial<Record<NodeId, T>> => Object.fromEntries(Object.entries(of).filter(([id]) => known(id as NodeId)))
    Object.assign(all, { seen: all.seen.filter(known), learned: all.learned.filter(known), again: all.again.filter(known), done: only(all.done), hand: only(all.hand), stars: only(all.stars), scouted: only(all.scouted) })
    if (all.last) all.last.path = all.last.path.filter(known)
    const lost = [all.run.at, all.run.to, ...all.run.path].some((id) => id && !known(id)) || all.run.path.some((id, i, path) => !node(path[i - 1] ?? startOf(all)).to.includes(id)) || !!(all.run.to && !node(all.run.at).to.includes(all.run.to))
    if (levels || lost) all.run = fresh(all)
    if (levels) Object.assign(all, { plan: [], last: null })
    for (const id of here(all).all) if (all.done[id]) for (const next of node(id).to) if (!all.seen.includes(next)) all.seen.push(next)
    // Until 26.12. new ways took no longer than others. Whatever somebody has stood in front of by then is no surprise.
    if (!old.scouted) for (const id of all.seen) if (!all.done[id]) all.scouted[id] = SCOUTS
    // Until 26.12. places were learned one by one, for walking there and for the puzzle at once. Those memories come back, everything else stays.
    if (old.steps === undefined && all.reunions) {
      Object.assign(all, { learned: [], plan: [], again: [], train: false, spent: paid(PRACTICE_PRICE, all.practice) + Object.values(all.skills).reduce((n, k) => n + paid(SKILL_PRICE, k), 0) })
      fill(all)
    }
    mend(all)
    // Until 26.12. the way over the roofs was a single stop.
    all.plan = trim(all, all.plan)
    if (all.run.to && isBack(all, all.run.to)) Object.assign(all.run, { at: all.run.to, to: null, phase: 'choose', result: null })
    if (all.scene && !here(all).scenes[all.scene]) all.scene = null
    return all
  } catch {
    return null
  }
}
