import { describe, expect, it } from 'vitest'
import { BOARDS, CREWS, crewOf } from '../src/squelch/boards'
import {
  bestLure, bestStory, bestValue, bestWorm, caught, chooser, crawl, feed, friendsIn, hold, holder, reach, seen, starsFor, startLure, startWorm, storyValue, told, walk,
  type Lure, type Story, type Worm, type XY,
} from '../src/squelch/puzzles'

describe('the boards', () => {
  it('say what is possible with every group', () => {
    for (const b of BOARDS) for (const n of CREWS) expect(bestValue(b.puzzle, crewOf(n)), `${b.id} with ${n}`).toBe(b.best[n])
  })
  it('give two stars the first time and three once more people are there', () => {
    for (const b of BOARDS) {
      const stars = CREWS.map((n) => starsFor(b.puzzle, b.best[n]))
      expect(stars[CREWS.indexOf(b.crew)], b.id).toBe(2)
      expect(stars[3], b.id).toBe(3)
      // Whoever joins never makes it worse.
      expect([...stars].sort(), b.id).toEqual(stars)
    }
  })
  it('keep everything apart that needs a square of its own', () => {
    for (const { id, puzzle: p } of BOARDS) {
      if (p.type === 'story') continue
      const all = p.type === 'worm' ? [...p.trees, ...p.friends, p.start, p.exit, p.hole] : [...p.trees, ...p.birds, p.home]
      expect(new Set(all.map(String)).size, id).toBe(all.length)
      for (const [x, y] of all) expect(x >= 0 && y >= 0 && x < p.w && y < p.h, id).toBe(true)
    }
  })
})

describe('the tall story', () => {
  const line = (size: number) => ({ size, plain: '', brag: '' })
  const p: Story = { type: 'story', name: '', lines: [4, 2, 6, 1, 3].map(line), twice: 4, barks: 1, goals: [1, 2, 3] }
  const got = (crew: 3 | 4 | 5 | 6, ...on: number[]) => told(p, crewOf(crew), p.lines.map((_, i) => on.includes(i))).map((l) => l.got)
  it('needs every brag to be bigger than the last one, and yawns do not count', () => {
    expect(got(3, 0, 1, 2, 4)).toEqual([4, 0, 6, 0, 0])
    expect(storyValue(p, crewOf(3), [false, true, true, false, false])).toBe(8)
  })
  it('puts Barrel to sleep after two lines without applause, and then small brags work again', () => {
    expect(told(p, crewOf(4), [false, true, true, false, false]).map((l) => l.asleep)).toEqual([false, false, false, false, true])
    // Every time, not only once. Applause wakes him up.
    expect(told(p, crewOf(4), [false, false, true, false, false]).map((l) => l.asleep)).toEqual([false, true, false, false, true])
    // The yawn counts as a dull line, too.
    expect(got(4, 0, 1)).toEqual([4, 0, 0, 0, 0])
    expect([got(3, 0, 3), got(4, 0, 3)]).toEqual([[4, 0, 0, 0, 0], [4, 0, 0, 1, 0]])
  })
  it('sells one line twice with Wi-Fi, and Red Herring makes everybody forget once', () => {
    expect([got(4, 4), got(5, 4)]).toEqual([[0, 0, 0, 0, 3], [0, 0, 0, 0, 6]])
    expect([got(5, 0, 1), got(6, 0, 1)]).toEqual([[4, 0, 0, 0, 0], [4, 2, 0, 0, 0]])
  })
  it('gives nothing away: whoever joins, the old answer is no longer the best, and the obvious one is not enough for the third star', () => {
    for (const { id, puzzle: q } of BOARDS) {
      if (q.type !== 'story') continue
      let old: boolean[] = []
      const third = CREWS.find((n) => starsFor(q, bestStory(q, crewOf(n)).value) === 3)
      for (const n of CREWS) {
        const crew = crewOf(n)
        const { value, brags } = bestStory(q, crew)
        const all = q.lines.map((_, from) => storyValue(q, crew, q.lines.map((_, i) => i >= from)))
        if (n === third) expect(starsFor(q, Math.max(...all)), `${id} with ${n}`).toBeLessThan(3)
        // Red Herring only listens to Claude's life story.
        if (old.length && (n < 6 || q.barks !== undefined)) expect(storyValue(q, crew, old), `${id} with ${n}`).toBeLessThan(value)
        old = brags
      }
    }
  })
  it('has sizes from 1 to 12, every one only once', () => {
    for (const { puzzle: q } of BOARDS) if (q.type === 'story') expect(new Set(q.lines.map((l) => l.size)).size).toBe(q.lines.length)
  })
})

