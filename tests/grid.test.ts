import { describe, expect, it } from 'vitest'
import { runBot } from '../src/grid/bot'
import { CHAPTERS, TRIALS, node, opensAfter, originOf, type NodeId, type TrialId } from '../src/grid/content'
import * as E from '../src/grid/engine'
import { GAMES, HEART, MAP } from '../src/grid/guide'
import { BAR_HELP, HIT, TRAIL, act, bestOf, canAct, fightTime, moveNow, overAt, pours, rate, serve, starsFor, startFight, valueOf, type Answer, type Bar, type Boss, type MarbleId, type Party } from '../src/grid/puzzles'

const ALL = CHAPTERS[1].all
const CITY_TRIALS = (Object.keys(TRIALS) as TrialId[]).filter((id) => TRIALS[id].chapter === 1)
const PUZZLES = ALL.filter((id) => node(id).puzzle)
/** What the group brings along when it gets there for the first time, and at the very end. */
const START: Party = { crew: ['claude', 'barrel'], marbles: ['fire', 'spark', 'opener'] }
const FULL: Party = { crew: ['claude', 'barrel', 'tofa', 'airis', 'herring'], marbles: ['fire', 'spark', 'opener', 'echo', 'double', 'finale'], opener: true }
const crewAt = (id: NodeId): Party => {
  const i = ALL.indexOf(id)
  const crew = [...START.crew]
  if (i >= ALL.indexOf('bar1')) crew.push('tofa')
  if (i >= ALL.indexOf('cellar')) crew.push('airis')
  if (i >= ALL.indexOf('reactor3')) crew.push('herring')
  // The echo comes from the first reactor, long before the second forge.
  return { ...START, crew, marbles: i >= ALL.indexOf('toll') ? [...START.marbles, 'echo'] : START.marbles }
}
function started(change: Partial<E.Game> = {}): E.Game {
  const g = E.newGame()
  E.closeScene(g)
  return Object.assign(g, change)
}
const everything = Object.fromEntries(ALL.map((id) => [id, 1])) as E.Game['done']
/** Lets time pass until somebody has to decide something. */
function pass(g: E.Game, limit = 60): void {
  for (let t = 0; t < limit && !E.waiting(g); t += 0.05) E.advance(g, 0.05)
}
/** Walks there and plays as well as possible. */
function visit(g: E.Game, id: NodeId): void {
  expect(E.go(g, id), id).toBe(true)
  pass(g)
  if (g.run.phase === 'play') E.solve(g, bestOf(node(id).puzzle!, E.party(g)).answer)
  for (let t = 0; t < 20 && (g.scene || g.run.to || g.run.phase === 'show'); t += 0.05) {
    if (g.scene) E.closeScene(g)
    E.advance(g, 0.05)
  }
}
/** Enough experience for level 15. */
const strong = 30000
describe('the puzzles', () => {
  it('give at least one star to whoever gets there first, and more to a bigger group', () => {
    for (const id of PUZZLES) {
      const p = node(id).puzzle!
      const first = bestOf(p, crewAt(id))
      expect(rate(p, crewAt(id), first.answer), id).toBeGreaterThanOrEqual(1)
      expect(rate(p, FULL, bestOf(p, FULL).answer), id).toBe(3)
    }
  })
  it('cannot be done perfectly at first', () => {
    for (const id of ['reactor1', 'vaultron', 'bar1', 'forge1', 'reactor2', 'bar2'] as const) expect(rate(node(id).puzzle!, crewAt(id), bestOf(node(id).puzzle!, crewAt(id)).answer), id).toBeLessThan(3)
  })
  it('come back several times, never the same', () => {
    const types = PUZZLES.map((id) => node(id).puzzle!.type)
    for (const [type, n] of [['reactor', 3], ['boss', 3], ['bar', 2], ['forge', 2]] as const) expect(types.filter((t) => t === type)).toHaveLength(n)
    expect(new Set(PUZZLES.map((id) => JSON.stringify(node(id).puzzle))).size).toBe(PUZZLES.length)
  })
  it('make a boss a question of timing: a stopped slam leaves it open, spikes hurt', () => {
    const p = node('vaultron').puzzle as Boss
    expect(p.moves.slice(0, 2)).toEqual(['slam', 'slam'])
    const stopped = act(p, startFight(p), 'barrel')
    expect([moveNow(p, stopped), stopped.hits]).toEqual(['open', 0])
    const free = act(p, stopped, 'claude')
    expect([free.hits, p.hp - free.hp, moveNow(p, free)]).toEqual([0, 5, 'spikes'])
    expect(fightTime(act(p, free, 'claude')) - fightTime(free)).toBe(1 + HIT)
    // Only bashing never gets there, and waiting for the announced opening is worth one star.
    for (const id of PUZZLES) {
      const q = node(id).puzzle!
      if (q.type === 'boss') expect(rate(q, FULL, Array(q.limit).fill('barrel')), id).toBe(0)
    }
    let f = startFight(p)
    while (!overAt(p, f)) f = act(p, f, p.moves[f.round % p.moves.length] === 'open' ? 'claude' : 'barrel')
    expect(starsFor(p, fightTime(f))).toBe(1)
  })
  it('cannot be beaten by the same three moves over and over', () => {
    const circles = (crew: E.Game['crew'], n: number): E.Game['crew'][] => (n ? circles(crew, n - 1).flatMap((way) => crew.map((id) => [...way, id])) : [[]])
    /** Three stars for a circle. If somebody cannot move, the first one who can does, or the circle is broken. */
    const perfect = (p: Boss, circle: E.Game['crew'], opener: boolean, strict = false): boolean => {
      let f = startFight(p)
      for (let i = 0; !overAt(p, f); i++) {
        const id = circle[i % circle.length]
        if (strict && !canAct(f, id)) return false
        f = act(p, f, canAct(f, id) ? id : FULL.crew.find((q) => canAct(f, q))!, opener)
      }
      return f.hp <= 0 && f.round > circle.length && starsFor(p, fightTime(f)) === 3
    }
    const bosses = PUZZLES.map((id) => node(id).puzzle!).filter((p) => p.type === 'boss')
    for (const opener of [false, true]) {
      for (const n of [1, 2, 3]) for (const circle of circles(FULL.crew, n)) for (const p of bosses) expect(perfect(p, circle, opener, true), `${p.name}: ${circle.join(' ')}`).toBe(false)
      // A longer one, or one with somebody else in between, is a solution of its own: it only ever fits one of them.
      for (const n of [1, 2, 3, 4, 5]) for (const circle of circles(FULL.crew, n)) expect(bosses.filter((p) => perfect(p, circle, opener)).length, circle.join(' ')).toBeLessThan(2)
    }
  })
  it('say what is missing for a star, and nothing that cannot be had stays unsaid', () => {
    const all = started({ exp: strong, crew: [...FULL.crew], marbles: [...FULL.marbles] })
    // Everybody is there: the last boss is about the can opener, on every run again.
    expect([2, 3].map((n) => E.whyNot(all, 'roof', n))).toEqual([null, 'opener'])
    all.run.items.push('opener')
    for (const id of PUZZLES) expect(E.whyNot(all, id, 3), id).toBe(null)
    const early = started({ exp: strong, crew: ['claude', 'barrel'], marbles: [...START.marbles] })
    expect([E.whyNot(early, 'vaultron', 3), E.whyNot(early, 'forge2', 3)]).toEqual(['friend', 'marble'])
    // In a challenge nobody joins, and nobody sells anything if it costs Bills.
    const three = E.startTrial(winner(), 'three', ['claude', 'barrel', 'airis'])!
    expect(PUZZLES.map((id) => E.whyNot(three, id, 3))).not.toContain('friend')
    expect(E.whyNot(E.startTrial(winner(), 'broke')!, 'roof', 3)).not.toBe('opener')
  })
  it('give Red Herring some time between two false trails, and never leave everybody waiting', () => {
    const p = node('bridge').puzzle as Boss
    let f = act(p, startFight(p), 'herring')
    expect([moveNow(p, f), canAct(f, 'herring')]).toEqual(['back', false])
    for (let k = 1; k < TRAIL; k++) {
      expect(canAct(f, 'herring')).toBe(false)
      f = act(p, f, 'barrel')
    }
    expect(canAct(f, 'herring')).toBe(true)
    // Three are enough for every boss: one asleep, one thinking, one left.
    for (const id of ['vaultron', 'bridge', 'roof'] as const) for (const crew of [['claude', 'barrel', 'herring'], ['claude', 'tofa', 'herring'], ['claude', 'airis', 'herring']] as E.Game['crew'][]) {
      const q = node(id).puzzle as Boss
      let all = [startFight(q)]
      for (let k = 0; k < q.limit; k++) {
        const next = all.flatMap((s) => {
          const up = crew.filter((who) => canAct(s, who))
          expect(up.length, `${id} ${crew.join()}`).toBeGreaterThan(0)
          return up.map((who) => act(q, s, who))
        })
        all = [...new Map(next.map((s) => [JSON.stringify([s.round, Object.entries(s.asleep).filter(([, until]) => until > s.round)]), s])).values()]
      }
    }
  })
  it('give every marble its place: whoever finds one gets a better sword, and Spark belongs to the good ones', () => {
    const stars = (id: NodeId, ...found: MarbleId[]) => {
      const party = { ...START, marbles: [...START.marbles, ...found] }
      const { answer } = bestOf(node(id).puzzle!, party)
      return [rate(node(id).puzzle!, party, answer), (answer as MarbleId[]).includes('spark')]
    }
    expect([stars('forge1'), stars('forge1', 'echo'), stars('forge1', 'echo', 'finale')]).toEqual([[1, true], [2, true], [3, false]])
    expect([stars('forge2', 'echo'), stars('forge2', 'echo', 'finale'), stars('forge2', 'echo', 'double')]).toEqual([[1, true], [2, true], [3, true]])
    // With everything there is more than one perfect sword.
    const p = node('forge2').puzzle!
    for (const sword of [['opener', 'echo', 'double', 'finale'], ['opener', 'echo', 'double', 'spark'], ['opener', 'double', 'spark', 'echo']] as MarbleId[][]) expect(rate(p, FULL, sword), sword.join()).toBe(3)
  })
  it('say what everybody does for the bar, and how long a drink really takes', () => {
    const p = node('bar2').puzzle as Bar
    const guests = p.guests.map((_, i) => i)
    expect(guests.map((i) => pours(p, FULL.crew, i))).toEqual(p.guests.map((g) => g.takes - 1))
    expect(guests.map((i) => pours(p, START.crew, i))).toEqual(p.guests.map((g) => g.takes))
    // Only the very first one is free, whoever it is.
    for (const i of guests) expect(serve(p, FULL.crew, [i, (i + 1) % guests.length]).map((s) => s.to - s.from)).toEqual([0, pours(p, FULL.crew, (i + 1) % guests.length)])
    expect(Object.keys(BAR_HELP)).toEqual(['tofa', 'airis', 'herring'])
  })
  it('do not reward the first thing that comes to mind', () => {
    for (const id of PUZZLES) {
      const p = node(id).puzzle!
      const lazy: number[] | string[] = p.type === 'reactor' ? FULL.crew.map(() => 0) : p.type === 'bar' ? p.guests.map((_, i) => i) : p.type === 'forge' ? FULL.marbles.slice(0, p.sockets) : Array((p as Boss).limit).fill('claude')
      for (const who of [crewAt(id), FULL]) expect(rate(p, who, lazy as Answer), id).toBeLessThan(3)
      expect(Number.isFinite(valueOf(p, FULL, lazy as Answer))).toBe(true)
    }
  })
})

