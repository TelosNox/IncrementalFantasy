import { describe, expect, it } from 'vitest'
import { runBot } from '../src/grid/bot'
import { BIRDS, CHAPTERS, TRIALS, node, opensAfter, type ItemId, type NodeId, type TrialId } from '../src/grid/content'
import * as E from '../src/grid/engine'
import { FUSE, HELPERS, act, bestOf, canAct, fightTime, fighters, forgeSteps, moveIn, moveNow, nextUp, opposite, prey, putIn, sides, startFight, starsFor, takeOut, valueOf, type Boss, type Forge, type HeroId, type MarbleId, type Party, type Sword } from '../src/grid/puzzles'

const ALL = CHAPTERS[2].all
const LAND_TRIALS = (Object.keys(TRIALS) as TrialId[]).filter((id) => TRIALS[id].chapter === 2)
const PUZZLES = ALL.filter((id) => node(id).puzzle)
const BOSSES = ['bale', 'funkus', 'kaboom'] as const
const MARBLES: MarbleId[] = ['fire', 'spark', 'opener', 'echo', 'double', 'finale']
/** Somebody the group only meets later, so nobody in the city may look like them. */
const LATER = ['wifi', 'kindlebale', 'funkus', 'shortfuse', 'worm']
const SIX: HeroId[] = ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring']
const boss = (id: NodeId) => node(id).puzzle as Boss
/** Who is there when somebody sees a place for the first time. */
const crewAt = (id: NodeId): HeroId[] => SIX.slice(0, E.STOPS[id] > E.STOPS.hold ? 6 : E.STOPS[id] >= E.STOPS.pick ? 5 : E.STOPS[id] >= E.STOPS.mine ? 4 : 3)
/** Straight from the city. */
function arrived(change: Partial<E.Game> = {}): E.Game {
  const g = E.newGame(2)
  E.closeScene(g)
  return Object.assign(g, { marbles: [...MARBLES] }, change)
}
const everything = Object.fromEntries(ALL.map((id) => [id, 1])) as E.Game['done']
const strong = 30000
const at = (id: NodeId, change: Partial<E.Game> = {}, run: Partial<E.Run> = {}): E.Game => {
  const g = arrived({ done: { ...everything }, exp: strong, ...change })
  Object.assign(g.run, { at: id, phase: 'choose', bills: 999, ...run })
  return g
}
const option = (g: E.Game, id: NodeId) => E.optionsFrom(g, g.run.at).find((o) => o.id === id)!

describe('faces', () => {
  it('never shows somebody before they are there', () => {
    for (const id of CHAPTERS[1].all) {
      const { art, puzzle } = node(id)
      expect(LATER, id).not.toContain(art)
      if (puzzle?.type === 'bar') for (const guest of puzzle.guests) expect(LATER, `${id}: ${guest.name}`).not.toContain(guest.art)
    }
  })
})

