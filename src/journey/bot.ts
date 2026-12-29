// The test player: plays by the same rules as you, with rough reading and thinking times. Measures the pace and makes the saves to start from later on.
import { BREEDS, HEROES, PLACES, RING, STATIONS, item, type HeroId, type ItemId, type StationId } from './content'
import * as E from './engine'
import { exchange, kingReady } from './duel'
import { childOf, covered, raidLoot, riddles, rng, shuffle, starsOf, type Puzzle, type Rng } from './puzzles'

/** Seconds a person needs, reading included. Guesses, to be corrected by real play. */
const THINK = {
  fork: 9, turn: 4, boss: 8, again: 3, raid: 24, forge: 15, fort: 15, ranch: 11, bar: 8, stage: 46, plan: 4, team: 8,
  reunion: 20, remember: 14, intro: 8, meteor: 7, loss: 16, rescue: 18,
}
/** On top of every round: the little scene at the end, and finding the next station. */
const ROUND_EXTRA = 3
export type Activity = keyof typeof THINK | 'idle'

export interface BotOptions {
  seed: number
  tempo?: E.TempoId
  /** Stop after so many seconds. */
  limit?: number
  /** Stop at this many rescues. */
  rescues?: number
  /** Continue from here. */
  from?: E.Game
  /** Seconds of play per evening, with a night in between. */
  evening?: number
  /** Stations to hand over first. */
  dislikes?: StationId[]
  /** Another number, other mistakes and lucky guesses in the same world. */
  luck?: number
}

export interface BotReport {
  g: E.Game
  done: boolean
  minutes: number
  /** Minutes and number per activity. */
  spent: Partial<Record<Activity, number>>
  count: Partial<Record<Activity, number>>
  /** Longest stretch with nothing to do, in seconds. */
  longestIdle: number
  /** Longest stretch without a new step since the last reunion, in minutes. */
  longestStall: number
  /** Most journeys in a row without a new step. */
  longestSame: number
  log: string[]
  /** Minute of the first time she dies, and of every reunion. */
  lossAt: number
  reunionsAt: number[]
  starsAvg: number
}

