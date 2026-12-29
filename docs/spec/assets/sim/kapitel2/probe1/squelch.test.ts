import { describe, expect, it } from 'vitest'
import { BOARDS, CREWS, board, crewOf } from '../src/squelch/boards'
import {
  JOINS, TIRED, bestFort, bestLoad, bestWorm, covers, crawl, eachPosts, fits, fortValue, hurts, loadValue, plantable, reach, spin, squares, starsFor, startLoad, startWorm, sticksOut, walk, wormOver,
  type Fort, type HeroId, type Load, type Puzzle, type Swamp, type Worm, type XY,
} from '../src/squelch/puzzles'

const best = (p: Puzzle, crew: HeroId[]) => (p.type === 'worm' ? bestWorm(p, crew).value : p.type === 'fort' ? bestFort(p, crew).value : bestLoad(p, crew).value)

describe('the boards', () => {
  it('say what is possible with every group', () => {
    for (const b of BOARDS) for (const n of CREWS) expect(best(b.puzzle, crewOf(n)), `${b.id} with ${n}`).toBe(b.best[n])
  })
  it('are never perfect the first time, except for the last one, and always with somebody more', () => {
    for (const b of BOARDS) {
      const stars = CREWS.map((n) => starsFor(b.puzzle, b.best[n]))
      expect(stars[CREWS.indexOf(b.crew)], b.id).toBe(b.id === 'hold' ? 3 : 2)
      expect(stars[3], b.id).toBe(3)
      // Whoever joins never makes it worse.
      expect([...stars].sort(), b.id).toEqual(stars)
    }
  })
  it('need more than the obvious', () => {
    const value: Record<string, number> = {}
    for (const { id, crew, puzzle: p } of BOARDS) {
      if (p.type === 'worm') value[id] = starsFor(p, bestWorm(p, []).value)
      if (p.type === 'fort') {
        // Everybody where it brings the most right now.
        const posts: Record<string, number> = {}
        for (const who of crewOf(crew)) {
          const free = p.houses.map((_, h) => h).filter((h) => !Object.values(posts).includes(h))
          posts[who] = free.sort((a, b) => fortValue(p, { ...posts, [who]: b }) - fortValue(p, { ...posts, [who]: a }))[0]
        }
        value[id] = starsFor(p, fortValue(p, posts))
      }
      if (p.type === 'load') {
        // The most valuable for its size first, wherever it fits.
        const s = startLoad(p)
        const dense = (i: number) => p.crates[i].worth / p.crates[i].cells.length
        for (const i of p.crates.map((_, k) => k).sort((a, b) => dense(b) - dense(a))) {
          for (let y = 0; y < p.h && !s.at[i]; y++) for (let x = 0; x < p.w && !s.at[i]; x++) if (fits(p, s, [], i, [x, y])) s.at[i] = [x, y]
        }
        value[id] = starsFor(p, loadValue(p, s))
      }
    }
    for (const [id, stars] of Object.entries(value)) expect(stars, id).toBeLessThan(2)
  })
})