describe('the land', () => {
  it('leads everywhere, and out of everywhere without a purse or a bag', () => {
    expect(ALL.every((id) => E.STOPS[id] !== undefined)).toBe(true)
    for (const id of ALL) if (id !== 'kaboom') expect(node(id).to.some((t) => !node(t).cost && !node(t).needs), id).toBe(true)
  })
  it('keeps its places apart, off the lines and off the names of the others', () => {
    for (const a of ALL) for (const b of ALL) if (a < b) expect(Math.hypot(node(a).x - node(b).x, node(a).y - node(b).y), `${a} ${b}`).toBeGreaterThan(74)
    for (const id of ALL) for (const next of node(id).to) for (const other of ALL) {
      if (other === id || other === next) continue
      const [a, b, p] = [node(id), node(next), node(other)]
      const [dx, dy] = [b.x - a.x, b.y - a.y]
      const along = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
      expect(Math.hypot(a.x + along * dx - p.x, a.y + along * dy - p.y), `${id} to ${next} past ${other}`).toBeGreaterThan(30)
    }
    const names = ALL.map((id) => { const n = node(id); const y = n.y + (n.puzzle ? 53 : 41); const w = n.name.length * 3.7; return { id, l: n.x - w, r: n.x + w, t: y - 10, b: y + 3 } })
    for (const a of names) {
      expect([a.l > 0, a.r < 1100, a.b < 655], a.id).toEqual([true, true, true])
      for (const n of ALL) if (n !== a.id) expect(a.r > node(n).x - 24 && a.l < node(n).x + 24 && a.b > node(n).y - 24 && a.t < node(n).y + 24, `${a.id} on ${n}`).toBe(false)
      for (const b of names) if (a.id < b.id) expect(a.r > b.l && a.l < b.r && a.b > b.t && a.t < b.b, `${a.id} and ${b.id}`).toBe(false)
    }
  })
  it('has every task on the only way', () => {
    const without = (id: NodeId): boolean => {
      const seen = new Set<NodeId>([id])
      const look = (from: NodeId): void => { if (!seen.has(from)) { seen.add(from); node(from).to.forEach(look) } }
      look('door')
      return seen.has('kaboom') && id !== 'kaboom'
    }
    for (const id of PUZZLES) expect(without(id), id).toBe(false)
  })
  it('asks only for things somebody can find, and keeps quiet about those of the other chapter', () => {
    for (const id of ALL) for (const item of node(id).needs ?? []) expect(ALL.some((q) => node(q).gives === item) || Object.values(TRIALS).some((t) => t.gives === item), `${id} ${item}`).toBe(true)
    expect(E.asks(arrived(), 'gangway')).toEqual(['uniform'])
    expect(E.asks(arrived(), 'goods')).toEqual(['ore'])
    expect(option(at('mess', { finds: ['badge'] }, { items: ['badge'] }), 'gangway').ok).toBe(true)
    expect(option(at('mess'), 'gangway')).toMatchObject({ ok: false, needs: ['uniform'] })
  })
})

describe('the birds', () => {
  const eggs: ItemId[] = ['egg1', 'egg2']
  it('are one at a time, and each opens other ways', () => {
    const g = at('bale', { eggs })
    expect(['banana', 'mint', 'mouthwash'].map((id) => option(g, id as NodeId).ok)).toEqual([true, true, true])
    expect(['banana', 'mint', 'mouthwash'].map((id) => option(at('bale'), id as NodeId).ok)).toEqual([true, false, false])
    // Nobody can buy a second one: there is no way back into the stable.
    for (const bird of ['banana', 'mint', 'mouthwash'] as const) for (const other of ['banana', 'mint', 'mouthwash'] as const) expect(node(bird).to.includes(other)).toBe(false)
    const ways = (item: ItemId) => ALL.filter((id) => node(id).needs?.includes(item))
    expect([ways('mint'), ways('mouthwash')]).toEqual([['goats', 'tops', 'gulls'], ['stones', 'dolphin', 'porthole']])
  })
  it('are the quickest to different places, and always quicker than walking', () => {
    const g = arrived({ done: { ...everything, garden: 100000 }, stars: Object.fromEntries(PUZZLES.map((id) => [id, 3])), eggs, exp: 8000, crew: [...SIX], learned: PUZZLES })
    const best: Partial<Record<NodeId, Record<string, number>>> = {}
    const walk = (plan: NodeId[], bird: string): void => {
      for (const id of node(plan.at(-1) ?? 'door').to) {
        if (plan.includes(id) || node(id).once) continue
        const step = E.forecast(g, [...plan, id]).at(-1)!
        if (step.lack) continue
        const now = BIRDS.includes(id as ItemId) ? id : bird
        const t = (best[id] ??= {})
        t[now] = Math.min(t[now] ?? Infinity, E.dayOf(g) - step.h)
        walk([...plan, id], now)
      }
    }
    walk([], 'foot')
    const first = (id: NodeId) => Object.entries(best[id]!).sort((a, b) => a[1] - b[1])[0][0]
    expect((['worm', 'funkus', 'wood', 'pick', 'mess', 'kaboom'] as const).map(first)).toEqual(['mint', 'mint', 'banana', 'banana', 'mouthwash', 'mouthwash'])
    // Whoever takes the second best is not far behind in the end.
    const { mint, mouthwash, banana, foot } = best.kaboom!
    expect([mint / mouthwash < 1.05, banana / mouthwash < 1.08, foot / mouthwash > 1.1]).toEqual([true, true, true])
  })
  it('make roads shorter, or a way open', () => {
    const h = (id: NodeId, ...items: ItemId[]) => E.hoursOf(at('bale', {}, { items }), id)
    for (const id of ['road', 'valley', 'round', 'customs'] as const) {
      expect(h(id, 'banana') / h(id)).toBeCloseTo(E.TUNE.ride, 5)
      expect(h(id, 'banana', 'boots') / h(id)).toBeCloseTo(E.TUNE.ride * E.TUNE.boots, 5)
    }
    expect(h('steps', 'banana')).toBe(h('steps'))
  })
  it('hatch once and stay for good', () => {
    const l = runBot({ limit: 7200, chapter: 2, start: arrived() })
    expect(l.g.eggs.length).toBeGreaterThan(0)
    for (const egg of l.g.eggs) expect(ALL.filter((id) => node(id).gives === egg).map((id) => l.g.done[id])).toEqual([1])
  })
})