describe('the explanation', () => {
  const all = [...Object.values(GAMES).flat(), ...HEART, ...Object.values(MAP)]
  it('covers every kind of task there is', () => {
    const kinds = new Set(Object.values(CHAPTERS).flatMap((c) => c.all.map((id) => node(id).puzzle?.type)).filter((k) => k !== undefined))
    expect([...kinds].filter((k) => !GAMES[k]?.length)).toEqual([])
  })
  it('is short, and ends with what the stars are for', () => {
    for (const lines of Object.values(GAMES)) {
      expect(lines.length).toBeLessThan(5)
      expect(lines.at(-1)!.show).toBe('stars')
      // Somebody has to touch it, reading alone explains nothing.
      expect(lines.some((l) => l.on)).toBe(true)
    }
    for (const { text } of all) expect(text.length, text).toBeLessThan(135)
  })
  it('never gives an answer away', () => {
    for (const { text } of Object.values(GAMES).flat()) expect(text).not.toMatch(/\bbest\b|\bshould\b|Door \d/i)
  })
})

describe('the map', () => {
  it('leads everywhere, and out of everywhere', () => {
    expect(ALL.every((id) => E.STOPS[id] !== undefined)).toBe(true)
    for (const id of ALL) if (id !== 'roof') expect(node(id).to.some((t) => !node(t).cost && (node(t).needs ?? [node(id).gives]).includes(node(id).gives!)), id).toBe(true)
  })
  it('keeps its nodes apart, so that every one can be read and clicked', () => {
    for (const a of ALL) for (const b of ALL) if (a < b) expect(Math.hypot(node(a).x - node(b).x, node(a).y - node(b).y), `${a} ${b}`).toBeGreaterThan(74)
  })
  it('keeps every line off the tower and off all other places', () => {
    const outside = ALL.slice(0, ALL.indexOf('reception'))
    // The wall of the tower stands at 845. Whatever lies in front of it only has lines in front of it.
    for (const id of outside) expect(node(id).x, id).toBeLessThan(835)
    for (const id of ALL) for (const next of node(id).to) for (const other of ALL) {
      if (other === id || other === next) continue
      const [a, b, p] = [node(id), node(next), node(other)]
      const [dx, dy] = [b.x - a.x, b.y - a.y]
      const along = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
      expect(Math.hypot(a.x + along * dx - p.x, a.y + along * dy - p.y), `${id} to ${next} past ${other}`).toBeGreaterThan(30)
    }
  })
  it('has every floor of the tower where it belongs', () => {
    const floors: NodeId[][] = [['reception', 'lift'], ['window'], ['lab'], ['canteen'], ['stairs', 'express'], ['reactor3'], ['board', 'cleaners'], ['roof']]
    for (const [i, up] of floors.entries()) for (const id of up) {
      expect(node(id).x, id).toBeGreaterThan(850)
      for (const under of floors[i - 1] ?? []) expect(node(id).y, `${id} above ${under}`).toBeLessThan(node(under).y)
    }
    expect(ALL.slice(ALL.indexOf('reception')).sort()).toEqual(floors.flat().sort())
  })
  it('opens a way with any one of the things it asks for', () => {
    const at = (from: NodeId, to: NodeId, over: Partial<E.Run> = {}, suit = false) => {
      const g = started({ done: { ...everything, dress: 0 }, exp: strong, suit })
      Object.assign(g.run, { at: from, bills: 999, ...over })
      return E.optionsFrom(g, from).find((o) => o.id === to)!
    }
    expect(at('bar2', 'canal')).toMatchObject({ ok: false, needs: ['suit'] })
    expect([at('bar2', 'canal', {}, true).ok, at('smokers', 'canal', {}, true).ok, at('smokers', 'canal').ok]).toEqual([true, true, false])
    expect(at('plaza', 'window')).toMatchObject({ ok: false, needs: ['ladder', 'planks'] })
    expect([at('plaza', 'window', { items: ['ladder'] }).ok, at('plaza', 'window', { items: ['planks'] }).ok, at('plaza', 'lift').ok, at('plaza', 'lift', { items: ['clerk'] }).ok]).toEqual([true, true, false, true])
    // What only another chapter has to offer comes from a challenge there, and nobody hears of it before.
    for (const id of ALL) for (const item of node(id).needs ?? []) expect(ALL.some((q) => node(q).gives === item) || Object.values(TRIALS).some((t) => t.gives === item && t.chapter !== 1), `${id} ${item}`).toBe(true)
    expect([E.asks(started(), 'gap'), E.asks(started({ finds: ['boots'], run: { ...started().run, items: ['boots'] } }), 'gap')]).toEqual([['planks'], ['planks', 'boots']])
  })
  /** Whether anybody gets out of the city without that place. */
  const without = (id: NodeId): boolean => {
    const seen = new Set<NodeId>([id])
    const look = (at: NodeId): void => {
      if (seen.has(at)) return
      seen.add(at)
      node(at).to.forEach(look)
    }
    look('train')
    return seen.has('roof') && id !== 'roof'
  }
  it('has every task on the only way, pays for all of them alike, and leaves the choice to what lies between', () => {
    for (const id of PUZZLES) {
      expect(without(id), id).toBe(false)
      const paid = [0, 1, 2, 3].map((n) => E.billsOf(id, n))
      expect(paid[0], id).toBeGreaterThan(0)
      expect(paid).toEqual([...new Set(paid)].sort((x, y) => x - y))
    }
    // Whatever can be left out has nobody and nothing that would be missed.
    for (const id of ALL.filter(without)) {
      const n = node(id)
      if (!n.once) expect([n.joins, n.marble, n.milestone], id).toEqual([undefined, undefined, undefined])
    }
  })
  it('makes everything there is to decide a place of its own, so that a plan only has to name places', () => {
    const paid = ALL.filter((id) => node(id).cost)
    expect(paid).toEqual(['toll', 'tools', 'stall', 'canteen'])
    // Whoever does not pay or has nothing to build with can always go on.
    for (const id of ALL.filter((q) => node(q).cost || node(q).needs)) {
      expect(without(id), id).toBe(true)
      for (const from of ALL.filter((q) => node(q).to.includes(id))) if (!node(id).needs?.includes(node(from).gives!)) expect(node(from).to.some((t) => t !== id && !node(t).cost && !node(t).needs), `${from} ${id}`).toBe(true)
    }
  })
  it('makes the roofs long, but only they have planks before Fort Knoxious', () => {
    const g = started({ done: everything })
    const [roofs, tunnel] = ['roofs', 'tunnel'].map((id) => E.optionsFrom(g, 'vaultron').find((o) => o.id === id)!)
    // Whoever stands in front of it sees the whole detour, not just the first place.
    expect([E.detour(g, 'roofs'), E.detour(g, 'tunnel'), E.detour(g, 'canal'), E.detour(g, 'site')]).toEqual([['roofs', 'loft', 'laundry'], ['tunnel'], ['canal'], ['site']])
    expect(roofs.hours).toBe(E.hoursOf(g, 'roofs'))
    expect(E.detour(g, 'roofs').reduce((n, id) => n + E.hoursOf(g, id), 0)).toBeGreaterThan(tunnel.hours * 2)
    // A task is no detour, whatever lies behind it. And nobody knows what comes behind something new.
    for (const id of PUZZLES) expect(E.detour(g, id)).toEqual([id])
    expect(E.detour(started({ done: { roofs: 1 } }), 'roofs')).toEqual(['roofs'])
    expect(ALL.filter((id) => node(id).gives === 'planks')).toEqual(['laundry', 'site'])
  })
})

