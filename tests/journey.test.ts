import { describe, expect, it } from 'vitest'
import { BREEDS, HEROES, ITEMS, PLACES, RING, STATIONS, item, type StationId } from '../src/journey/content'
import { runBot } from '../src/journey/bot'
import * as E from '../src/journey/engine'
import * as D from '../src/journey/duel'
import { GUIDE } from '../src/journey/guide'
import saves from '../src/journey/saves.json'
import { bestForge, bestFort, childOf, forgeSteps, forgeValue, fortHits, makePuzzle, opens, raidLoot, riddles, rng, starsOf, type FortPuzzle, type RaidPuzzle } from '../src/journey/puzzles'

const SEEDS = [1, 2, 3, 4]

/** A game that is past the story of the first loop. */
function started(seed = 1): E.Game {
  const g = E.newGame(seed)
  E.closeScene(g)
  return g
}
/** Plays on, taking the first way that fits and the right attack, until `stop` or the time is up. */
function travel(g: E.Game, seconds: number, stop: () => boolean = () => false): E.GameEvent[] {
  const seen: E.GameEvent[] = []
  for (let t = 0; t < seconds && !stop(); t += 0.05) {
    if (g.scene && g.scene !== 'reunion') E.closeScene(g)
    if (g.run.phase === 'choose') {
      const step = E.currentStep(g)!
      if (step.type === 'boss') E.attack(g, PLACES[step.place].boss.right, (e) => seen.push(e))
      else E.choose(g, step.ways.findIndex((_, w) => E.offer(g, w).ok))
    }
    E.advance(g, 0.05, (e) => seen.push(e))
  }
  return seen
}
/** Strong enough to reach the end of Disc 1 in one go. */
function strong(seed = 1): E.Game {
  const g = started(seed)
  g.dejavu = 340
  return g
}

describe('the road', () => {
  it('is the same for the same seed and asks something different at every step', () => {
    expect(E.worldOf(3)).toEqual(E.worldOf(3))
    expect(E.worldOf(3)).not.toEqual(E.worldOf(4))
    for (const seed of SEEDS) {
      const world = E.worldOf(seed)
      expect(world).toHaveLength(39)
      for (const s of world.filter((q) => q.type === 'fork')) {
        expect(s.ways.length).toBeGreaterThanOrEqual(2)
        expect(new Set(s.ways.map((w) => w.kind)).size).toBe(s.ways.length)
        const gifts = s.ways.map((w) => w.gives).filter(Boolean)
        expect(new Set(gifts).size).toBe(gifts.length)
      }
    }
  })

  it('brings the first crates for a station before the obstacle that needs it', () => {
    for (const seed of SEEDS) for (const tempo of ['fast', 'real'] as const) {
      const world = E.worldOf(seed, tempo)
      const had = new Set<StationId>()
      for (const step of world) {
        for (const w of step.ways) if (w.gives) had.add(w.gives)
        const need = E.stationFor(step.ways[0].kind)
        if (step.type === 'leg' && STATIONS[need].opens <= step.i) expect(had, `${seed}/${step.i}`).toContain(need)
      }
    }
  })

  it('has crates for every station', () => {
    for (const seed of SEEDS) for (const s of RING) expect(E.worldOf(seed).filter((q) => q.ways.some((w) => w.gives === s)).length).toBeGreaterThanOrEqual(3)
  })

  it('feeds every station all the way, not the first ones only with small deliveries', () => {
    for (const seed of SEEDS) for (const places of [9, 11, 13]) {
      const got = RING.map((s) => E.worldOf(seed).slice(0, places * 3).flatMap((q) => q.ways).filter((w) => w.gives === s).reduce((n, w) => n + w.amount, 0))
      expect(Math.min(...got) / Math.max(...got), `${seed}/${places}`).toBeGreaterThan(0.2)
    }
  })

  it('starts with a real choice: a road with crates for the Reactor, or an empty shortcut', () => {
    for (const seed of SEEDS) {
      const [road, short] = E.worldOf(seed)[0].ways
      expect(road).toMatchObject({ route: 'road', gives: 'raid' })
      expect(short).toMatchObject({ route: 'short', gives: null })
    }
  })

  it('has routes that differ behind the fork, too, and one place for everything there is to find', () => {
    for (const seed of SEEDS) {
      const world = E.worldOf(seed)
      const found = world.flatMap((s) => s.ways.map((w) => w.find)).filter(Boolean)
      expect(found.sort()).toEqual(ITEMS.map((i) => i.id).sort())
      for (const fork of world.filter((s) => s.type === 'fork')) {
        const leg = world[fork.i + 1]
        expect(leg.ways).toHaveLength(fork.ways.length)
        expect(new Set(leg.ways.map((w) => w.name)).size).toBe(leg.ways.length)
        fork.ways.forEach((w, j) => {
          expect(leg.ways[j].route).toBe(w.route)
          expect(leg.ways[j].m > 0).toBe(w.route !== 'short')
          if (w.route === 'detour') expect(leg.ways[j].find).toBeTruthy()
        })
      }
    }
  })
})