describe('the shady short cut', () => {
  it('takes whatever is there, and says so before', () => {
    const g = at('wood', {}, { bills: 137 })
    expect(option(g, 'shady')).toMatchObject({ ok: true, cost: 137 })
    E.go(g, 'shady')
    for (let t = 0; t < 10 && g.run.to; t += 0.05) E.advance(g, 0.05)
    expect([g.run.at, g.run.bills]).toEqual(['shady', 0])
    expect(option(at('wood', {}, { bills: 0 }), 'shady')).toMatchObject({ ok: true, cost: 0 })
  })
})

describe('the bosses of the land', () => {
  const best = (id: NodeId, crew: HeroId[]) => bestOf(boss(id), { crew, marbles: MARBLES, opener: false }).value
  it('leave the third star to somebody who joins later', () => {
    for (const id of ['bale', 'funkus'] as const) {
      expect(starsFor(boss(id), best(id, crewAt(id))), id).toBeGreaterThanOrEqual(2)
      expect(starsFor(boss(id), best(id, SIX)), id).toBe(3)
    }
    expect(starsFor(boss('kaboom'), best('kaboom', SIX))).toBe(3)
  })
  it('take one helper each, and everybody else watches', () => {
    expect(BOSSES.map((id) => boss(id).helper)).toEqual(['herring', 'wifi', 'herring'])
    for (const id of BOSSES) {
      const p = boss(id), four = SIX.filter((h) => !HELPERS.includes(h)), other = HELPERS.find((h) => h !== p.helper)!
      expect(fighters(p, SIX), id).toEqual(SIX.filter((h) => h !== other))
      expect(best(id, [...four, other]), id).toBe(best(id, four))
      expect(best(id, SIX), id).toBeLessThan(best(id, four))
      expect((bestOf(p, { crew: SIX, marbles: MARBLES }).answer as HeroId[]).includes(other), id).toBe(false)
    }
    // In the city there is only Red Herring anyway.
    expect(fighters(boss('roof'), SIX)).toEqual(SIX)
  })
  it('fall to pieces, sleep and go off exactly when they say so', () => {
    const p = boss('bale')
    let f = startFight(p)
    // What is announced is what comes, whoever moves.
    for (const id of BOSSES) {
      const q = boss(id)
      let s = startFight(q)
      for (let k = 0; k < 6 && s.hp > 0; k++) {
        const who = SIX.find((h) => h !== 'wifi' && h !== 'airis' && canAct(s, h))!
        const quiet = act(q, s, who)
        if (q.quirk !== 'heap') expect([moveNow(q, s)], id).toEqual([moveIn(q, s, 0)])
        s = quiet
      }
    }
    // The first round is all steel, the second one is open.
    f = act(p, act(p, f, 'tofa'), 'claude')
    expect(f.hp < p.hp && moveNow(p, f)).toBe('heap')
    const gone = act(p, f, 'claude')
    expect(gone.hp).toBe(f.hp)
    const k = boss('kaboom')
    let s = startFight(k)
    for (let i = 0; i < FUSE; i++) s = act(k, s, SIX.find((h) => h !== 'barrel' && canAct(s, h))!)
    expect(s.hits).toBeGreaterThanOrEqual(2)
  })
  it('show what really comes next, and what a pinch really takes away', () => {
    const all = [...BOSSES, 'vaultron', 'bridge', 'roof'] as NodeId[]
    let split = 0
    for (const id of all) {
      const p = boss(id)
      let now = [startFight(p)]
      for (let round = 0; round < 6; round++) {
        const after = new Map<string, (typeof now)[number]>()
        for (const f of now) for (const who of SIX) {
          if (!canAct(f, who)) continue
          const q = act(p, f, who), next = nextUp(p, f), m = moveNow(p, f)
          if (q.hp <= 0) continue
          after.set(JSON.stringify(q), q)
          if (next[1]) split++
          // These three say on their own button what they do to the next round.
          const own = (who === 'airis' || who === 'herring' || (who === 'barrel' && m === 'slam'))
          const when = m === 'asleep' || m === 'nod' ? (who === 'claude' || who === 'barrel' ? 'loud' : 'quiet') : p.quirk === 'heap' && m !== 'heap' ? (q.hp < f.hp ? 'hit' : 'else') : ''
          if (who === 'wifi') {
            // The list is the same as if somebody quiet had moved, only without the one that is stolen.
            const list = [1, 2, 3, 4].map((n) => moveIn(p, f, n)).slice(when === 'quiet' ? 1 : 0)
            expect(prey(p, f), id).toBe(list[0])
            if (when === 'quiet') expect([moveNow(p, q), nextUp(p, q)[0]], id).toEqual(['asleep', ['loud', list[1]]])
            else expect([moveNow(p, q), moveIn(p, q, 1)], id).toEqual([list[1], list[2]])
          } else if (!own || when === 'quiet') expect(next.find(([w]) => w === when)![1], `${id} ${who} ${m}`).toBe(moveNow(p, q))
        }
        now = [...after.values()].filter((_, i, a) => i % Math.ceil(a.length / 300) === 0)
      }
    }
    expect(split).toBeGreaterThan(100)
  })
  it('can be read at Big Funkus: only a pinch while he nods off keeps the spikes away from the last swing', () => {
    const p = boss('funkus')
    const f = (['tofa', 'claude', 'barrel', 'claude', 'tofa'] as HeroId[]).reduce((s, id) => act(p, s, id), startFight(p))
    expect([f.hp, f.ready, moveNow(p, f), nextUp(p, f), moveIn(p, f, 2), prey(p, f)]).toEqual([20, true, 'nod', [['loud', 'slam'], ['quiet', 'asleep']], 'spikes', 'spikes'])
    const end = (first: HeroId) => { const e = ([first, 'claude', 'claude'] as HeroId[]).reduce((s, id) => act(p, s, id), f); return [e.hp <= 0, fightTime(e)] }
    expect([end('wifi'), end('tofa'), end('airis')]).toEqual([[true, 8], [true, 10], [true, 10]])
  })
  it('need Barrel for a slam: Air is... has to speak a round earlier, and without him every boss costs a star', () => {
    const p = boss('bridge')
    expect(p.moves.slice(0, 3)).toEqual(['spikes', 'slam', 'front'])
    // Early enough, and there is no slam at all. Too late, and it hits and goes on as if nothing had been said.
    const early = act(p, startFight(p), 'airis')
    expect([early.hits, moveNow(p, early)]).toEqual([0, 'open'])
    const up = act(p, startFight(p), 'tofa')
    expect([moveNow(p, up), act(p, up, 'airis').hits, moveNow(p, act(p, up, 'airis'))]).toEqual(['slam', 1, 'front'])
    expect([act(p, up, 'barrel').hits, moveNow(p, act(p, up, 'barrel'))]).toEqual([0, 'open'])
    const town: HeroId[] = ['claude', 'barrel', 'tofa', 'airis']
    const crews: [NodeId, HeroId[]][] = [['vaultron', town], ['vaultron', [...town, 'herring']], ['bridge', town], ['roof', town], ['roof', [...town, 'herring']], ['bale', SIX.slice(0, 4)], ['bale', SIX.slice(0, 5)], ['funkus', SIX.slice(0, 5)], ['funkus', SIX], ['kaboom', SIX]]
    for (const [id, crew] of crews) {
      const stars = (who: HeroId[]) => starsFor(boss(id), best(id, who))
      expect(stars(crew.filter((h) => h !== 'barrel')), `${id} with ${crew.join(' ')}`).toBeLessThan(stars(crew))
    }
    // She is no less important where it is about spikes and steel.
    for (const [id, crew] of [['bridge', town], ['roof', town], ['bale', SIX.slice(0, 3)], ['bale', SIX.slice(0, 4)]] as [NodeId, HeroId[]][]) expect(best(id, crew.filter((h) => h !== 'airis')), id).toBeGreaterThan(best(id, crew))
  })
  it('are never beaten perfectly by one short pattern, and no pattern fits two of them', () => {
    const circles = (crew: HeroId[], n: number): HeroId[][] => (n ? circles(crew, n - 1).flatMap((c) => crew.map((id) => [...c, id])) : [[]])
    const perfect = (p: Boss, circle: HeroId[], strict: boolean) => {
      let f = startFight(p)
      for (let i = 0; f.hp > 0 && fightTime(f) <= p.goals[2]; i++) {
        const id = circle[i % circle.length]
        if (strict && !canAct(f, id)) return false
        f = act(p, f, canAct(f, id) ? id : SIX.find((q) => canAct(f, q))!, false)
      }
      return f.hp <= 0 && f.round > circle.length && starsFor(p, fightTime(f)) === 3
    }
    for (const n of [1, 2, 3]) for (const circle of circles(SIX, n)) for (const id of BOSSES) expect(perfect(boss(id), circle, true), `${id}: ${circle.join(' ')}`).toBe(false)
    for (const n of [1, 2, 3, 4]) for (const circle of circles(SIX, n)) expect(BOSSES.filter((id) => perfect(boss(id), circle, false)).length, circle.join(' ')).toBeLessThan(2)
  })
})

