import { describe, expect, it } from 'vitest'
import { bestAttic, floorOf, goTo, is, startAttic, ways, within, type Attic, type Climb } from '../src/shore/attic'
import { BOARDS, CREWS, crewOf, crewsFor, habit, peopleIn, takesPart, type Crew } from '../src/shore/boards'
import { WISHES, bestClaw, canGrab, clawValue, coinsOf, pilesOf, prizes, share, type Claw } from '../src/shore/claw'
import { PLACES, ROCKET, SWING, WOUND, bestDuel, canMove, doing, doingIn, duelTime, fighters, move, seated, startDuel, type Duel, type Fighter, type Helper } from '../src/shore/duel'
import { bestFire, bits, canSave, isOut, left, spread, standing, startFire, threatened, village, type Fire, type Night } from '../src/shore/fire'
import { GAMES } from '../src/shore/guide'
import { bestValue, starsFor, type HeroId } from '../src/shore/puzzles'
import { SYMBOLS, applause, bestSquare, canStrike, emptyPlan, evening, strike, strikes, teamsFor, toggle, type Plan, type Square } from '../src/shore/square'

const all = <T extends { type: string }>(type: T['type']) => BOARDS.flatMap((b) => (b.puzzle.type === type ? [{ ...b, p: b.puzzle as unknown as T }] : []))
/** With whom the third star is possible for the first time. */
const third = (id: string): Crew => { const b = BOARDS.find((q) => q.id === id)!; return CREWS.find((n) => starsFor(b.puzzle, b.best[n]) === 3)! }

describe('the boards of the far shore', () => {
  it('say what is possible with every group', () => {
    for (const b of BOARDS) for (const n of CREWS) expect(bestValue(b.puzzle, crewOf(n)), `${b.id} with ${n}`).toBe(b.best[n])
  })
  it('give two stars the first time and three once more people are there', () => {
    for (const b of BOARDS) {
      const stars = CREWS.map((n) => starsFor(b.puzzle, b.best[n]))
      // Except at the very end: there is nobody left who could join later.
      expect(stars[CREWS.indexOf(b.crew)], b.id).toBe(b.id === 'thing' ? 3 : 2)
      expect(stars[3], b.id).toBe(3)
      expect([...stars].sort(), b.id).toEqual(stars)
      // The claw machine counts friends, up to four of them. Everywhere else everybody who has a part makes a difference, and nobody else does.
      if (b.puzzle.type === 'claw') continue
      for (const n of CREWS.slice(1)) expect(b.best[n] !== b.best[(n - 1) as Crew], `${b.id} with ${n}`).toBe(takesPart(b.puzzle, crewOf(n).at(-1)!))
      // One mistake is no reason to lose the second star.
      expect(Math.abs(b.best[b.crew] - b.puzzle.goals[1]), b.id).toBeGreaterThanOrEqual(1)
    }
  })
  it('bring the third star with different people on the two boards of a kind', () => {
    for (const type of ['fire', 'attic', 'claw']) expect(BOARDS.filter((b) => b.puzzle.type === type).map((b) => third(b.id)), type).toEqual([4, type === 'attic' ? 6 : 5])
    expect(['matinee', 'evening', 'jelly', 'slime', 'thing'].map(third)).toEqual([5, 6, 4, 6, 5])
  })
  it('need nobody in the attic or in a fight who has no good part there', () => {
    for (const { id, puzzle: p } of BOARDS.filter((b) => ['attic', 'duel'].includes(b.puzzle.type))) {
      // Barrel is one of the four. He makes a difference wherever he has not been from the start.
      expect(crewsFor(p), id).toEqual([...new Set([3, ...(p.type === 'duel' ? [4] : []), third(id)])])
      for (const who of crewOf(6)) if (!takesPart(p, who)) expect([habit(p, who), peopleIn(p, 6).includes(who)], `${id}: ${who}`).toEqual(['', false])
    }
    expect(BOARDS.filter((b) => ['fire', 'claw', 'square'].includes(b.puzzle.type)).every((b) => crewsFor(b.puzzle).length === 4)).toBe(true)
  })
  it('are explained in one to four short lines', () => {
    for (const lines of Object.values(GAMES)) {
      expect(lines.length).toBeLessThanOrEqual(4)
      for (const { text } of lines) expect(text.length, text).toBeLessThanOrEqual(90)
    }
  })
})

// ---------------------------------------------------------------------------------