describe('routes', () => {
  /** Knows the first eight places, with a strength where the end is somewhere in there. */
  const known = (dejavu: number, seed = 1) => {
    const g = started(seed)
    return Object.assign(g, { top: 24, best: 24, dejavu })
  }
  const wayTo = (g: E.Game, place: number, route: E.RouteType) => E.worldOf(g.seed)[place * E.PER_PLACE].ways.findIndex((w) => w.route === route)

  const placeOf = (seed: number, route: E.RouteType) => E.worldOf(seed).find((s) => s.type === 'fork' && s.ways.some((w) => w.route === route))!.place

  /** Has been a little further than this place, so that it is still one to play. */
  const near = (dejavu: number, place: number, seed = 1) => Object.assign(known(dejavu, seed), { top: place * 3 + 6, best: place * 3 + 6 })

  it('make a detour worth it for the rest of the journey: its find cuts everything of that kind', () => {
    const place = placeOf(1, 'detour')
    const g = near(40, place)
    const roads = Object.fromEntries(PLACES.map((_, p) => [p, wayTo(g, p, 'road')]))
    const plain = E.look(g, { pins: roads })
    const after = E.look(g, { pins: { ...roads, [place]: wayTo(g, place, 'detour') } })
    const world = E.worldOf(g.seed)
    const it = item(world[place * 3 + 1].ways[wayTo(g, place, 'detour')].find!)
    let hit = 0
    for (const s of world.slice(place * 3 + 2)) {
      const w = s.ways[after.ways[s.i]]
      if (w.kind !== it.kind || !w.m) continue
      hit++
      expect(after.costs[s.i] - w.walk * after.budget).toBeCloseTo((plain.costs[s.i] - w.walk * plain.budget) / it.cut)
    }
    expect(hit).toBeGreaterThan(0)
  })

  it('lend what lies on a detour until the Meteor falls', () => {
    for (const seed of SEEDS) {
      const place = placeOf(seed, 'detour')
      const g = near(150, place, seed)
      const id = E.worldOf(seed)[place * 3 + 1].ways[wayTo(g, place, 'detour')].find!
      expect(item(id).stays).toBeUndefined()
      E.pin(g, place, wayTo(g, place, 'detour'))
      travel(g, 60, () => g.finds.includes(id))
      expect(g.run.items).toEqual([id])
      travel(g, 60, () => g.run.phase === 'train')
      expect(g.run.items).toEqual([])
      expect(g.kept).toEqual([])
    }
  })

  it('have side quests: far too hard at first, done once, and then a side road with crates', () => {
    for (const seed of SEEDS) {
      const place = placeOf(seed, 'quest')
      const fork = place * 3
      const way = E.worldOf(seed)[fork].ways.findIndex((w) => w.route === 'quest')
      const id = E.worldOf(seed)[fork + 1].ways[way].find!
      expect(item(id).stays).toBe(true)
      // Somebody who has just got there cannot do it, and cannot even try at a new fork.
      const weak = Object.assign(known(0, seed), { top: fork + 1 })
      const quest = E.questsFor(weak).find((q) => q.id === id)!
      expect(quest.ready).toBe(false)
      expect(quest.need).toBeGreaterThan(quest.left)
      Object.assign(weak, { top: fork })
      Object.assign(weak.run, { phase: 'choose', i: fork })
      expect(E.choose(weak, way)).toBe(false)

      const g = known(150, seed)
      const { kind, cut } = item(id)
      expect(E.questsFor(g).find((q) => q.id === id)!.ready).toBe(true)
      const before = E.helpAgainst(g, kind).all
      expect(E.pin(g, place, way)).toBe(true)
      travel(g, 60, () => g.kept.includes(id))
      // Once is enough: the plan decides here again.
      expect(g.pins).toEqual({})
      travel(g, 60, () => g.run.phase === 'train')
      expect(g.run.items).toEqual([id])
      expect(E.helpAgainst(g, kind).all).toBeGreaterThanOrEqual(before * cut)
      expect(E.questsFor(g).some((q) => q.id === id)).toBe(false)
      const now = E.roadOf(g)[fork].ways[way]
      expect(now.route).toBe('side')
      expect(now.amount).toBeGreaterThan(0)
      expect(E.isOpen(g, now.gives!)).toBe(true)
      expect(E.look(g, { pins: { [place]: way } }).haul[now.gives!]).toBeGreaterThanOrEqual(now.amount)
      // Nothing else on the road has changed.
      expect(E.roadOf(g).filter((s) => s.place !== place)).toEqual(E.worldOf(seed).filter((s) => s.place !== place))
      // It even survives a reunion.
      Object.assign(g, { scene: null, reunions: 1, levels: E.perStation(() => 3), best: 20 })
      expect(E.reunite(g)).toBe(true)
      expect(g.kept).toEqual([id])
    }
  })

  it('show the hours of every route at a place, the same as the journey will take', () => {
    const g = known(60)
    const l = E.look(g)
    for (let place = 0; place < 8; place++) {
      const { legs, boss } = E.hoursAt(g, place)
      const [a, b] = legs[l.ways[place * 3]]
      expect([a, b, boss]).toEqual(l.costs.slice(place * 3, place * 3 + 3))
    }
  })

  const isSkipped = (g: E.Game) => PLACES.map((_, p) => E.skipped(g, p))

  it('are skipped once a place is no trouble, but never the newest place and the four before it', () => {
    for (const seed of SEEDS) {
      for (const top of [3, 12, 15, 18, 24, 30, 39]) {
        const g = Object.assign(known(400, seed), { top, best: top })
        const open = PLACES.map((_, p) => p).filter((p) => p <= E.front(g) && !E.skipped(g, p))
        expect(open).toEqual(PLACES.map((_, p) => p).filter((p) => p <= E.front(g) && p > E.front(g) - 5))
      }
      // Somebody weak has to walk all of it.
      expect(isSkipped(known(0, seed)).some(Boolean)).toBe(false)
      // Shortcuts are what a push takes in the places that are left.
      const g = known(400, seed)
      const ways = E.waysFor(g, 'push')
      for (let p = 4; p < 8; p++) expect(E.worldOf(seed)[p * 3].ways[ways[p * 3]].route).toBe('short')
    }
  })

  it('skipped places cost nothing and bring everything from all routes, just as the preview says', () => {
    for (const seed of SEEDS) for (const plan of ['farm', 'push'] as const) {
      const g = Object.assign(known(170, seed), { plan })
      const l = E.look(g)
      const world = E.worldOf(seed)
      expect(l.costs.slice(0, 12)).toEqual(Array(12).fill(0))
      const there = world.slice(0, 12).flatMap((s) => s.ways)
      const before = { ...g.supplies }
      const seen = travel(g, 60, () => g.runs > 0 || g.run.i >= 24)
      expect(seen.filter((e) => e.type === 'skip')).toMatchObject([{ places: 4 }])
      for (const s of RING) {
        expect(g.supplies[s] - before[s]).toBeGreaterThanOrEqual(there.filter((w) => w.gives === s && w.route !== 'quest').reduce((n, w) => n + w.amount, 0))
        // Up to the first place nobody has seen it is the same, crate by crate.
        if (l.steps <= 24) expect(g.supplies[s] - before[s]).toBe(l.haul[s])
      }
      for (const w of there) if (w.find && w.route === 'detour') expect(g.finds).toContain(w.find)
      // A side quest is still something to go for on purpose.
      expect(g.kept).toEqual([])
    }
  })

  it('farming brings the most, pushing gets the furthest, and both keep to the routes you fix', () => {
    let more = 0
    let further = 0
    for (const seed of SEEDS) for (const minutes of [4, 11, 20, 30]) {
      const { g } = runBot({ seed, limit: minutes * 60 })
      const worth = (l: E.Look) => RING.filter((s) => E.isOpen(g, s)).reduce((n, s) => n + l.haul[s] / E.priceOf(g, s), 0)
      const farm = E.look(g, { plan: 'farm', pins: {} })
      const push = E.look(g, { plan: 'push', pins: {} })
      expect(worth(farm)).toBeGreaterThanOrEqual(worth(push) * 0.98)
      expect(E.reach(push)).toBeGreaterThanOrEqual(E.reach(farm) - 1e-9)
      if (worth(farm) > worth(push) * 1.15) more++
      if (E.reach(push) > E.reach(farm) + 0.25) further++
      for (let p = 0; p * 3 < g.top; p++) {
        if (E.skipped(g, p)) continue
        for (const [way, w] of E.roadOf(g)[p * 3].ways.entries()) {
          const pins = { [p]: way }
          const fixed = E.look(g, { plan: 'push', pins })
          expect(fixed.ways[p * 3]).toBe(way)
          expect(E.reach(push)).toBeGreaterThanOrEqual(E.reach(fixed) - 1e-9)
          if (w.route === 'quest') continue
          const other = E.look(g, { plan: 'farm', pins })
          expect(other.ways[p * 3]).toBe(way)
          // Insisting on a route now and then finds a little more, but never much.
          expect(worth(other)).toBeLessThanOrEqual(worth(farm) * 1.1)
        }
      }
    }
    expect(more).toBeGreaterThan(7)
    expect(further).toBeGreaterThan(5)
  }, 30_000)

  it('promise crates only where somebody has been', () => {
    for (const seed of SEEDS) {
      const g = Object.assign(known(400, seed), { top: 18, best: 18 })
      const l = E.look(g)
      expect(l.steps).toBeGreaterThan(18)
      expect(l.haul).toEqual(E.look({ ...g, dejavu: 300 }).haul)
      const there = E.worldOf(seed).slice(0, 18).flatMap((s) => s.ways)
      for (const s of RING) expect(l.haul[s]).toBeLessThanOrEqual(there.filter((w) => w.gives === s).reduce((n, w) => n + w.amount, 0))
    }
  })

  it('can be fixed and left to the plan again, at known places only', () => {
    const g = known(40)
    expect(E.pin(g, 2, 1)).toBe(true)
    expect(E.waysFor(g).slice(6, 8)).toEqual([1, 1])
    expect(E.pin(g, 2, null)).toBe(true)
    expect(g.pins).toEqual({})
    expect(E.pin(g, 8, 0)).toBe(false)
    expect(E.pin(g, 2, 9)).toBe(false)
  })

  it('a save with a route for every place and a station to collect for goes on with a plan', () => {
    for (const [plan, now] of [['own', 'push'], ['raid', 'farm'], ['farm', 'farm']]) {
      const old = JSON.parse(E.serialize(known(40))) as Record<string, unknown>
      delete old.pins
      Object.assign(old, { plan, route: Array(39).fill(1) })
      Object.assign(old.run as object, { phase: 'choose', i: 24, h: 0.01 })
      const g = E.deserialize(JSON.stringify(old))!
      expect(g).toMatchObject({ plan: now, pins: {}, run: { phase: 'train', i: 0 } })
      expect(g).not.toHaveProperty('route')
    }
  })

  it('a save from before there were routes goes on at the train', () => {
    const old = JSON.parse(E.serialize(started())) as Record<string, unknown> & { run: Record<string, unknown> }
    delete old.run.ways
    delete old.finds
    Object.assign(old, { suitcase: ['uniform'], reunions: 1, top: 9 })
    old.run.phase = 'walk'
    const g = E.deserialize(JSON.stringify(old))!
    expect(g).toMatchObject({ finds: ['cap'], kept: [], run: { phase: 'train', i: 0 } })
    E.advance(g, 60)
    expect(g.runs).toBeGreaterThan(0)
  })
})

