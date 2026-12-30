import { describe, expect, it } from 'vitest'
import { runBot } from '../src/grid/bot'
import { CHAPTERS, CHAPTER_IDS, HEROES, LASTING, chapterOf, node, type NodeId, type SceneId } from '../src/grid/content'
import * as E from '../src/grid/engine'
import { bestOf, doorLoot, starsFor, startFight, valueOf, type HeroId, type Party, type Reactor } from '../src/grid/puzzles'
import { bestValue, starsFor as starsHere } from '../src/shore/puzzles'
import { peopleIn } from '../src/shore/boards'

const { all: ALL, start, end, crew: FIRST, scenes } = CHAPTERS[3]
const PUZZLES = ALL.filter((id) => node(id).puzzle)
const PORTS = node(start).to
const everything = Object.fromEntries(ALL.map((id) => [id, 1])) as E.Game['done']
const party = (crew: HeroId[]): Party => ({ crew, marbles: [] })
/** Everybody who is there when somebody sees a place for the first time. */
const crewAt = (id: NodeId): HeroId[] => [...FIRST, ...ALL.filter((q) => node(q).joins && E.STOPS[q] < E.STOPS[id]).sort((a, b) => E.STOPS[a] - E.STOPS[b]).map((q) => node(q).joins!)]
const EVERYBODY = crewAt(end)
const arrived = (change: Partial<E.Game> = {}): E.Game => {
  const g = E.newGame(3)
  E.closeScene(g)
  return Object.assign(g, change)
}
const at = (id: NodeId, change: Partial<E.Game> = {}, run: Partial<E.Run> = {}): E.Game => {
  const g = arrived({ done: { ...everything }, exp: 60000, crew: EVERYBODY, ...change })
  Object.assign(g.run, { at: id, phase: 'choose', bills: 9999, ...run })
  return g
}
const option = (g: E.Game, id: NodeId) => E.optionsFrom(g, g.run.at).find((o) => o.id === id)!

