// Three new kinds of puzzle for the second chapter, as pure functions: a worm to walk around, a fort to defend, a ship to load.
// Every board is fixed. What changes from one time to the next is who is there to help.

export type HeroId = 'claude' | 'tofa' | 'airis' | 'barrel' | 'wifi' | 'herring'
/** In the order in which they join. */
export const JOINS: HeroId[] = ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring']
export type XY = [x: number, y: number]
/** Values for one, two and three stars. */
export type Goals = [number, number, number]

const same = (a: XY, b: XY): boolean => a[0] === b[0] && a[1] === b[1]
/** Steps in any direction, also across. */
const apart = (a: XY, b: XY): number => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))
const beside = (a: XY, b: XY): boolean => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1

// --- The worm: how do we get past? -------------------------------------------

/** For every step of the group the worm takes two: sideways first, and up or down only if that does not work. Trees stop everybody. */
export interface Worm { type: 'worm'; name: string; w: number; h: number; trees: XY[]; start: XY; exit: XY; hole: XY; goals: Goals }
export interface Swamp {
  at: XY
  worm: XY
  /** Everybody helps once. */
  used: HeroId[]
  /** The tree Claude has cut. */
  cut: XY | null
  /** So many steps the worm only takes one. */
  tired: number
  steps: number
  caught: number
  out: boolean
}
export interface Step { to: XY; help: HeroId | null }
export const TIRED = 3
const WORM = 2

export const startWorm = (p: Worm): Swamp => ({ at: p.start, worm: p.hole, used: [], cut: null, tired: 0, steps: 0, caught: 0, out: false })
/** Nobody goes on once there is no star left: they give up and walk around the whole swamp. */
export const wormOver = (p: Worm, s: Swamp): boolean => s.out || s.steps >= p.goals[0]
/** What a way around counts as: too long for any star. */
export const around = (p: Worm): number => p.goals[0] + 1
const inside = (p: { w: number; h: number }, [x, y]: XY): boolean => x >= 0 && y >= 0 && x < p.w && y < p.h
const isTree = (p: Worm, cut: XY | null, q: XY): boolean => p.trees.some((t) => same(t, q)) && !(cut && same(cut, q))