describe('the Meteor', () => {
  it('waits while you think', () => {
    const g = started()
    E.advance(g, 5)
    expect(g.run.phase).toBe('choose')
    const h = g.run.h
    E.advance(g, 3600)
    expect(g.run).toMatchObject({ phase: 'choose', h })
  })

  it('takes exactly what the way promised', () => {
    const g = started()
    E.advance(g, 5)
    const { cost, legs } = E.offer(g, 0)
    expect(legs).toHaveLength(2)
    E.choose(g, 0)
    travel(g, 10, () => g.run.i === 2)
    // Practice on the first leg can only help on the second.
    expect(g.run.budget - g.run.h).toBeLessThanOrEqual(cost + 1e-9)
    expect(g.run.budget - g.run.h).toBeGreaterThan(cost * 0.8)
  })

  it('ends the journey when time is short, and everything starts over at the train', () => {
    const g = started()
    travel(g, 120, () => g.runs === 1)
    expect(g.scene).toBe('meteor')
    expect(g.run).toMatchObject({ phase: 'train', i: 0, h: 100 })
    expect(g.top).toBeGreaterThanOrEqual(3)
  })

  it('leaves no way out half open: a wait always offers something you can pay', () => {
    const g = started()
    for (let t = 0; t < 400; t++) {
      if (g.scene) E.closeScene(g)
      if (g.run.phase === 'choose') {
        const step = E.currentStep(g)!
        // Somebody fiddles with team and plan while the group waits.
        E.setTeam(g, ['claude', 'airis', 'herring'])
        E.setTeam(g, ['claude', 'barrel', 'tofa'])
        expect(step.ways.some((_, w) => E.offer(g, w).ok)).toBe(true)
        if (step.type === 'boss') E.attack(g, PLACES[step.place].boss.right)
        else E.choose(g, step.ways.findIndex((_, w) => E.offer(g, w).ok))
      }
      E.advance(g, 0.5)
    }
  })
})

describe('the length of a journey', () => {
  /** Seconds from the train to the white light. */
  const once = (g: E.Game): number => {
    const runs = g.runs
    let sec = 0
    while (g.runs === runs) {
      E.advance(g, 0.05)
      sec += 0.05
    }
    return sec
  }

  it('is the same wherever the group gets stuck, and shorter with every repeat', () => {
    const g = started()
    travel(g, 200, () => g.runs === 2)
    E.closeScene(g)
    // Practice would get them over the next obstacle sooner or later.
    const practice = { ...g.practice }
    const same = () => (Object.assign(g.practice, practice), once(g))
    const all = [same(), same(), same()]
    expect(all[1]).toBeLessThan(all[0])
    expect(all[2]).toBeLessThan(all[1])
    for (let i = 0; i < 12; i++) same()
    const least = same()
    expect(least).toBeGreaterThan(4)
    expect(same()).toBeCloseTo(least, 0)
  })

  it('starts at full length again after a new step', () => {
    const g = started()
    g.same = 9
    expect(E.haste(g)).toBe(E.HASTE.least)
    travel(g, 60, () => g.top > 0)
    expect(E.haste(g)).toBe(1)
  })
})

describe('known roads', () => {
  it('run by themselves on the way chosen last', () => {
    const g = started()
    E.advance(g, 5)
    const way = E.currentStep(g)!.ways.findIndex((w) => w.gives === 'raid')
    E.choose(g, way)
    travel(g, 120, () => g.runs === 1)
    E.closeScene(g)
    const before = g.supplies.raid
    E.advance(g, 5)
    expect(g.run.i).toBeGreaterThanOrEqual(1)
    expect(g.supplies.raid).toBeGreaterThan(before)
  })

  it('go exactly as far as the preview says', () => {
    const g = started(2)
    travel(g, 200, () => g.runs === 3)
    for (const plan of ['push', 'farm', 'push'] as E.Plan[]) {
      E.setPlan(g, plan)
      travel(g, 60, () => g.run.phase === 'train')
      const l = E.look(g)
      const runs = g.runs
      let stop: E.Stop | null = null
      travel(g, 60, () => ((stop = g.run.stop ?? stop), g.runs > runs || g.run.phase === 'choose'))
      if (g.run.phase !== 'choose') expect(stop).toMatchObject({ step: l.steps, kind: l.stop!.kind })
    }
  })
})

describe('bosses', () => {
  const atBoss = () => {
    const g = started()
    g.dejavu = 30
    travel(g, 60, () => g.run.i === 2 && g.run.phase === 'choose')
    return g
  }

  it('punish a wrong attack with time, remember it, and never beat you', () => {
    const g = atBoss()
    const { cost } = E.offer(g, 0)
    const h = g.run.h
    const wrong = (PLACES[0].boss.right + 1) % 3
    expect(E.attack(g, wrong)).toBe(true)
    expect(g.run.h).toBeCloseTo(h - cost * E.OUCH)
    expect(E.attack(g, wrong)).toBe(false)
    expect(g.run.phase).toBe('choose')
    E.attack(g, PLACES[0].boss.right)
    E.advance(g, 3)
    expect(g.top).toBeGreaterThanOrEqual(3)
  })

  it('fall by themselves once you know them', () => {
    const g = atBoss()
    E.attack(g, PLACES[0].boss.right)
    travel(g, 5, () => g.run.i >= 3)
    g.run.h = 0.001
    travel(g, 60, () => g.run.phase === 'train')
    E.advance(g, 5)
    expect(g.run.i).toBeGreaterThanOrEqual(3)
  })
})

describe('the team', () => {
  it('halve the time for every skill, from the next train on', () => {
    const g = started()
    E.advance(g, 5)
    const before = E.offer(g, 0).cost
    const kind = E.currentStep(g)!.ways[0].kind
    const without = HEROES.slice(0, 5).filter((h) => !h.skills.includes(kind)).map((h) => h.id)
    const team = [...without, ...HEROES.slice(0, 5).map((h) => h.id)].filter((h, i, a) => a.indexOf(h) === i).slice(0, 3)
    expect(E.setTeam(g, team)).toBe(true)
    expect(E.offer(g, 0).cost).toBe(before)
    expect(E.setTeam(g, ['claude', 'claude', 'tofa'])).toBe(false)
    expect(E.setTeam(g, ['claude', 'wifi', 'tofa'])).toBe(false)
  })

  it('more strength never makes a journey worse', () => {
    for (const seed of SEEDS) {
      const g = started(seed)
      Object.assign(g, { reunions: 3, top: 39, kept: ['sword', 'skates'], levels: E.perStation(() => 6) })
      let last = 0
      for (let dejavu = 0; dejavu < 260; dejavu++) {
        const reach = E.reach(E.look(g, { dejavu, plan: 'push' }))
        expect(reach).toBeGreaterThanOrEqual(last - 1e-9)
        last = reach
      }
    }
  })
})

