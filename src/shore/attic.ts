// The attic with the rotten floor. Every tile somebody leaves is gone, and every find counts one.
import type { Goals, HeroId, XY } from './puzzles'

export interface Attic {
  type: 'attic'
  name: string
  /** One letter per square: * is a tile with something on it, a dot one without, @ is where Claude starts, a blank is a hole. */
  map: string[]
  /** Barrel holds up this tile. It stays the first time somebody leaves it. */
  barrel?: XY
  /** Cider stands on this tile. From here he throws Claude over one square, in any direction. */
  cider?: XY
  goals: Goals
}
/** Tiles are numbers, counted row by row. Every set of them is a number, one bit per tile. */
export interface Climb { at: number; gone: number; taken: number; sum: number; /** The tile Barrel holds has been left once. */ held: boolean; steps: number }
export interface Floor { w: number; next: number[]; start: number; holes: number; finds: number; all: number; barrel: number; cider: number; /** Where Cider can throw somebody. */ far: number }

const known = new WeakMap<Attic, Floor>()
export function floorOf(p: Attic): Floor {
  let f = known.get(p)
  if (f) return f
  const [w, h] = [p.map[0].length, p.map.length]
  const at = ([x, y]: XY) => y * w + x
  const tiles = [...p.map.join('')]
  const set = (letter: string) => tiles.reduce((n, c, i) => (c === letter ? n | (1 << i) : n), 0)
  const holes = set(' ')
  /** Every tile that is so many squares away, straight on. */
  const around = (i: number, d: number): number => {
    const [x, y] = [i % w, Math.floor(i / w)]
    const sides: XY[] = [[x + d, y], [x - d, y], [x, y + d], [x, y - d]]
    return sides.reduce((n, [a, b]) => (a >= 0 && b >= 0 && a < w && b < h ? n | (1 << at([a, b])) : n), 0) & ~holes
  }
  const next = tiles.map((_, i) => around(i, 1))
  const cider = p.cider ? at(p.cider) : -1
  f = { w, next, start: tiles.indexOf('@'), holes, finds: set('*'), all: tiles.filter((c) => c === '*').length, barrel: p.barrel ? at(p.barrel) : -1, cider, far: p.cider ? around(cider, 2) : 0 }
  known.set(p, f)
  return f
}
export const is = (set: number, i: number): boolean => !!(set & (1 << i))

export const startAttic = (p: Attic): Climb => ({ at: floorOf(p).start, gone: floorOf(p).holes, taken: 0, sum: 0, held: false, steps: 0 })
/** Everything next to this tile, and where Cider can throw somebody from it. */
const beside = (f: Floor, crew: HeroId[], i: number): number => f.next[i] | (crew.includes('cider') && i === f.cider ? f.far : 0)
/** Where Claude can go now. */
export function ways(p: Attic, crew: HeroId[], s: Climb): number[] {
  const f = floorOf(p), set = beside(f, crew, s.at) & ~s.gone & ~(1 << s.at)
  return f.next.flatMap((_, i) => (is(set, i) ? [i] : []))
}
export function goTo(p: Attic, crew: HeroId[], s: Climb, to: number): Climb {
  const f = floorOf(p)
  const holds = crew.includes('barrel') && s.at === f.barrel && !s.held
  const fresh = is(f.finds & ~s.taken, to)
  return { at: to, gone: holds ? s.gone : s.gone | (1 << s.at), taken: fresh ? s.taken | (1 << to) : s.taken, sum: s.sum + (fresh ? 1 : 0), held: s.held || holds, steps: s.steps + 1 }
}

/** How many finds somebody could still get to, if nothing more broke off on the way. More than that is never possible. */
export function within(p: Attic, crew: HeroId[], s: Climb): number {
  const f = floorOf(p)
  let found = 1 << s.at
  for (let edge = found; edge; ) {
    let more = 0
    for (let e = edge; e; e &= e - 1) more |= beside(f, crew, 31 - Math.clz32(e & -e))
    edge = more & ~found & ~s.gone
    found |= edge
  }
  let sum = 0
  for (let e = found & f.finds & ~s.taken; e; e &= e - 1) sum++
  return sum
}

export function bestAttic(p: Attic, crew: HeroId[]): { value: number; steps: number[] } {
  const { all } = floorOf(p)
  let best = { value: -1, steps: [] as number[] }
  const seen = new Set<string>()
  const go = (s: Climb, way: number[]): void => {
    if (s.sum > best.value) best = { value: s.sum, steps: way }
    if (best.value === all || s.sum + within(p, crew, s) <= best.value) return
    const key = `${s.at} ${s.gone} ${s.held}`
    if (seen.has(key)) return
    seen.add(key)
    for (const to of ways(p, crew, s)) go(goTo(p, crew, s, to), [...way, to])
  }
  go(startAttic(p), [])
  return best
}