describe('the fire', () => {
  const p: Fire = { type: 'fire', name: '', map: ['*####', '##.##', '#####'], barrel: [1, 0], vincent: [3, 0], cider: [0, 2], goals: [1, 2, 3] }
  const at = (x: number, y: number) => village(p).houses.findIndex((h) => h[0] === x && h[1] === y)
  const names = (set: number) => village(p).houses.filter((_, i) => set & (1 << i)).map(String)
  const alone = crewOf(3)
  it('jumps to all houses next to it, never across a gap or a corner, and never to a safe one', () => {
    const s = startFire(p, alone)
    expect(names(threatened(p, s))).toEqual(['1,0', '0,1'])
    const one = spread(p, alone, s, at(1, 0))
    expect([names(one.burning), names(one.ash), names(one.safe)]).toEqual([['0,1'], ['0,0'], ['1,0']])
    expect([canSave(one, at(1, 0)), canSave(one, at(0, 0)), canSave(one, at(0, 1)), canSave(one, at(4, 2))]).toEqual([false, false, false, true])
    expect(names(spread(p, alone, one, null).burning)).toEqual(['1,1', '0,2'])
  })
  it('ends as soon as nothing next to it can burn', () => {
    let s = spread(p, alone, startFire(p, alone), at(1, 0))
    s = spread(p, alone, s, at(1, 1))
    s = spread(p, alone, s, at(1, 2))
    expect([isOut(p, s), standing(p, s)]).toEqual([true, 11])
    expect(left(p, alone, startFire(p, alone))).toBe(0)
  })
  it('never gets past Barrel or Cider, and wakes Vin Cent', () => {
    expect([3, 4, 6].map((n) => names(startFire(p, crewOf(n as Crew)).safe))).toEqual([[], ['1,0'], ['1,0', '0,2']])
    // Vin Cent only wakes up when his own house burns. Then everything next to it is safe, ashes stay ashes.
    const near: Night = { ash: 1 << at(1, 0), burning: 1 << at(2, 0), safe: 0, round: 4 }
    const woke = spread(p, crewOf(5), near, null)
    expect([names(woke.burning), names(woke.safe)]).toEqual([[], ['3,0', '4,0', '3,1']])
  })

  /** What somebody saves who always looks so many houses ahead and expects no help after that. `ties` says how they are decided. */
  const thinks = (q: Fire, crew: HeroId[], depth: number, ties: (all: number[]) => number): number => {
    const v = village(q)
    const free = (n: Night) => v.houses.map((_, i) => i).filter((i) => canSave(n, i))
    const look = (n: Night, d: number): number => (!d || isOut(q, n) ? left(q, crew, n) : Math.max(...free(n).map((i) => look(spread(q, crew, n, i), d - 1))))
    const known = new Map<string, number>()
    const go = (n: Night): number => {
      if (isOut(q, n)) return standing(q, n)
      const key = [n.ash, n.burning, n.safe, n.round].join()
      if (!known.has(key)) {
        const next = free(n).map((i) => spread(q, crew, n, i)).map((m) => ({ m, value: look(m, depth - 1) }))
        const top = Math.max(...next.map((a) => a.value))
        known.set(key, ties(next.filter((a) => a.value === top).map((a) => go(a.m))))
      }
      return known.get(key)!
    }
    return go(startFire(q, crew))
  }
  /** The most somebody saves who only looks after houses that would burn next. */
  const near = (q: Fire, crew: HeroId[]): number => {
    let best = 0
    const go = (n: Night): void => {
      if (isOut(q, n)) return void (best = Math.max(best, standing(q, n)))
      village(q).houses.forEach((_, i) => { if (threatened(q, n) & (1 << i)) go(spread(q, crew, n, i)) })
    }
    go(startFire(q, crew))
    return best
  }
  it('is stopped the way the solver says, and the solver is right', () => {
    for (const { id, p: q, best } of all<Fire>('fire')) for (const n of CREWS) {
      const { houses } = bestFire(q, crewOf(n))
      const end = houses.reduce((s, i) => (expect(canSave(s, i)).toBe(true), spread(q, crewOf(n), s, i)), startFire(q, crewOf(n)))
      expect([isOut(q, end), standing(q, end)], `${id} with ${n}`).toEqual([true, best[n]])
    }
    // Without any shortcut on a small village.
    for (const n of CREWS) {
      const go = (s: Night): number => (isOut(p, s) ? standing(p, s) : Math.max(...village(p).houses.flatMap((_, i) => (canSave(s, i) ? [go(spread(p, crewOf(n), s, i))] : []))))
      expect(bestFire(p, crewOf(n)).value).toBe(go(startFire(p, crewOf(n))))
    }
  })
  it('is not stopped by whatever looks best right now', () => {
    for (const { id, p: q, crew } of all<Fire>('fire')) {
      const byChance = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
      expect(starsFor(q, thinks(q, crewOf(crew), 1, byChance)), id).toBe(1)
      expect(starsFor(q, thinks(q, crewOf(crew), 2, byChance)), id).toBe(2)
      for (const n of CREWS.filter((c) => c >= third(id))) expect(starsFor(q, thinks(q, crewOf(n), 1, (all) => Math.max(...all))), `${id} with ${n}`).toBeLessThan(3)
    }
  })
  it('takes another idea on the second board: saving houses right next to the fire is not enough', () => {
    const [first, second] = all<Fire>('fire')
    expect([near(first.p, crewOf(3)), near(first.p, crewOf(4))]).toEqual([first.best[3], first.best[4]])
    expect(near(second.p, crewOf(3))).toBeLessThan(second.best[3] - 2)
    expect(near(second.p, crewOf(4))).toBeLessThan(second.best[4] - 1)
    expect(starsFor(second.p, near(second.p, crewOf(5)))).toBeLessThan(3)
  })
  it('makes the old answer outdated with everybody who joins', () => {
    for (const { id, p: q, best } of all<Fire>('fire')) for (const n of CREWS.slice(1)) {
      let s = startFire(q, crewOf(n))
      for (const i of bestFire(q, crewOf((n - 1) as Crew)).houses) if (!isOut(q, s)) s = spread(q, crewOf(n), s, canSave(s, i) ? i : null)
      expect(left(q, crewOf(n), s), `${id} with ${n}`).toBeLessThan(best[n])
    }
  })
  it('does not wake Vin Cent by itself: he sleeps far from every fire', () => {
    for (const { id, p: q } of all<Fire>('fire')) {
      let s = startFire(q, crewOf(5))
      for (let round = 0; round < 2; round++) s = spread(q, crewOf(5), s, null)
      expect((s.ash | s.burning | s.safe) & village(q).vincent, id).toBe(0)
    }
  })
  it('has villages that fit into one number, and everybody lives in a house of their own', () => {
    for (const { id, p: q } of all<Fire>('fire')) {
      const v = village(q)
      expect(v.houses.length, id).toBeLessThanOrEqual(30)
      expect(bits(v.fires | v.barrel | v.vincent | v.cider), id).toBe(bits(v.fires) + 3)
      expect(new Set(q.map.map((r) => r.length)).size, id).toBe(1)
    }
  })
})