describe('stations', () => {
  const stocked = () => {
    const g = started()
    Object.assign(g, { top: 24, supplies: E.perStation(() => 1000) })
    return g
  }
  /** Fills in something, good or bad. */
  const fill = (g: E.Game, s: StationId) => {
    const p = E.puzzleOf(g, s)
    if (p.type === 'ranch') p.pair = ['dark', 'white']
    if (p.type === 'bar') p.pick = 0
    if (p.type === 'stage') for (let x = D.exchange(p, g.book); x; x = D.exchange(p, g.book)) E.speak(g, x.options[0] ?? null)
  }

  it('always give a level; only the bar pays crates back, at most 40 percent', () => {
    for (const s of RING) {
      const g = stocked()
      fill(g, s)
      const price = E.priceOf(g, s)
      const r = E.play(g, s)!
      expect(r.level).toBe(1)
      expect(g.levels[s]).toBe(1)
      expect(r.back).toBeLessThanOrEqual(s === 'bar' ? Math.ceil(price * 0.4) : 0)
      expect(g.supplies[s]).toBe(1000 - price + r.back)
    }
  })

  it('go on by themselves after a good answer, for up to three more levels at the normal price', () => {
    const g = stocked()
    const p = E.puzzleOf(g, 'forge')
    if (p.type !== 'forge') return
    const all = p.orbs.flatMap((a) => p.orbs.flatMap((b) => p.orbs.map((c) => [a, b, c]))).filter(([a, b, c]) => a !== b && b !== c && a !== c)
    p.orbs = all.sort((a, b) => forgeValue(b) - forgeValue(a))[0]
    expect(E.play(g, 'forge')!.stars).toBe(4)
    expect(g).toMatchObject({ levels: { forge: 1 }, steady: { forge: 3 } })
    expect(E.deskOf(g, 'forge')).toBe('steady')
    // Not without the crates, and nobody can answer in between.
    g.supplies.forge = E.priceOf(g, 'forge') - 1
    E.work(g)
    expect(g.levels.forge).toBe(1)
    expect(E.play(g, 'forge')).toBeNull()
    g.supplies.forge = 1e4
    E.work(g)
    expect(g).toMatchObject({ levels: { forge: 4 }, steady: { forge: 0 }, goods: { fort: 4 }, rounds: { forge: 1 } })
    expect(E.deskOf(g, 'forge')).toBe('ready')
  })

  it('need you again after a bad answer', () => {
    const g = stocked()
    g.puzzles.ranch = undefined
    fill(g, 'ranch')
    g.duds = []
    const p = E.puzzleOf(g, 'ranch')
    if (p.type === 'ranch') p.pair = ['dark', 'dark']
    expect(E.play(g, 'ranch')!.stars).toBeLessThan(2)
    expect(g.steady.ranch).toBe(0)
  })

  it('make their obstacle shorter, the fort slows the Meteor', () => {
    const g = stocked()
    for (const s of RING) {
      const k = STATIONS[s].helps
      const before = k === 'time' ? 1 / E.budgetOf(g) : 1 / E.helpAgainst(g, k).all
      fill(g, s)
      E.play(g, s)
      expect(k === 'time' ? 1 / E.budgetOf(g) : 1 / E.helpAgainst(g, k).all).toBeLessThan(before)
    }
  })

  it('help at once when they open late', () => {
    const g = started()
    const before = E.helpAgainst(g, 'terrain').all
    g.top = STATIONS.ranch.opens
    expect(E.helpAgainst(g, 'terrain').all / before).toBeCloseTo(E.BASE ** STATIONS.ranch.start)
    const hours = E.budgetOf(g)
    g.top = STATIONS.fort.opens
    expect(E.budgetOf(g) / hours).toBeCloseTo(E.FORT_BONUS ** STATIONS.fort.start)
  })

  it('deliver to the next one in the ring at half price', () => {
    for (const s of RING) {
      const g = stocked()
      const next = E.customer(s)
      const full = E.priceOf(g, next)
      fill(g, s)
      E.play(g, s)
      expect(g.goods[next]).toBe(1)
      expect(E.priceOf(g, next)).toBe(Math.ceil(full / 2))
      fill(g, next)
      E.play(g, next)
      expect(g.goods[next]).toBe(0)
    }
    expect(E.customer('stage')).toBe('raid')
  })

  it('need crates and an open door', () => {
    const g = started()
    expect(E.deskOf(g, 'raid')).toBe('locked')
    g.top = 1
    expect(E.deskOf(g, 'raid')).toBe('poor')
    expect(E.play(g, 'raid')).toBeNull()
  })

  it('close the bar while a long job is out, and pay when it returns', () => {
    const g = stocked()
    const p = E.puzzleOf(g, 'bar')
    if (p.type === 'bar') p.pick = 1
    const r = E.play(g, 'bar')!
    expect(r.later!.crates).toBe(r.back)
    expect(E.deskOf(g, 'bar')).toBe('away')
    const left = g.supplies.bar
    travel(g, 600, () => !g.errand)
    expect(g.supplies.bar).toBeGreaterThanOrEqual(left + r.back)
  })
})