describe('the snake', () => {
  const p: Worm = { type: 'worm', name: '', w: 6, h: 3, trees: [[2, 0], [3, 2]], friends: [[2, 1], [5, 1], [0, 2], [1, 2], [5, 2]], start: [0, 0], exit: [5, 0], hole: [4, 2], goals: [9, 8, 7] }
  const alone = crewOf(3).slice(0, 1)
  it('takes two steps for every one of ours, sideways first, and trees stop it', () => {
    expect(crawl(p, alone, { at: [0, 1], worm: [4, 1], steps: 0 }, [1, 1])).toEqual([[3, 1], [2, 1]])
    expect(crawl(p, alone, { at: [0, 1], worm: [4, 2], steps: 0 }, [0, 0])).toEqual([[4, 1], [3, 1]])
    expect(crawl(p, alone, { at: [0, 0], worm: [3, 0], steps: 0 }, [1, 0])).toEqual([])
  })
  it('is stopped by friends, and we are not', () => {
    expect(friendsIn(p, crewOf(3)).map((f) => f.id)).toEqual(['tofa', 'airis'])
    // Tofa is in its way, and it is level with us already.
    expect(crawl(p, crewOf(3), { at: [0, 1], worm: [4, 1], steps: 0 }, [1, 1])).toEqual([[3, 1]])
    expect(reach(p, { at: [1, 1], worm: [4, 1], steps: 0 })).toContainEqual([2, 1])
  })
  it('lets nobody walk into trees, out of the swamp or into its mouth', () => {
    expect(reach(p, { at: [1, 0], worm: [1, 1], steps: 0 })).toEqual([[1, 0], [0, 0]])
    expect(walk(p, alone, { at: [1, 1], worm: [3, 1], steps: 3 }, [1, 1])).toBe(null)
    expect(walk(p, alone, { at: [4, 0], worm: [4, 1], steps: 3 }, [5, 0])).toEqual({ at: [5, 0], worm: [4, 1], steps: 4 })
  })
  it('is passed the way the solver says, and never by simply walking on', () => {
    for (const { id, puzzle: q, crew } of BOARDS) {
      if (q.type !== 'worm') continue
      const who = crewOf(crew)
      const { value, steps } = bestWorm(q, who)
      const end = steps.reduce((s, to) => (expect(reach(q, s).map(String)).toContain(String(to)), walk(q, who, s, to)!), startWorm(q))
      expect([end.steps, String(end.at)], id).toEqual([value, String(q.exit)])
      const far = (a: XY) => Math.abs(a[0] - q.exit[0]) + Math.abs(a[1] - q.exit[1])
      expect(value, id).toBeGreaterThan(far(q.start) + 1)
      // One detour more is no reason to lose the second star.
      expect(q.goals[1], id).toBeGreaterThanOrEqual(value + 3)
    }
  })
  it('never rewards doing nothing first, and takes another idea at the second board', () => {
    /** Where it is stuck while we go on, on the best way. */
    const held = (q: Worm, crew: 3 | 4 | 5 | 6) => {
      const who = crewOf(crew)
      let s = startWorm(q)
      return new Set(bestWorm(q, who).steps.flatMap((to) => { const was = s.worm; s = walk(q, who, s, to)!; return String(was) === String(s.worm) && String(to) !== String(q.exit) ? [String(was)] : [] }))
    }
    /** The fewest steps for three people if it gets stuck in one place only. */
    const oneTrap = (q: Worm): number => {
      let now = [{ s: startWorm(q), trap: '' }]
      const been = new Set<string>()
      while (now.length) {
        const next: typeof now = []
        for (const { s, trap } of now) for (const to of reach(q, s)) {
          const then = walk(q, crewOf(3), s, to)
          if (!then) continue
          if (String(to) === String(q.exit)) return then.steps
          const stuck = String(then.worm) === String(s.worm) ? String(s.worm) : trap
          const key = [then.at, then.worm, stuck].join('|')
          if ((trap && stuck !== trap) || been.has(key)) continue
          been.add(key)
          next.push({ s: then, trap: stuck })
        }
        now = next
      }
      return Infinity
    }
    const boards = BOARDS.flatMap(({ id, puzzle: q }) => (q.type === 'worm' ? [{ id, q }] : []))
    for (const { id, q } of boards) {
      for (const n of CREWS) {
        const { value, steps } = bestWorm(q, crewOf(n))
        const waited = walk(q, crewOf(n), startWorm(q), q.start)!
        expect(1 + bestWorm({ ...q, hole: waited.worm }, crewOf(n)).value, `${id} with ${n}`).toBeGreaterThan(value)
        // Now and then it may be right, but it is not what the game is about.
        expect(steps.filter((to, i) => String(to) === String(steps[i - 1] ?? q.start)).length, `${id} with ${n}`).toBeLessThanOrEqual(1)
      }
      // Whoever joins changes where it gets stuck.
      const [first, later] = [held(q, 3), held(q, 5)]
      expect([...later].some((at) => first.has(at)), id).toBe(false)
    }
    expect(boards.map(({ q }) => oneTrap(q))).toEqual([13, Infinity])
  })
})

