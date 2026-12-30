// A test player who thinks for a while before every decision. Plays like somebody who understands the rules, not like a machine that knows the map.
import { CHAPTERS, LASTING, node, type ChapterId, type NodeId } from './content'
import * as E from './engine'
import { bestOf, isNew, lessIsMore, rate, starsFor, type Answer, type Boss, type HeroId, type Party, type Puzzle } from './puzzles'
import { rng, shuffle } from '../journey/random'

/** Seconds the player needs, guessed. */
const THINK = { scene: 6, first: 35, better: 22, again: 8, step: 1.8, routine: 0.9, learn: 6 }

export interface Log { g: E.Game; lines: string[]; clicks: number; reunion: number | null; end: number | null; hand: Partial<Record<NodeId, number>>; handLearned: Partial<Record<NodeId, number>>; runs: { sec: number; path: number; clicks: number }[]; /** What was decided on every run. */ trips: { path: NodeId[]; news: number }[] }

interface Way { path: NodeId[]; bills: number; news: number; left: number; used: number }
/** Every way from here on that could be worth it. One that is behind another one in everything, at the same place with the same things in the bag, is left out. */
function ways(g: E.Game): Way[] {
  const out: Way[] = []
  const been = new Map<string, number[][]>()
  const go = (q: E.Game, path: NodeId[], bills: number, news: number) => {
    const key = `${q.run.at} ${[...q.run.items].sort().join()} ${CHAPTERS[g.chapter].all.filter((id) => node(id).once && q.done[id]).join()}`
    const mine = [q.run.h, q.run.bills, bills, news, -q.run.used]
    const all = been.get(key) ?? []
    if (all.some((a) => a.every((x, i) => x >= mine[i]))) return
    been.set(key, [...all.filter((a) => !a.every((x, i) => x <= mine[i])), mine])
    out.push({ path, bills, news, left: q.run.h, used: q.run.used })
    for (const o of E.optionsFrom(q, q.run.at)) {
      if (!o.ok) continue
      // Back from a side quest: simply go on from there.
      if (E.isBack(q, o.id)) {
        go({ ...q, run: { ...q.run, at: o.id } }, [...path, o.id], bills, news)
        continue
      }
      const n = node(o.id)
      const stars = Math.max(E.possible(q, o.id), E.likely(q, o.id))
      const better = Math.max(0, stars - (g.stars[o.id] ?? 0))
      // Nobody knows what comes behind something new.
      const fresh = !g.done[o.id]
      const next = { ...q, suit: q.suit || n.gives === 'suit', eggs: n.gives && LASTING.includes(n.gives) ? [...q.eggs, n.gives] : q.eggs, run: { ...q.run, ...E.behind(q, o.id, stars) }, done: n.once || n.times ? { ...q.done, [o.id]: (q.done[o.id] ?? 0) + 1 } : q.done }
      const got = bills + E.billsOf(o.id, stars)
      const worth = news + (fresh ? 4 : n.times ? 3 : 0) + better
      if (fresh) out.push({ path: [...path, o.id], bills: got, news: worth, left: next.run.h, used: next.run.used })
      else go(next, [...path, o.id], got, worth)
    }
  }
  go(g, [], 0, 0)
  return out
}

/** The best answer with one star less than possible. */
function worse(p: Puzzle, with_: Party): Answer {
  const best = bestOf(p, with_)
  const goal = starsFor(p, best.value) - 1
  if (isNew(p)) return goal > 0 ? p.goals[goal - 1] : lessIsMore(p) ? p.goals[0] + 5 : 0
  const r = rng(3)
  for (let k = 0; k < 4000; k++) {
    const any = p.type === 'reactor' ? with_.crew.map(() => Math.floor(r() * (p.doors.length + 1)) - 1) : p.type === 'bar' ? shuffle(p.guests.map((_, i) => i), r) : p.type === 'forge' ? shuffle(with_.marbles, r).slice(0, p.sockets) : Array.from({ length: (p as Boss).limit }, () => with_.crew[Math.floor(r() * with_.crew.length)])
    if (rate(p, with_, any) === Math.max(0, goal)) return any
  }
  return []
}