const clockText = (s: number) => `${String(Math.floor(s / 60)).padStart(2)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function runBot(o: BotOptions): BotReport {
  const g = o.from ? structuredClone(o.from) : E.newGame(o.seed, o.tempo)
  const r = rng(o.seed * 31 + 3 + (o.luck ?? 0) * 1009)
  const limit = o.limit ?? 3 * 3600
  const start = g.clock
  const out: BotReport = { g, done: false, minutes: 0, spent: {}, count: {}, longestIdle: 0, longestStall: 0, longestSame: 0, log: [], lossAt: 0, reunionsAt: [], starsAvg: 0 }
  let idle = 0
  let bestRun = g.runs
  let lastBest = g.best
  let newsAt = start
  let checked = -1
  let lastSum = -1
  let nights = 0
  let lastStation: StationId | null = null
  let starSum = 0
  let starN = 0

  const say = (text: string) => out.log.push(`${clockText(g.clock)} ${text}`)
  const spend = (a: Activity, sec: number, text: string) => {
    out.spent[a] = (out.spent[a] ?? 0) + sec / 60
    out.count[a] = (out.count[a] ?? 0) + 1
    say(`${a.padEnd(8)} ${text}`)
    idle = 0
    E.advance(g, sec, watch)
  }
  const watch = (e: E.GameEvent) => {
    if (e.type === 'new' && e.step % E.PER_PLACE === 0) say(`  > new place: ${E.placeName(e.step)}`)
    if (e.type === 'open') say(`  > ${STATIONS[e.station].name} opens`)
    if (e.type === 'found' && e.first) say(`  > found ${item(e.item).name}${item(e.item).stays ? ' for good' : ''}`)
    if (e.type === 'fall') say(`  > run ${g.runs + 1} ends at step ${g.run.i} (${E.placeName(g.run.i)})${g.run.stop ? `, ${g.run.stop.kind} ${Math.round(g.run.stop.need)}h, ${Math.round(g.run.stop.left)}h left` : ''}`)
    if (e.type === 'arrive') {
      say(`  > ARRIVED with ${Math.round(e.share * 100)}%${e.saved ? ', SAVED' : ''}`)
      if (!out.lossAt) out.lossAt = (g.clock - start) / 60
    }
  }

  while (g.clock - start < limit) {
    if (g.rescues >= (o.rescues ?? 1)) {
      out.done = true
      break
    }
    if (o.evening && g.clock - start >= (nights + 1) * o.evening) {
      nights++
      g.rest = Math.min(2 * E.MAX_AWAY, g.rest + E.MAX_AWAY)
      say(`  > night ${nights}`)
    }
    if (g.best !== lastBest) {
      out.longestStall = Math.max(out.longestStall, (g.clock - newsAt) / 60)
      out.longestSame = Math.max(out.longestSame, g.runs - bestRun)
      newsAt = g.clock
      lastBest = g.best
      bestRun = g.runs
    }

    if (g.scene === 'reunion') {
      const posts = choosePosts(g)
      const auto = chooseAuto(g, o.dislikes)
      spend('remember', THINK.remember, `${Object.entries(posts).map(([s, h]) => `${h} in the ${STATIONS[s as StationId].name}`).join(', ')}; by itself: ${auto.join(', ') || 'nothing'} (${g.dejavu} points)`)
      if (!E.remember(g, { posts, auto })) E.remember(g)
      continue
    }
    if (g.scene) {
      const s = g.scene
      spend(s, THINK[s], '')
      E.closeScene(g)
      continue
    }

    if (g.run.phase === 'choose') {
      const step = E.currentStep(g)!
      if (step.type === 'fork') {
        const w = chooseWay(g)
        const way = step.ways[w]
        spend('fork', THINK.fork, `${E.placeName(step.i)}: ${way.route}, ${way.name} (${way.kind} ${Math.round(E.offer(g, w).cost)}h of ${Math.round(g.run.h)}h, +${way.amount} ${way.gives ?? '-'})`)
        E.choose(g, w)
      } else {
        const boss = PLACES[step.place].boss
        const tried = g.tried[step.i] ?? []
        // The hint gives it away most of the time.
        const a = r() < 0.7 ? boss.right : shuffle([0, 1, 2].filter((x) => !tried.includes(x)), r)[0]
        spend(tried.length ? 'again' : 'boss', tried.length ? THINK.again : THINK.boss, `${boss.name}: ${boss.attacks[a]}${a === boss.right ? '' : ' (wrong)'}`)
        E.attack(g, a, watch)
      }
      continue
    }

    // Once per journey: is there a better way to travel? When nothing changes for long, only now and then.
    const sum = RING.reduce((n, s) => n + g.levels[s], g.dejavu)
    if (checked !== g.runs && (g.same < 60 || sum !== lastSum || g.runs % 6 === 0)) {
      checked = g.runs
      lastSum = sum
      if (E.canReunite(g) && g.runs - bestRun >= 4) {
        const now = E.lookAhead(g)
        const then = E.lookAfter(g)
        if (E.reunionPays(g, now, then)) {
          spend('reunion', THINK.reunion, `+${E.gainOf(g).all} Déjà vu, reach ${E.reach(now).toFixed(1)} -> ${E.reach(then).toFixed(1)}`)
          out.reunionsAt.push(Math.round((g.clock - start) / 60))
          E.reunite(g)
          continue
        }
      }
      if (g.runs > 1) {
        const team = bestTeam(g)
        if (team) {
          spend('team', THINK.team, team.join(' + '))
          E.setTeam(g, team)
          continue
        }
        const plan = bestPlan(g)
        if (plan !== g.plan) {
          const l = E.look(g, { plan })
          spend('plan', THINK.plan, `${plan}: reach ${l.steps}, +${RING.reduce((n, s) => n + l.haul[s], 0)} crates`)
          E.setPlan(g, plan)
          continue
        }
        // What stays for good is worth a journey of its own.
        const fetch = E.questsFor(g).filter((q) => q.ready && q.gain > 0.03 && g.pins[q.place] !== q.way).sort((a, b) => b.gain - a.gain)[0]
        if (fetch) {
          spend('turn', THINK.turn, `side quest in ${E.placeName(fetch.place * E.PER_PLACE)}: ${fetch.gain.toFixed(2)} further`)
          E.pin(g, fetch.place, fetch.way)
          checked = -1
          continue
        }
      }
    }

    const desk = RING.map((s) => ({ s, d: E.deskOf(g, s), auto: g.auto.includes(s) })).filter((q) => q.d === 'ready' && !(q.auto && !E.yours(g, q.s) && o.dislikes?.includes(q.s)))
    // First what helps against the next wall or is half price, rather not the same game twice in a row; stations that run by themselves can wait.
    const wall = E.look(g, { plan: 'push' }).stop
    const pull = (q: { s: StationId; auto: boolean }) =>
      (wall && E.stationFor(wall.kind) === q.s ? 2 : 0) + (g.goods[q.s] ? 1 : 0) - (q.s === lastStation ? 1.5 : 0) - g.levels[q.s] * 0.15 - (q.auto ? 3 : 0)
    const ready = desk.sort((a, b) => pull(b) - pull(a))[0]
    if (ready) {
      const s = (lastStation = ready.s)
      const before = E.look(g).steps
      solve(g, s, r)
      const n = E.stars(g, s)
      spend(s, THINK[s] + ROUND_EXTRA, `level ${g.levels[s] + 1} for ${E.priceOf(g, s)} crates${g.goods[s] ? ' (half price)' : ''}, ${n} stars`)
      const res = E.play(g, s)
      if (res) {
        starSum += res.stars
        starN++
        const after = E.look(g).steps
        if (after > before) say(`  > reach ${before} -> ${after}`)
      }
      continue
    }

    // Nothing to do: watch the journey.
    const dt = 0.25
    E.advance(g, dt, watch)
    out.spent.idle = (out.spent.idle ?? 0) + dt / 60
    idle += dt
    out.longestIdle = Math.max(out.longestIdle, idle)
  }
  out.minutes = (g.clock - start) / 60
  out.starsAvg = starSum / Math.max(1, starN)
  return out
}

function chooseWay(g: E.Game): number {
  const step = E.currentStep(g)!
  let best = 0
  let most = -Infinity
  step.ways.forEach((w, i) => {
    const o = E.offer(g, i)
    if (!o.ok) return
    // Time is the life bar: a way is worth its crates, measured in rounds, minus its share of what is left.
    const find = E.roadOf(g)[step.i + 1].ways[i].find
    const v = (w.gives ? w.amount / E.priceOf(g, w.gives) : 0) + (find && !g.finds.includes(find) && !item(find).stays ? 1.2 : 0) - (2.5 * o.cost) / g.run.h
    if (v > most) {
      most = v
      best = i
    }
  })
  return best
}

/** Farm until a push breaks new ground, or is in time for her. */
function bestPlan(g: E.Game): E.Plan {
  const far = E.look(g, { plan: 'push' })
  return far.steps > g.top || (g.lost && !far.stop && far.left / far.budget >= g.goal) ? 'push' : 'farm'
}

function bestTeam(g: E.Game): HeroId[] | null {
  const pool = E.travellers(g)
  const score = (team: HeroId[]) => E.reach(E.look(g, { team, plan: 'push' }))
  let best: HeroId[] | null = null
  let most = score(g.team) + 0.35
  for (const a of pool) for (const b of pool) for (const c of pool) {
    if (!(a < b && b < c)) continue
    const v = score([a, b, c])
    if (v >= most) {
      most = v
      best = [a, b, c]
    }
  }
  return best
}

/** Posts one after the other, always the one that gets the group the furthest. */
function choosePosts(g: E.Game): E.Posts {
  let posts: E.Posts = {}
  for (let n = 0; n < E.postsDue(g); n++) {
    const taken = Object.values(posts)
    const all = E.postStations(g).filter((s) => !posts[s]).flatMap((s) => E.heroes(g).filter((h) => !taken.includes(h) && E.fits(h, s)).map((h): E.Posts => ({ ...posts, [s]: h })))
    const best = all.map((p) => ({ p, v: E.reach(E.lookPosted(g, p)) })).sort((x, y) => y.v - x.v)[0]
    if (best) posts = best.p
  }
  return posts
}

/** What takes the longest by hand runs itself first. */
function chooseAuto(g: E.Game, dislikes: StationId[] = []): StationId[] {
  const time = (s: StationId) => THINK[s] * g.ever[s] + (dislikes.includes(s) ? 1e6 : 0)
  return [...g.auto, ...E.freeStations(g).sort((a, b) => time(b) - time(a)).slice(0, E.owed(g))]
}

/** Plays a round about as well as a person who looks twice but does not calculate. */
function solve(g: E.Game, s: StationId, r: Rng): void {
  const p = E.puzzleOf(g, s)
  const full = p.type === 'raid' ? p.best : 4
  // In the reactor every point counts, and a symbol that fits is a start.
  const value = (q: Puzzle) => (q.type === 'raid' ? raidLoot(q) + 0.1 * q.doors.reduce((n, _, d) => n + covered(q, d).filter(Boolean).length, 0) : starsOf(q, g.seed, g.flock))
  const tryOut = (tries: number, change: () => () => void) => {
    let best = value(p)
    for (let i = 0; i < tries && best < full; i++) {
      const undo = change()
      const v = value(p)
      if (v >= best) best = v
      else undo()
    }
  }
  const swap = (a: unknown[], i: number, j: number) => () => {
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  if (p.type === 'raid') {
    tryOut(40, () => {
      const old = [...p.at]
      p.at[Math.floor(r() * 5)] = Math.floor(r() * p.doors.length)
      if (r() < 0.5) p.at[Math.floor(r() * 5)] = Math.floor(r() * p.doors.length)
      return () => (p.at = old)
    })
  } else if (p.type === 'forge') {
    tryOut(7, () => {
      const undo = swap(p.orbs, Math.floor(r() * 3), Math.floor(r() * p.orbs.length))
      undo()
      return undo
    })
  } else if (p.type === 'fort') {
    tryOut(9, () => {
      const i = Math.floor(r() * 3)
      const old = [...p.at]
      const to = Math.floor(r() * 5)
      const other = p.at.indexOf(to)
      if (other >= 0) p.at[other] = p.at[i]
      p.at[i] = to
      return () => (p.at = old)
    })
  } else if (p.type === 'ranch') {
    const open = riddles(g.flock)
    const find = BREEDS.find((b) => b.id === (p.order ?? open[0]))
    if (find && r() < 0.75) p.pair = [...find.parents!]
    else {
      const two = shuffle(g.flock, r)
      p.pair = [two[0], two[1]]
      if (childOf(two[0], two[1]) && r() < 0.5) p.pair = [two[0], two[2]]
    }
  } else if (p.type === 'bar') {
    const poor = g.supplies.bar < 2.5 * E.priceOf(g, 'bar')
    p.pick = poor ? 1 : p.jobs[0].stars > 1 ? 0 : 2
  } else {
for (let x = exchange(p, g.book); x; x = exchange(p, g.book)) {
      const any = x.options.length ? x.options[Math.floor(r() * x.options.length)] : null
      if (x.by === 'foe') E.speak(g, x.options.length && r() < (p.king ? 0.8 : 0.93) ? x.pair : any)
      // Learn as long as the Dragon King has no reason to come, then play for the points.
      else E.speak(g, x.options.find((i) => g.book.known.includes(i) === kingReady(g.book)) ?? any)
    }
  }
}