// ---------------------------------------------------------------------------------

describe('the attic', () => {
  const p: Attic = { type: 'attic', name: '', map: ['@**', '* *', '.**'], barrel: [1, 0], cider: [0, 1], goals: [1, 2, 3] }
  const walk = (crew: HeroId[], ...steps: number[]): Climb => steps.reduce((s, to) => (expect(ways(p, crew, s)).toContain(to), goTo(p, crew, s, to)), startAttic(p))
  it('loses every tile somebody leaves, and every find counts one', () => {
    const s = walk(crewOf(3), 1, 2)
    expect([s.sum, ways(p, crewOf(3), s)]).toEqual([2, [5]])
    expect(walk(crewOf(3), 1, 2, 5, 8, 7, 6, 3)).toMatchObject({ sum: 6, steps: 7 })
    expect(ways(p, crewOf(3), walk(crewOf(3), 1, 2, 5, 8, 7, 6, 3))).toEqual([])
  })
  it('keeps the tile Barrel holds for one more time, and what was on it counts once', () => {
    const s = walk(crewOf(4), 1, 2)
    expect(ways(p, crewOf(4), s)).toEqual([1, 5])
    expect(goTo(p, crewOf(4), s, 1).sum).toBe(2)
    expect(ways(p, crewOf(4), goTo(p, crewOf(4), s, 1))).toEqual([])
  })
  it('has Cider throw somebody over one square, whatever is there, and only from his tile', () => {
    expect(ways(p, crewOf(5), walk(crewOf(5), 3))).toEqual([6])
    expect(ways(p, crewOf(6), walk(crewOf(6), 3))).toEqual([5, 6])
    // Nobody lands where the floor is gone, or outside.
    expect(ways(p, crewOf(6), walk(crewOf(6), 1, 2, 5, 8, 7, 6, 3))).toEqual([])
    const q: Attic = { ...p, map: ['@.*', '.. ', '*. '], cider: [0, 0] }
    expect(ways(q, crewOf(6), startAttic(q))).toEqual([1, 2, 3, 6])
  })
  it('is emptied the way the solver says, and only with the one friend who has a part there', () => {
    for (const { id, p: q, best } of all<Attic>('attic')) {
      for (const n of CREWS) {
        const end = bestAttic(q, crewOf(n)).steps.reduce((s, to) => (expect(ways(q, crewOf(n), s)).toContain(to), goTo(q, crewOf(n), s, to)), startAttic(q))
        expect(end.sum, `${id} with ${n}`).toBe(best[n])
        expect(best[n] === floorOf(q).all, `${id} with ${n}`).toBe(n >= third(id))
      }
      // Three stars are everything there is. That is a goal nobody has to work out.
      expect(q.goals[2], id).toBe(floorOf(q).all)
    }
    // Without any shortcut on a small floor.
    for (const n of CREWS) {
      const go = (s: Climb): number => Math.max(s.sum, ...ways(p, crewOf(n), s).map((to) => go(goTo(p, crewOf(n), s, to))))
      expect(bestAttic(p, crewOf(n)).value).toBe(go(startAttic(p)))
    }
  })
  it('shows what Barrel is good for, and does not tell when and where Cider is needed', () => {
    const [one, two] = all<Attic>('attic').map(({ p: q }) => ({ q, f: floorOf(q) }))
    expect(one.f.next.some((n, i) => is(one.f.finds, i) && n === 1 << one.f.barrel)).toBe(true)
    const { q, f } = two, crew = crewOf(6)
    // Nothing is cut off, and there are three directions.
    expect(within(q, crewOf(5), startAttic(q))).toBe(f.all)
    expect(f.next.filter((_, i) => is(f.far, i))).toHaveLength(3)
    // Every way that finds everything is thrown, in the middle of it, and never over the gap.
    const found: { before: number; to: number }[] = []
    const go = (s: Climb, thrown: { before: number; to: number } | null): void => {
      if (s.sum === f.all) return void found.push(thrown!)
      if (s.sum + within(q, crew, s) < f.all) return
      for (const to of ways(q, crew, s)) go(goTo(q, crew, s, to), s.at === f.cider && is(f.far, to) ? { before: s.sum, to } : thrown)
    }
    go(startAttic(q), null)
    expect(found.length).toBeGreaterThan(1)
    for (const { before, to } of found) {
      expect([before >= 3, f.all - before >= 3]).toEqual([true, true])
      expect(is(f.holes, (to + f.cider) / 2)).toBe(false)
    }
  })
  /** Walks 300 times. How often are there so many stars? */
  const often = (q: Attic, crew: HeroId[], stars: number, pick: (next: Climb[], s: Climb) => Climb[]): number => {
    let seed = 7, hit = 0
    const chance = (): number => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let i = 0; i < 300; i++) {
      let s = startAttic(q)
      for (;;) {
        const next = ways(q, crew, s).map((to) => goTo(q, crew, s, to))
        if (!next.length || s.sum === floorOf(q).all) break
        const good = pick(next, s)
        s = good[Math.floor(chance() * good.length)]
      }
      if (starsFor(q, s.sum) >= stars) hit++
    }
    return hit / 300
  }
  it('cannot be clicked away: neither any tile nor the nearest find gives the most stars', () => {
    for (const { id, p: q, crew: first } of all<Attic>('attic')) {
      const f = floorOf(q), crew = crewOf(third(id))
      /** How many steps it is from here to something that is still there. */
      const far = (m: Climb): number => {
        if (is(f.finds & ~m.taken, m.at)) return 0
        let edge = [m]
        for (let d = 1; edge.length && d < 9; d++) {
          edge = edge.flatMap((e) => ways(q, crew, e).map((to) => goTo(q, crew, e, to)))
          if (edge.some((e) => e.sum > m.sum)) return d
        }
        return 99
      }
      const near = (next: Climb[], s: Climb): Climb[] => { const all = next.map((m) => (m.sum > s.sum ? 0 : far(m))); return next.filter((_, i) => all[i] === Math.min(...all)) }
      expect(often(q, crewOf(first), 2, (next) => next), `${id}, first time`).toBeLessThan(0.15)
      expect(often(q, crew, 3, (next) => next), `${id}, any tile`).toBeLessThan(0.1)
      expect(often(q, crew, 3, near), `${id}, the nearest find`).toBeLessThan(0.4)
    }
  })
  it('gives everything to whoever has one thought: leave no more than one dead end behind', () => {
    for (const { id, p: q } of all<Attic>('attic')) {
      const f = floorOf(q), crew = crewOf(third(id))
      const ends = (m: Climb): number => f.next.filter((n, i) => {
        if (!is(f.finds & ~m.taken, i) || (crew.includes('barrel') && !m.held && f.barrel >= 0 && is(n, f.barrel))) return false
        let doors = crew.includes('cider') && is(f.far, i) && !is(m.gone, f.cider) ? 1 : 0
        for (let e = n & (~m.gone | (1 << m.at)); e; e &= e - 1) doors++
        return doors < 2
      }).length
      const value = (m: Climb): number => m.sum + within(q, crew, m) - Math.max(0, ends(m) - 1)
      expect(often(q, crew, 3, (next) => next.filter((m) => value(m) === Math.max(...next.map(value)))), id).toBeGreaterThan(0.9)
    }
  })
})