describe('the worm', () => {
  const p: Worm = { type: 'worm', name: '', w: 6, h: 3, trees: [[2, 0], [3, 2]], start: [0, 0], exit: [5, 0], hole: [4, 2], goals: [12, 8, 7] }
  const at = (group: XY, worm: XY, more: Partial<Swamp> = {}): Swamp => ({ ...startWorm(p), at: group, worm, ...more })
  it('takes two steps for every one, sideways first, and trees stop it', () => {
    expect(crawl(p, at([0, 1], [4, 1]), { to: [1, 1], help: null })).toEqual([[3, 1], [2, 1]])
    // The tree is in the way sideways, so it goes up.
    expect(crawl(p, at([0, 1], [4, 2]), { to: [0, 0], help: null })).toEqual([[4, 1], [3, 1]])
    // Level with the group and a tree in between: it is stuck.
    expect(crawl(p, at([0, 0], [3, 0]), { to: [1, 0], help: null })).toEqual([])
  })
  it('lets nobody walk into trees, out of the swamp or into its mouth', () => {
    expect(reach(p, at([1, 0], [1, 1]), null)).toEqual([[1, 0], [0, 0]])
  })
  it('is helped by everybody once, and by everybody in another way', () => {
    const s = at([1, 0], [4, 0])
    expect(reach(p, s, 'claude')).toEqual([[2, 0]])
    expect(walk(p, s, { to: [2, 0], help: 'claude' }).caught).toBe(1)
    expect(reach(p, at([0, 1], [5, 2]), 'tofa')).toEqual([[2, 1]])
    expect(crawl(p, s, { to: [1, 1], help: 'barrel' })).toEqual([])
    expect(crawl(p, s, { to: [1, 1], help: 'wifi' })).toEqual([p.hole])
    expect(crawl(p, at([0, 1], [3, 1]), { to: [0, 1], help: 'herring' })).toEqual([[4, 1], [5, 1]])
    let t = walk(p, at([0, 1], [5, 1]), { to: [0, 1], help: 'airis' })
    for (let k = 1; k <= TIRED; k++) {
      expect(t.worm).toEqual([5 - k, 1])
      t = walk(p, t, { to: [0, 1], help: null })
    }
    expect(t.caught).toBe(1)
    expect(reach(p, { ...s, used: ['barrel'] }, 'barrel')).toEqual([])
  })
  it('spits the group out at the start, the steps still count, and at some point it is over', () => {
    const s = walk(p, at([0, 1], [2, 1], { steps: 4 }), { to: [0, 1], help: null })
    expect([s.at, s.worm, s.steps, s.caught, s.out]).toEqual([p.start, p.hole, 5, 1, false])
    expect([wormOver(p, s), wormOver(p, { ...s, steps: 12 })]).toEqual([false, true])
    expect(walk(p, at([4, 0], [4, 1]), { to: [5, 0], help: null }).out).toBe(true)
  })
  it('can be passed for a star without any help at all', () => {
    for (const { puzzle } of BOARDS) if (puzzle.type === 'worm') expect(bestWorm({ ...puzzle, goals: [60, 2, 1] }, []).value).toBeLessThanOrEqual(puzzle.goals[0])
  })
  it('is walked around the way the solver says', () => {
    for (const { puzzle: q, crew } of BOARDS) {
      if (q.type !== 'worm') continue
      const { value, steps } = bestWorm(q, crewOf(crew))
      const end = steps.reduce((s, step) => (expect(reach(q, s, step.help).join('|')).toContain(step.to.join()), walk(q, s, step)), startWorm(q))
      expect([end.out, end.steps, end.caught]).toEqual([true, value, 0])
    }
  })
})

describe('the fort', () => {
  // A straight path along the bottom, balconies above it.
  const p: Fort = { type: 'fort', name: '', w: 7, h: 3, path: [0, 1, 2, 3, 4, 5, 6].map((x): XY => [x, 2]), houses: [[1, 1], [2, 1], [3, 1], [5, 1], [4, 0]], goals: [1, 2, 3] }
  it('hurts on every step by everybody who reaches it', () => {
    expect(hurts(p, { claude: 0 })).toEqual([4, 4, 4, 0, 0, 0, 0])
    expect(hurts(p, { tofa: 2 })).toEqual([0, 2, 2, 2, 2, 2, 0])
    expect(hurts(p, { wifi: 4 })).toEqual([0, 0, 0, 0, 3, 0, 0])
    expect(hurts(p, { claude: 0, tofa: 1 })).toEqual([6, 6, 6, 2, 2, 0, 0])
  })
  it('is worth more with those who do not hit anybody themselves', () => {
    for (const id of ['airis', 'barrel', 'herring'] as const) expect(fortValue(p, { [id]: 1 })).toBe(0)
    expect(hurts(p, { claude: 0, airis: 1 })).toEqual([4, 6, 6, 0, 0, 0, 0])
    expect(hurts(p, { claude: 0, barrel: 1 })).toEqual([4, 4, 8, 0, 0, 0, 0])
    // The first step next to Red Herring is the third one: that one and the two before it.
    expect(covers(p, 'herring', 2)).toEqual([0, 1, 2])
    expect(hurts(p, { claude: 0, herring: 2, barrel: 1 })).toEqual([8, 8, 16, 0, 0, 0, 0])
  })
  it('has few good answers, but some', () => {
    for (const { puzzle: q, crew } of BOARDS) {
      if (q.type !== 'fort') continue
      let [all, two] = [0, 0]
      eachPosts(q, crewOf(crew), (posts) => (all++, starsFor(q, fortValue(q, posts)) >= 2 && two++))
      expect(two).toBeGreaterThan(2)
      expect(two / all).toBeLessThan(0.05)
    }
  })
})