describe('the tasks of the land', () => {
  it('give one star less on the first visit than later, except at the very end', () => {
    const party = (crew: HeroId[], marbles = MARBLES): Party => ({ crew, marbles, opener: false })
    for (const id of PUZZLES) {
      const p = node(id).puzzle!
      expect(starsFor(p, bestOf(p, party(crewAt(id))).value), `${id} first`).toBe(id === 'kaboom' ? 3 : 2)
      const later = party(SIX, id === 'pick' ? [...MARBLES, 'twin'] : MARBLES)
      expect(starsFor(p, bestOf(p, later).value), `${id} later`).toBe(3)
    }
  })
  it('balance a sword on its middle hole', () => {
    const p = node('pick').puzzle as Forge
    const worth = (...order: MarbleId[]) => valueOf(p, { crew: SIX, marbles: order }, order)
    // Fire and Fire’s Echo on the left, Spark and Finale on the right: 8 of the right side are too much.
    const order: MarbleId[] = ['fire', 'echo', 'double', 'spark', 'finale']
    expect(forgeSteps(p, order)).toEqual([5, 5, 0, 18, 9])
    expect([sides(p, order), worth(...order)]).toEqual([{ left: 10, right: 27, lost: 17 }, 20])
    // The middle always counts, even while there is nothing on the right.
    expect(worth('opener', 'echo', 'fire')).toBe(5)
    // Twin works at both ends, doubled too, and even where nothing is. In the middle there is no other end.
    expect([opposite(p, ['twin']), forgeSteps(p, ['twin'])]).toEqual([{ at: 4, adds: 4 }, [4, 0, 0, 0, 4]])
    expect(forgeSteps(p, ['opener', 'echo', 'double', 'twin', 'spark'])).toEqual([6, 14, 0, 8, 12])
    expect(worth('opener', 'echo', 'double', 'twin', 'spark')).toBe(40)
    expect([opposite(p, ['fire', 'echo', 'twin']), forgeSteps(p, ['fire', 'echo', 'twin'])]).toEqual([null, [5, 5, 4, 0, 0]])
    // The swords of the city do not have to balance.
    expect(sides(node('forge2').puzzle as Forge, ['double', 'fire']).lost).toBe(0)
  })
  it('let one marble be exchanged while the others stay', () => {
    const p = node('pick').puzzle as Forge
    const order: Sword = ['opener', 'fire', 'double', 'twin', 'spark']
    // Out, and another one into the same hole.
    const out = takeOut(order, 'fire')
    expect(out).toEqual(['opener', null, 'double', 'twin', 'spark'])
    expect(putIn(out, 'echo', 1)).toEqual(['opener', 'echo', 'double', 'twin', 'spark'])
    // Straight onto the other one, and two of them changing places.
    expect(putIn(order, 'echo', 1)).toEqual(['opener', 'echo', 'double', 'twin', 'spark'])
    expect(putIn(order, 'spark', 0)).toEqual(['spark', 'fire', 'double', 'twin', 'opener'])
    expect([putIn(order, 'fire', 1), putIn([], 'finale', 4)]).toEqual([order, [null, null, null, null, 'finale']])
    // An empty hole adds nothing. Spark counts marbles, Echo and Double look past it, Opener and Finale want their hole.
    expect(forgeSteps(p, ['fire', null, 'echo', null, 'spark'])).toEqual([5, 0, 5, 0, 6])
    expect(forgeSteps(p, ['double', null, 'fire', null, 'finale'])).toEqual([0, 0, 10, 0, 9])
    expect(forgeSteps(p, [null, 'opener', null, null, 'twin'])).toEqual([4, 0, 0, 0, 4])
  })
  it('gain nothing from empty holes, except with too few marbles', () => {
    const all: MarbleId[] = [...MARBLES, 'twin']
    for (const id of ['forge1', 'forge2', 'pick'] as const) {
      const p = node(id).puzzle as Forge
      for (const marbles of [MARBLES, all]) expect(bestOf(p, { crew: SIX, marbles }).answer, id).not.toContain(null)
    }
    expect(bestOf(node('pick').puzzle!, { crew: SIX, marbles: ['fire', 'spark', 'opener', 'finale'] })).toMatchObject({ value: 24, answer: ['opener', 'fire', 'spark', null, 'finale'] })
  })
  it('have no marbles that make every sword a perfect one', () => {
    const all: MarbleId[] = [...MARBLES, 'twin']
    const swords = (n: number, begun: MarbleId[] = []): MarbleId[][] => [...(begun.length ? [begun] : []), ...(begun.length < n ? all.filter((m) => !begun.includes(m)).flatMap((m) => swords(n, [...begun, m])) : [])]
    const p = node('pick').puzzle as Forge
    const worth = (q: Forge, s: MarbleId[]) => valueOf(q, { crew: SIX, marbles: all }, s)
    const every = swords(p.sockets), three = every.filter((s) => worth(p, s) >= p.goals[2]), two = every.filter((s) => !s.includes('twin') && worth(p, s) >= p.goals[1])
    for (const [list, least] of [[two, 12], [three, 6]] as const) {
      expect(list.length).toBeGreaterThanOrEqual(least)
      // Nobody but Twin has to be in there, wherever the others go.
      for (const m of MARBLES) expect(list.every((s) => s.includes(m)), m).toBe(false)
      // And no two next to each other are in nearly all of them.
      const next = list.map((s) => s.slice(1).map((m, i) => `${s[i]} ${m}`))
      for (const pair of new Set(next.flat())) expect(next.filter((s) => s.includes(pair)).length / list.length, pair).toBeLessThan(0.75)
    }
    // Three stars need every hole, and a few marbles alone are not worth much.
    expect(three.every((s) => s.length === p.sockets)).toBe(true)
    const alone = (n: number) => Math.max(...every.filter((s) => s.length === n).map((s) => worth(p, s))) / p.goals[2]
    expect([alone(2) < 0.5, alone(3) < 0.7]).toEqual([true, true])
    // The best swords of the city with one more marble at either end are not perfect here.
    const city = node('forge2').puzzle as Forge
    const best = swords(city.sockets).filter((s) => worth(city, s) >= city.goals[2] && !s.includes('twin'))
    for (const s of best) for (const m of all.filter((m) => !s.includes(m) && m !== 'twin')) for (const o of [[m, ...s], [...s, m]]) expect(worth(p, o), o.join(' ')).toBeLessThan(p.goals[2])
  })
})