// ---------------------------------------------------------------------------------

describe('the claw machine', () => {
  const p: Claw = { type: 'claw', name: '', piles: ['sjB', 'gB', 'ms'], coins: 5, goals: [1, 2, 3] }
  /** Everything that can be dug out with the coins there are, step by step: how deep in every pile. */
  const reach = (q: Claw, crew: HeroId[]): { deep: number[]; happy: number }[] => {
    const seen = new Set([q.piles.map(() => 0).join()]), out = [{ deep: q.piles.map(() => 0), happy: 0 }]
    for (const { deep } of out) q.piles.forEach((_, i) => {
      const next = deep.map((n, k) => n + (k === i ? 1 : 0))
      if (seen.has(next.join()) || !canGrab(q, crew, dig(deep), i)) return
      seen.add(next.join())
      out.push({ deep: next, happy: clawValue(q, crew, dig(next)) })
    })
    return out
  }
  const dig = (deep: number[]): number[] => deep.flatMap((n, i) => Array<number>(n).fill(i))
  it('has two wishes for everybody, and no two people with the same ones', () => {
    expect(new Set(Object.values(WISHES).map((w) => [...w].sort().join())).size).toBe(8)
  })
  it('only gets the top one, as long as there are coins', () => {
    expect(prizes(p, [0, 1, 0, 0])).toEqual(['slime', 'ghost', 'jelly', 'bird'])
    expect([canGrab(p, crewOf(3), [1, 1], 1), canGrab(p, crewOf(3), [1, 1], 0), canGrab(p, crewOf(3), [0, 0, 0, 1, 1], 2)]).toEqual([false, true, false])
  })
  it('makes everybody happy who gets both, and the rest is for nobody', () => {
    expect(share(p, crewOf(3), [0])).toEqual({ happy: [], has: { claude: [false, true], airis: [false, false], herring: [false, false] }, rest: [] })
    expect(share(p, crewOf(3), [1, 0, 1])).toEqual({ happy: ['claude'], has: { claude: [true, true], airis: [false, false], herring: [false, false] }, rest: ['ghost'] })
    // Two birds and a jellyfish: enough for both.
    expect(share(p, crewOf(3), [0, 0, 0, 1, 1]).happy).toEqual(['claude', 'herring'])
  })
  it('leaves whoever is happy already happy, if that works', () => {
    // First Barrel, with the only slime so far. Then there is a bird for Claude as well, but no second slime.
    const q: Claw = { ...p, piles: ['sm', 'B'] }
    expect(share(q, crewOf(4), [0, 0]).happy).toEqual(['barrel'])
    expect(share(q, crewOf(4), [0, 0, 1]).happy).toEqual(['barrel'])
    expect(share(q, crewOf(4), [1, 0, 0]).happy).toEqual(['claude'])
  })
  it('gets one more coin from everybody who is happy, on the second machine', () => {
    const q: Claw = { ...p, coins: 3, tips: true }
    expect([[], [1, 0], [1, 1, 0]].map((g) => coinsOf(q, crewOf(3), g))).toEqual([3, 3, 4])
    expect([canGrab(q, crewOf(3), [1, 1, 0], 0), canGrab(q, crewOf(3), [1, 1, 2], 0), canGrab({ ...q, tips: false }, crewOf(3), [1, 1, 0], 0)]).toEqual([true, false, false])
    expect(all<Claw>('claw').map((b) => !!b.p.tips)).toEqual([false, true])
  })
  it('is emptied the way the solver says, and the solver is right', () => {
    for (const { id, p: q, best } of all<Claw>('claw')) for (const n of CREWS) {
      const { grabs } = bestClaw(q, crewOf(n))
      grabs.forEach((g, i) => expect(canGrab(q, crewOf(n), grabs.slice(0, i), g)).toBe(true))
      expect(clawValue(q, crewOf(n), grabs), `${id} with ${n}`).toBe(best[n])
      expect(Math.max(...reach(q, crewOf(n)).map((r) => r.happy)), `${id} with ${n}`).toBe(best[n])
    }
  })
  it('has a third star that starts with one thing to see, and then has several ways', () => {
    for (const { id, p: q } of all<Claw>('claw')) {
      const goal = q.goals[2], states = reach(q, crewOf(third(id))), happy = new Map(states.map((r) => [r.deep.join(), r.happy]))
      // Ways in which nothing can be left out.
      const ways = states.filter((r) => r.happy >= goal && r.deep.every((n, i) => !n || happy.get(r.deep.map((m, k) => m - (k === i ? 1 : 0)).join())! < goal))
      expect(ways.length, id).toBeGreaterThanOrEqual(5)
      // Something everybody needs lies at the bottom of one pile, and there is not enough of it anywhere else.
      const pile = q.piles.findIndex((w, i) => ways.every((r) => r.deep[i] === w.length))
      const rest: Claw = { ...q, coins: 99, piles: q.piles.map((w, i) => (i === pile ? w.slice(0, -1) : w)) }
      expect(q.piles[pile], id).toHaveLength(4)
      expect(bestClaw(rest, crewOf(third(id))).value, id).toBeLessThan(goal)
    }
  })
  it('cannot be clicked away: neither any pile nor the nearest wish gives the most stars', () => {
    let seed = 3
    const chance = (): number => (seed = (seed * 48271) % 2147483647) / 2147483647
    /** Plays to the last coin 300 times. How often are there so many stars? */
    const often = (q: Claw, crew: HeroId[], stars: number, next: (grabs: number[]) => number[]): number => {
      let hit = 0
      for (let i = 0; i < 300; i++) {
        const grabs: number[] = []
        for (let can = next(grabs); can.length; can = next(grabs)) grabs.push(can[Math.floor(chance() * can.length)])
        if (starsFor(q, clawValue(q, crew, grabs)) >= stars) hit++
      }
      return hit / 300
    }
    for (const { id, p: q, crew: first } of all<Claw>('claw')) {
      const any = (crew: HeroId[]) => (grabs: number[]): number[] => q.piles.map((_, i) => i).filter((i) => canGrab(q, crew, grabs, i))
      const nearest = (crew: HeroId[]) => (grabs: number[]): number[] => {
        const { has } = share(q, crew, grabs), open = crew.flatMap((who) => WISHES[who].filter((_, k) => !has[who][k]))
        const far = pilesOf(q).map((pile, i) => { const at = canGrab(q, crew, grabs, i) ? pile.slice(grabs.filter((g) => g === i).length).findIndex((k) => open.includes(k)) : -1; return at < 0 ? 99 : at })
        return far.flatMap((d, i) => (d === Math.min(...far) && d < 99 ? [i] : []))
      }
      expect(often(q, crewOf(first), 2, any(crewOf(first))), `${id}, first time`).toBeLessThan(0.3)
      for (const n of CREWS.filter((k) => k >= third(id))) {
        expect(often(q, crewOf(n), 3, any(crewOf(n))), `${id} with ${n}, any pile`).toBeLessThan(0.15)
        expect(often(q, crewOf(n), 3, nearest(crewOf(n))), `${id} with ${n}, the nearest wish`).toBeLessThan(0.5)
      }
    }
  })
})