/** Whoever takes that many turns goes round in circles. Playing a whole chapter takes about 8,000. */
const TURNS = 60_000

export function runBot({ limit = 7200, stopAtEnd = true, slow = 1, sloppy = false, wants, aim = false, start, until, chapter = 1 }: { limit?: number; stopAtEnd?: boolean; slow?: number; sloppy?: boolean; /** Goes there before anything else, whenever there is time for it. */ wants?: NodeId; /** And as quickly as possible. */ aim?: boolean; /** Goes on from there instead of a new game. */ start?: E.Game; until?: (g: E.Game) => boolean; chapter?: ChapterId } = {}): Log {
  const g = start ?? E.newGame(chapter)
  const last = g.clock + limit
  const log: Log = { g, lines: [], clicks: 0, reunion: null, end: null, hand: {}, handLearned: {}, runs: [], trips: [] }
  const tries: Record<string, number> = {}
  const tried: Partial<Record<NodeId, string>> = {}
  let started = g.clock
  let clicks = 0
  let runs = g.runs
  let looked = -1
  let purse = 0
  const stamp = () => `${String(Math.floor(g.clock / 60)).padStart(2)}:${String(Math.floor(g.clock % 60)).padStart(2, '0')}`
  const say = (text: string) => log.lines.push(`${stamp()} ${text}`)
  const think = (sec: number) => E.advance(g, sec)
  const click = () => (clicks++, log.clicks++)

  for (let turn = 0; g.clock < last && !until?.(g); turn++) {
    if (turn > TURNS) throw new Error(`Still going round in circles after ${TURNS} turns: run ${g.runs + 1}, at ${g.run.at}`)
    if (g.runs > runs) {
      log.runs.push({ sec: g.clock - started, path: g.last?.path.length ?? 0, clicks })
      say(`-- run ${g.runs}: ${g.last?.path.length} stops to ${g.last?.path.at(-1)}, +${g.last?.got} bills, news ${g.last?.news}, ${clicks} clicks, ${Math.round(g.clock - started)} s, level ${E.level(g).n}, purse ${purse}`)
      log.trips.push({ path: g.last?.path ?? [], news: g.last?.news ?? 0 })
      started = g.clock
      clicks = 0
      runs = g.runs
    }
    if (g.reunions && log.reunion === null) log.reunion = g.clock
    if (g.ended && log.end === null) {
      log.end = g.clock
      if (stopAtEnd) break
    }
    if (g.scene) {
      think(THINK.scene)
      click()
      E.closeScene(g)
      continue
    }
    // Learn what was done by hand most often.
    if (g.reunions && E.free(g) > 3) {
      const value = (what: E.Lesson) => (what === 'train' ? 3 : what === 'practice' ? 5 : E.isSkill(what) ? (g.last?.path ?? []).filter((id) => node(id).skill === what).reduce((n, id) => n + E.hoursOf(g, id), 0) / 8 : (g.hand[what] ?? 0) + 3) / (E.lessonPrice(g, what) ?? 99)
      const want = E.lessons(g).sort((a, b) => value(b) - value(a))[0]
      // One stop more on the way walked last, if that is worth more.
      const next = E.nextStops(g).find((q) => g.last?.path.includes(q))
      const price = E.stepPrice(g)
      if (next && E.stopsLeft(g) > 0) {
        think(2)
        click()
        E.addStop(g, next)
        continue
      }
      if (next && E.canBuyStep(g) && E.free(g) >= price && 4 / price > (want ? value(want) : 0)) {
        think(THINK.learn / 2)
        click()
        E.buyStep(g)
        say(`walks on to ${next} for ${price}, ${E.free(g)} memories left`)
        continue
      }
      if (want && E.free(g) >= E.lessonPrice(g, want)!) {
        think(THINK.learn)
        click()
        if (!E.isSkill(want) && node(want as NodeId)) log.handLearned[want as NodeId] = g.hand[want as NodeId] ?? 0
        E.learn(g, want)
        say(`learned ${want}, ${E.free(g)} memories left`)
        continue
      }
    }
    if (g.run.phase === 'play') {
      const id = g.run.to!
      const p = node(id).puzzle!
      const key = JSON.stringify([g.crew, p.type === 'forge' ? g.marbles : 0, p.type === 'boss' ? E.has(g, 'opener') : 0])
      const first = !tried[id]
      const better = tried[id] !== key
      const best = bestOf(p, E.party(g))
      think((first ? THINK.first : better ? THINK.better : THINK.again) * (p.type === 'boss' && !first ? 1.3 : 1) * slow)
      for (let i = 0; i < (typeof best.answer === 'number' ? 8 : best.answer.length + 1); i++) click()
      // Somebody sloppy misses something the first two times.
      const missed = sloppy && (tries[key + id] = (tries[key + id] ?? 0) + 1) < 3
      const stars = E.solve(g, missed ? worse(p, E.party(g)) : best.answer)
      tried[id] = key
      if (first || better) say(`${node(id).name}: ${'*'.repeat(stars ?? 0) || 'no star'} (${g.run.result!.hours.toFixed(0)} h of ${g.run.h.toFixed(0)})`)
      continue
    }
    // Somebody knows it by heart, but the group could do better by now.
    const ahead = g.run.phase === 'walk' ? g.run.to! : null
    if (ahead && E.isLearned(g, ahead) && !g.again.includes(ahead) && E.possible(g, ahead) > (g.stars[ahead] ?? 0)) {
      click()
      E.toggleAgain(g, ahead)
    }
    // Something new first, and what is closest of that. Otherwise the way with the most bills.
    const worth = (w: Way) => (w.path.some((id) => !g.done[id]) ? 1e6 + w.left * 100 : 0) + w.bills + w.news * 8 + (wants && w.path.includes(wants) ? 1e8 - (aim ? w.used * 1e4 : 0) : 0)
    const pick = () => ways(g).filter((w) => w.path.length).sort((a, b) => worth(b) - worth(a) || b.left - a.left)[0]
    const stops = (path: NodeId[]) => {
      const end = path.findIndex((id) => !g.done[id] || node(id).once)
      return E.trim(g, end < 0 ? path : path.slice(0, end))
    }
    // Also if the group has just set off by itself: the plan can be changed at any time, and nobody watches the same run for ever.
    if (E.atStart(g) && (E.coming(g) || (g.run.auto && g.run.phase === 'walk' && !g.last?.news)) && looked < g.runs) {
      looked = g.runs
      const way = stops(pick().path)
      if (way.join() !== E.planned(g).join()) {
        think(3)
        click()
        E.setPlan(g, way)
      }
    }
    if (E.stuck(g) && g.run.byHand && E.options(g).length) {
      think(THINK.step)
      click()
      E.giveUp(g)
      continue
    }
    if (g.run.phase === 'choose' && !E.coming(g) && !E.stuck(g)) {
      const best = pick()
      // Something is for sale, but nothing worth going on for.
      if (!best) {
        click()
        E.giveUp(g)
        continue
      }
      const next = best.path[0]
      const routine = (g.done[next] ?? 0) > 1
      think(routine ? THINK.routine : THINK.step)
      click()
      if (g.plan.length && E.atStart(g)) {
        if (stops(best.path).join() !== E.planned(g).join()) {
          E.setPlan(g, stops(best.path))
          think(2)
        }
      }
      if (!g.done[next]) say(`new: ${node(next).name}, ${E.hoursOf(g, next, E.possible(g, next)).toFixed(0)} h of ${g.run.h.toFixed(0)}`)
      if (!E.go(g, next)) throw new Error(`cannot go to ${next}`)
      purse = g.run.bills
      continue
    }
    think(0.1)
  }
  log.hand = g.hand
  return log
}