describe('the bird', () => {
  // Banana top left, another one top right, one at the bottom.
  const p: Lure = { type: 'lure', name: '', w: 6, h: 3, trees: [[1, 1]], birds: [[0, 0], [5, 0], [3, 2], [0, 2]], home: [5, 2], goals: [9, 8, 7] }
  const start = startLure(p)
  const at = (m: typeof start, q: XY) => seen(p, m).find((c) => String(c.at) === String(q))?.bird
  it('comes if it sees the greens in a straight line and is the closest', () => {
    expect([at(start, [2, 0]), at(start, [4, 0]), at(start, [3, 1]), at(start, [1, 2])]).toEqual([0, 1, 2, 3])
    // Nobody sees through trees, and nobody comes where two are equally close.
    expect([at(start, [2, 1]), at(start, [0, 1])]).toEqual([undefined, undefined])
  })
  it('stays where it is if a friend holds it, and every friend chooses one before there are any greens', () => {
    expect([hold(crewOf(3), start, 1), hold(crewOf(4), start, 0)]).toEqual([null, null])
    const one = hold(crewOf(4), start, 3)!
    expect([holder(one, 3), holder(one, 1), hold(crewOf(4), one, 1), at(one, [0, 1])]).toEqual(['barrel', undefined, null, 0])
    const two = hold(crewOf(5), one, 1)!
    expect([holder(two, 1), at(two, [4, 0])]).toEqual(['wifi', 0])
    expect([chooser(crewOf(3), start), chooser(crewOf(5), start), chooser(crewOf(5), one), chooser(crewOf(5), two)]).toEqual([undefined, 'barrel', 'wifi', undefined])
    // A friend for every bird: nothing to choose.
    const all = startLure(p, crewOf(6))
    expect([all.held, holder(all, 3), chooser(crewOf(6), all)]).toEqual([[1, 2, 3], 'herring', undefined])
  })
  it('eats the greens and then stands there', () => {
    const m = feed(p, start, [2, 0])!
    expect([String(m.birds[0]), m.greens, caught(p, m)]).toEqual(['2,0', 1, false])
    expect(feed(p, start, [2, 1])).toBe(null)
  })
  it('is lured the way the solver says, the others are in the way, and it matters which one we hold', () => {
    for (const { id, puzzle: q, crew } of BOARDS) {
      if (q.type !== 'lure') continue
      const who = crewOf(crew)
      const { value, moves } = bestLure(q, who)
      const end = moves.reduce((m, move) => ('hold' in move ? hold(who, m, move.hold)! : feed(q, m, move.at)!), startLure(q, who))
      expect([caught(q, end), end.greens], id).toEqual([true, value])
      expect(value, id).toBeGreaterThan(bestLure({ ...q, birds: q.birds.slice(0, 1) }, crewOf(3)).value)
      // Barrel can choose wrong: a bird that is held is as good as a tree, and only one of them is the best.
      const each = q.birds.slice(1).map((b) => bestLure({ ...q, trees: [...q.trees, b], birds: q.birds.filter((o) => o !== b) }, crewOf(3)).value).sort()
      expect(each[0], id).toBe(bestLure(q, crewOf(4)).value)
      expect(each[1], id).toBeGreaterThan(each[0])
    }
  })
})
