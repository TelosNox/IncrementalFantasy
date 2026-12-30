// The Battle Square: a programme of foes, one after the other. Nobody chooses moves here. The question is who climbs into the ring when.
// Everybody has two symbols, the ones from the reactors. A foe goes down once all its weak spots are hit, and whoever fought sits out the next fight.
// The larger programme has a break. There somebody strikes out one weak spot of a later foe.
import { SYMBOLS } from '../grid/puzzles'
import type { Kind } from '../journey/content'
import type { Goals, HeroId } from './puzzles'

export interface Foe { name: string; art: string; /** Its weak spots. The same one twice has to be hit twice. */ asks: Kind[]; /** How much applause it brings. */ loot: number }
export interface Square {
  type: 'square'
  name: string
  foes: Foe[]
  /** So many fights before the break. Without this there is none. */
  gap?: number
  goals: Goals
}
/** What everybody hits. No two of them hit the same. */
export { SYMBOLS }

/** A weak spot: which foe, and which one of its spots. */
export type Spot = [foe: number, spot: number]
/** The plan: who goes into which fight, and what is struck out in the break. */
export interface Plan { teams: HeroId[][]; struck: Spot | null }
export interface Fight {
  /** Whoever fought right before. */
  tired: HeroId[]
  spots: { kind: Kind; hit: boolean; struck: boolean }[]
  won: boolean
  applause: number
}

/** The whole evening, fight by fight. Whoever is sent in tired hits nothing. */
export function evening(p: Square, plan: Plan): Fight[] {
  let tired: HeroId[] = []
  return p.foes.map(({ asks, loot }, i) => {
    const up = plan.teams[i].filter((id) => !tired.includes(id))
    const brought = up.flatMap((id) => SYMBOLS[id])
    const spots = asks.map((kind, k) => {
      const struck = plan.struck?.[0] === i && plan.struck[1] === k
      const at = struck ? -1 : brought.indexOf(kind)
      if (at >= 0) brought.splice(at, 1)
      return { kind, struck, hit: at >= 0 }
    })
    const won = spots.every((s) => s.hit || s.struck)
    const fight = { tired, spots, won, applause: won ? loot : 0 }
    tired = up
    return fight
  })
}
export const applause = (fights: Fight[]): number => fights.reduce((n, f) => n + f.applause, 0)

export const emptyPlan = (p: Square): Plan => ({ teams: p.foes.map(() => []), struck: null })
/** Sends somebody in, or out again. There is no way in for whoever is tired. */
export function toggle(p: Square, plan: Plan, i: number, id: HeroId): Plan {
  const inside = plan.teams[i].includes(id)
  if (!inside && evening(p, plan)[i].tired.includes(id)) return plan
  return { ...plan, teams: plan.teams.map((t, k) => (k !== i ? t : inside ? t.filter((x) => x !== id) : [...t, id])) }
}
/** Only after the break, and every foe keeps one weak spot. */
export const canStrike = (p: Square, foe: number): boolean => p.gap !== undefined && foe >= p.gap && p.foes[foe].asks.length > 1
/** Strikes out this one instead of another, or none again. */
export function strike(p: Square, plan: Plan, [foe, spot]: Spot): Plan {
  if (!canStrike(p, foe)) return plan
  return { ...plan, struck: plan.struck?.[0] === foe && plan.struck[1] === spot ? null : [foe, spot] }
}
/** Everything that could be struck out, nothing included. */
export const strikes = (p: Square): Plan['struck'][] => [null, ...p.foes.flatMap((f, i) => (canStrike(p, i) ? f.asks.map((_, k): Spot => [i, k]) : []))]

/** Every group that hits all weak spots of that foe, without anybody it could do without. */
export function teamsFor(p: Square, crew: HeroId[], foe: number, struck: Plan['struck']): HeroId[][] {
  const alone = (team: HeroId[]): boolean => evening({ ...p, foes: [p.foes[foe]] }, { teams: [team], struck: struck?.[0] === foe ? [0, struck[1]] : null })[0].won
  const all = crew.reduce<HeroId[][]>((sets, id) => [...sets, ...sets.map((t) => [...t, id])], [[]]).filter(alone)
  return all.filter((t) => !all.some((s) => s.length < t.length && s.every((id) => t.includes(id))))
}
/** The best plan. What was before only matters through who is tired. */
export function bestSquare(p: Square, crew: HeroId[]): { value: number; plan: Plan } {
  let best = { value: -1, plan: emptyPlan(p) }
  for (const struck of strikes(p)) {
    let states = new Map<string, { value: number; teams: HeroId[][] }>([['', { value: 0, teams: [] }]])
    p.foes.forEach(({ loot }, i) => {
      const next: typeof states = new Map()
      for (const { value, teams } of states.values()) for (const team of [[], ...teamsFor(p, crew, i, struck)]) {
        if (team.some((id) => teams[i - 1]?.includes(id))) continue
        const v = value + (team.length ? loot : 0), key = team.join()
        if (v > (next.get(key)?.value ?? -1)) next.set(key, { value: v, teams: [...teams, team] })
      }
      states = next
    })
    for (const { value, teams } of states.values()) if (value > best.value) best = { value, plan: { teams, struck } }
  }
  return best
}