describe('two chapters', () => {
  it('share marbles and milestones, and nothing else', () => {
    const city = E.newGame(1)
    Object.assign(city, { marbles: [...MARBLES], finds: ['planks'], best: 48, exp: 500, memories: 40, ended: true })
    const g = E.newGame(2)
    E.bring(g, [city])
    expect([g.marbles, g.finds, g.run.items, g.elsewhere, g.beaten]).toEqual([MARBLES, [], [], [3], []])
    expect([g.exp, g.memories, g.crew, E.miles(g)]).toEqual([0, 0, ['claude', 'tofa', 'airis'], 0])
    expect(E.shorter(g)).toBeCloseTo(0.94, 5)
    // And back: the city learns about the new marble, once.
    Object.assign(g, { marbles: [...g.marbles, 'twin'], best: 60 })
    for (let k = 0; k < 2; k++) E.bring(city, [g])
    expect([city.marbles.filter((m) => m === 'twin').length, city.elsewhere, city.finds]).toEqual([1, [1], ['planks']])
    expect(E.shorter(city)).toBeCloseTo(0.94 * 0.98, 5)
    // Only a chapter somebody has left opens a challenge in the one before it.
    expect([city.beaten, E.isOpen(city, 'broke')]).toEqual([[], false])
    E.bring(city, [{ ...g, ended: true }])
    expect([city.beaten, E.isOpen(city, 'broke'), E.isOpen(city, 'few')]).toEqual([[2], true, false])
    expect(LAND_TRIALS.map(opensAfter)).toEqual([3, 4, 5])
  })
  it('give nobody a way in the other one: what older saves have brought along is gone with the next Meteor', () => {
    const old = at('pick', { finds: ['cart', 'badge', 'uniform'] }, { items: ['cart', 'badge', 'uniform'] })
    const g = E.deserialize(E.serialize(old))!
    expect([g.finds, option(g, 'goods').ok]).toEqual([['uniform'], true])
    E.giveUp(g)
    E.advance(g, 10)
    expect([g.runs, g.run.items]).toEqual([1, ['uniform']])
    Object.assign(g.run, { at: 'pick', phase: 'choose', bills: 999 })
    expect([option(g, 'goods').ok, E.asks(g, 'goods')]).toEqual([false, ['ore']])
  })
  it('are saved with everything, each for itself', () => {
    const g = runBot({ limit: 1500, chapter: 2, start: arrived() }).g
    expect(E.deserialize(E.serialize(g))).toEqual(g)
    expect(E.deserialize(E.serialize(E.newGame(2)))!.chapter).toBe(2)
  })
})