describe('the far shore', () => {
  it('has names of its own for all its places', () => {
    const all = CHAPTER_IDS.flatMap((k) => CHAPTERS[k].all)
    expect(all.filter((id, i) => all.indexOf(id) !== i)).toEqual([])
    for (const id of ALL) expect(chapterOf(id), id).toBe(3)
  })
  it('leads everywhere, and out of everywhere without a purse or a bag', () => {
    expect(ALL.every((id) => E.STOPS[id] !== undefined)).toBe(true)
    // Only the attic itself is locked. Whoever has no key turns around there.
    for (const id of ALL) if (id !== end && id !== 'jungle') expect(node(id).to.some((t) => !node(t).cost && (node(t).needs ?? []).every((item) => item === node(id).gives)), id).toBe(true)
  })
  it('keeps its places apart, off the lines and off the names of the others', () => {
    for (const a of ALL) for (const b of ALL) if (a < b) expect(Math.hypot(node(a).x - node(b).x, node(a).y - node(b).y), `${a} ${b}`).toBeGreaterThan(72)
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
  it('tells a story for everybody who joins and everything that stays', () => {
    const told: SceneId[] = ['start', 'meteor', 'end', 'reunion', ...ALL.flatMap((id) => (node(id).joins ? [node(id).joins as SceneId] : [])), ...ALL.flatMap((id) => { const { gives } = node(id); return gives && LASTING.includes(gives) ? [gives as SceneId] : [] })]
    for (const id of told) expect(scenes[id]?.lines.length, id).toBeGreaterThan(0)
  })
})

describe('the ship', () => {
  it('lands at the first harbour only, until somebody has walked to another one', () => {
    expect(E.optionsFrom(arrived(), start).map((o) => o.id)).toEqual([PORTS[0]])
    expect(E.newGame(3).seen).toEqual([start, PORTS[0]])
    for (const port of PORTS.slice(1)) {
      const g = arrived({ done: { [PORTS[0]]: 1, [port]: 1 } })
      expect(E.optionsFrom(g, start).map((o) => o.id), port).toEqual([PORTS[0], port])
    }
    expect(PORTS.every((id) => node(id).port)).toBe(true)
  })
  it('has harbours far apart, and the last one far from the end', () => {
    const stops = PORTS.map((id) => E.STOPS[id])
    expect(stops[1] - stops[0]).toBeGreaterThan(7)
    expect(stops[2] - stops[1]).toBeGreaterThan(5)
    expect(E.STOPS[end] - stops[2]).toBeGreaterThan(4)
  })
  it('keeps a planned way that begins at a later harbour', () => {
    const g = at(start, { reunions: 2, steps: 5 })
    expect(E.setPlan(g, ['gulch', 'canyon', 'nibble'])).toBe(true)
    expect(E.deserialize(E.serialize(g))!.plan).toEqual(['gulch', 'canyon', 'nibble'])
  })
})

describe('the key of the attic', () => {
  const sources = ALL.filter((id) => node(id).gives === 'key')
  it('is in three places, one after every harbour', () => {
    expect(sources.map((id) => PORTS.filter((port) => E.STOPS[port] < E.STOPS[id]).length)).toEqual([1, 2, 3])
    expect(option(at('jungle'), 'hatch')).toMatchObject({ ok: false, needs: ['key'] })
    expect(option(at('jungle', {}, { items: ['key'] }), 'hatch').ok).toBe(true)
  })
  it('is never on the only way, so somebody has to want it', () => {
    for (const id of sources) expect(ALL.some((q) => node(q).to.includes(id) && node(q).to.length > 1), id).toBe(true)
  })
  it('costs time where it is free, and Bills where it is close', () => {
    const [prize, safe, collector] = sources.map(node)
    expect([prize.cost ?? 0, safe.cost ?? 0]).toEqual([0, 0])
    expect(collector.cost).toBeGreaterThan(500)
    expect(safe.hours).toBeGreaterThan(node('ropes').hours)
    // The claw pays more than twice as much as the evening that gives the key.
    expect((node('bigone').bills as number[])[3]).toBeGreaterThan(2 * (node('evening').bills as number[])[3])
  })
  it('is worth a longer run, until the group is strong enough to earn it at the last harbour', () => {
    const quickest = (from: NodeId, level: number, skill: number, items: E.Run['items'] = []) => {
      let best = Infinity
      const go = (g: E.Game): void => {
        if (g.run.at === end) return void (best = Math.min(best, g.run.used))
        for (const o of E.optionsFrom(g, g.run.at)) if (o.ok && !node(o.id).once && (g.run.at !== start || o.id === from)) go({ ...g, run: { ...g.run, ...E.behind(g, o.id, 3) } })
      }
      const g = at(start, { exp: 0, eggs: ['pass', 'chart'], learned: PUZZLES, skills: { terrain: skill, talk: skill, errands: skill, guards: skill } }, { bills: 0, items, h: 100, used: 0 })
      while (E.level(g).n < level) g.exp += 100
      go(g)
      return best
    }
    const early = PORTS.map((port) => quickest(port, 16, 2))
    expect(early[2]).toBeGreaterThan(early[0] + 5)
    expect(quickest('blast', 16, 2, ['key'])).toBeLessThan(early[2] - 10)
    // Later none of the three harbours is the only good one.
    const late = PORTS.map((port) => quickest(port, 20, 4))
    expect(Math.max(...late) / Math.min(...late), late.map((x) => x.toFixed(1)).join()).toBeLessThan(1.25)
  })
})

describe('the tasks of the far shore', () => {
  it('give one star less on the first visit than later, except at the very end', () => {
    for (const id of PUZZLES) {
      const p = node(id).puzzle!
      const [first, later] = [crewAt(id), EVERYBODY].map((crew) => starsFor(p, bestOf(p, party(crew)).value))
      expect([first, later], id).toEqual([id === end ? 3 : 2, 3])
    }
  })
  it('take one helper at the most', () => {
    // On this shore Red Herring is there from the start and Tofa only for the bosses.
    const stem: HeroId[] = [...FIRST, 'barrel']
    for (const id of PUZZLES) {
      const p = node(id).puzzle!
      if (p.type === 'duel') expect(['herring', 'vincent', 'cider'], id).toContain(p.help?.who)
      if (p.type === 'attic') expect(peopleIn(p, 6).filter((who) => !stem.includes(who)).length, id).toBeLessThan(2)
    }
  })
  it('are counted by the same rules as on the page', () => {
    for (const id of PUZZLES) {
      const p = node(id).puzzle!
      if (p.type === 'reactor') continue
      const value = bestOf(p, party(EVERYBODY)).answer as number
      expect(valueOf(p, party(EVERYBODY), value), id).toBe(value)
      expect(value, id).toBe(bestValue(p as Parameters<typeof bestValue>[0], EVERYBODY))
      expect(starsFor(p, value), id).toBe(starsHere(p as Parameters<typeof starsHere>[0], value))
    }
  })
  it('need more in the reactor than the best door for everybody', () => {
    const p = node('reactor4').puzzle as Reactor
    const sum = (crew: HeroId[], doors: number[]) => doorLoot(p, crew, doors).reduce((a, b) => a + b, 0)
    /** Always the door that is worth most with whoever is left. */
    const greedy = (crew: HeroId[]): number => {
      const doors = crew.map(() => -1)
      for (;;) {
        let best: { value: number; next: number[] } | null = null
        p.doors.forEach((_, d) => {
          if (doors.includes(d)) return
          const free = crew.map((_, i) => i).filter((i) => doors[i] < 0)
          for (let m = 1; m < 1 << free.length; m++) {
            const next = [...doors]
            free.forEach((i, k) => { if ((m >> k) & 1) next[i] = d })
            const value = sum(crew, next)
            if (value > (best?.value ?? sum(crew, doors))) best = { value, next }
          }
        })
        if (!best) return sum(crew, doors)
        ;(best as { next: number[] }).next.forEach((d, i) => (doors[i] = d))
      }
    }
    expect(starsFor(p, greedy(crewAt('reactor4')))).toBeLessThan(2)
    expect(starsFor(p, greedy(EVERYBODY))).toBeLessThan(3)
  })
  it('leave the bosses of the first two chapters alone', () => {
    expect(Object.keys(HEROES)).toHaveLength(8)
    for (const id of CHAPTERS[2].all) { const p = node(id).puzzle; if (p?.type === 'boss') expect(startFight(p), id).toBeTruthy() }
  })
})

describe('the chapters', () => {
  it('share milestones, and open the next challenge in the ones before', () => {
    const g = arrived()
    const done = E.newGame(2)
    Object.assign(done, { ended: true, beaten: [], marbles: ['fire'] })
    E.bring(g, [done])
    expect(g.marbles).toContain('fire')
    expect(g.elsewhere).toHaveLength(1)
    expect(E.deserialize(E.serialize(g))).toMatchObject({ chapter: 3, crew: FIRST })
  })
})

describe('the pace of the far shore', () => {
  const quick = runBot({ chapter: 3, start: arrived() })
  const clumsy = runBot({ chapter: 3, start: arrived(), slow: 1.5, sloppy: true })
  it('is about that of the first two chapters', () => {
    for (const [l, most] of [[quick, 55], [clumsy, 80]] as const) {
      expect(l.reunion! / 60).toBeGreaterThan(8)
      expect(l.reunion! / 60).toBeLessThan(30)
      expect(l.end! / 60).toBeGreaterThan(25)
      expect(l.end! / 60).toBeLessThan(most)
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
      expect(E.DAY - g.best!).toBeLessThan(40)
    }
  })
  it('leaves something to decide at every fork', () => {
    const trips = [...quick.trips, ...clumsy.trips]
    const forks: [NodeId, NodeId[]][] = [['deck', ['sofa', 'gulch']], ['jelly', ['shift', 'cliffs']], ['coal', ['rails', 'cable', 'cabin']], ['saucer', ['grabber', 'matinee']], ['pit', ['bigone', 'evening']], ['gulch', ['lecture', 'canyon']], ['crypt', ['safe', 'ropes', 'shaft']], ['blast', ['bronze', 'raft']]]
    for (const [from, ways] of forks) expect(new Set(trips.filter((t) => from === 'deck' || t.path.includes(from)).map((t) => ways.find((id) => t.path.includes(id)))).size, from).toBeGreaterThan(1)
  })
})