describe('the ship', () => {
  const p: Load = {
    type: 'load', name: '', w: 3, h: 2, beams: [[2, 0]], goals: [1, 2, 3],
    crates: [{ cells: [[0, 0], [1, 0]], worth: 5 }, { cells: [[0, 0], [0, 1]], worth: 6 }, { cells: [[0, 0]], worth: 2 }, { cells: [[0, 0]], worth: 9, by: 'wifi' }],
  }
  it('takes what fits, and nothing on top of beams or other crates', () => {
    const s = startLoad(p)
    expect([fits(p, s, [], 0, [0, 0]), fits(p, s, [], 0, [1, 0]), fits(p, s, [], 0, [2, 1])]).toEqual([true, false, false])
    s.at[0] = [0, 0]
    expect([fits(p, s, [], 1, [0, 0]), fits(p, s, [], 2, [0, 1])]).toEqual([false, true])
    expect(loadValue(p, s)).toBe(5)
  })
  it('turns one crate, saws out one beam, and carries one', () => {
    expect(spin([[0, 0], [1, 0], [2, 0], [2, 1]], 1)).toEqual([[1, 0], [1, 1], [1, 2], [0, 2]])
    const s = { ...startLoad(p), turned: { crate: 0, times: 1 }, sawn: 0 }
    expect(squares(p, s, 0, [2, 0])).toEqual([[2, 0], [2, 1]])
    expect(fits(p, s, [], 0, [2, 0])).toBe(true)
    s.at[0] = 'barrel'
    expect([loadValue(p, s), squares(p, s, 0)]).toEqual([5, []])
  })
  it('lets one crate stick out by one square, but only with Red Herring', () => {
    const s = startLoad(p)
    expect([fits(p, s, [], 0, [-1, 0]), fits(p, s, ['herring'], 0, [-1, 0]), fits(p, s, ['herring'], 0, [-2, 0])]).toEqual([false, true, false])
    s.at[0] = [-1, 0]
    expect(sticksOut(p, s, 0)).toEqual([[-1, 0]])
    expect([fits(p, s, ['herring'], 1, [1, 1]), fits(p, s, ['herring'], 1, [1, 0])]).toEqual([false, true])
  })
  it('smells of flowers', () => {
    const s = { ...startLoad(p), at: [[0, 0], null, null, null] as ReturnType<typeof startLoad>['at'], flower: [1, 1] as XY }
    expect([loadValue(p, s), plantable(p, startLoad(p), [2, 0]), plantable(p, s, [0, 0]), plantable(p, s, [2, 1])]).toEqual([7, false, false, true])
  })
  it('is loaded the way the solver says', () => {
    for (const { puzzle: q } of BOARDS) {
      if (q.type !== 'load') continue
      for (const n of CREWS) {
        const { value, stowed } = bestLoad(q, crewOf(n))
        expect(loadValue(q, stowed)).toBe(value)
        stowed.at.forEach((at, i) => at && at !== 'barrel' && expect(fits(q, stowed, crewOf(n), i, at)).toBe(true))
      }
    }
  })
  it('has nobody help who is not there', () => {
    const hold = board('hold').puzzle as Load
    const { stowed } = bestLoad(hold, [])
    expect([stowed.sawn, stowed.flower, stowed.turned, stowed.at.includes('barrel'), stowed.at[7]]).toEqual([null, null, null, false, null])
    expect(JOINS).toHaveLength(6)
  })
})