// ---------------------------------------------------------------------------------

describe('the Battle Square', () => {
  const foe = (loot: number, ...asks: Square['foes'][number]['asks']) => ({ name: '', art: '', asks, loot })
  const p: Square = { type: 'square', name: '', foes: [foe(5, 'fights', 'talk'), foe(8, 'guards', 'guards'), foe(3, 'errands'), foe(7, 'talk', 'terrain', 'errands')], gap: 2, goals: [1, 2, 3] }
  const plan = (...teams: HeroId[][]): Plan => ({ ...emptyPlan(p), teams: p.foes.map((_, i) => teams[i] ?? []) })
  const won = (q: Plan) => evening(p, q).map((f) => f.applause)
  it('has two symbols for everybody, and no two people with the same ones', () => {
    expect(new Set(crewOf(6).map((id) => [...SYMBOLS[id]].sort().join())).size).toBe(6)
  })
  it('brings a foe down once all its weak spots are hit, and one twice if it is there twice', () => {
    expect(won(plan(['claude']))).toEqual([5, 0, 0, 0])
    expect(won(plan(['airis']))).toEqual([0, 0, 0, 0])
    expect(evening(p, plan([], ['barrel']))[1]).toMatchObject({ won: false, spots: [{ hit: true }, { hit: false }] })
    expect(applause(evening(p, plan([], ['barrel', 'herring'])))).toBe(8)
  })
  it('lets whoever fought sit out the next fight, won or not', () => {
    const q = toggle(p, emptyPlan(p), 1, 'herring')
    expect(toggle(p, q, 2, 'herring')).toBe(q)
    expect(toggle(p, q, 3, 'herring').teams[3]).toEqual(['herring'])
    // Whoever is sent into the fight before afterwards stays there, but hits nothing.
    const late = toggle(p, toggle(p, emptyPlan(p), 2, 'herring'), 1, 'herring')
    expect(won(late)).toEqual([0, 0, 0, 0])
    expect(won(toggle(p, late, 1, 'herring'))).toEqual([0, 0, 3, 0])
  })
  it('has one weak spot struck out in the break, of a later foe that keeps another', () => {
    expect(p.foes.map((_, i) => canStrike(p, i))).toEqual([false, false, false, true])
    expect(strike(p, emptyPlan(p), [0, 0]).struck).toBeNull()
    const q = strike(p, plan([], [], [], ['airis']), [3, 2])
    expect(won(q)).toEqual([0, 0, 0, 7])
    expect([strike(p, q, [3, 0]).struck, strike(p, q, [3, 2]).struck]).toEqual([[3, 0], null])
    expect(strikes({ ...p, gap: undefined })).toEqual([null])
  })
  it('is won the way the solver says', () => {
    for (const { id, p: q, best } of all<Square>('square')) for (const n of CREWS) {
      const { teams, struck } = bestSquare(q, crewOf(n)).plan
      const clicked = teams.reduce((s, team, i) => team.reduce((t, who) => toggle(q, t, i, who), s), { ...emptyPlan(q), struck })
      expect([clicked.teams, applause(evening(q, clicked))], `${id} with ${n}`).toEqual([teams, best[n]])
    }
    // Every plan there is, on a short programme.
    const sets = (crew: HeroId[]) => crew.reduce<HeroId[][]>((a, id) => [...a, ...a.map((t) => [...t, id])], [[]])
    for (const n of [3, 5] as const) {
      const short = { ...p, foes: p.foes.slice(1), gap: 1 }, every = sets(crewOf(n))
      let most = 0
      for (const struck of strikes(short)) for (const a of every) for (const b of every) for (const c of every) most = Math.max(most, applause(evening(short, { struck, teams: [a, b, c] })))
      expect(bestSquare(short, crewOf(n)).value, `with ${n}`).toBe(most)
    }
  })
  it('has a third star that can be reasoned out, without trying anything', () => {
    for (const { id, p: q } of all<Square>('square')) {
      const goal = q.goals[2], crew = crewOf(third(id))
      const ways = strikes(q).flatMap((struck) => {
        // Everybody who could bring this foe down, or nobody at all.
        let open = q.foes.map((_, i) => [[], ...teamsFor(q, crew, i, struck)])
        for (;;) {
          const most = open.map((o, i) => (o.some((t) => t.length) ? q.foes[i].loot : 0)), sum = most.reduce((a, b) => a + b, 0)
          if (sum < goal) return []
          const next = open.map((o, i) => o.filter((team) =>
            // Without this foe it is not enough any more, or whoever goes in here is missing right before or after.
            (team.length > 0 || sum - most[i] >= goal) && [i - 1, i + 1].every((k) => !open[k] || open[k].some((t) => !t.some((x) => team.includes(x))))))
          if (next.some((o) => !o.length)) return []
          if (next.every((o, i) => o.length === open[i].length)) return [{ struck, open }]
          open = next
        }
      })
      expect(ways.length, id).toBe(1)
      expect(ways[0].open.map((o) => o.length), id).toEqual(q.foes.map(() => 1))
      expect({ teams: ways[0].open.map((o) => o[0]), struck: ways[0].struck }, id).toEqual(bestSquare(q, crew).plan)
    }
  })
  it('wants another plan with everybody who joins', () => {
    for (const { id, p: q } of all<Square>('square')) {
      const plans = CREWS.map((n) => JSON.stringify(bestSquare(q, crewOf(n)).plan))
      expect(new Set(plans).size, id).toBe(4)
    }
    // And something else to strike out in the end.
    const main = BOARDS.find((b) => b.id === 'evening')!.puzzle as Square
    expect(new Set(CREWS.map((n) => String(bestSquare(main, crewOf(n)).plan.struck))).size).toBeGreaterThan(2)
  })
  it('never gives three stars to whoever takes one foe after the other, or the loudest applause first', () => {
    for (const { id, p: q } of all<Square>('square')) for (const n of CREWS.filter((k) => k <= third(id))) for (const struck of strikes(q)) {
      const inOrder = q.foes.map((_, i) => i)
      for (const order of [inOrder, [...inOrder].sort((a, b) => q.foes[b].loot - q.foes[a].loot)]) {
        const teams: HeroId[][] = q.foes.map(() => [])
        for (const i of order) teams[i] = teamsFor(q, crewOf(n), i, struck).sort((a, b) => a.length - b.length).find((t) => !t.some((x) => teams[i - 1]?.includes(x) || teams[i + 1]?.includes(x))) ?? []
        expect(starsFor(q, applause(evening(q, { teams, struck }))), `${id} with ${n}, ${order}, without ${struck}`).toBeLessThan(3)
      }
    }
  })
})