describe('a challenge in the land', () => {
  const main = () => at('door', { reunions: 1, ended: true, beaten: [3, 4, 5], best: 90, crew: [...SIX], eggs: ['egg1', 'egg2'] }, { phase: 'choose' })
  it('takes the birds away', () => {
    const g = E.startTrial(main(), 'walk')!
    Object.assign(g.run, { at: 'bale', phase: 'choose', bills: 999 })
    expect(['banana', 'mint', 'mouthwash'].map((id) => option(g, id as NodeId).ok)).toEqual([false, false, false])
  })
  it('leaves only three of them, wherever somebody would join', () => {
    const l = runBot({ limit: 700, chapter: 2, stopAtEnd: false, wants: 'kaboom', start: E.startTrial(main(), 'alone')!, until: (x) => !!x.done.mine })
    expect([l.g.done.mine, l.g.crew]).toEqual([1, ['claude', 'tofa', 'airis']])
  })
  it('only lets every task be played once', () => {
    const g = E.startTrial(main(), 'first')!
    expect(E.isStrict(g)).toBe(true)
    const l = runBot({ limit: 500, chapter: 2, stopAtEnd: false, wants: 'kaboom', start: g })
    for (const id of PUZZLES) expect(l.hand[id] ?? 0, id).toBeLessThan(2)
  })
})

