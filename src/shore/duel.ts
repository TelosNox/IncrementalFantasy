// A boss with four places. There is always somebody who strikes, one who blocks, one who winds up and one who talks, whoever that is in this chapter.
// One friend helps from the side, without a button, in one round of the fight that is known from the start. Never more than one: everybody gets a boss where they fit.
// A round is the one from the bosses of the first two chapters. What changes in this one: Tofa is seasick.
import { HIT, act, canAct, fightTime, moveAt, moveNow, startFight, type Boss, type Fight, type Move } from '../grid/puzzles'
import type { Goals, HeroId } from './puzzles'

export type Place = 'strike' | 'block' | 'wind' | 'talk'
export type Fighter = 'claude' | 'barrel' | 'tofa' | 'airis'
export type Helper = 'herring' | 'vincent' | 'cider'
export interface Duel {
  type: 'duel'
  name: string
  art: string
  hp: number
  /** What it does, round by round, and then all over again. */
  moves: Move[]
  /** Who helps from the side, and in which round, counted from 1. */
  help: { who: Helper; round: number }
  goals: Goals
}
/** The same four places in every fight, always in this order. */
export const PLACES: Place[] = ['strike', 'block', 'wind', 'talk']
export const SEATS: Record<Place, Fighter> = { strike: 'claude', block: 'barrel', wind: 'tofa', talk: 'airis' }
/** How much more the next swing counts after Tofa has wound up. She is not feeling well. In the first two chapters it is 2. */
export const WOUND = 1.5
/** What the big swing does on its own. */
export const SWING = 4
/** Cider's rocket. Steel stops it. */
export const ROCKET = 6

/** Tofa has come along on every crossing. The others have to be there. */
export const seated = (crew: HeroId[], place: Place): Fighter | null => (SEATS[place] === 'tofa' || crew.includes(SEATS[place]) ? SEATS[place] : null)
export const fighters = (crew: HeroId[]): Fighter[] => PLACES.flatMap((place) => seated(crew, place) ?? [])
/** Who helps in this round, counted from 0. */
export const helperIn = (p: Duel, crew: HeroId[], round: number): Helper | null => (p.help.round === round + 1 && crew.includes(p.help.who) ? p.help.who : null)

const bosses = new WeakMap<Duel, Boss>()
const LONG = 9999
export function bossOf(p: Duel): Boss {
  let b = bosses.get(p)
  if (!b) bosses.set(p, (b = { type: 'boss', name: p.name, art: p.art, hp: p.hp, moves: p.moves, goals: p.goals, limit: LONG }))
  return b
}
/** Red Herring makes it look the other way, Vin Cent has a drink with it. */
function helped(p: Duel, crew: HeroId[], f: Fight): Fight {
  const who = helperIn(p, crew, f.round)
  return who === 'herring' ? { ...f, turned: true } : who === 'vincent' ? { ...f, stunned: true } : f
}
export const startDuel = (p: Duel, crew: HeroId[]): Fight => helped(p, crew, startFight(bossOf(p)))
export const doing = (p: Duel, f: Fight): Move => moveNow(bossOf(p), f)
/** What it is going to do in that round, as things stand. */
export function doingIn(p: Duel, crew: HeroId[], f: Fight, round: number): Move {
  if (round === f.round) return doing(p, f)
  const who = helperIn(p, crew, round)
  return who === 'herring' ? 'back' : who === 'vincent' ? 'open' : moveAt(bossOf(p), round)
}
export const canMove = (f: Fight, id: Fighter): boolean => f.hp > 0 && canAct(f, id)
export const duelTime = (f: Fight): number => fightTime(f)

/** One round: what somebody does, against what it does, and whatever lands. */
export function move(p: Duel, crew: HeroId[], f: Fight, id: Fighter): Fight {
  const boss = bossOf(p)
  const full = LONG - act(boss, { ...f, hp: LONG }, id).hp
  // It listens to Air is..., so the steel comes down as well. Only a slam goes on.
  const now = id === 'airis' && doing(p, f) !== 'slam' ? 'open' : doing(p, f)
  const lands = helperIn(p, crew, f.round) === 'cider' && now !== 'front' ? ROCKET : 0
  const own = id === 'claude' && f.ready ? (full / 2) * WOUND : full
  // Whoever goes down does not hit back, so the damage has to be there before the blow is.
  return helped(p, crew, act(boss, { ...f, hp: f.hp - own - lands + full }, id))
}

/** The quickest way, round by round, keeping every different state once. */
export function bestDuel(p: Duel, crew: HeroId[]): { value: number; moves: Fighter[] } {
  const all = fighters(crew)
  let best = { value: Infinity, moves: [] as Fighter[] }
  let states = [{ f: startDuel(p, crew), moves: [] as Fighter[] }]
  while (states.length) {
    const next = new Map<string, { f: Fight; moves: Fighter[] }>()
    for (const { f, moves } of states) for (const id of all) {
      if (!canMove(f, id)) continue
      const q = move(p, crew, f, id)
      const way = [...moves, id]
      if (q.hp <= 0) {
        if (duelTime(q) < best.value) best = { value: duelTime(q), moves: way }
        continue
      }
      if (duelTime(q) + 1 >= best.value) continue
      const key = [q.hp, q.ready, q.stunned, ...all.map((who) => Math.max(0, (q.asleep[who] ?? 0) - q.round))].join()
      const had = next.get(key)
      if (!had || had.f.hits > q.hits) next.set(key, { f: q, moves: way })
    }
    states = [...next.values()]
  }
  return best
}
export { HIT }
