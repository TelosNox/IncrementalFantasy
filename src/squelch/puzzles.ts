// Three new kinds of puzzle for the second chapter, as pure functions: a story to blow up, a snake to sneak past, a bird to lure.
// Every board is fixed and every game has one rule. Nobody has a button of their own: whoever is there simply changes the board.

export type HeroId = 'claude' | 'tofa' | 'airis' | 'barrel' | 'wifi' | 'herring'
/** In the order in which they join. */
export const JOINS: HeroId[] = ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring']
export type XY = [x: number, y: number]
/** Values for one, two and three stars. */
export type Goals = [number, number, number]

export const same = (a: XY, b: XY): boolean => a[0] === b[0] && a[1] === b[1]
const has = (list: XY[], q: XY): boolean => list.some((c) => same(c, q))
const inside = (p: { w: number; h: number }, [x, y]: XY): boolean => x >= 0 && y >= 0 && x < p.w && y < p.h
const SIDES: XY[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]

// --- The tall story: where do we exaggerate? ----------------------------------

export interface Line { plain: string; brag: string; size: number }
/** Claude tells it from top to bottom. Every brag has to be bigger than the last one, or they yawn. */
export interface Story { type: 'story'; name: string; lines: Line[]; /** Wi-Fi sells this line twice. */ twice: number; /** Red Herring barks before this line, and everybody forgets. Without it he just listens. */ barks?: number; goals: Goals }
/** After so many lines without applause Barrel is asleep. He snores, and everybody forgets how big the last brag was. */
export const DULL = 2
export interface Told { /** A brag has to be bigger than this. */ bar: number; got: number; /** Barrel falls asleep here. */ asleep: boolean }
export function told(p: Story, crew: HeroId[], brags: boolean[]): Told[] {
  let [bar, dull] = [0, 0]
  return p.lines.map(({ size }, i) => {
    if (crew.includes('herring') && p.barks === i) bar = 0
    const before = bar
    const works = brags[i] && size > bar
    dull = works ? 0 : dull + 1
    const asleep = crew.includes('barrel') && dull === DULL
    if (works) bar = size
    if (asleep) bar = 0
    return { bar: before, got: works ? size * (crew.includes('wifi') && p.twice === i ? 2 : 1) : 0, asleep }
  })
}
export const storyValue = (p: Story, crew: HeroId[], brags: boolean[]): number => told(p, crew, brags).reduce((n, l) => n + l.got, 0)
export function bestStory(p: Story, crew: HeroId[]): { value: number; brags: boolean[] } {
  let best = { value: -1, brags: [] as boolean[] }
  for (let m = 0; m < 1 << p.lines.length; m++) {
    const brags = p.lines.map((_, i) => !!((m >> i) & 1))
    const value = storyValue(p, crew, brags)
    if (value > best.value) best = { value, brags }
  }
  return best
}

// --- The snake: how do we get past? ---------------------------------------------

/** For every step of ours it takes two: sideways first, and up or down only if that does not work. Trees stop everybody, friends stop only the snake. */
export interface Worm { type: 'worm'; name: string; w: number; h: number; trees: XY[]; /** Where Tofa, Air is..., Barrel, Wi-Fi and Red Herring stand. */ friends: XY[]; start: XY; exit: XY; hole: XY; goals: Goals }
export interface Swamp { at: XY; worm: XY; steps: number }
const CRAWLS = 2

export const startWorm = (p: Worm): Swamp => ({ at: p.start, worm: p.hole, steps: 0 })
export const friendsIn = (p: Worm, crew: HeroId[]): { id: HeroId; at: XY }[] => JOINS.slice(1).map((id, i) => ({ id, at: p.friends[i] })).filter(({ id }) => crew.includes(id))
/** Where we can go next. Waiting counts as a step, too. */
export const reach = (p: Worm, s: Swamp): XY[] => [s.at, ...SIDES.map(([a, b]): XY => [s.at[0] + a, s.at[1] + b])].filter((q) => inside(p, q) && !has(p.trees, q) && !same(q, s.worm))
/** Every square it crawls to after that step, one after the other. */
export function crawl(p: Worm, crew: HeroId[], s: Swamp, to: XY): XY[] {
  if (same(to, p.exit)) return []
  const stops = [...p.trees, ...friendsIn(p, crew).map((f) => f.at)]
  const way: XY[] = []
  let [x, y] = s.worm
  for (let k = 0; k < CRAWLS && !same([x, y], to); k++) {
    const dx = Math.sign(to[0] - x)
    const dy = Math.sign(to[1] - y)
    if (dx && !has(stops, [x + dx, y])) x += dx
    else if (dy && !has(stops, [x, y + dy])) y += dy
    else break
    way.push([x, y])
  }
  return way
}
/** One step of ours and everything it does about it, or null if that ends in its stomach. */
export function walk(p: Worm, crew: HeroId[], s: Swamp, to: XY): Swamp | null {
  const worm = crawl(p, crew, s, to).at(-1) ?? s.worm
  return same(worm, to) ? null : { at: to, worm, steps: s.steps + 1 }
}
export function bestWorm(p: Worm, crew: HeroId[]): { value: number; steps: XY[] } {
  let states: { s: Swamp; steps: XY[] }[] = [{ s: startWorm(p), steps: [] }]
  const seen = new Set<string>()
  while (states.length) {
    const next: typeof states = []
    for (const { s, steps } of states) {
      for (const to of reach(p, s)) {
        const q = walk(p, crew, s, to)
        if (!q) continue
        const way = [...steps, to]
        if (same(to, p.exit)) return { value: q.steps, steps: way }
        const key = [q.at, q.worm].join('|')
        if (!seen.has(key)) next.push({ s: q, steps: way })
        seen.add(key)
      }
    }
    states = next
  }
  return { value: Infinity, steps: [] }
}