describe('the pace of the land', () => {
  const quick = runBot({ limit: 7200, chapter: 2, start: arrived() })
  const clumsy = runBot({ limit: 7200, chapter: 2, start: arrived(), slow: 1.5, sloppy: true })
  it('is about that of the city', () => {
    for (const [l, most] of [[quick, 50], [clumsy, 75]] as const) {
      expect(l.reunion! / 60).toBeGreaterThan(8)
      expect(l.reunion! / 60).toBeLessThan(27)
      expect(l.end! / 60).toBeGreaterThan(25)
      expect(l.end! / 60).toBeLessThan(most)
      expect((l.end! - l.reunion!) / l.reunion!).toBeGreaterThan(1.2)
    }
  })
  it('has something new on nearly every run', () => {
    for (const l of [quick, clumsy]) {
      let [now, most] = [0, 0]
      for (const t of l.trips) most = Math.max(most, (now = t.news ? 0 : now + 1))
      expect(most).toBeLessThan(4)
    }
  })
  it('makes the first way out a close one', () => {
    for (const { g } of [quick, clumsy]) {
      expect(E.DAY - g.best!).toBeGreaterThan(0)
      // Somebody who has stood in front of the last ways for a few runs has it easier.
      expect(E.DAY - g.best!).toBeLessThan(40)
    }
  })
  it('says which place somebody has left', () => {
    for (const chapter of [1, 2] as const) {
      const { end, place } = CHAPTERS[chapter]
      const g = E.newGame(chapter)
      Object.assign(g, { scene: null, ended: true, done: { [end]: 1 }, learned: [end], stars: { [end]: 3 } })
      Object.assign(g.run, { at: ALL.concat(CHAPTERS[1].all).find((id) => node(id).to.includes(end))!, to: end, phase: 'walk', sec: 0.1, total: 0.1, used: 40 })
      const told: string[] = []
      E.advance(g, 1.2, (e) => void (e.type === 'bills' && told.push(...g.run.result!.news)))
      expect([...told, ...(g.run.result?.news ?? [])].join(), place).toContain(`Out of ${place} in`)
    }
  })
  it('leaves something to decide at every fork', () => {
    const trips = [...quick.trips, ...clumsy.trips]
    const forks: [NodeId, NodeId[]][] = [['life', ['encore', 'sill']], ['bale', ['banana', 'mint', 'mouthwash', 'road']], ['funkus', ['valley', 'stones']], ['wood', ['shady', 'round', 'tops']], ['pick', ['steps', 'goods', 'dolphin']], ['parade', ['customs', 'coat']], ['mess', ['crates', 'gangway', 'gulls']]]
    for (const [from, ways] of forks) expect(new Set(trips.filter((t) => t.path.includes(from)).map((t) => ways.find((id) => t.path.includes(id)))).size, from).toBeGreaterThan(1)
  })
  it('can win every challenge on the fifteenth run at the latest', () => {
    for (const id of LAND_TRIALS) {
      const main = E.deserialize(E.serialize(quick.g))!
      E.closeScene(main)
      main.beaten = [3, 4, 5]
      const g = E.startTrial(main, id)!
      runBot({ limit: Infinity, chapter: 2, stopAtEnd: false, wants: 'kaboom', start: g, until: (x) => !!x.trial!.won || x.scene === 'lost' || x.runs > 14 })
      expect(g.trial!.won, id).toBeGreaterThan(1)
    }
  })
})