describe('what is worth it', () => {
  const START_WAY: NodeId[] = ['gate', 'reactor1', 'vaultron']
  const ROOFS: NodeId[] = ['roofs', 'loft', 'laundry', 'bar1', 'forge1']
  const TO_LAB: NodeId[] = ['cellar', 'haggle', 'forge2', 'bar2', 'jam', 'plaza', 'reception', 'lab']
  const BLAND: NodeId[] = [...TO_LAB, 'express', 'reactor3', 'board', 'roof']
  /** Hours of a whole way, with the same group and the same stars everywhere. */
  const takes = (path: NodeId[], exp = strong) => {
    const g = started({ done: everything, exp, stars: Object.fromEntries(PUZZLES.map((id) => [id, 1])) as E.Game['stars'] })
    g.run.bills = 9999
    let n = 0
    for (const id of path) {
      expect([id, E.missing(g, id)]).toEqual([id, null])
      n += E.hoursOf(g, id, 1)
      Object.assign(g.run, E.behind(g, id, 1))
    }
    return n
  }
  it('depends on how far a run is meant to go: no planks, planks for the catwalk, and a cart as well', () => {
    const none = (to: NodeId[]) => [...START_WAY, 'tunnel', 'bar1', 'forge1', 'toll', 'reactor2', ...to] as NodeId[]
    const gap = (to: NodeId[]) => [...START_WAY, ...ROOFS, 'toll', 'reactor2', ...to] as NodeId[]
    const cart = (to: NodeId[]) => [...START_WAY, ...ROOFS, 'cart', 'toll', 'reactor2', ...to] as NodeId[]
    // The level makes everything quicker, but not another way the best one.
    for (const exp of [0, 600, strong]) {
      const best = (a: NodeId[], b: NodeId[], c: NodeId[]) => [a, b, c].map((p) => takes(p, exp)).map((n, _, all) => n === Math.min(...all))
      expect(best(none([]), gap([]), cart([])), 'to Reactor No. 2').toEqual([true, false, false])
      // Only one short way is left for the cart there, so it wins nothing.
      expect(best(none(['catwalk', 'bridge']), gap(['gap', 'bridge']), cart(['gap', 'bridge'])).slice(0, 2), 'to Fort Knoxious').toEqual([false, true])
      expect(best(none(['catwalk', 'bridge', ...BLAND]), gap(['gap', 'bridge', ...BLAND]), cart(['gap', 'bridge', ...BLAND])), 'to Blandzilla').toEqual([false, false, true])
    }
  })
  it('makes the climb in the tower depend on how somebody got in', () => {
    const rest: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge', ...TO_LAB.slice(0, 4)]
    const from = (...way: NodeId[]) => takes([...rest, ...way]) - takes(rest)
    // The front door is slow, but whoever comes in there may use the good lift.
    expect(from('jam', 'plaza', 'reception', 'lab')).toBeGreaterThan(from('smokers', 'jam', 'plaza', 'lift', 'lab'))
    expect(from('jam', 'plaza', 'reception', 'lab', 'express')).toBeLessThan(from('smokers', 'jam', 'plaza', 'lift', 'lab', 'stairs'))
    // One pile of planks is enough for the window or for the last floors. A ladder does both.
    const at = (items: E.Run['items']) => {
      const g = started({ done: everything, exp: strong })
      Object.assign(g.run, { at: 'plaza', items })
      Object.assign(g.run, E.behind(g, 'window', 1), { at: 'reactor3' })
      return E.optionsFrom(g, 'reactor3').filter((o) => !o.needs).map((o) => o.id)
    }
    expect([at(['planks']), at(['ladder'])]).toEqual([['board'], ['board', 'cleaners']])
    expect(from('site', 'plaza', 'reception', 'lab', 'express', 'reactor3', 'cleaners')).toBeLessThan(from('jam', 'plaza', 'reception', 'lab', 'express', 'reactor3', 'board'))
  })
  it('uses planks up, but only if nothing else does it, and not for the cart', () => {
    const at = (items: E.Run['items']) => {
      const g = started({ done: everything, exp: strong })
      Object.assign(g.run, { at: 'plaza', items })
      return E.behind(g, 'window', 0).items
    }
    expect([at(['planks']), at(['planks', 'ladder']), at(['planks', 'planks'])]).toEqual([[], ['planks', 'ladder'], ['planks']])
    const g = started({ done: everything, exp: strong })
    Object.assign(g.run, { at: 'forge1', items: ['planks'] })
    const before = E.hoursOf(g, 'queue')
    visit(g, 'cart')
    expect([g.run.items, E.hoursOf(g, 'queue') / before, E.hoursOf(g, 'toll')]).toEqual([['planks', 'cart'], E.TUNE.cart, 3])
    // The planks left over lead over the catwalk, and then they are gone.
    Object.assign(g.run, { at: 'reactor2' })
    expect(E.options(g).find((o) => o.id === 'gap')).toMatchObject({ ok: true, needs: null })
    visit(g, 'gap')
    expect(g.run.items).toEqual(['cart'])
  })
  it('says what the handcart would have saved on the last way, and nothing if that ended before', () => {
    const last = (path: NodeId[]) => ({ path, got: 0, news: 0 })
    const g = started({ done: everything, exp: strong, last: last([...START_WAY, ...ROOFS, 'queue', 'reactor2', 'catwalk', 'bridge']) })
    const { now, then } = E.cartHelps(g)
    expect(now).toBeCloseTo(E.hoursOf(g, 'queue') + E.hoursOf(g, 'catwalk'), 6)
    g.run.items = ['cart']
    expect(then).toBeCloseTo(E.hoursOf(g, 'queue') + E.hoursOf(g, 'catwalk'), 6)
    expect(E.cartHelps(started({ last: last(START_WAY) })).now).toBe(0)
  })
  it('takes the shortest way into the tower with whoever comes along from the bar', () => {
    const rest: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge', 'cellar', 'haggle', 'forge2', 'bar2']
    const from = (...way: NodeId[]) => takes([...rest, ...way]) - takes(rest)
    const [sailor, clerk, alone] = [from('harbour', 'boat', 'stall', 'plaza', 'window'), from('smokers', 'jam', 'plaza', 'lift'), from('jam', 'plaza', 'reception')]
    expect(sailor).toBeLessThan(clerk)
    expect(clerk).toBeLessThan(alone)
    // Nobody waits for nothing: the quicker way costs Bills, the slowest one brings the most.
    const purse = (...way: NodeId[]) => way.reduce((n, id) => n + E.billsOf(id) - (node(id).cost ?? 0), 0)
    expect(purse('harbour', 'boat', 'stall', 'plaza', 'window')).toBeLessThan(purse('smokers', 'jam', 'plaza', 'lift'))
    expect(purse('smokers', 'jam', 'plaza', 'lift')).toBeLessThan(purse('jam', 'plaza', 'reception'))
  })
  it('grows five beds of flowers, every one much slower than the last, and each one makes all runs longer', () => {
    const g = started({ done: { ...everything, garden: 0 }, exp: strong })
    const hours: number[] = []
    for (let k = 0; k < 5; k++) {
      Object.assign(g.run, { at: 'cellar', phase: 'choose', path: [], h: 999 })
      hours.push(E.hoursOf(g, 'garden'))
      visit(g, 'garden')
      expect(E.dayOf(g)).toBe(E.DAY + E.BED * (k + 1))
    }
    for (let k = 1; k < 5; k++) expect(hours[k]).toBeGreaterThan(hours[k - 1] * 1.9)
    Object.assign(g.run, { at: 'cellar', phase: 'choose', path: [] })
    expect([E.isOver(g, 'garden'), E.optionsFrom(g, 'cellar').map((o) => o.id)]).toEqual([true, ['haggle']])
    E.giveUp(g)
    for (let t = 0; t < 4; t += 0.1) E.advance(g, 0.1)
    expect(g.run.h).toBe(E.DAY + 5 * E.BED)
  })
})