describe('the six puzzles', () => {
  const heroes = HEROES.map((h) => h.id)
  const make = (s: StationId, round: number, level: number) => makePuzzle(s, { seed: 5, round, level, heroes, open: RING, book: D.startBook(5), flock: ['milk', 'dark'] })
  const rounds = Array.from({ length: 40 }, (_, i) => i)

  it('never start solved, and four stars are always possible', () => {
    for (const i of rounds) {
      for (const s of ['raid', 'forge', 'fort'] as const) expect(starsOf(make(s, i, i % 14), 5, [])).toBeLessThanOrEqual(1)
      const fort = make('fort', i, 0) as FortPuzzle
      expect(fortHits(fort).filter(Boolean).length).toBeLessThan(bestFort(fort))
    }
  })

  /** Everything five people can carry out, by what they do. */
  const raids = (p: RaidPuzzle) => {
    const n = p.doors.length
    return Array.from({ length: n ** 5 }, (_, k) => ({ ...p, at: [0, 1, 2, 3, 4].map((i) => Math.floor(k / n ** i) % n) }))
  }

  it('reactor: never every door, and what is best is best', () => {
    for (const i of rounds) {
      const p = make('raid', i, i % 26) as RaidPuzzle
      const all = raids(p)
      expect(Math.max(...all.map(raidLoot))).toBe(p.best)
      expect(all.some((q) => q.doors.every((_, d) => opens(q, d)))).toBe(false)
    }
  })

  it('reactor: neither the richest door nor the one pair that fits is always right', () => {
    let rich = 0
    let pair = 0
    for (const i of rounds) {
      const p = make('raid', i, 3 + (i % 20)) as RaidPuzzle
      const best = raids(p).filter((q) => raidLoot(q) === p.best)
      const most = p.doors.reduce((a, d, j) => (d.loot > p.doors[a].loot ? j : a), 0)
      if (best.some((q) => opens(q, most))) rich++
      const small = p.doors.findIndex((d) => d.asks.length === 2)
      const who = p.crew.findIndex((h) => p.doors[small].asks.every((k) => HEROES.find((x) => x.id === h)!.skills.includes(k)))
      if (best.some((q) => who >= 0 && q.at[who] === small)) pair++
    }
    expect(rich / rounds.length).toBeLessThan(0.8)
    expect(pair / rounds.length).toBeLessThan(0.7)
  })

  it('reactor: special doors do what they say', () => {
    const base: RaidPuzzle = { type: 'raid', crew: ['claude', 'barrel', 'tofa', 'airis', 'herring'], at: [0, 1, 1, 1, 1], best: 0, doors: [{ asks: ['fights', 'talk'], loot: 4, rule: null }, { asks: ['guards', 'guards'], loot: 6, rule: 'left' }] }
    expect(raidLoot(base)).toBe(4 + 6 + 5)
    expect(raidLoot({ ...base, at: [1, 1, 1, 1, 1] })).toBe(6)
    // The same symbol twice takes two people.
    expect(raidLoot({ ...base, at: [0, 1, 1, 1, 0] })).toBe(4)
    const alone: RaidPuzzle = { ...base, doors: [{ ...base.doors[0], rule: 'alone' }, { ...base.doors[1], rule: 'crowd' }] }
    expect(raidLoot(alone)).toBe(4 + 6 + 2 * 4)
    expect(raidLoot({ ...alone, at: [0, 1, 0, 1, 1] })).toBe(6 + 2 * 3)
  })

  it('get something new every few levels', () => {
    const orbs = (level: number) => new Set(rounds.flatMap((i) => { const p = make('forge', i, level); return p.type === 'forge' ? p.orbs.map((o) => o.type) : [] }))
    expect([0, 5, 8, 14, 20].map((l) => orbs(l).size)).toEqual([3, 5, 6, 7, 8])
    const rules = (level: number) => new Set(rounds.flatMap((i) => (make('raid', i, level) as RaidPuzzle).doors.map((d) => d.rule).filter(Boolean)))
    expect([0, 5, 8, 14, 20].map((l) => rules(l).size)).toEqual([0, 0, 1, 2, 3])
  })

  it('forge: order changes the value', () => {
    const fire = { type: 'fire', n: 5 } as const, double = { type: 'double', n: 0 } as const, echo = { type: 'echo', n: 0 } as const, finale = { type: 'finale', n: 9 } as const
    expect(forgeSteps([double, fire, echo])).toEqual([0, 10, 10])
    expect(forgeSteps([fire, double, echo])).toEqual([5, 0, 10])
    expect(forgeValue([echo, fire, double])).toBe(5)
    expect(forgeValue([fire, double, finale])).toBe(23)
    expect(forgeValue([finale, fire, echo])).toBe(10)
    expect(bestForge([fire, double, echo, finale])).toBe(23)
    const ice = { type: 'ice', n: 6 } as const, poison = { type: 'poison', n: 12 } as const, rainbow = { type: 'rainbow', n: 8 } as const
    expect(forgeSteps([fire, ice, ice])).toEqual([5, 12, 6])
    expect(forgeSteps([poison, fire, ice])).toEqual([12, 0, 12])
    // Double takes the poison, there is nothing it could lose.
    expect(forgeSteps([poison, double, ice])).toEqual([12, 0, 12])
    expect(forgeSteps([fire, ice, rainbow])).toEqual([5, 12, 8])
    expect(forgeSteps([fire, fire, rainbow])).toEqual([5, 5, 0])
  })

  it('ranch: every bird can be found, each pair makes one', () => {
    const flock = BREEDS.filter((b) => b.place !== undefined).map((b) => b.id)
    for (let n = 0; n < 20 && riddles(flock).length; n++) flock.push(...riddles(flock))
    expect(flock).toHaveLength(BREEDS.length)
    for (const b of BREEDS) if (b.parents) expect(childOf(b.parents[1], b.parents[0])).toBe(b.id)
  })

  it('ranch: once every bird is found, somebody orders one you know', () => {
    const g = started()
    Object.assign(g, { top: 12, best: 12, supplies: E.perStation(() => 1000), flock: ['milk', 'dark', 'white', 'zebra'] })
    const p = E.puzzleOf(g, 'ranch')
    if (p.type !== 'ranch') throw new Error('no ranch')
    expect(p.order).toBe('zebra')
    p.pair = ['milk', 'dark']
    expect(E.stars(g, 'ranch')).toBe(1)
    p.pair = ['white', 'dark']
    expect(E.stars(g, 'ranch')).toBe(4)
    expect(E.play(g, 'ranch')!.sold).toBe('zebra')
  })

  /** A theater with this much in the textbook. */
  const theater = (level: number, known: number, seed = 1) => {
    const g = started(seed)
    Object.assign(g, { top: 24, best: 24, supplies: E.perStation(() => 1e12) })
    g.levels.stage = level
    for (const i of D.PAIRS.keys()) if (g.book.known.length < known && !g.book.known.includes(i)) g.book.known.push(i)
    g.book.heard = [...new Set([...g.book.heard, ...g.book.known])]
    const p = E.puzzleOf(g, 'stage')
    if (p.type !== 'stage') throw new Error('no show')
    return { g, p }
  }
  /** Plays the show to the end. */
  const perform = (g: E.Game, p: D.StagePuzzle, pick: (x: D.Exchange) => number | null) => {
    for (let x = D.exchange(p, g.book); x; x = D.exchange(p, g.book)) expect(E.speak(g, x.options.length ? pick(x) : null)).toBeTruthy()
    return E.play(g, 'stage')!
  }

  it('theater: lines are short, all different, and what fits nearly as well is never offered next to the right one', () => {
    const lines = D.PAIRS.flatMap((q) => [q.back, ...q.lines])
    expect(new Set(lines).size).toBe(lines.length)
    for (const l of lines) expect(l.length).toBeLessThanOrEqual(46)
    D.PAIRS.forEach((q, i) => expect(q.near).not.toContain(i))
    for (const seed of SEEDS) for (const [level, known] of [[1, 6], [9, 6], [9, 18], [14, 12]]) {
      const { g, p } = theater(level, known, seed)
      perform(g, p, (x) => {
        if (x.by === 'you') return x.options[0]
        expect(x.options).toContain(x.pair)
        expect(x.options.length).toBeGreaterThan(1)
        expect(new Set(x.options).size).toBe(x.options.length)
        for (const o of x.options) if (o !== x.pair) expect(D.PAIRS[o].near.includes(x.pair) || D.PAIRS[x.pair].near.includes(o)).toBe(false)
        return x.pair
      })
    }
  })

  it('theater: a comeback is learned by throwing the line at somebody who knows it, and stays for good', () => {
    for (const seed of SEEDS) {
      const { g, p } = theater(0, 3, seed)
      expect(g.book).toMatchObject({ used: [], shows: 0 })
      expect(g.book.known).toHaveLength(3)
      // You can answer the first line, and the first one you throw is always answered.
      expect(D.exchange(p, g.book)!.options.length).toBeGreaterThan(1)
      E.speak(g, D.exchange(p, g.book)!.pair)
      const x = D.exchange(p, g.book)!
      const open = x.options.find((i) => !g.book.known.includes(i))!
      expect(E.speak(g, open)).toMatchObject({ by: 'you', said: open, points: D.LESSON, learned: true })
      expect(g.book.known).toContain(open)
      // Now he says something new: no comeback, but you will know the line.
      const next = D.exchange(p, g.book)!
      expect(next).toMatchObject({ by: 'foe', options: [] })
      expect(E.speak(g, 0)).toBe(null)
      expect(E.speak(g, null)).toMatchObject({ points: 0, said: null })
      expect(g.book.heard).toContain(next.pair)
      perform(g, p, (q) => (q.by === 'foe' ? q.pair : q.options[0]))
      expect(g.book.shows).toBe(1)
      const book = structuredClone(g.book)
      E.reunite(g)
      expect(g.book).toEqual(book)
    }
  })

  it('theater: the place of a line does not tell whether you know its comeback', () => {
    const at = new Set<number>()
    for (const seed of Array.from({ length: 30 }, (_, i) => i + 1)) {
      const { g, p } = theater(0, 6, seed)
      E.speak(g, D.exchange(p, g.book)!.pair)
      D.exchange(p, g.book)!.options.forEach((o, i) => g.book.known.includes(o) || at.add(i))
    }
    expect([...at].sort()).toEqual([0, 1, 2, 3])
  })

  it('theater: a good show is good for up to nine more levels, but never for a tenth one', () => {
    for (const level of [0, 4, 8, 9, 15]) {
      const { g, p } = theater(level, 18)
      perform(g, p, (x) => (x.by === 'foe' ? x.pair : x.options[0]))
      const share = D.shareOf(p)
      const room = 9 - ((level + 1) % 10)
      const some = Math.ceil(room * share - 1e-9)
      const more = room - some <= 2 ? room : some
      expect(g.steady.stage).toBe(more)
      for (let i = 0; i < 5; i++) E.work(g)
      expect(g.levels.stage).toBe(level + 1 + more)
      expect(E.deskOf(g, 'stage')).toBe('ready')
    }
    const { g, p } = theater(3, 6)
    perform(g, p, (x) => (x.by === 'foe' ? x.options.find((i) => i !== x.pair)! : x.options[0]))
    expect(g.levels.stage).toBe(4)
  })

  it('theater: the Dragon King comes for every tenth level, with lines nobody has heard, until he has none left', () => {
    expect(theater(9, 4).p.king).toBe(false)
    expect(theater(8, 18).p.king).toBe(false)
    const heard = new Set<string>()
    const { g } = theater(9, 18)
    let shows = 0
    while (!D.soldOut(g.book)) {
      g.levels.stage = 9 + 10 * shows
      g.steady.stage = 0
      const p = E.puzzleOf(g, 'stage') as D.StagePuzzle
      expect(p.king).toBe(true)
      perform(g, p, (x) => x.pair)
      for (const t of p.turns) {
        const line = D.PAIRS[t.pair].lines[t.line]
        expect(t.line).toBeGreaterThan(0)
        expect(heard.has(line)).toBe(false)
        heard.add(line)
      }
      shows++
    }
    expect(shows).toBeGreaterThanOrEqual(6)
    // From then on it needs nobody.
    const level = g.levels.stage
    expect(E.deskOf(g, 'stage')).toBe('steady')
    expect(E.yours(g, 'stage')).toBe(false)
    g.supplies.stage = E.priceOf(g, 'stage')
    g.steady.stage = 0
    E.work(g)
    expect(g.levels.stage).toBe(level + 1)
  })

  it('theater: who comes is decided for the level it is played for, not for the one it was looked at', () => {
    const { g, p } = theater(7, 18)
    expect(p.king).toBe(false)
    g.steady.stage = 2
    E.work(g)
    E.work(g)
    expect(g.levels.stage).toBe(9)
    expect((E.puzzleOf(g, 'stage') as D.StagePuzzle).king).toBe(true)
  })

  it('theater: a save from when a guard asked the questions starts with a new textbook', () => {
    const { g } = theater(40, 3)
    const old = JSON.parse(E.serialize(g)) as Record<string, unknown> & { puzzles: Record<string, unknown> }
    delete old.book
    Object.assign(old, { script: [1, 2, 3] })
    old.puzzles.stage = { type: 'stage', asks: [], given: [] }
    const now = E.deserialize(JSON.stringify(old))!
    expect(now).not.toHaveProperty('script')
    expect(now.book).toEqual(D.startBook(g.seed))
    expect(now.puzzles.stage).toBeUndefined()
    expect(now.levels.stage).toBe(40)
    // One from the first build with a textbook did not count the shows.
    const early = (heard: number[]) => E.deserialize(JSON.stringify({ ...old, book: { known: now.book.known, heard, used: [] } }))!.book.shows
    expect(early(now.book.heard)).toBe(0)
    expect(early([...now.book.heard, 99])).toBe(1)
  })
})

