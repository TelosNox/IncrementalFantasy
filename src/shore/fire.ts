// The village on fire. Every round one house is made safe, then the fire jumps to all houses next to it.
import type { Goals, HeroId, XY } from './puzzles'

export interface Fire {
  type: 'fire'
  name: string
  /** One letter per square: # a house, * a house that burns from the start, . nothing that could burn. */
  map: string[]
  /** Barrel stands in front of this house: it never burns. */
  barrel: XY
  /** Vin Cent sleeps in this one. When it catches fire he wakes up and puts out everything around him. */
  vincent: XY
  /** Cider does the same as Barrel, in front of a house of his own. */
  cider: XY
  goals: Goals
}
/** Every set of houses is a number, one bit per house. */
export interface Night { ash: number; burning: number; safe: number; round: number }
export interface Village {
  houses: XY[]
  /** The houses next to it. */
  next: number[]
  fires: number
  barrel: number
  cider: number
  vincent: number
}

export const bits = (n: number): number => {
  let k = 0
  for (; n; n &= n - 1) k++
  return k
}
const known = new WeakMap<Fire, Village>()
export function village(p: Fire): Village {
  let v = known.get(p)
  if (v) return v
  const houses = p.map.flatMap((row, y) => [...row].flatMap((c, x): XY[] => (c === '.' ? [] : [[x, y]])))
  const bit = ([x, y]: XY) => { const i = houses.findIndex((h) => h[0] === x && h[1] === y); return i < 0 ? 0 : 1 << i }
  v = {
    houses,
    next: houses.map(([x, y]) => bit([x + 1, y]) | bit([x - 1, y]) | bit([x, y + 1]) | bit([x, y - 1])),
    fires: houses.reduce((n, h) => n | (p.map[h[1]][h[0]] === '*' ? bit(h) : 0), 0),
    barrel: bit(p.barrel), cider: bit(p.cider), vincent: bit(p.vincent),
  }
  known.set(p, v)
  return v
}
const around = (v: Village, set: number): number => {
  let out = 0
  for (let s = set; s; s &= s - 1) out |= v.next[31 - Math.clz32(s & -s)]
  return out
}

export const startFire = (p: Fire, crew: HeroId[]): Night => ({ ash: 0, burning: village(p).fires, safe: guarded(p, crew), round: 0 })
/** The houses somebody stands in front of. */
export const guarded = (p: Fire, crew: HeroId[]): number => (['barrel', 'cider'] as const).reduce((n, id) => n | (crew.includes(id) ? village(p)[id] : 0), 0)
/** What catches fire next as things stand. */
export const threatened = (p: Fire, n: Night): number => around(village(p), n.burning) & ~(n.ash | n.burning | n.safe)
export const isOut = (p: Fire, n: Night): boolean => !threatened(p, n)
export const canSave = (n: Night, house: number): boolean => !((n.ash | n.burning | n.safe) & (1 << house))
/** One house made safe, or none, and then the fire jumps. */
export function spread(p: Fire, crew: HeroId[], n: Night, house: number | null): Night {
  const v = village(p)
  const before = house === null ? n.safe : n.safe | (1 << house)
  const ash = n.ash | n.burning
  let [safe, burning] = [before, around(v, n.burning) & ~(ash | before)]
  if (crew.includes('vincent') && burning & v.vincent) {
    const wet = v.vincent | around(v, v.vincent)
    safe |= wet & ~ash
    burning &= ~wet
  }
  return { ash, burning, safe, round: n.round + 1 }
}
/** Houses that are neither burnt nor burning. */
export const standing = (p: Fire, n: Night): number => village(p).houses.length - bits(n.ash | n.burning)
/** What would be left if nobody lifted another finger. */
export function left(p: Fire, crew: HeroId[], n: Night): number {
  while (!isOut(p, n)) n = spread(p, crew, n, null)
  return standing(p, n)
}

/** The most houses somebody can still save from here on. */
export function bestFire(p: Fire, crew: HeroId[], from: Night = startFire(p, crew)): { value: number; houses: number[] } {
  const v = village(p)
  let best = { value: -1, houses: [] as number[] }
  const seen = new Set<string>()
  const go = (n: Night, way: number[]): void => {
    if (isOut(p, n)) {
      const value = standing(p, n)
      if (value > best.value) best = { value, houses: way }
      return
    }
    // One of the houses in danger can be made safe, the others burn, unless Vin Cent wakes up.
    const lost = bits(threatened(p, n)) - 1
    if (standing(p, n) - (crew.includes('vincent') ? 0 : lost) <= best.value) return
    const key = `${n.ash} ${n.burning} ${n.safe}`
    if (seen.has(key)) return
    seen.add(key)
    const all = v.houses.map((_, i) => i).filter((i) => canSave(n, i))
    const near = threatened(p, n)
    all.sort((a, b) => ((near >> b) & 1) - ((near >> a) & 1))
    for (const i of all) go(spread(p, crew, n, i), [...way, i])
  }
  go(from, [])
  return best
}