/** Where the group can go with its next step, and it may always wait. */
export function reach(p: Worm, s: Swamp, help: HeroId | null): XY[] {
  if (wormOver(p, s) || (help && s.used.includes(help))) return []
  const free = (q: XY): boolean => inside(p, q) && !isTree(p, s.cut, q) && !same(q, s.worm)
  const [x, y] = s.at
  const sides: XY[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  // Claude goes where a tree is, Tofa two at once.
  if (help === 'claude') return sides.map(([a, b]): XY => [x + a, y + b]).filter((q) => inside(p, q) && isTree(p, s.cut, q))
  if (help === 'tofa') return sides.filter(([a, b]) => free([x + a, y + b]) && free([x + 2 * a, y + 2 * b])).map(([a, b]) => [x + 2 * a, y + 2 * b])
  return [s.at, ...sides.map(([a, b]): XY => [x + a, y + b]).filter(free)]
}
/** Every place the worm crawls to after that step, one after the other. */
export function crawl(p: Worm, s: Swamp, { to, help }: Step): XY[] {
  if (same(to, p.exit) || help === 'barrel') return []
  if (help === 'wifi') return [p.hole]
  const cut = help === 'claude' ? to : s.cut
  const way: XY[] = []
  let [x, y] = s.worm
  const free = (q: XY): boolean => inside(p, q) && !isTree(p, cut, q)
  const sign = help === 'herring' ? -1 : 1
  for (let k = help === 'airis' || s.tired ? 1 : WORM; k > 0 && !same([x, y], to); k--) {
    const dx = Math.sign(to[0] - x) * sign
    const dy = Math.sign(to[1] - y) * sign
    if (dx && free([x + dx, y])) x += dx
    else if (dy && free([x, y + dy])) y += dy
    else break
    way.push([x, y])
  }
  return way
}
/** One step of the group and what the worm makes of it. Whoever gets caught is spat out where everything began. */
export function walk(p: Worm, s: Swamp, step: Step): Swamp {
  const { to, help } = step
  const worm = crawl(p, s, step).at(-1) ?? s.worm
  const next: Swamp = {
    at: to, worm, out: same(to, p.exit), steps: s.steps + 1, caught: s.caught,
    used: help ? [...s.used, help] : s.used,
    cut: help === 'claude' ? to : s.cut,
    tired: Math.max(0, (help === 'airis' ? TIRED : s.tired) - 1),
  }
  return !next.out && same(worm, to) ? { ...next, at: p.start, worm: p.hole, tired: 0, caught: s.caught + 1 } : next
}
/** The fewest steps with these people, and one way to do it. Never through its mouth. */
export function bestWorm(p: Worm, crew: HeroId[]): { value: number; steps: Step[] } {
  let states = new Map<string, { s: Swamp; steps: Step[] }>([['', { s: startWorm(p), steps: [] }]])
  const seen = new Set<string>()
  while (states.size) {
    const next: typeof states = new Map()
    for (const { s, steps } of states.values()) {
      for (const help of [null, ...crew]) {
        for (const to of reach(p, s, help)) {
          const q = walk(p, s, { to, help })
          const way = [...steps, { to, help }]
          if (q.out) return { value: q.steps, steps: way }
          const key = [q.at, q.worm, [...q.used].sort(), q.cut, q.tired].join('|')
          if (q.caught || seen.has(key)) continue
          seen.add(key)
          next.set(key, { s: q, steps: way })
        }
      }
    }
    states = next
  }
  return { value: around(p), steps: [] }
}

// --- The fort: who stands where? ----------------------------------------------

/** Everybody gets a balcony. Whoever comes up the path is hurt on every step by all who reach it. */
export interface Fort { type: 'fort'; name: string; w: number; h: number; path: XY[]; houses: XY[]; goals: Goals }
/** The balcony of everybody who has one. */
export type Posts = Partial<Record<HeroId, number>>
export const HURT: Partial<Record<HeroId, number>> = { claude: 4, tofa: 2, wifi: 3 }
export const CHEER = 2
/** So many steps are walked twice. */
export const AGAIN = 3

/** Which steps of the path somebody has an effect on from there. */
export function covers(p: Fort, id: HeroId, house: number): number[] {
  const at = p.houses[house]
  const steps = p.path.map((_, i) => i)
  if (id === 'claude' || id === 'airis') return steps.filter((i) => apart(at, p.path[i]) <= 1)
  if (id === 'tofa') return steps.filter((i) => apart(at, p.path[i]) <= 2)
  if (id === 'wifi') return steps.filter((i) => at[0] === p.path[i][0] || at[1] === p.path[i][1])
  if (id === 'barrel') return steps.filter((i) => beside(at, p.path[i]))
  // They turn round at the first step next to Red Herring.
  const turn = steps.find((i) => apart(at, p.path[i]) <= 1)
  return turn === undefined ? [] : steps.filter((i) => i <= turn && i > turn - AGAIN)
}
/** How much every step of the path hurts. */
export function hurts(p: Fort, posts: Posts): number[] {
  const on = (id: HeroId): Set<number> => new Set(posts[id] === undefined ? [] : covers(p, id, posts[id]))
  const by = (Object.keys(HURT) as HeroId[]).map((id) => ({ n: HURT[id]!, steps: on(id) }))
  const [airis, barrel, herring] = [on('airis'), on('barrel'), on('herring')]
  return p.path.map((_, i) => {
    const hits = by.filter(({ steps }) => steps.has(i))
    const sum = hits.reduce((n, h) => n + h.n + (airis.has(i) ? CHEER : 0), 0)
    return sum * (barrel.has(i) ? 2 : 1) * (herring.has(i) ? 2 : 1)
  })
}
export const fortValue = (p: Fort, posts: Posts): number => hurts(p, posts).reduce((a, b) => a + b, 0)
/** Every way to give everybody a balcony. */
export function eachPosts(p: Fort, crew: HeroId[], look: (posts: Posts) => void): void {
  const posts: Posts = {}
  const taken = new Set<number>()
  const go = (i: number): void => {
    if (i === crew.length) return look(posts)
    for (let h = 0; h < p.houses.length; h++) {
      if (taken.has(h)) continue
      taken.add(h)
      posts[crew[i]] = h
      go(i + 1)
      taken.delete(h)
    }
    delete posts[crew[i]]
  }
  go(0)
}
export function bestFort(p: Fort, crew: HeroId[]): { value: number; posts: Posts } {
  let best = { value: -1, posts: {} as Posts }
  eachPosts(p, crew, (posts) => {
    const value = fortValue(p, posts)
    if (value > best.value) best = { value, posts: { ...posts } }
  })
  return best
}

// --- The ship: what fits? -------------------------------------------------------

/** This side up: only Tofa may turn a crate, and only one. */
export interface Crate { cells: XY[]; worth: number; /** Only there if she is. */ by?: 'wifi' }
export interface Load { type: 'load'; name: string; w: number; h: number; beams: XY[]; crates: Crate[]; goals: Goals }
/** Where a crate is: its upper left corner in the hold, on Barrel's shoulder, or still on the quay. */
export type Spot = XY | 'barrel' | null
export interface Stowed { at: Spot[]; turned: { crate: number; times: number } | null; /** The beam Claude has sawn out. */ sawn: number | null; flower: XY | null }
export const BLOOM = 2

export const startLoad = (p: Load): Stowed => ({ at: p.crates.map(() => null), turned: null, sawn: null, flower: null })
const flush = (cells: XY[]): XY[] => {
  const [a, b] = [Math.min(...cells.map((c) => c[0])), Math.min(...cells.map((c) => c[1]))]
  return cells.map(([x, y]) => [x - a, y - b])
}
export function spin(cells: XY[], times: number): XY[] {
  let out = cells
  for (let k = 0; k < times % 4; k++) out = flush(out.map(([x, y]) => [-y, x]))
  return out
}
/** What a crate looks like at the moment. */
export const shape = (p: Load, s: Stowed, i: number): XY[] => (s.turned?.crate === i ? spin(p.crates[i].cells, s.turned.times) : p.crates[i].cells)
/** All squares a crate takes up in the hold, or would there. */
export const squares = (p: Load, s: Stowed, i: number, at: Spot = s.at[i]): XY[] => (at && at !== 'barrel' ? shape(p, s, i).map(([x, y]) => [x + at[0], y + at[1]]) : [])
export const beamsOf = (p: Load, s: Stowed): XY[] => p.beams.filter((_, i) => i !== s.sawn)
/** The square that sticks out of the hold, if there is one. */
export const sticksOut = (p: Load, s: Stowed, i: number, at?: Spot): XY[] => squares(p, s, i, at).filter((q) => !inside(p, q))

/** Is there room for the crate? It may only stick out by one square, only one crate may, and only with Red Herring sitting on it. */
export function fits(p: Load, s: Stowed, crew: HeroId[], i: number, at: XY): boolean {
  const mine = squares(p, s, i, at)
  const others = p.crates.map((_, k) => k).filter((k) => k !== i)
  const full = [...beamsOf(p, s), ...others.flatMap((k) => squares(p, s, k)), ...(s.flower ? [s.flower] : [])]
  if (mine.some((q) => full.some((f) => same(f, q)))) return false
  const over = mine.filter((q) => !inside(p, q)).length
  return !over || (over === 1 && crew.includes('herring') && others.every((k) => !sticksOut(p, s, k).length))
}
export const plantable = (p: Load, s: Stowed, at: XY): boolean => inside(p, at) && ![...beamsOf(p, s), ...p.crates.flatMap((_, k) => squares(p, s, k))].some((q) => same(q, at))
/** The crates that stand next to the flower. */
export const smells = (p: Load, s: Stowed, i: number): boolean => !!s.flower && squares(p, s, i).some((q) => beside(q, s.flower!))
export const loadValue = (p: Load, s: Stowed): number => p.crates.reduce((n, c, i) => n + (s.at[i] ? c.worth + (smells(p, s, i) ? BLOOM : 0) : 0), 0)

/** The most valuable load with these people, and how many different ones there are. */
export function bestLoad(p: Load, crew: HeroId[]): { value: number; stowed: Stowed; ways: number } {
  const has = (id: HeroId): boolean => crew.includes(id)
  const W = p.w + 2
  // The hold with a border of one square, for whatever sticks out.
  const bit = ([x, y]: XY): number => 2 ** ((y + 1) * W + x + 1)
  const rim = new Set<number>()
  for (let y = -1; y <= p.h; y++) for (let x = -1; x <= p.w; x++) if (!inside(p, [x, y])) rim.add((y + 1) * W + x + 1)
  interface Place { cells: number[]; at: XY; times: number; out: boolean }
  const list = p.crates.map((c, i) => i).filter((i) => p.crates[i].by !== 'wifi' || has('wifi'))
  const places = list.map((i) => {
    const out: Place[] = []
    const seen = new Set<string>()
    for (const times of has('tofa') ? [0, 1, 2, 3] : [0]) {
      const cells = spin(p.crates[i].cells, times)
      for (let y = -1; y <= p.h; y++) for (let x = -1; x <= p.w; x++) {
        const put = cells.map(([a, b]): XY => [a + x, b + y])
        const over = put.filter((q) => !inside(p, q)).length
        if (over > (has('herring') ? 1 : 0) || put.some(([a, b]) => a > p.w || b > p.h)) continue
        const ids = put.map((q) => Math.log2(bit(q))).sort((a, b) => a - b)
        const key = ids.join()
        if (seen.has(key)) continue
        seen.add(key)
        out.push({ cells: ids, at: [x, y], times, out: over > 0 })
      }
    }
    return out
  })
  const left = list.map((_, k) => list.slice(k).reduce((n, i) => n + p.crates[i].worth, 0)).concat(0)
  const near = (k: number): number[] => [k - 1, k + 1, k - W, k + W]
  let best = { value: -1, stowed: startLoad(p), ways: 0 }
  const full = new Uint8Array(W * (p.h + 2))
  const pick: (Place | 'barrel' | null)[] = []
  const finish = (sum: number, sawn: number | null): void => {
    let value = sum
    let flower: XY | null = null
    if (has('airis')) {
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
        const k = (y + 1) * W + x + 1
        if (full[k]) continue
        const around = near(k)
        const n = pick.filter((q) => q && q !== 'barrel' && q.cells.some((c) => around.includes(c))).length
        if (sum + n * BLOOM > value) [value, flower] = [sum + n * BLOOM, [x, y]]
      }
    }
    if (value < best.value) return
    if (value > best.value) {
      const stowed = { ...startLoad(p), sawn, flower }
      list.forEach((i, k) => {
        const q = pick[k]
        stowed.at[i] = q && q !== 'barrel' ? q.at : q
        if (q && q !== 'barrel' && q.times) stowed.turned = { crate: i, times: q.times }
      })
      best = { value, stowed, ways: 0 }
    }
    best.ways++
  }
  const go = (k: number, sum: number, sawn: number | null, free: { shoulder: boolean; turn: boolean; out: boolean }): void => {
    if (sum + left[k] + (has('airis') ? 4 * BLOOM : 0) < best.value) return
    if (k === list.length) return finish(sum, sawn)
    const { worth } = p.crates[list[k]]
    for (const q of places[k]) {
      if ((q.times && !free.turn) || (q.out && !free.out) || q.cells.some((c) => full[c])) continue
      for (const c of q.cells) full[c] = 1
      pick[k] = q
      go(k + 1, sum + worth, sawn, { ...free, turn: free.turn && !q.times, out: free.out && !q.out })
      for (const c of q.cells) full[c] = 0
    }
    if (free.shoulder) {
      pick[k] = 'barrel'
      go(k + 1, sum + worth, sawn, { ...free, shoulder: false })
    }
    pick[k] = null
    go(k + 1, sum, sawn, free)
  }
  for (const sawn of has('claude') ? p.beams.map((_, i) => i) : [null]) {
    full.fill(0)
    p.beams.forEach((b, i) => i !== sawn && (full[Math.log2(bit(b))] = 1))
    go(0, 0, sawn, { shoulder: has('barrel'), turn: has('tofa'), out: has('herring') })
  }
  return best
}

// --- All of them ----------------------------------------------------------------

export type Puzzle = Worm | Fort | Load
/** The worm is about few steps, everything else about getting a lot. */
export const starsFor = (p: Puzzle, value: number): number => p.goals.filter((goal) => (p.type === 'worm' ? value <= goal : value >= goal)).length
export const bestValue = (p: Puzzle, crew: HeroId[]): number => (p.type === 'worm' ? bestWorm(p, crew) : p.type === 'fort' ? bestFort(p, crew) : bestLoad(p, crew)).value