describe('the class reunion', () => {
  it('lets you take a station that runs itself away for another one, or do it by hand again', () => {
    const at = (auto: StationId[]) => {
      const g = started()
      Object.assign(g, { top: 24, best: 24, dejavu: 0, auto, levels: E.perStation((s) => (s === 'stage' ? 2 : 9)) })
      E.reunite(g)
      g.dejavu = 60
      return g
    }
    const g = at(['raid', 'forge'])
    expect(E.owed(g)).toBe(0)
    expect(E.remember(g, { auto: ['raid', 'forge', 'bar'] })).toBe(false)
    expect(E.remember(g, { auto: ['raid', 'stage'] })).toBe(false)
    expect(E.remember(g, { auto: ['raid', 'bar'] })).toBe(true)
    expect(g.auto).toEqual(['raid', 'bar'])
    expect(E.yours(g, 'forge')).toBe(true)
    // Without a word everything stays as it was, and a pick left open waits for the next reunion.
    const same = at(['raid', 'forge'])
    E.remember(same)
    expect(same.auto).toEqual(['raid', 'forge'])
    const fewer = at(['raid', 'forge'])
    expect(E.remember(fewer, { auto: ['forge'] })).toBe(true)
    expect(E.owed(fewer)).toBe(1)
  })

  it('gives exactly as many stations that run themselves as it said before', () => {
    let given = 0
    for (const dejavu of [0, 20, 29, 55, 90, 120, 200]) for (const have of [0, 1, 3]) for (const level of [3, 9]) {
      const g = started()
      Object.assign(g, { top: 24, best: 24, dejavu, auto: RING.slice(0, have), levels: E.perStation(() => level) })
      const said = E.owed(E.reunited(g))
      expect(E.reunite(g)).toBe(true)
      expect(E.owed(g)).toBe(said)
      const pick = [...g.auto, ...E.freeStations(g).slice(0, said)]
      expect(E.remember(g, { auto: pick })).toBe(true)
      expect(g.auto).toHaveLength(have + said)
      given += said
    }
    expect(given).toBeGreaterThan(5)
  })

  const ready = () => {
    const g = started()
    Object.assign(g, { top: 12, best: 12, levels: { raid: 3, forge: 4, bar: 2, ranch: 0, fort: 0, stage: 0 }, supplies: E.perStation(() => 50) })
    return g
  }

  it('pays for new steps and new levels, takes levels and practice', () => {
    const g = ready()
    expect(E.gainOf(g)).toEqual({ steps: 12, levels: 9, all: 21 })
    expect(E.reunite(g)).toBe(true)
    expect(g).toMatchObject({ dejavu: 21, reunions: 1, best: 0, top: 12, scene: 'reunion' })
    expect(g.levels.forge).toBe(0)
    expect(g.ever.forge).toBe(4)
    expect(E.heroes(g)).toHaveLength(6)
  })

  it('pays nothing without anything new', () => {
    const g = ready()
    E.reunite(g)
    E.remember(g)
    expect(E.gainOf(g).all).toBe(0)
    expect(E.canReunite(g)).toBe(false)
    expect(E.reunite(g)).toBe(false)
    // The same places and the same levels once more: still nothing.
    Object.assign(g, { best: 12, levels: { raid: 3, forge: 4, bar: 2, ranch: 0, fort: 0, stage: 0 } })
    expect(E.gainOf(g).all).toBe(0)
  })

  it('brings known levels back by itself, for a fifth of the crates and without deliveries', () => {
    const g = ready()
    const full = E.priceOf({ ...g, levels: E.perStation(() => 0) }, 'forge')
    E.reunite(g)
    E.remember(g)
    expect(E.priceOf(g, 'forge')).toBe(Math.ceil(full * 0.2))
    expect(E.deskOf(g, 'forge')).toBe('known')
    g.supplies.forge = 1000
    E.work(g)
    expect(g).toMatchObject({ levels: { forge: 4 }, goods: { fort: 0 } })
    expect(E.deskOf(g, 'forge')).toBe('ready')
  })

  it('lets a station run itself at every mark of Déjà vu, but none you hardly know', () => {
    const g = ready()
    const [first, second] = E.TEMPOS.fast.marks
    Object.assign(g.levels, { raid: E.TAKE_OVER, forge: E.TAKE_OVER })
    g.dejavu = first - 1 - E.gainOf(g).all
    const small = structuredClone(g)
    E.reunite(small)
    expect(E.freeStations(small)).toEqual(['raid', 'forge'])
    expect(E.owed(small)).toBe(0)
    expect(E.remember(small, { auto: ['raid'] })).toBe(false)

    g.dejavu++
    expect(E.owed(E.reunited(g))).toBe(1)
    E.reunite(g)
    expect(E.owed(g)).toBe(1)
    expect(E.remember(g, { auto: ['bar'] })).toBe(false)
    expect(E.remember(g, { auto: ['raid', 'forge'] })).toBe(false)
    expect(E.remember(g, { auto: ['raid'] })).toBe(true)
    // Nothing is spent, and the next one needs the next mark.
    expect(g).toMatchObject({ auto: ['raid'], dejavu: first })
    expect(E.nextMark(g)).toBe(second)
    expect(E.owed(g)).toBe(0)
  })

  it('leaves exactly five people to you, on the train, at home and in the reactor', () => {
    const g = ready()
    for (let n = 1; n <= 5; n++) {
      Object.assign(g, { scene: null, best: 12 + n, top: 30, paid: 0 })
      expect(E.reunite(g)).toBe(true)
      expect(E.postsDue(g)).toBe(Math.min(n, 3))
      E.remember(g)
      const five = E.travellers(g)
      expect(five).toHaveLength(E.CREW)
      expect(E.postsOk(g, g.posts)).toBe(true)
      expect(g.team.every((h) => five.includes(h))).toBe(true)
      const p = E.puzzleOf(g, 'raid')
      expect(p.type === 'raid' && [...p.crew].sort()).toEqual([...five].sort())
    }
  })

  it('cuts an obstacle to a quarter with a post, only for whoever suits it, and lets you change it at every reunion', () => {
    const g = ready()
    E.reunite(g)
    expect(E.postsOk(g, {})).toBe(false)
    expect(E.postsOk(g, { forge: 'barrel' })).toBe(false)
    expect(E.postsOk(g, { fort: 'barrel' })).toBe(false)
    expect(E.postsOk(g, { raid: 'barrel', forge: 'claude' })).toBe(false)
    const step = E.worldOf(g.seed).find((s) => s.ways[0].kind === 'guards')!
    const way = { ...step.ways[0], walk: 0 }
    const plain = E.costOf(g, step, way)
    const help = E.helpAgainst(g, 'guards').all
    expect(g.team).toContain('barrel')
    expect(E.remember(g, { posts: { raid: 'barrel' } })).toBe(true)
    expect(g.team).not.toContain('barrel')
    expect(new Set(g.team).size).toBe(3)
    expect(E.travellers(g)).not.toContain('barrel')
    // He halved it on the train, now he quarters it from home.
    const seat = g.team.some((h) => E.fits(h, 'raid')) ? 1 : 2
    expect(E.costOf(g, step, way)).toBeCloseTo((plain * seat) / E.POST)
    expect(E.helpAgainst(g, 'guards').all).toBeCloseTo((help * E.POST) / seat)
    Object.assign(g, { best: 20 })
    E.reunite(g)
    expect(E.remember(g, { posts: { forge: 'claude', bar: 'tofa' } })).toBe(true)
    expect(E.travellers(g)).toContain('barrel')
    expect(E.remember(g, { posts: { raid: 'barrel', bar: 'tofa' } })).toBe(false)
  })

  it('goes on with a save from when a station needed somebody to run it', () => {
    const g = ready()
    Object.assign(g, { reunions: 3, dejavu: 70, top: 30, team: ['tofa', 'barrel', 'claude'] })
    const old = JSON.parse(E.serialize(g)) as Record<string, unknown>
    delete old.auto
    delete old.posts
    // Red Herring suits the reactor, Wi-Fi does not suit the ranch, and the fort has no post at all.
    old.helpers = { raid: 'herring', ranch: 'wifi', fort: 'cider' }
    const now = E.deserialize(JSON.stringify(old))!
    expect(now).not.toHaveProperty('helpers')
    expect([...now.auto].sort()).toEqual(['fort', 'raid', 'ranch'])
    expect(now.posts.raid).toBe('herring')
    expect(Object.values(now.posts).sort()).toEqual(['cider', 'herring', 'wifi'])
    expect(E.postsOk(now, now.posts)).toBe(true)
    expect(now.team).toEqual(['tofa', 'barrel', 'claude'])
  })

  it('leaves every tenth new level to you, once', () => {
    const g = ready()
    g.levels.forge = 7
    g.dejavu = 30
    E.reunite(g)
    expect(E.remember(g, { auto: ['forge'] })).toBe(true)
    g.supplies.forge = 1e9
    for (let i = 0; i < 40; i++) E.work(g)
    expect(g.levels.forge).toBe(9)
    expect(E.yours(g, 'forge')).toBe(true)
    expect(E.deskOf(g, 'forge')).toBe('ready')
    // You do that one, and the rest is routine again up to the next.
    E.puzzleOf(g, 'forge')
    expect(E.play(g, 'forge')).toBeTruthy()
    for (let i = 0; i < 40; i++) E.work(g)
    expect(g.levels.forge).toBe(19)
    // What you have reached before comes back without you.
    g.ever.forge = 23
    g.levels.forge = 0
    for (let i = 0; i < 60; i++) E.work(g)
    expect(g.levels.forge).toBe(29)
  })

  it('finds new levels in a station that runs itself, at double the price', () => {
    const g = ready()
    g.levels.forge = 5
    g.dejavu = 30
    E.reunite(g)
    expect(E.remember(g, { auto: ['forge'] })).toBe(true)
    g.supplies.forge = 80
    E.work(g)
    expect(g.levels.forge).toBe(5)
    const price = E.priceOf(g, 'forge', true)
    expect(price / E.priceOf(g, 'forge')).toBeCloseTo(2, 1)
    g.supplies.forge = price - 1
    E.work(g)
    expect(g.levels.forge).toBe(5)
    g.supplies.forge = price
    E.work(g)
    expect(g).toMatchObject({ levels: { forge: 6 }, supplies: { forge: 0 }, goods: { fort: 1 } })
  })
})