describe('a run', () => {
  it('asks for one click for every place, also if there is only one way to go', () => {
    const g = started()
    pass(g)
    expect(g.run.at).toBe('train')
    Object.assign(g, { exp: strong, done: everything })
    for (const id of ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1'] as const) {
      visit(g, id)
      for (let t = 0; t < 10; t += 0.05) E.advance(g, 0.05)
      expect([g.run.at, g.run.phase]).toEqual([id, 'choose'])
    }
  })
  it('counts the stars of a puzzle, not the level: 20, 10, 5 and 1 hours', () => {
    for (const exp of [0, strong]) for (const id of PUZZLES) expect([0, 1, 2, 3].map((n) => E.hoursOf(started({ exp }), id, n))).toEqual([20, 10, 5, 1])
  })
  it('makes every way quicker with the level of the group, whatever the group did for it', () => {
    const [weak, good] = [started({ done: everything }), started({ done: everything, exp: strong })]
    expect(E.level(good).n).toBe(15)
    const ways = ALL.filter((id) => !node(id).puzzle && id !== 'train')
    const gain = ways.filter((id) => !node(id).flat).map((id) => E.hoursOf(weak, id) / E.hoursOf(good, id))
    for (const x of gain) expect(x).toBeCloseTo(gain[0], 6)
    expect(gain[0]).toBeGreaterThan(10)
    // Paying and building take the same time for everybody.
    for (const id of ways.filter((q) => node(q).flat)) expect([E.hoursOf(weak, id), E.hoursOf(good, id)]).toEqual([node(id).hours, node(id).hours])
  })
  it('waits when nothing is within reach any more, so that everybody sees what is missing for which way', () => {
    const g = started({ done: everything, exp: 0 })
    Object.assign(g.run, { at: 'tunnel', h: 30, path: ['gate', 'reactor1', 'vaultron', 'tunnel'] })
    visit(g, 'bar1')
    Object.assign(g.run, { at: 'reactor2', to: null, phase: 'choose', h: 8, bills: 10 })
    expect(E.stuck(g)).toBe(true)
    E.advance(g, 60)
    expect([g.run.phase, g.run.at, g.runs]).toEqual(['choose', 'reactor2', 0])
    const ahead = E.options(g)
    expect(ahead.every((o) => !o.ok)).toBe(true)
    expect(E.giveUp(g)).toBe(true)
    E.advance(g, E.SEC.fall)
    // The closest way first, and those last that need more than time.
    const short = g.last!.short!
    expect(short.map((l) => l.id).sort()).toEqual(ahead.map((o) => o.id).sort())
    expect(short[0]).toMatchObject({ id: 'catwalk', hours: ahead.find((o) => o.id === 'catwalk')!.least - 8 })
    // Whoever stops although there is somewhere to go was not short of anything.
    E.closeScene(g)
    E.go(g, 'gate')
    pass(g)
    E.giveUp(g)
    E.advance(g, E.SEC.fall)
    expect(g.last!.short).toEqual([])
  })
  it('ends a run by itself if nobody has clicked on it, and says what was missing', () => {
    const g = started({ done: everything, exp: 0, reunions: 1, steps: 9, train: true, plan: ['gate', 'reactor1'], learned: ['reactor1'], stars: { reactor1: 0 } })
    // Half an hour is left behind the last planned stop. Not enough for anything.
    g.run = { ...g.run, auto: true, h: E.hoursOf(g, 'gate') + E.hoursOf(g, 'reactor1', 0) + 0.5 }
    for (let t = 0; t < 30 && !g.runs; t += 0.05) E.advance(g, 0.05)
    expect([g.runs, g.last!.path, g.last!.short!.map((l) => l.id)]).toEqual([1, ['gate', 'reactor1'], ['vaultron']])
  })
  it('shows a new star a little longer than one that was there before', () => {
    const solved = (stars: E.Game['stars']) => {
      const g = started({ done: { reactor1: 1 }, stars })
      Object.assign(g.run, { at: 'gate', to: 'reactor1', phase: 'play' })
      E.solve(g, bestOf(node('reactor1').puzzle!, E.party(g)).answer)
      E.advance(g, E.SEC.work)
      expect(g.run.phase).toBe('show')
      return g.run.total
    }
    expect(solved({})).toBe(E.SEC.proud)
    expect(solved({ reactor1: 3 })).toBe(E.SEC.show)
  })
  it('says how much was missing when a task took too long', () => {
    const g = started({ done: everything })
    Object.assign(g.run, { at: 'gate', h: 12, path: ['gate'] })
    E.go(g, 'reactor1')
    pass(g)
    E.solve(g, [-1, -1])
    for (let t = 0; t < 10 && !g.runs; t += 0.05) E.advance(g, 0.05)
    expect(g.last!.short).toEqual([{ id: 'reactor1', bills: 0, hours: 8 }])
  })
  it('goes on even when the puzzle went wrong', () => {
    const g = started()
    visit(g, 'gate')
    E.go(g, 'reactor1')
    pass(g)
    expect(E.solve(g, [])).toBe(0)
    pass(g)
    expect(g.run.h).toBeCloseTo(100 - 2 * node('gate').hours - 20, 5)
    expect(E.options(g).some((o) => o.id === 'vaultron' && o.ok)).toBe(true)
  })
  it('keeps the level when the Meteor falls, but no bills and nothing bought', () => {
    const g = started({ exp: strong })
    Object.assign(g.run, { items: ['ladder', 'opener'], bills: 77 })
    visit(g, 'gate')
    expect(E.giveUp(g)).toBe(true)
    pass(g)
    if (g.scene) E.closeScene(g)
    expect([g.run.at, g.run.h, g.run.items, g.run.bills]).toEqual(['train', E.DAY, [], 0])
    expect(E.level(g).n).toBe(15)
  })
  it('comes back from a side quest without doing anything twice', () => {
    for (const [from, quest] of [['bar1', 'cat'], ['bar2', 'dress']] as const) {
      const g = started({ exp: strong, done: { ...everything, [quest]: 0 }, hand: {} })
      Object.assign(g.run, { at: from, path: ['gate', from], bills: 5, h: 90 })
      const hours = 90 - E.hoursOf(g, quest)
      visit(g, quest)
      // The way back is a click like any other, takes no time, and is the only way.
      for (let t = 0; t < 10; t += 0.05) E.advance(g, 0.05)
      expect([g.run.at, E.options(g)]).toEqual([quest, [{ id: from, cost: 0, needs: null, least: 0, hours: 0, bills: 0, ok: true }]])
      visit(g, from)
      expect([g.run.at, g.run.phase, g.hand[from]]).toEqual([from, 'choose', undefined])
      expect(g.run.h).toBeCloseTo(hours, 5)
      expect(g.run.bills).toBe(5 + E.billsOf(quest))
      expect(E.options(g).map((o) => o.id)).not.toContain(quest)
      expect(E.options(g).some((o) => o.ok)).toBe(true)
    }
  })
  it('keeps the stars of a place known by heart, also without the can opener it once took', () => {
    const p = node('bridge').puzzle!
    // Nobody gets three stars there without one, until the whole group is together.
    for (const crew of [['claude', 'barrel', 'tofa'], ['claude', 'barrel', 'tofa', 'airis']] as E.Game['crew'][]) {
      expect(starsFor(p, bestOf(p, { crew, marbles: [] }).value)).toBeLessThan(3)
      expect(starsFor(p, bestOf(p, { crew, marbles: [], opener: true }).value)).toBe(3)
    }
    const g = started({ done: everything, exp: strong, crew: ['claude', 'barrel', 'tofa', 'airis'], stars: { bridge: 3 }, reunions: 1 })
    Object.assign(g.run, { at: 'catwalk', h: 50 })
    const at = () => E.options(g).find((o) => o.id === 'bridge')!
    expect([E.possible(g, 'bridge'), at().hours]).toEqual([2, E.HOURS[2]])
    g.learned = ['bridge']
    expect([at().hours, at().least, at().bills]).toEqual([0.5, 0.5, E.billsOf('bridge', 3)])
    // By hand once more, it is up to the can opener again.
    g.again = ['bridge']
    expect(at().hours).toBe(E.HOURS[2] / 2)
    g.again = []
    E.go(g, 'bridge')
    pass(g)
    expect([g.run.at, g.run.h, g.run.bills]).toEqual(['bridge', 49.5, E.billsOf('bridge', 3)])
  })
  it('says which marble was found, until the group goes on', () => {
    const g = started({ exp: strong })
    Object.assign(g.run, { at: 'bar1', path: ['gate', 'bar1'], h: 90 })
    g.done.bar1 = 1
    visit(g, 'cat')
    expect([g.run.at, g.run.result?.marble]).toEqual(['cat', 'double'])
    expect(g.marbles).toContain('double')
    E.go(g, 'bar1')
    expect(g.run.result).toBeNull()
    // Every marble either comes from the start or from exactly one place.
    expect(E.newGame().marbles.every((id) => !originOf(id))).toBe(true)
    expect((['echo', 'double', 'finale'] as const).map((id) => originOf(id)?.id)).toEqual(['reactor1', 'cat', 'reactor2'])
  })
  it('can walk the whole way by itself and do every puzzle on it, but no side quest', () => {
    const g = started({ done: everything, reunions: 1, memories: 999 })
    for (let k = 0; k < 40; k++) {
      E.buyStep(g)
      for (const id of E.nextStops(g).slice(0, 1)) E.addStop(g, id)
    }
    expect([g.plan[0], g.plan.at(-1)]).toEqual(['gate', 'roof'])
    expect(g.plan.some((id) => node(id).once)).toBe(false)
    expect(E.setPlan(g, [...g.plan])).toBe(true)
    for (const id of g.plan) E.learn(g, id)
    expect(g.learned).toEqual(g.plan.filter((id) => node(id).puzzle && id !== 'roof'))
    // Somebody who saved in the middle of the second visit stands at the bar again.
    const old = started({ done: everything })
    Object.assign(old.run, { at: 'cat', to: 'bar1', phase: 'play', path: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'cat'] })
    const back = E.deserialize(E.serialize(old))!
    expect([back.run.at, back.run.to, back.run.phase]).toEqual(['bar1', null, 'choose'])
  })
  it('knows which stars are possible by now, so that nobody has to earn levels blindly', () => {
    // A real position from the first evening: level 6, two Bills short at the toll, and the way on is a star away.
    const crew = ['claude', 'barrel', 'tofa'] as E.Game['crew']
    const done = Object.fromEntries((['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'tunnel', 'bar1', 'forge1', 'toll', 'reactor2'] as const).map((id) => [id, 3]))
    const g = started({ exp: 594, crew, done, marbles: ['fire', 'spark', 'opener', 'echo', 'double'], stars: { reactor1: 2, vaultron: 2, bar1: 2, forge1: 3, reactor2: 1 } })
    expect(E.level(g).n).toBe(6)
    expect([E.inReach(g), E.possible(g, 'vaultron'), E.possible(g, 'reactor2')]).toEqual([2, 3, 2])
    // Every one of them pays at once, and saves hours on top.
    for (const [id, had] of [['vaultron', 2], ['reactor2', 1]] as const) expect([E.billsOf(id, had + 1) > E.billsOf(id, had), E.hoursOf(g, id, had + 1) < E.hoursOf(g, id, had)]).toEqual([true, true])
  })
  it('takes twice as long the first time, and less with every run that ends in front of it', () => {
    const g = started({ done: { gate: 1, reactor1: 1, vaultron: 1 } })
    const { hours } = node('tunnel')
    const stand = () => Object.assign(g.run, { at: 'vaultron', phase: 'choose', h: 40, path: ['gate', 'reactor1', 'vaultron'] })
    for (const times of [2, 5 / 3, 4 / 3, 1, 1]) {
      expect(E.hoursOf(g, 'tunnel')).toBeCloseTo(hours * times, 6)
      stand()
      expect(E.scouting(g).map((s) => s.id)).toEqual(times > 1 ? ['roofs', 'tunnel'] : [])
      E.giveUp(g)
      for (let t = 0; t < 5; t += 0.1) E.advance(g, 0.1)
      expect(g.last!.scouted!.length).toBe(times > 1 ? 2 : 0)
      E.closeScene(g)
    }
    // Been there once, by whatever means: nothing is new any more. Puzzles only count stars, side quests happen only once anyway.
    expect(E.strange(started({ done: { tunnel: 1 } }), 'tunnel')).toBe(0)
    for (const id of ALL) if (node(id).puzzle || node(id).once || node(id).times || node(id).flat) expect(E.strange(started(), id)).toBe(0)
  })
  it('never keeps anybody in front of a new way for more than a few runs', () => {
    for (const how of [{}, { slow: 1.5, sloppy: true }]) {
      const l = runBot({ limit: 9000, ...how })
      const seen = new Set<string>()
      let dry = 0
      for (const { path } of l.trips) {
        dry = path.some((id) => !seen.has(id)) ? 0 : dry + 1
        path.forEach((id) => seen.add(id))
        expect(dry).toBeLessThanOrEqual(3)
      }
    }
  })
  it('lets you pay at the toll gate or queue, each a place of its own', () => {
    const { cost } = node('toll')
    const g = started({ done: everything, exp: 2000 })
    Object.assign(g.run, { at: 'forge1', bills: cost! + 10 })
    const [toll, queue] = (['toll', 'queue'] as const).map((id) => E.options(g).find((o) => o.id === id)!)
    expect([toll.ok, toll.cost, queue.ok, queue.cost]).toEqual([true, cost, true, 0])
    expect(toll.hours).toBeLessThan(queue.hours)
    visit(g, 'toll')
    expect([g.run.at, g.run.bills, g.run.h]).toEqual(['toll', 10, 97])
    Object.assign(g.run, { at: 'forge1', bills: cost! - 1, path: [] })
    expect([E.go(g, 'toll'), E.go(g, 'queue')]).toEqual([false, true])
  })
  it('makes steel harmless with a can opener, and buys time with a sandwich', () => {
    const p = node('bridge').puzzle as Boss
    const three: Party = { crew: ['claude', 'barrel', 'tofa'], marbles: [] }
    expect(bestOf(p, { ...three, opener: true }).value).toBeLessThan(bestOf(p, three).value)
    const g = started({ done: everything, exp: strong })
    Object.assign(g.run, { at: 'reactor2', bills: node('tools').cost })
    visit(g, 'tools')
    expect([g.run.items, g.run.bills, E.party(g).opener]).toEqual([['opener'], 0, true])
    Object.assign(g.run, { at: 'lab', bills: 350, h: 30 })
    visit(g, 'canteen')
    expect([g.run.h, g.run.bills]).toEqual([29 + E.SANDWICH, 350 - node('canteen').cost!])
  })
})

const met = () => {
  const g = started({ exp: strong, scouted: Object.fromEntries(ALL.map((id) => [id, E.SCOUTS])) })
  for (const id of ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge'] as const) visit(g, id)
  pass(g)
  return g
}
describe('the class reunion', () => {
  it('comes by itself at the bridge, takes the level, leaves the memories', () => {
    const g = met()
    expect(g.reunions).toBe(1)
    expect([g.run.at, g.run.bills, E.level(g).n]).toEqual(['train', 0, 0])
    expect(E.free(g)).toBeGreaterThan(10)
    expect(g.crew).toContain('tofa')
    expect(E.milestone(g)!.stop).toBeGreaterThan(E.STOPS.bridge)
  })
  it('only happens once at the same place', () => {
    const g = met()
    Object.assign(g, { exp: strong, plan: [] })
    for (const id of ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge'] as const) visit(g, id)
    expect([g.reunions, g.run.at, E.level(g).n]).toEqual([1, 'bridge', 15])
  })
  it('teaches exactly one place by heart, as well as its best', () => {
    const g = met()
    expect(E.learn(g, 'reactor1')).toBe(true)
    expect(E.isLearned(g, 'reactor2')).toBe(false)
    expect(E.setPlan(g, ['gate', 'reactor1'])).toBe(true)
    E.go(g, 'gate')
    for (let t = 0; t < 20 && g.run.at !== 'reactor1'; t += 0.05) {
      expect(g.run.phase).not.toBe('play')
      E.advance(g, 0.05)
    }
    expect(g.run.result!.stars).toBe(g.stars.reactor1)
    // Paying for a place pays off on every run: half the hours, there and nowhere else.
    expect(g.run.result!.hours).toBe(E.HOURS[g.stars.reactor1!] / 2)
    expect(E.hoursOf(g, 'reactor2', 1)).toBe(E.HOURS[1])
    E.toggleAgain(g, 'reactor1')
    expect(g.again).toEqual(['reactor1'])
  })
  const ids = (g: E.Game) => E.nextStops(g)
  it('walks the first three stops by itself, every further one costs, and more and more', () => {
    const g = met()
    // Nobody has to choose where there is only one way.
    expect(g.plan).toEqual(['gate', 'reactor1', 'vaultron'])
    expect([E.stepsOf(g), E.stepPrice(g)]).toEqual([3, E.STEPS.price])
    Object.assign(g, { memories: 200, done: { ...everything } })
    // Where the way splits, somebody has to say where to go.
    expect(ids(g)).toEqual(['roofs', 'tunnel'])
    // First the stop, then the place. Only the stop costs something, whatever place it gets.
    expect([E.addStop(g, 'tunnel'), E.buyStep(g), E.stopsLeft(g), g.plan.at(-1)]).toEqual([false, true, 1, 'vaultron'])
    expect(E.buyStep(g)).toBe(false)
    expect([E.addStop(g, 'bar1'), E.addStop(g, 'tunnel'), E.stopsLeft(g)]).toEqual([false, true, 0])
    expect([g.plan.at(-1), g.spent]).toEqual(['tunnel', E.STEPS.price])
    const prices: number[] = []
    for (let k = 0; k < 12; k++) {
      prices.push(E.stepPrice(g))
      expect(E.buyStep(g)).toBe(true)
      if (E.stopsLeft(g)) expect(E.addStop(g, ids(g)[0])).toBe(true)
    }
    // One more for every step, no matter where it leads.
    expect(prices).toEqual(prices.map((_, i) => i + 2))
    expect(g.spent).toBe(prices.reduce((a, b) => a + b, 0) + E.STEPS.price)
  })
  it('lets the player choose the way again at any time, as far as the group can walk', () => {
    const g = met()
    g.done = { ...everything }
    g.steps = 2
    expect(E.setPlan(g, ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1'])).toBe(true)
    // Every place is one stop. Whoever wants to go over the roofs needs two more than through the tunnel.
    const roofs: NodeId[] = ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1']
    expect([E.setPlan(g, roofs), E.trim(g, roofs)]).toEqual([false, roofs.slice(0, 5)])
    g.steps = 4
    expect([E.setPlan(g, roofs), E.setPlan(g, [...roofs, 'forge1'])]).toEqual([true, false])
    expect([E.setPlan(g, ['reactor1']), E.setPlan(g, ['gate', 'vaultron'])]).toEqual([false, false])
    // A shorter way leaves stops over. They cost nothing.
    expect([E.setPlan(g, roofs.slice(0, 3)), E.stopsLeft(g), g.spent]).toEqual([true, 4, 0])
    // Only the first of them has to be chosen, behind it there is only one way.
    expect([E.addStop(g, 'roofs'), g.plan, E.stopsLeft(g)]).toEqual([true, roofs, 0])
    expect(g.spent).toBe(0)
  })
  it('leads the planned way through any place somebody clicks, and keeps the rest of it', () => {
    const roofs: NodeId[] = ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1', 'forge1', 'toll', 'reactor2', 'catwalk', 'bridge', 'cellar']
    const g = Object.assign(met(), { done: { ...everything }, steps: 10, plan: roofs })
    expect(E.stepsOf(g)).toBe(13)
    const way = (id: NodeId, plan = roofs) => E.through(g, plan, id)
    // One more stop in the middle: the last one has no room any more.
    expect(way('tools')).toEqual({ way: [...roofs.slice(0, 10), 'tools', 'catwalk', 'bridge'], stop: 11, lost: ['cellar'] })
    // The other way at a fork. Shorter ones leave room, and nobody fills that behind the end of the old way if there is a choice.
    expect(way('tunnel')).toEqual({ way: ['gate', 'reactor1', 'vaultron', 'tunnel', ...roofs.slice(6)], stop: 4, lost: [] })
    expect(way('queue')!.way).toEqual(roofs.map((id) => (id === 'toll' ? 'queue' : id)))
    expect(way('gap')!.way).toEqual(roofs.map((id) => (id === 'catwalk' ? 'gap' : id)))
    // A second change keeps the first one.
    expect(way('cart', way('tools')!.way)!.way).toEqual([...roofs.slice(0, 8), 'cart', 'toll', 'reactor2', 'tools', 'catwalk'])
    // What had no room for a while comes back as soon as there is some.
    expect(way('tunnel', way('tools')!.way)!.way).toEqual(['gate', 'reactor1', 'vaultron', 'tunnel', ...roofs.slice(6, 10), 'tools', 'catwalk', 'bridge', 'cellar'])
    // Whoever has ended the way earlier gets the old one back behind the new place.
    expect(way('queue', roofs.slice(0, 8))!.way).toEqual(roofs.map((id) => (id === 'toll' ? 'queue' : id)))
    // Too far away: it says which stop that would be. On the way already, a side quest or unknown: nothing to do.
    expect([way('haggle')!.stop, way('bar2')!.stop]).toEqual([14, 16])
    expect([way('toll'), way('cat'), way('dress')]).toEqual([null, null, null])
    delete g.done.tools
    expect(way('tools')).toBeNull()
    // Whatever comes out of it is a way that exists.
    g.done = { ...everything, garden: 1 }
    for (const steps of [1, 5, 10, 19]) for (const plan of [roofs.slice(0, 3 + steps), [] as NodeId[]]) {
      Object.assign(g, { steps, plan: [] })
      for (const id of ALL) {
        const to = E.through(g, plan, id)
        if (to && to.stop <= E.stepsOf(g)) expect([E.setPlan(g, to.way), to.way.includes(id)], `${steps} ${id}`).toEqual([true, true])
      }
    }
  })
  it('walks there by itself, but leaves the task to the player until it knows that, too', () => {
    const g = met()
    g.memories = 50
    // Only what lies on the way can be learned.
    expect([E.lessonPrice(g, 'bar1'), E.lessonPrice(g, 'gate')]).toEqual([null, null])
    E.go(g, 'gate')
    pass(g)
    expect([g.run.to, g.run.phase]).toEqual(['reactor1', 'play'])
    E.solve(g, bestOf(node('reactor1').puzzle!, E.party(g)).answer)
    pass(g)
    expect([g.run.at, g.run.to, g.run.phase]).toEqual(['reactor1', 'vaultron', 'play'])
    const again = met()
    again.memories = 50
    expect([E.learn(again, 'reactor1'), E.learn(again, 'vaultron')]).toEqual([true, true])
    E.go(again, 'gate')
    pass(again)
    expect([again.run.at, again.run.phase]).toEqual(['vaultron', 'choose'])
  })
  it('takes a task over at once if it is learned right in front of it', () => {
    const g = Object.assign(met(), { memories: 50, scene: null })
    const { bills, h } = g.run
    E.go(g, 'gate')
    pass(g)
    expect([g.run.to, g.run.phase]).toEqual(['reactor1', 'play'])
    // Something else does not change that.
    expect(E.learn(g, 'vaultron')).toBe(true)
    expect(g.run.phase).toBe('play')
    expect(E.learn(g, 'reactor1')).toBe(true)
    expect(g.run.phase).toBe('work')
    const { gate, reactor1 } = { gate: node('gate'), reactor1: g.stars.reactor1! }
    pass(g)
    expect(g.run.bills).toBeGreaterThanOrEqual(bills + (gate.bills as number) + E.billsOf('reactor1', reactor1))
    expect([g.run.path.includes('reactor1'), g.run.h < h]).toEqual([true, true])
    // The same for somebody who wanted to do it by hand, and then did not.
    const again = Object.assign(met(), { memories: 50, scene: null })
    E.learn(again, 'reactor1')
    E.toggleAgain(again, 'reactor1')
    E.go(again, 'gate')
    pass(again)
    expect(again.run.phase).toBe('play')
    E.toggleAgain(again, 'reactor1')
    expect(again.run.phase).toBe('work')
  })
  it('leaves memories by how far a run went, so nobody gets any for giving up at the door', () => {
    const runs: [NodeId[], number][] = [
      [['gate'], 0],
      [['gate', 'reactor1', 'vaultron'], 1],
      [['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1'], 2],
      // Every place counts, on the roofs and on a side quest, too.
      [['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1', 'forge1', 'queue'], 3],
      [['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'cat'], 2],
      [['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'cat', 'forge1', 'toll', 'reactor2'], 3],
    ]
    for (const [path, left] of runs) {
      const g = Object.assign(met(), { done: { ...everything }, scene: null })
      Object.assign(g.run, { at: path.at(-1), h: 5, path })
      const before = g.memories
      expect([E.leaves(g), E.giveUp(g)]).toEqual([left, true])
      for (let t = 0; t < 4; t += 0.1) E.advance(g, 0.1)
      expect([g.memories - before, g.last!.kept, g.run.path.length]).toEqual([left, left, 0])
    }
    const first = started()
    first.run.path = ['gate', 'reactor1', 'vaultron']
    expect(E.leaves(first)).toBe(0)
  })
  it('waits at a planned stop as long as something new is within reach', () => {
    const g = met()
    Object.assign(g, { exp: strong, steps: 20, learned: [...ALL], plan: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'toll'] })
    g.done.toll = 1
    delete g.done.queue
    Object.assign(g.run, { at: 'forge1', bills: 110, h: 60, path: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1'] })
    expect([E.surprise(g)?.id, E.coming(g), E.waiting(g)]).toEqual(['queue', null, true])
    g.done.queue = 1
    expect([E.surprise(g), E.coming(g)?.id]).toEqual([null, 'toll'])
  })
  const TO_TOLL: NodeId[] = ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1', 'forge1', 'cart', 'toll', 'reactor2', 'tools', 'catwalk']
  const trained = (over: Partial<E.Game> = {}) => Object.assign(met(), { exp: strong, train: true, steps: 20, scene: null, learned: [...ALL], stars: { reactor1: 2, vaultron: 3, bar1: 2, forge1: 3, reactor2: 3 }, done: Object.fromEntries(ALL.map((id) => [id, 3])) }, over) as E.Game
  it('goes to the places it was told and nowhere else, whatever somebody does by hand once', () => {
    const g = trained()
    expect(E.setPlan(g, TO_TOLL)).toBe(true)
    Object.assign(g.run, { at: 'forge1', bills: 200, items: ['planks'], path: TO_TOLL.slice(0, 8) })
    expect(E.coming(g)!.id).toBe('cart')
    // By hand somewhere else: there nobody walks by themselves, and the plan stays.
    expect(E.go(g, 'queue')).toBe(true)
    for (let t = 0; t < 5; t += 0.1) E.advance(g, 0.1)
    expect([g.run.at, E.coming(g), g.plan]).toEqual(['queue', null, TO_TOLL])
    // Back on the planned way, it does not matter how anybody got there.
    const back = node('queue').to.find((id) => TO_TOLL.includes(id))!
    expect(E.rejoins(g)).toBe(back)
    expect(E.go(g, back)).toBe(true)
    for (let t = 0; t < 20 && g.run.at !== back; t += 0.05) E.advance(g, 0.05)
    expect([E.rejoins(g), E.nextStop(g)]).toEqual([null, TO_TOLL[TO_TOLL.indexOf(back) + 1]])
  })
  it('goes on by itself as soon as the group is on a plan that somebody changed on the way', () => {
    const over: NodeId[] = ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1', 'forge1', 'cart']
    const under: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'cart']
    const g = trained()
    expect(E.setPlan(g, over)).toBe(true)
    Object.assign(g.run, { at: 'loft', path: over.slice(0, 5), h: 90 })
    expect(E.coming(g)!.id).toBe('laundry')
    expect(E.setPlan(g, under)).toBe(true)
    // Up here nobody knows where to go, but the way back to the plan is told.
    expect([E.coming(g), E.rejoins(g)]).toEqual([null, 'bar1'])
    for (const id of ['laundry', 'bar1'] as const) {
      expect(E.go(g, id), id).toBe(true)
      for (let t = 0; t < 20 && g.run.at !== id; t += 0.05) E.advance(g, 0.05)
    }
    // From here on without a single click.
    for (let t = 0; t < 60 && g.run.at !== 'cart'; t += 0.05) E.advance(g, 0.05)
    expect([g.run.at, E.coming(g)]).toEqual(['cart', null])
  })
  it('sets off by itself only after a Meteor, so nobody runs away from somebody who still has memories to spend', () => {
    const g = Object.assign(met(), { memories: 50, scene: null })
    expect(E.learn(g, 'train')).toBe(true)
    E.advance(g, 30)
    expect([g.run.at, g.run.to, E.waiting(g)]).toEqual(['train', null, true])
    E.go(g, 'gate')
    pass(g)
    expect(E.giveUp(g)).toBe(true)
    for (let t = 0; t < 4; t += 0.1) (E.advance(g, 0.1), E.closeScene(g))
    expect([g.runs, g.run.path.length + (g.run.to ? 1 : 0) > 0]).toEqual([2, true])
    // A class reunion is no Meteor.
    const again = Object.assign(met(), { train: true, exp: strong, plan: [], done: { gate: 1 } })
    Object.assign(again.run, { at: 'catwalk', auto: true, h: 90, path: ['gate'] })
    visit(again, 'bridge')
    expect([again.reunions, again.run.at, E.waiting(again)]).toEqual([2, 'train', true])
    // Neither is loading a game from before that rule.
    const { auto, ...run } = g.run
    void auto
    expect(E.deserialize(JSON.stringify({ ...g, run }))!.run.auto).toBe(false)
  })
  it('stops and says what is missing instead of doing something else', () => {
    const at = (over: Partial<E.Run>) => {
      const g = trained()
      E.setPlan(g, TO_TOLL)
      Object.assign(g.run, { at: 'forge1', bills: 200, items: [], path: TO_TOLL.slice(0, 8), ...over })
      E.advance(g, 0.1)
      return [g.run.at, g.run.to, E.lack(g)]
    }
    expect(at({})).toEqual(['forge1', null, { id: 'cart', needs: ['planks'], bills: 0, hours: 0 }])
    expect(at({ items: ['planks'] })).toEqual(['forge1', 'cart', null])
    expect(at({ at: 'cart', items: ['cart'], path: TO_TOLL.slice(0, 9), bills: 80 })).toEqual(['cart', null, { id: 'toll', needs: undefined, bills: node('toll').cost! - 80, hours: 0 }])
  })
  it('foretells exactly what a planned run brings', () => {
    const plans: NodeId[][] = [TO_TOLL, TO_TOLL.filter((id) => id !== 'cart').map((id) => (id === 'catwalk' ? 'gap' : id)), ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'dishes', 'forge1', 'queue', 'reactor2', 'tools', 'gap'], ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'toll']]
    for (const plan of plans) {
      const g = trained()
      expect(E.setPlan(g, plan)).toBe(true)
      const kept = E.serialize(g)
      const steps = E.forecast(g)
      expect(E.serialize(g)).toBe(kept)
      Object.assign(g.run, { bills: 0, h: E.dayOf(g), auto: true })
      const seen: [string, number, number][] = []
      for (let i = 0; i < 900 && g.run.path.length < plan.length && !E.lack(g) && g.run.phase !== 'fall'; i++) {
        const n = g.run.path.length
        E.advance(g, 0.1)
        E.closeScene(g)
        if (g.run.path.length > n) seen.push([g.run.at, Math.round(g.run.h * 1e6), g.run.bills])
      }
      expect(seen).toEqual(steps.filter((s) => !s.lack).map((s) => [s.id, Math.round(s.h * 1e6), s.purse]))
      const end = steps.at(-1)!
      expect(E.lack(g)).toEqual(end.lack)
    }
    // No planks for the catwalk without the roofs, and that is known before anybody sets off.
    const g = trained({ plan: plans[2] })
    expect(E.forecast(g).at(-1)!.lack).toMatchObject({ id: 'gap', needs: ['planks'] })
  })
  it('waters one bed as planned, then asks again, because the next one takes much longer', () => {
    const plan: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge', 'cellar', 'garden', 'haggle']
    const g = trained({ stars: Object.fromEntries(PUZZLES.map((id) => [id, 3])) })
    g.done.garden = 1
    g.skills = { errands: 3 }
    expect(E.setPlan(g, plan)).toBe(true)
    E.go(g, 'gate')
    for (let t = 0; t < 60 && g.run.at !== 'haggle'; t += 0.1) (E.advance(g, 0.1), E.closeScene(g))
    expect([g.run.at, g.done.garden]).toEqual(['haggle', 2])
    E.giveUp(g)
    for (let t = 0; t < 3; t += 0.1) E.advance(g, 0.1)
    expect(g.plan).not.toContain('garden')
    expect(g.plan.slice(0, 12)).toEqual(plan.filter((id) => id !== 'garden'))
    // By hand it is no reason to leave the plan, like any other side quest.
    Object.assign(g, { scene: null })
    Object.assign(g.run, { at: 'cellar', phase: 'choose', path: plan.slice(0, 11), h: 90, to: null })
    expect(E.go(g, 'garden')).toBe(true)
    for (let t = 0; t < 60 && g.run.at !== 'haggle' && g.run.phase !== 'fall'; t += 0.1) E.advance(g, 0.1)
    expect(g.run.at).toBe('haggle')
  })
  it('teaches everybody what helps on the ways, for good and only on those ways', () => {
    const g = met()
    Object.assign(g, { memories: 200, spent: 0 })
    const ways = ALL.filter((id) => node(id).skill)
    expect(ways.length).toBe(ALL.filter((id) => !node(id).puzzle && !node(id).flat && id !== 'train').length)
    const before = Object.fromEntries(ways.map((id) => [id, E.hoursOf(g, id)]))
    const promised = E.skillHelps(g, 'terrain')
    expect(E.learn(g, 'terrain')).toBe(true)
    for (const id of ways) expect(E.hoursOf(g, id) / before[id]).toBeCloseTo(node(id).skill === 'terrain' ? E.TUNE.skill : 1, 6)
    expect(E.skillHelps(g, 'terrain').now).toBeCloseTo(promised.then, 6)
    expect([E.learn(g, 'terrain'), E.learn(g, 'terrain'), E.learn(g, 'terrain')]).toEqual([true, true, false])
    // Nobody can teach what nobody knows.
    expect(E.lessonPrice({ ...g, crew: ['claude'] }, 'guards')).toBeNull()
    expect(E.lessonPrice(started(), 'guards')).toBeNull()
  })
  it('says how often something can be learned, and keeps it in sight when there is no more to learn', () => {
    const g = Object.assign(met(), { memories: 200, crew: ['claude', 'barrel', 'tofa', 'airis', 'herring'] })
    expect([E.progress(g, 'practice'), E.progress(g, 'train'), E.mastered(g)]).toEqual([{ have: 0, of: 3 }, null, []])
    for (const what of ['terrain', 'practice'] as const) {
      for (let k = 1; k <= 3; k++) {
        expect(E.learn(g, what)).toBe(true)
        expect(E.progress(g, what)).toEqual({ have: k, of: 3 })
      }
      expect([E.learn(g, what), E.lessons(g).includes(what), E.mastered(g).includes(what)]).toEqual([false, false, true])
    }
  })
  it('sells nothing before anybody remembers', () => {
    const g = started({ memories: 50, done: everything })
    expect(E.lessons(g)).toEqual([])
    expect(['gate', 'train', 'guards', 'practice'].every((w) => !E.learn(g, w as E.Lesson))).toBe(true)
  })
})

/** Somebody who has been out of the city and stands at the train again. */
const winner = (change: Partial<E.Game> = {}): E.Game => {
  const g = started({ ...E.atReunion(), scene: null, done: { ...everything, garden: 2, cat: 1, dress: 1 }, seen: [...ALL], crew: ['claude', 'barrel', 'tofa', 'airis', 'herring'], stars: Object.fromEntries(PUZZLES.map((id) => [id, 3])), learned: [...PUZZLES], suit: true, ended: true, beaten: [2, 3, 4], exp: strong, steps: 9, best: 100, ...change })
  g.run = { ...g.run, h: E.dayOf(g), items: [...g.finds] }
  return g
}
/** One step in front of Blandzilla, after so many hours. */
function win(g: E.Game, used: number, h = 50): void {
  Object.assign(g.run, { at: 'cleaners', to: null, phase: 'choose', used, h, path: ['gate', 'reactor1', 'cleaners'] })
  expect(E.go(g, 'roof')).toBe(true)
  for (let t = 0; t < 10 && !g.scene && g.run.at !== 'roof'; t += 0.05) E.advance(g, 0.05)
}

describe('milestones', () => {
  it('ask for quicker runs, ten times, and not for the first one', () => {
    expect([null, 114, 60.1, 60, 55.1, 55, 15.1, 15, 3].map(E.milesFor)).toEqual([0, 0, 0, 1, 1, 2, 9, 10, 10])
    expect([E.mileAt(1), E.mileAt(E.MILES.count)]).toEqual([60, 15])
  })
  it('count the hours somebody needed, whatever moved the Meteor', () => {
    const used = (garden: number, ...way: NodeId[]) => {
      const g = started({ done: { ...everything, garden }, exp: strong })
      Object.assign(g.run, { h: E.dayOf(g), bills: 999 })
      const sum = way.reduce((n, id) => n + E.hoursOf(g, id), 0)
      for (const id of way) Object.assign(g.run, E.behind(g, id, 0))
      expect(g.run.used).toBeCloseTo(sum, 6)
      return { used: g.run.used, h: g.run.h }
    }
    const [none, five] = [used(0, 'gate', 'tunnel'), used(5, 'gate', 'tunnel')]
    expect([five.used - none.used, five.h - none.h]).toEqual([0, 25])
    // Whoever eats has more time left, and no better time for that.
    const [before, after] = [used(0, 'lab'), used(0, 'lab', 'canteen')]
    expect(after.h).toBeGreaterThan(before.h)
    expect(after.used).toBeGreaterThan(before.used)
  })
  it('make all ways a little shorter, and nothing else', () => {
    const at = (best: number | null, id: NodeId) => E.hoursOf(winner({ best }), id, 3)
    expect(at(60, 'tunnel') / at(null, 'tunnel')).toBeCloseTo(0.98, 6)
    expect(at(15, 'tunnel') / at(null, 'tunnel')).toBeCloseTo(0.8, 6)
    expect([at(15, 'reactor1'), at(15, 'toll')]).toEqual([at(null, 'reactor1'), at(null, 'toll')])
  })
  it('remember the quickest run only, and say when something is reached', () => {
    const g = winner({ best: 58 })
    win(g, 70)
    expect([g.best, g.scene, g.run.out! > 70]).toEqual([58, null, true])
    const h = winner({ best: 58 })
    win(h, 48)
    expect([Math.ceil(h.best!), h.scene, E.miles(h)]).toEqual([49, 'miles', 3])
    E.closeScene(h)
    E.advance(h, 10)
    expect([h.last?.out, h.run.used, h.run.out]).toEqual([h.best, 0, undefined])
  })
})

describe('a challenge', () => {
  const off = (id: TrialId, main = winner(), crew?: E.Game['crew']) => ({ main, g: E.startTrial(main, id, crew)! })
  it('is only there for whoever got out of the city, and only one at a time', () => {
    expect([E.startTrial(winner({ ended: false }), 'broke'), E.startTrial(off('broke').g, 'few'), E.startTrial(winner({ scene: 'miles' }), 'broke')]).toEqual([null, null, null])
    for (const crew of [undefined, ['claude'], ['claude', 'barrel', 'tofa', 'airis']] as (E.Game['crew'] | undefined)[]) expect(E.startTrial(winner(), 'three', crew)).toBeNull()
  })
  it('opens with the next chapter, one after the other, and stays open once it is won', () => {
    const open = (change: Partial<E.Game>) => CITY_TRIALS.filter((id) => E.isOpen(winner(change), id))
    expect([open({ beaten: [] }), open({ beaten: [2] }), open({ beaten: [2, 3] }), open({ beaten: [2, 3, 4] })]).toEqual([[], ['broke'], ['broke', 'few'], ['broke', 'few', 'three']])
    expect([open({ beaten: [], trials: { three: 5 } }), open({ ended: false })]).toEqual([['three'], []])
    expect(CITY_TRIALS.map(opensAfter)).toEqual([2, 3, 4])
    expect([E.startTrial(winner({ beaten: [] }), 'broke'), E.startTrial(winner(), 'walk')]).toEqual([null, null])
  })
  it('starts at level 0 with everything that makes the group quicker, and leaves the city as it was, whatever happens', () => {
    const main = winner({ skills: { terrain: 2 }, train: true })
    Object.assign(main.run, { at: 'bar1', h: 63, bills: 40, path: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1'] })
    const before = E.serialize(main)
    const { g } = off('broke', main)
    expect([E.level(g).n, g.runs, g.run.at, g.run.bills, g.skills, g.learned, g.stars, g.suit]).toEqual([0, 0, 'train', 0, { terrain: 2 }, [], {}, true])
    visit(g, 'gate')
    E.giveUp(g)
    E.advance(g, 5)
    expect(g.runs).toBe(1)
    expect(E.serialize(main)).toBe(before)
    expect(E.serialize(E.leaveTrial(g))).toBe(before)
  })
  it('can be saved and loaded in the middle', () => {
    const { g } = off('few')
    visit(g, 'gate')
    expect(E.deserialize(E.serialize(g))).toEqual(g)
  })
  it('puts what it brings into the bag, on every run and for good', () => {
    for (const id of CITY_TRIALS) {
      const { main, g } = off(id, winner(), id === 'three' ? ['claude', 'tofa', 'herring'] : undefined)
      g.runs = 2
      Object.assign(g, { learned: ['roof'], stars: { roof: 1 } })
      win(g, 90)
      expect([g.scene, g.trial!.won, g.best]).toEqual(['won', 3, main.best])
      const back = E.leaveTrial(g)
      expect([back.trials, back.finds, back.run.items, back.memories]).toEqual([{ [id]: 3 }, [TRIALS[id].gives], [TRIALS[id].gives], main.memories])
      E.go(back, 'gate')
      E.advance(back, 5)
      E.giveUp(back)
      E.advance(back, 5)
      expect(back.run.items).toEqual([TRIALS[id].gives])
      // Done again with more runs changes nothing.
      const again = E.startTrial(back, id, id === 'three' ? ['claude', 'tofa', 'herring'] : undefined)!
      again.trial!.won = 9
      expect(E.leaveTrial(again)).toMatchObject({ trials: { [id]: 3 }, finds: [TRIALS[id].gives] })
    }
  })
  it('without Bills closes the toll gate and every shop, also for the plan', () => {
    const { g } = off('broke', winner({ plan: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'toll', 'reactor2'] }))
    const way: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1']
    expect([E.setPlan(g, [...way, 'toll']), E.setPlan(g, way)]).toEqual([false, true])
    Object.assign(g.run, { at: 'forge1', bills: 999 })
    expect(E.options(g).map((o) => [o.id, o.ok, !!o.closed])).toEqual([['toll', false, true], ['queue', true, false], ['cart', false, false]])
    for (const id of ALL.filter((q) => node(q).cost)) expect(E.isClosed(g, id), id).toBe(true)
    expect(E.nextStops(g, g.plan)).toEqual(['queue', 'cart'])
  })
  it('begins without a plan, so that nobody walks the old way without thinking, and keeps a new one', () => {
    const main = winner({ train: true, plan: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1'] })
    const { g } = off('few', main)
    const run = () => {
      E.giveUp(g)
      for (let t = 0; t < 4 && g.run.phase === 'fall'; t += 0.1) E.advance(g, 0.1)
      E.closeScene(g)
    }
    for (let k = 0; k < 2; k++) {
      expect([g.plan, E.coming(g)]).toEqual([[], null])
      visit(g, 'gate')
      E.advance(g, 20)
      expect([g.run.at, g.run.phase]).toEqual(['gate', 'choose'])
      run()
    }
    // Whoever makes a plan in here, before the first run or later, gets it filled up and walked as usual. It still takes a click to begin.
    expect([E.addStop(g, 'gate'), g.plan]).toEqual([true, ['gate', 'reactor1', 'vaultron']])
    E.go(g, 'gate')
    pass(g)
    expect([g.run.to, g.run.phase]).toEqual(['reactor1', 'play'])
    run()
    // Off again without a click.
    E.advance(g, 0.1)
    expect([g.run.to, g.run.byHand]).toEqual(['gate', false])
    expect(E.leaveTrial(g).plan).toEqual(main.plan)
  })
  it('against the clock ends when the last Meteor falls', () => {
    const { main, g } = off('few')
    for (let k = 0; k < TRIALS.few.limit!; k++) {
      expect(g.scene).toBeNull()
      if (g.run.at === 'train' && !g.run.to) E.go(g, 'gate')
      E.advance(g, 0.7)
      while (!E.giveUp(g)) E.advance(g, 0.2)
      E.advance(g, E.SEC.fall)
      if (g.scene === 'meteor') E.closeScene(g)
    }
    expect([g.scene, g.runs, E.leaveTrial(g).finds]).toEqual(['lost', 4, main.finds])
  })
  it('makes every task new, but only once', () => {
    for (const id of ['broke', 'few'] as const) {
      const { g } = off(id)
      visit(g, 'gate')
      E.go(g, 'reactor1')
      pass(g)
      expect([g.run.phase, E.likely(g, 'reactor1')]).toEqual(['play', 0])
      E.solve(g, bestOf(node('reactor1').puzzle!, E.party(g)).answer)
      pass(g)
      expect([g.stars.reactor1, E.runsItself(g, 'reactor1')]).toEqual([3, true])
      // Whoever could do better does it by hand once more.
      E.toggleAgain(g, 'reactor1')
      expect(E.runsItself(g, 'reactor1')).toBe(false)
    }
  })
  it('hands a task over if what somebody knows comes too late, but a better answer does not', () => {
    // In a challenge and in the city, walking there by click or as planned.
    for (const trial of [true, false]) for (const planned of [true, false]) {
      const g = trial ? off('few').g : Object.assign(met(), { scene: null, crew: [...FULL.crew] })
      Object.assign(g, { learned: ['reactor1'], stars: { reactor1: 1 }, plan: planned ? ['gate', 'reactor1'] : [] })
      expect(E.go(g, 'gate')).toBe(true)
      for (let t = 0; t < 20 && g.run.at !== 'gate'; t += 0.05) E.advance(g, 0.05)
      const at = (h: number) => {
        const q = structuredClone(g)
        q.run.h = h
        if (!planned) expect(E.go(q, 'reactor1')).toBe(true)
        for (let t = 0; t < 20 && q.run.phase !== 'play' && !q.run.result?.stars; t += 0.05) E.advance(q, 0.05)
        return q
      }
      const known = E.hoursOf(g, 'reactor1', 1)
      // Quick enough, if only just: it runs itself and nobody has to do anything.
      const fine = at(known)
      expect([fine.run.phase, fine.run.result!.stars]).toEqual(['work', 1])
      // Too late, but not with more stars: nobody loses the run to an old answer.
      const late = at(known - 0.5)
      expect([late.run.phase, E.tooSlow(late, 'reactor1')]).toEqual(['play', true])
      expect(E.solve(late, bestOf(node('reactor1').puzzle!, E.party(late)).answer)).toBe(3)
      pass(late)
      expect([late.run.at, late.stars.reactor1, E.runsItself(late, 'reactor1')]).toEqual(['reactor1', 3, true])
    }
  })
  it('says what is missing if not even the best answer is quick enough', () => {
    const { g } = off('few')
    Object.assign(g, { learned: ['reactor1'], stars: { reactor1: 1 } })
    visit(g, 'gate')
    g.run.h = E.hoursOf(g, 'reactor1', 3) - 0.1
    expect([E.tooSlow(g, 'reactor1'), E.go(g, 'reactor1'), E.options(g).find((o) => o.id === 'reactor1')!.ok]).toEqual([false, false, false])
  })
  it('with three heroes gives every task another answer', () => {
    // At least one task that everybody together does perfectly is out of reach now, and nobody gets the stars of the others.
    const three: Party = { ...FULL, crew: ['claude', 'barrel', 'herring'], opener: false }
    expect(PUZZLES.some((id) => rate(node(id).puzzle!, three, bestOf(node(id).puzzle!, three).answer) < 3)).toBe(true)
    const { g } = off('three', winner({ plan: [] }), ['herring', 'claude', 'barrel'])
    expect([g.crew, g.learned, g.stars]).toEqual([['claude', 'barrel', 'herring'], [], {}])
    visit(g, 'gate')
    visit(g, 'reactor1')
    expect([g.learned, g.stars.reactor1]).toEqual([['reactor1'], E.possible(g, 'reactor1')])
    // Nobody else turns up on the way.
    Object.assign(g.run, { at: 'tunnel', h: 90 })
    visit(g, 'bar1')
    expect(g.crew).toHaveLength(3)
  })
  it('leaves no memories and has no side quests', () => {
    const { g } = off('few', winner({ done: { ...everything, dress: 0, cat: 0, garden: 1 }, suit: false }))
    expect([E.free(g), E.leaves(g), E.lessons(g), E.canBuyStep(g)]).toEqual([0, 0, [], false])
    expect((['cat', 'dress', 'garden'] as const).map((id) => E.isOver(g, id))).toEqual([true, true, true])
  })
})

describe('saving', () => {
  it('brings everything back and refuses nonsense', () => {
    const g = runBot({ limit: 1000 }).g
    expect(E.deserialize(E.serialize(g))).toEqual(g)
    // A game from before the group had one level keeps what was paid for.
    const { exp, practice, ...rest } = E.newGame()
    void [exp, practice]
    const old = E.deserialize(JSON.stringify({ ...rest, bills: 5, levels: { claude: 1, barrel: 2 }, done: { gate: 1, reactor1: 1, vaultron: 1 }, run: { ...rest.run, at: 'vaultron', path: ['gate', 'reactor1', 'vaultron'] } }))!
    expect(old.exp).toBeCloseTo(5 + 12 + 12 + 12 * 1.45, 5)
    expect([old.run.at, old.seen.includes('roofs')]).toEqual(['train', true])
    // What somebody already stood in front of costs what it did before new ways took longer.
    const { scouted, skills, ...before } = started({ done: { gate: 1, reactor1: 1, vaultron: 1 } })
    void [scouted, skills]
    const kept = E.deserialize(JSON.stringify(before))!
    expect([E.strange(kept, 'tunnel'), kept.skills]).toEqual([0, {}])
    expect(E.strange(kept, 'queue')).toBeGreaterThan(0)
    // Whoever learned places in any order gets those memories back, but not what makes the runs quicker.
    const mixed = E.deserialize(JSON.stringify({ ...met(), steps: undefined, route: 2, learned: ['bar1'], plan: ['gate'], jar: 1, practice: 1, train: true, spent: 23 }))!
    expect([mixed.learned, mixed.plan, mixed.spent, mixed.train]).toEqual([[], ['gate', 'reactor1', 'vaultron'], E.PRACTICE_PRICE[0], false])
    expect('route' in mixed).toBe(false)
    // Pocket money is gone, and what it cost is back. Once, and in the game behind a challenge, too.
    const rich = { ...met(), memories: 40, spent: 24, jar: 3, practice: 1 }
    const back = E.deserialize(JSON.stringify({ ...rich, aside: { ...rich, spent: 15, jar: 2 } }))!
    expect([back.spent, E.free(back), back.practice, 'jar' in back, back.aside!.spent]).toEqual([5, 35, 1, false, 5])
    expect(E.deserialize(E.serialize(back))!.spent).toBe(5)
    // Before the map changed, the forge could be left out and a sword was carried along.
    const older = JSON.parse(E.serialize(Object.assign(met(), { steps: 4, done: { ...everything } })))
    Object.assign(older, { habits: { toll: { pay: true } }, plan: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'toll', 'reactor2'] })
    older.run.sword = 3
    const moved = E.deserialize(JSON.stringify(older))!
    expect(moved.plan).toEqual(['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1'])
    expect(['sword' in moved.run, 'habits' in moved, E.stopsLeft(moved)]).toEqual([false, false, 2])
    // A save from the days of day and night, in the middle of a place that is gone.
    const night = JSON.parse(E.serialize(Object.assign(met(), { done: { ...everything, yard: 2, mail: 1 }, exp: 500, steps: 4 })))
    Object.assign(night, { seen: [...night.seen, 'yard'], scene: 'night', plan: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'yard'] })
    Object.assign(night.run, { at: 'yard', bought: [], pay: false, path: ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'yard'] })
    const day = E.deserialize(JSON.stringify(night))!
    expect([day.run.at, day.scene, day.exp, day.reunions, day.plan.at(-1)]).toEqual(['train', null, 500, 1, 'forge1'])
    expect([...day.seen, ...Object.keys(day.done)].every((id) => ALL.includes(id as NodeId))).toBe(true)
    // The sailor from the harbour is gone, the harbour now leads straight to the boat.
    const bar: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge', 'cellar', 'haggle', 'forge2', 'bar2', 'harbour']
    const crossing = JSON.parse(E.serialize(Object.assign(met(), { steps: 20, done: { ...everything }, plan: [...bar, 'canal', 'boat'] })))
    Object.assign(crossing.run, { at: 'canal', items: ['sailor'], path: [...bar, 'canal'] })
    const ashore = E.deserialize(JSON.stringify(crossing))!
    expect([ashore.run.at, ashore.run.items, ashore.plan.slice(0, bar.length)]).toEqual(['train', [], bar])
    // Nobody counted the hours before. They follow from what is left.
    const { used, ...uncounted } = Object.assign(met().run, { h: 40 })
    void used
    expect(E.deserialize(JSON.stringify({ ...met(), done: { gate: 1, garden: 2 }, run: uncounted }))!.run.used).toBe(70)
    // When the roofs were a single stop, a plan could be longer than what was paid for.
    const roofs: NodeId[] = ['gate', 'reactor1', 'vaultron', 'roofs', 'loft', 'laundry', 'bar1', 'forge1']
    expect(E.deserialize(E.serialize(Object.assign(met(), { steps: 3, done: { ...everything }, plan: roofs })))!.plan).toEqual(roofs.slice(0, 6))
    // Whoever was out of the city before there were floors above the lab finds them now. The plan ends below them.
    const { stairs, express, board, cleaners, ...below } = everything
    void [stairs, express, board, cleaners]
    const way: NodeId[] = ['gate', 'reactor1', 'vaultron', 'tunnel', 'bar1', 'forge1', 'queue', 'reactor2', 'catwalk', 'bridge', 'cellar', 'haggle', 'forge2', 'bar2', 'jam', 'plaza', 'reception', 'lab']
    const out = E.deserialize(E.serialize(Object.assign(met(), { ended: true, steps: 20, done: below, plan: [...way, 'reactor3', 'roof'] })))!
    expect([out.plan, out.ended, E.milestone(out)]).toEqual([[...way, 'canteen'], true, null])
    expect((['stairs', 'express', 'board', 'cleaners'] as const).every((id) => out.seen.includes(id))).toBe(true)
    for (const bad of [null, '', '{', '{}', '[]']) expect(E.deserialize(bad)).toBeNull()
  })
})

describe('the pace', () => {
  const quick = runBot({ limit: 9000 })
  const clumsy = runBot({ limit: 9000, slow: 1.5, sloppy: true })
  it('reaches the reunion after about ten runs and the end after about thirty', () => {
    expect(quick.reunion! / 60).toBeGreaterThan(10)
    expect(quick.reunion! / 60).toBeLessThan(20)
    expect(quick.end! / 60).toBeGreaterThan(25)
    expect(quick.end! / 60).toBeLessThan(45)
    expect(quick.runs.length).toBeLessThan(42)
  })
  it('lets nobody get stuck who is slow and misses things', () => {
    expect(clumsy.end).not.toBeNull()
    expect(clumsy.end! / 60).toBeLessThan(75)
  })
  it('does not end on the run that finds the lab', () => {
    for (const l of [quick, clumsy]) {
      const [bridge, lab, coffee, roof] = (['bridge', 'lab', 'reactor3', 'roof'] as const).map((id) => l.trips.findIndex((t) => t.path.includes(id)))
      expect(coffee - lab).toBeGreaterThan(0)
      expect(roof - lab).toBeGreaterThan(3)
      // And there is something new on nearly every one of them.
      expect(l.trips.slice(lab, roof).filter((t) => !t.news).length).toBeLessThan(3)
      expect(l.hand.reactor3).toBeGreaterThan(2)
      // Counted in runs, so that it does not matter how long somebody cheers.
      expect(roof - bridge).toBeGreaterThan(14)
    }
  })
  it('makes the first way out a close one', () => {
    for (const { g, trips } of [quick, clumsy]) {
      const spare = E.dayOf(g) + (g.last!.path.includes('canteen') ? E.SANDWICH : 0) - g.best!
      // Whoever stood right below the roof on the run before knows the longest way by now, and that takes half as long.
      const knew = ['board', 'cleaners'].includes(trips.at(-2)!.path.at(-1)!)
      expect(spare).toBeGreaterThan(0)
      expect(spare).toBeLessThan(knew ? 60 : 20)
      expect([E.miles(g), g.last!.out]).toEqual([0, g.best])
    }
  })
  it('reaches some milestones soon after that, and leaves others for later', () => {
    const g = E.deserialize(E.serialize(clumsy.g))!
    const at: number[] = []
    runBot({ limit: 1800, stopAtEnd: false, wants: 'roof', aim: true, slow: 1.5, sloppy: true, start: g, until: (x) => { while (at.length < E.miles(x)) at.push(x.clock - clumsy.end!); return false } })
    expect(at[0] / 60).toBeLessThan(15)
    expect(at.length).toBeGreaterThan(3)
    expect(at.length).toBeLessThan(E.MILES.count)
  })
  it('can win every challenge on the sixth run at the latest', () => {
    for (const id of CITY_TRIALS) {
      const main = E.deserialize(E.serialize(quick.g))!
      E.closeScene(main)
      main.beaten = [2, 3, 4]
      const g = E.startTrial(main, id, id === 'three' ? ['claude', 'barrel', 'herring'] : undefined)!
      runBot({ limit: Infinity, stopAtEnd: false, wants: 'roof', start: g, until: (x) => !!x.trial!.won || x.scene === 'lost' || x.runs > 5 })
      expect(g.trial!.won, id).toBeGreaterThan(1)
    }
  })
  it('can be started at the class reunion, as it would have been', () => {
    const g = E.atReunion()
    expect(Math.abs(g.memories - runBot({ limit: quick.reunion! + 1 }).g.memories)).toBeLessThan(3)
    expect([g.plan, E.stopsLeft(g), E.level(g).n, g.spent]).toEqual([['gate', 'reactor1', 'vaultron'], 0, 0, 0])
    expect(E.milestone(g)).toEqual({ stop: E.STOPS.roof, best: E.STOPS.bridge })
    expect(g.seen.filter((id) => !g.done[id] && id !== 'train')).toEqual(['cellar'])
    expect(E.deserialize(E.serialize(g))).toEqual(g)
  })
  it('asks for the early puzzles about ten times by hand', () => {
    for (const id of ['reactor1', 'vaultron', 'bar1', 'reactor2', 'bridge'] as const) {
      expect(quick.hand[id], id).toBeGreaterThanOrEqual(6)
      expect(quick.hand[id], id).toBeLessThanOrEqual(15)
    }
  })
  it('leaves something to decide in every part of the city, and nothing that nobody ever wants', () => {
    const forks: [NodeId, NodeId[]][] = [['vaultron', ['roofs', 'tunnel']], ['forge1', ['toll', 'queue']], ['reactor2', ['gap', 'catwalk']], ['bar2', ['jam', 'site', 'canal']], ['bar2', ['harbour', 'smokers']], ['plaza', ['reception', 'lift', 'window']], ['lab', ['stairs', 'express']], ['reactor3', ['board', 'cleaners']]]
    // The board pays well: that is for those who have been on the roof before.
    const on = runBot({ limit: 3600, stopAtEnd: false })
    const trips = [...on.trips, ...clumsy.trips]
    for (const [from, ways] of forks) expect(new Set(trips.filter((t) => t.path.includes(from)).map((t) => ways.find((id) => t.path.includes(id)))).size, ways[0]).toBeGreaterThan(1)
    // What can be left out is taken sometimes and left out sometimes.
    for (const [from, id] of [['bar1', 'dishes'], ['forge1', 'cart'], ['reactor2', 'tools'], ['cellar', 'garden']] as const) {
      const there = trips.filter((t) => t.path.includes(from))
      const taken = there.filter((t) => t.path.includes(id)).length
      expect([taken > 1, taken < there.length - 1], id).toEqual([true, true])
    }
    // The suit is a goal for later, see below.
    for (const id of ALL) if (id !== 'train' && id !== 'dress') expect((on.g.done[id] ?? 0) + (clumsy.g.done[id] ?? 0), id).toBeGreaterThan(0)
  })
  it('leaves some runs between two beds of flowers, even for somebody who wants nothing else', () => {
    for (const how of [{}, { slow: 1.5, sloppy: true }]) {
      const l = runBot({ limit: 4200, stopAtEnd: false, wants: 'garden', ...how })
      const first = l.trips.findIndex((t) => t.path.includes('cellar'))
      const beds = l.trips.flatMap((t, i) => (t.path.includes('garden') ? [i] : []))
      // Close, but not on the first visit. Then never on two runs in a row, and most of them a good way apart.
      expect(beds[0] - first).toBeGreaterThan(0)
      expect(beds[0] - first).toBeLessThan(4)
      expect(beds.length).toBeGreaterThan(2)
      for (const [i, run] of beds.slice(1, 3).entries()) expect(run - beds[i]).toBeGreaterThan(1)
    }
  })
  it('opens the short way across the canal late, so that the long ones have their time', () => {
    for (const how of [{}, { slow: 1.5, sloppy: true }]) {
      const l = runBot({ limit: 5400, stopAtEnd: false, wants: 'dress', ...how })
      const there = l.trips.filter((t) => t.path.includes('bar2'))
      const visit = there.findIndex((t) => t.path.includes('dress')) + 1
      expect(visit).toBeGreaterThan(3)
      expect(visit).toBeLessThan(10)
      expect(there.slice(0, visit - 1).some((t) => ['harbour', 'smokers', 'jam', 'site'].some((id) => t.path.includes(id as NodeId)))).toBe(true)
    }
    // And then it is worth it: less than a third of the time to the tower.
    const g = started({ done: everything })
    const takes = (...way: NodeId[]) => way.reduce((n, id) => n + E.hoursOf(g, id), 0)
    expect(takes('canal', 'boat') * 3).toBeLessThan(Math.min(takes('harbour', 'boat'), takes('jam'), takes('site')))
    // Rush hour and the building site take the same time: Bills or planks.
    expect([node('site').hours, node('site').gives]).toEqual([node('jam').hours, 'planks'])
    expect(node('jam').bills).toBeGreaterThan(node('site').bills as number)
  })
  it('gets everybody and everything together', () => {
    expect(quick.g.crew).toHaveLength(CHAPTERS[1].crew.length + CHAPTERS[1].all.filter((id) => node(id).joins).length)
    expect(quick.g.marbles).toHaveLength(6)
  })
})