// ---------------------------------------------------------------------------------

describe('a boss with four places', () => {
  const p: Duel = { type: 'duel', name: '', art: '', hp: 60, moves: ['open', 'open', 'front', 'slam'], help: { who: 'herring', round: 2 }, goals: [3, 2, 1] }
  const helped = (who: Helper, round: number): Duel => ({ ...p, help: { who, round } })
  const run = (q: Duel, n: Crew, ...who: Fighter[]) => who.reduce((f, id) => (expect(canMove(f, id)).toBe(true), move(q, crewOf(n), f, id)), startDuel(q, crewOf(n)))
  const hurt = (q: Duel, n: Crew, ...who: Fighter[]): number => q.hp - run(q, n, ...who).hp
  it('always has the same places, and one of them can be empty', () => {
    expect(PLACES.map((place) => seated(crewOf(3), place))).toEqual(['claude', null, 'tofa', 'airis'])
    for (const n of [4, 5, 6] as const) expect(fighters(crewOf(n))).toEqual(['claude', 'barrel', 'tofa', 'airis'])
  })
  it('has a seasick Tofa', () => {
    const calm = helped('herring', 99)
    expect([hurt(calm, 6, 'claude'), hurt(calm, 6, 'tofa', 'claude'), hurt(calm, 6, 'claude', 'claude')]).toEqual([SWING, SWING * WOUND, 2 * SWING])
    expect(hurt(p, 3, 'tofa', 'claude')).toBe(12)
  })
  it('gets help in the round that was announced, whoever moves', () => {
    // Red Herring in the second round: it looks away. Whoever is not there does not help.
    expect([hurt(p, 3, 'claude', 'claude'), doing(p, run(p, 3, 'claude'))]).toEqual([12, 'back'])
    // The rocket bounces off the steel, unless Air is... talks it down.
    const rocket = helped('cider', 3)
    expect([hurt(rocket, 5, 'tofa', 'tofa', 'barrel'), hurt(rocket, 6, 'tofa', 'tofa', 'barrel'), hurt(rocket, 6, 'tofa', 'tofa', 'airis')]).toEqual([1, 1, ROCKET])
    // With Vin Cent there is no slam in the fourth round.
    const drink = helped('vincent', 4), three: Fighter[] = ['tofa', 'tofa', 'tofa']
    expect([doing(drink, run(drink, 4, ...three)), doing(drink, run(drink, 5, ...three))]).toEqual(['slam', 'open'])
    expect([duelTime(run(drink, 4, ...three, 'tofa')), duelTime(run(drink, 5, ...three, 'tofa'))]).toEqual([6, 4])
  })
  it('does not hit back once it is down, not even if the rocket was it', () => {
    const last: Duel = { ...p, hp: ROCKET, moves: ['slam'], help: { who: 'cider', round: 1 } }
    expect(duelTime(move(last, crewOf(6), startDuel(last, crewOf(6)), 'tofa'))).toBe(1)
  })
  it('shows on the bar what is really going to happen', () => {
    for (const { p: q } of all<Duel>('duel')) for (const n of CREWS) {
      const crew = crewOf(n)
      let f = startDuel(q, crew)
      const said = Array.from({ length: 12 }, (_, i) => doingIn(q, crew, f, i))
      // Claude and Tofa change nothing about what comes next.
      for (let i = 0; i < 12 && f.hp > 0; i++) {
        expect(doing(q, f), `round ${i + 1} with ${n}`).toBe(said[i])
        f = move(q, crew, f, canMove(f, 'tofa') ? 'tofa' : 'claude')
      }
    }
  })
  it('is won the way the solver says, with everybody who fights', () => {
    for (const { id, p: q, best } of all<Duel>('duel')) for (const n of CREWS) {
      const { moves } = bestDuel(q, crewOf(n))
      const end = moves.reduce((f, who) => (expect(canMove(f, who)).toBe(true), move(q, crewOf(n), f, who)), startDuel(q, crewOf(n)))
      expect([end.hp <= 0, duelTime(end)], `${id} with ${n}`).toEqual([true, best[n]])
      // Up to the third star it takes all of them. After that Barrel can have a rest.
      if (n <= third(id)) expect([...new Set(moves)].sort(), `${id} with ${n}`).toEqual([...fighters(crewOf(n))].sort())
    }
    // Every order there is, on a short fight.
    const short: Duel = { ...p, hp: 21 }
    for (const n of [3, 4, 6] as const) {
      const go = (f: ReturnType<typeof startDuel>): number => (f.hp <= 0 ? duelTime(f) : f.round > 6 ? 99 : Math.min(99, ...fighters(crewOf(n)).filter((id) => canMove(f, id)).map((id) => go(move(short, crewOf(n), f, id)))))
      expect(bestDuel(short, crewOf(n)).value, `with ${n}`).toBe(go(startDuel(short, crewOf(n))))
    }
  })
  it('never gives three stars to whoever goes round in circles', () => {
    for (const { id, p: q } of all<Duel>('duel')) for (const n of CREWS) {
      const them = fighters(crewOf(n))
      for (const loop of them.flatMap((a) => [[a], ...them.flatMap((b) => [[a, b], ...them.map((c) => [a, b, c])])])) {
        let f = startDuel(q, crewOf(n))
        for (let i = 0; f.hp > 0 && f.round < 12; i++) {
          // Whoever cannot move right now is left out.
          while (!canMove(f, loop[i % loop.length]) && loop.some((x) => canMove(f, x))) i++
          f = move(q, crewOf(n), f, loop.some((x) => canMove(f, x)) ? loop[i % loop.length] : them.find((x) => canMove(f, x))!)
        }
        if (f.hp <= 0) expect(starsFor(q, duelTime(f)), `${id} with ${n}: ${loop}`).toBeLessThan(3)
      }
    }
  })
  it('wants somebody to look ahead for the third star, and always lets somebody move', () => {
    let seed = 5
    const chance = (): number => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (const { id, p: q } of all<Duel>('duel')) for (const n of CREWS) for (const deep of [0, 1]) {
      const crew = crewOf(n), them = fighters(crew)
      type F = ReturnType<typeof startDuel>
      const look = (f: F, d: number): number => (!d || f.hp <= 0 ? (f.hp <= 0 ? 50 : 0) - f.hp - 4 * duelTime(f) : Math.max(...them.filter((x) => canMove(f, x)).map((x) => look(move(q, crew, f, x), d - 1))))
      const tries = Array.from({ length: deep ? 40 : 300 }, () => {
        let f = startDuel(q, crew)
        while (f.hp > 0) {
          const next = them.filter((x) => canMove(f, x)).map((x) => move(q, crew, f, x))
          expect(next.length).toBeGreaterThan(0)
          const v = next.map((m) => (deep ? look(m, deep - 1) : 0)), top = Math.max(...v), good = next.filter((_, i) => v[i] === top)
          f = good[Math.floor(chance() * good.length)]
        }
        return starsFor(q, duelTime(f))
      })
      expect(tries.filter((stars) => stars === 3).length / tries.length, `${id} with ${n}, ${deep} ahead`).toBeLessThan(0.1)
    }
  })
})