describe('the end of Disc 1', () => {
  it('lets her die the first time, however early you are', () => {
    const g = strong()
    travel(g, 300, () => g.lost)
    expect(g).toMatchObject({ scene: 'loss', rescues: 0, top: 39 })
  })

  it('saves her when there is time left, then goes on with a faster Meteor', () => {
    const g = strong()
    travel(g, 300, () => g.lost)
    E.setPlan(g, 'push')
    travel(g, 300, () => g.rescues === 1)
    expect(g).toMatchObject({ scene: 'rescue', rescues: 1 })
    const calm = E.budgetOf({ ...g, rescues: 0 })
    expect(E.budgetOf(g)).toBeCloseTo(calm * 0.9)
    // Only the first rescue stops the game for its scene.
    E.closeScene(g)
    travel(g, 300, () => g.rescues === 2)
    expect(g.scene).toBe(null)
    travel(g, 300, () => g.rescues === 3)
    expect(E.budgetOf(g)).toBeCloseTo(calm * 0.729)
  })

  it('asks for a clearly earlier arrival than the first one', () => {
    const g = strong()
    const seen = travel(g, 300, () => g.lost)
    const first = seen.find((e) => e.type === 'arrive')!
    const { share } = first as { share: number }
    expect(g.goal).toBeGreaterThanOrEqual(Math.min(0.95, 1 - (1 - share) * E.TEMPOS.fast.rescue))
    expect(g.goal).toBeLessThanOrEqual(0.95)
    expect(g.goal).toBeGreaterThanOrEqual(0.5)
  })

  it('is too late with less time than needed', () => {
    const g = strong()
    travel(g, 300, () => g.lost)
    E.closeScene(g)
    E.setPlan(g, 'push')
    travel(g, 60, () => g.run.phase === 'train')
    g.run.h = g.run.budget * 0.2
    const seen = travel(g, 60, () => g.run.phase === 'fall')
    expect(seen.find((e) => e.type === 'arrive')).toMatchObject({ saved: false })
    expect(g.rescues).toBe(0)
  })
})