// --- The bird: how do we get it into the stable? ----------------------------------

/** Birds see greens in a straight line, up to the next tree or bird. The closest one runs there and eats them. */
export interface Lure { type: 'lure'; name: string; w: number; h: number; trees: XY[]; /** The first one is Banana. */ birds: XY[]; home: XY; goals: Goals }
export interface Meadow { birds: XY[]; greens: number; /** The birds our friends hold, in the order in which they joined. They stay where they are. */ held: number[] }
/** Whoever joins after the first three holds one of the other birds. They choose before anybody puts down greens. */
export const HOLDERS: HeroId[] = JOINS.slice(3)

/** Where there is a friend for every other bird, there is nothing to choose: they hold them all. */
export const startLure = (p: Lure, crew: HeroId[] = []): Meadow =>
  ({ birds: p.birds, greens: 0, held: HOLDERS.filter((id) => crew.includes(id)).length >= p.birds.length - 1 ? p.birds.slice(1).map((_, i) => i + 1) : [] })
export const holder = (m: Meadow, bird: number): HeroId | undefined => HOLDERS[m.held.indexOf(bird)]
/** Who has to choose a bird next. Until then nobody puts down greens. */
export const chooser = (crew: HeroId[], m: Meadow): HeroId | undefined => (m.held.length < m.birds.length - 1 ? HOLDERS.filter((id) => crew.includes(id))[m.held.length] : undefined)
export const hold = (crew: HeroId[], m: Meadow, bird: number): Meadow | null => (chooser(crew, m) && bird > 0 && !m.held.includes(bird) ? { ...m, held: [...m.held, bird] } : null)
/** For every square somebody sees: which bird would come. Nobody comes where two are equally close. */
export function seen(p: Lure, m: Meadow): { at: XY; bird: number }[] {
  const near = new Map<string, { at: XY; bird: number; far: number }>()
  m.birds.forEach((from, bird) => {
    if (m.held.includes(bird)) return
    for (const [dx, dy] of SIDES) {
      for (let far = 1; ; far++) {
        const at: XY = [from[0] + dx * far, from[1] + dy * far]
        if (!inside(p, at) || has(p.trees, at) || has(m.birds, at)) break
        const old = near.get(at.join())
        if (!old || far < old.far) near.set(at.join(), { at, bird, far })
        else if (far === old.far) old.bird = -1
      }
    }
  })
  return [...near.values()].filter((q) => q.bird >= 0)
}
/** Greens on that square, or null if nobody comes. */
export function feed(p: Lure, m: Meadow, at: XY): Meadow | null {
  const who = seen(p, m).find((q) => same(q.at, at))
  return who ? { ...m, birds: m.birds.map((b, i) => (i === who.bird ? at : b)), greens: m.greens + 1 } : null
}
export const caught = (p: Lure, m: Meadow): boolean => same(m.birds[0], p.home)
/** One move: a bird to hold, or a square to put greens on. */
export type Move = { hold: number } | { at: XY }
export function bestLure(p: Lure, crew: HeroId[]): { value: number; moves: Move[] } {
  /** Every choice of birds to hold. */
  const holds = (m: Meadow, moves: Move[]): { m: Meadow; moves: Move[] }[] => (!chooser(crew, m) ? [{ m, moves }] : p.birds.flatMap((_, bird) => {
    const next = bird > (m.held.at(-1) ?? 0) ? hold(crew, m, bird) : null
    return next ? holds(next, [...moves, { hold: bird }]) : []
  }))
  let states = holds(startLure(p, crew), [])
  const known = new Set<string>()
  while (states.length) {
    const next: typeof states = []
    for (const { m, moves } of states) {
      const cells = seen(p, m)
      if (cells.some((q) => !q.bird && same(q.at, p.home))) return { value: m.greens + 1, moves: [...moves, { at: p.home }] }
      for (const { at, bird } of cells) {
        const birds = m.birds.map((b, i) => (i === bird ? at : b))
        const key = `${birds.join('|')} ${m.held}`
        if (known.has(key)) continue
        known.add(key)
        next.push({ m: { ...m, birds, greens: m.greens + 1 }, moves: [...moves, { at }] })
      }
    }
    states = next
  }
  return { value: Infinity, moves: [] }
}

/** What a star takes on the map, and whether that is too late. */
export interface Hours { text: string; late: boolean; /** Out of reach in this challenge, whoever joins. */ never?: boolean; /** It brings this marble. */ marble?: string }

// --- All of them ----------------------------------------------------------------

export type Puzzle = Story | Worm | Lure
/** A story is about a lot of applause, everything else about needing little. */
export const lessIsMore = (p: Puzzle): boolean => p.type !== 'story'
export const starsFor = (p: Puzzle, value: number): number => p.goals.filter((goal) => (lessIsMore(p) ? value <= goal : value >= goal)).length
export const bestValue = (p: Puzzle, crew: HeroId[]): number => (p.type === 'story' ? bestStory(p, crew) : p.type === 'worm' ? bestWorm(p, crew) : bestLure(p, crew)).value