describe('saving', () => {
  it('goes on exactly where it stopped', () => {
    const a = runBot({ seed: 2, limit: 900 }).g
    const b = E.deserialize(E.serialize(a))!
    expect(b).toEqual(a)
    E.advance(a, 7)
    E.advance(b, 7)
    expect(b).toEqual(a)
    expect(E.deserialize('{"version":0}')).toBeNull()
    expect(E.deserialize('nonsense')).toBeNull()
  })
})

describe('the test player', () => {
  const reports = SEEDS.map((seed) => runBot({ seed, limit: 100 * 60 }))

  // Shorter than planned: a good answer carries several levels, and fewer rounds matter more than the full time.
  it('saves her within 30 to 70 minutes in every world', () => {
    for (const r of reports) {
      expect(r.done).toBe(true)
      expect(r.minutes).toBeGreaterThan(30)
      expect(r.minutes).toBeLessThan(70)
    }
  })

  it('asks for less than two rounds a minute', () => {
    for (const r of reports) expect(RING.reduce((n, s) => n + (r.count[s] ?? 0), 0) / r.minutes).toBeLessThan(2)
  })

  it('never waits longer than a minute', () => {
    for (const r of reports) expect(r.longestIdle).toBeLessThanOrEqual(60)
  })

  it('never sees the same obstacle for ten minutes', () => {
    for (const r of reports) expect(r.longestStall).toBeLessThan(10)
  })

  it('uses all six stations, none of them for more than a quarter of the time', () => {
    for (const r of reports) for (const s of RING) {
      expect(r.g.rounds[s]).toBeGreaterThan(2)
      expect(r.spent[s]! / r.minutes).toBeLessThan(0.25)
    }
  })

  it('meets the Meteor early and the reunion a few times', () => {
    for (const r of reports) {
      expect(r.reunionsAt.length).toBeGreaterThanOrEqual(3)
      expect(r.reunionsAt[0]).toBeLessThan(15)
      expect(r.lossAt).toBeLessThan(r.minutes)
    }
  })
})

describe('what the player is told', () => {
  it('suggests a swap only if the whole journey gets further, and never goes round in circles', () => {
    let swaps = 0
    for (const seed of SEEDS) for (const minutes of [3, 8, 14]) {
      const { g } = runBot({ seed, limit: minutes * 60 })
      const all = E.travellers(g)
      // The test player travels with a good group already, so begin with every possible one.
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) for (let k = j + 1; k < all.length; k++) {
        g.team = [all[i], all[j], all[k]]
        const seen = new Set([[...g.team].sort().join()])
        for (;;) {
          const before = E.look(g, { plan: 'push' }).steps
          const best = E.tradesFor(g).filter((t) => t.steps > 0).sort((a, b) => b.gain - a.gain)[0]
          if (!best) break
          expect(E.setTeam(g, g.team.map((h) => (h === best.out ? best.into : h)))).toBe(true)
          expect(E.look(g, { plan: 'push' }).steps).toBe(before + best.steps)
          const team = [...g.team].sort().join()
          expect(seen.has(team)).toBe(false)
          seen.add(team)
          swaps++
        }
      }
    }
    expect(swaps).toBeGreaterThan(20)
  }, 30_000)

  it('names exactly the levels that get the group past what stops it', () => {
    let told = 0
    for (const seed of SEEDS) for (const minutes of [3, 8, 14, 25]) {
      const { g } = runBot({ seed, limit: minutes * 60 })
      const wall = E.look(g, { plan: 'push' }).stop
      if (!wall) continue
      for (const s of RING.filter((q) => E.isOpen(g, q))) {
        const n = E.levelsPast(g, s, wall.step)
        if (n === null) continue
        told++
        const steps = (more: number) => E.look(g, { plan: 'push', levels: { ...g.levels, [s]: g.levels[s] + more } }).steps
        expect(steps(n)).toBeGreaterThan(wall.step)
        expect(steps(n - 1)).toBeLessThanOrEqual(wall.step)
      }
    }
    expect(told).toBeGreaterThan(20)
    // Sixteen whole games: close to the usual limit once every test file runs at the same time.
  }, 30_000)

  it('explains every station in a few short lines, and notices when it is done', () => {
    for (const s of RING) {
      expect(GUIDE[s].length).toBeLessThanOrEqual(4)
      for (const seed of SEEDS) {
        const g = started(seed)
        const p = E.puzzleOf(g, s)
        for (const line of GUIDE[s]) {
          const text = typeof line.text === 'string' ? line.text : line.text(p)
          expect(text.length).toBeLessThanOrEqual(90)
          expect(text).not.toContain('undefined')
          // A fresh puzzle is never solved already.
          expect(line.goal?.(p) ?? false).toBe(false)
        }
        if (p.type === 'forge') {
          const all = p.orbs.flatMap((a) => p.orbs.flatMap((b) => p.orbs.map((c) => [a, b, c]))).filter(([a, b, c]) => a !== b && b !== c && a !== c)
          p.orbs = all.sort((a, b) => forgeValue(b) - forgeValue(a))[0]
          expect(GUIDE.forge.some((q) => q.goal?.(p))).toBe(true)
          expect(E.stars(g, 'forge')).toBe(4)
        }
      }
    }
  })
})

describe('the real tempo', () => {
  const EVENING = 90 * 60

  // Takes about ten seconds, so the browser gets it ready-made. After a change to TEMPOS.real: VITE_SAVES=1 npx vitest run tests/journey.test.ts -u
  it.runIf(import.meta.env.VITE_SAVES)('writes the games to start from', async () => {
    let g = E.newGame(1, 'real')
    const out = [1, 2, 3].map((evening) => {
      g = runBot({ seed: 1, tempo: 'real', from: g, limit: EVENING, luck: evening }).g
      // The night after it.
      E.away(g, E.MAX_AWAY)
      return JSON.parse(E.serialize(g))
    })
    await expect(JSON.stringify(out) + '\n').toMatchFileSnapshot('../src/journey/saves.json')
  }, 120_000)

  it('has games to start from, further every evening', () => {
    const games = saves.map((s) => E.deserialize(JSON.stringify(s))!)
    expect(games).toHaveLength(3)
    let last = 0
    for (const g of games) {
      expect(g).toMatchObject({ tempo: 'real', seed: 1 })
      expect(g.best).toBeGreaterThan(last)
      last = g.best
      expect(g.rest).toBeGreaterThan(0)
      E.advance(g, 30)
    }
  })

  it('gives the first evening enough to do', () => {
    const r = runBot({ seed: 1, tempo: 'real', limit: EVENING })
    expect(r.g.best).toBeGreaterThanOrEqual(9)
    expect(r.longestIdle).toBeLessThan(10 * 60)
  }, 30_000)
})

it('random numbers are fair enough', () => {
  const r = rng(1)
  const n = Array.from({ length: 4000 }, r)
  expect(Math.abs(n.reduce((a, b) => a + b, 0) / 4000 - 0.5)).toBeLessThan(0.02)
})
