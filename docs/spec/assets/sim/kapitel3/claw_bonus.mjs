// The claw machine with a bonus: a coin comes back once per friend, either for the first wish that comes true or for both.
// Compares the two rules on random machines, or looks for a machine where the order matters and the best way can be reasoned out.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/claw_bonus.mjs compare|search [seed] [seconds] [coins] [none|first|both] [people the first time], or: board sg,jm,…
import { random } from './random.mjs'
const [mode = 'compare', seed = 1, secs = 30, coins = 5, rule = 'both'] = process.argv.slice(2)
const KINDS = 'sgjmB', WISH = ['Bs', 'mj', 'jB', 'sm', 'gs', 'jg'].map((w) => [...w].map((k) => KINDS.indexOf(k))), WHO = ['cl', 'ai', 'he', 'ba', 'vi', 'ci']
const rnd = random(Number(seed) || 7), pick = (l) => l[Math.floor(rnd() * l.length)]
const SETS = Array.from({ length: 64 }, (_, s) => { const d = [0, 0, 0, 0, 0]; WISH.forEach((w, i) => { if (s & (1 << i)) w.forEach((k) => d[k]++) }); return { s, n: WISH.filter((_, i) => s & (1 << i)).length, d } }).sort((a, b) => b.n - a.n)
const happy = (bag, n) => SETS.find((x) => x.s < 1 << n && x.d.every((c, k) => bag[k] >= c)).n
/** How many of them can have at least one of their two. */
function some(bag, n) {
  const by = [[], [], [], [], []]
  const give = (i, seen) => WISH[i].some((k) => { if (seen.has(k)) return false; seen.add(k); if (by[k].length < bag[k]) { by[k].push(i); return true } const at = by[k].findIndex((j) => give(j, seen)); if (at < 0) return false; by[k][at] = i; return true })
  let all = 0
  for (let i = 0; i < n; i++) if (give(i, new Set())) all++
  return all
}
/** Every depth that can be reached with the coins there are, and how many are happy there. */
function reach(piles, n, base, by) {
  const seen = new Map(), bagOf = (d) => { const b = [0, 0, 0, 0, 0]; piles.forEach((p, i) => p.slice(0, d[i]).forEach((k) => b[k]++)); return b }
  const start = piles.map(() => 0), todo = [start]
  seen.set(start.join(), { d: start, h: 0, plus: 0 })
  for (let t = 0; t < todo.length; t++) {
    const d = todo[t], at = seen.get(d.join())
    if (d.reduce((a, b) => a + b, 0) >= base + at.plus) continue
    piles.forEach((p, i) => {
      if (d[i] >= p.length) return
      const e = d.map((x, k) => x + (k === i)), key = e.join()
      if (seen.has(key)) return
      const bag = bagOf(e), h = happy(bag, n)
      seen.set(key, { d: e, h, plus: by === 'none' ? 0 : by === 'both' ? h : some(bag, n) }); todo.push(e)
    })
  }
  return seen
}
const sum = (d) => d.reduce((a, b) => a + b, 0)
/** The ways that really differ: nothing in them can be left out. */
const least = (r, goal) => [...r.values()].filter((x) => x.h >= goal && x.d.every((n, i) => !n || (r.get(x.d.map((m, k) => m - (k === i)).join())?.h ?? 0) < goal)).map((x) => x.d)
const top = (r) => Math.max(...[...r.values()].map((x) => x.h))
/** Digs in a random order down to that depth. How often do the coins last? */
function orders(piles, to, r, base, times = 60) {
  let ok = 0
  for (let t = 0; t < times; t++) {
    const d = piles.map(() => 0)
    let n = 0, fine = true
    while (fine && d.some((x, i) => x < to[i])) { if (n >= base + (r.get(d.join())?.plus ?? -99)) { fine = false; break } d[pick(d.flatMap((x, i) => (x < to[i] ? [i] : [])))]++; n++ }
    if (fine) ok++
  }
  return ok / times
}
/** Always digs for the nearest wish that is still open, as long as there are coins. */
function nearest(piles, n, r, base) {
  const d = piles.map(() => 0)
  for (let c = 0; ; c++) {
    const at = r.get(d.join())
    if (c >= base + at.plus) return at.h
    const bag = [0, 0, 0, 0, 0], all = SETS.find((x) => x.s === (1 << n) - 1).d
    piles.forEach((p, i) => p.slice(0, d[i]).forEach((k) => bag[k]++))
    const far = piles.map((p, i) => { const j = p.findIndex((k, z) => z >= d[i] && bag[k] < all[k]); return j < 0 ? 99 : j - d[i] }), m = Math.min(...far)
    if (m === 99) return at.h
    d[pick(far.flatMap((x, i) => (x === m ? [i] : [])))]++
  }
}
const machine = () => Array.from({ length: 5 }, () => Array.from({ length: pick([2, 3, 3, 4]) }, () => pick([0, 0, 1, 1, 2, 2, 3, 3, 4])))
/** Clicks any pile until the coins are gone. */
function blind(piles, r, base) {
  const d = piles.map(() => 0)
  for (let c = 0; ; c++) {
    const at = r.get(d.join()), can = piles.flatMap((p, i) => (d[i] < p.length ? [i] : []))
    if (c >= base + at.plus || !can.length) return at.h
    d[pick(can)]++
  }
}
const until = Date.now() + secs * 1000
if (mode === 'board') {
  // One machine, given as words: how many ways lead to three stars, and how often somebody gets there without thinking.
  const piles = process.argv[3].split(',').map((w) => [...w].map((k) => KINDS.indexOf(k)))
  for (const [by, from, to] of [['none', 8, 11], ['first', 4, 7], ['both', 5, 8]]) for (let base = from; base <= to; base++) console.log(by, base, 'coins', [3, 4, 5, 6].map((n) => {
    const r = reach(piles, n, base, by), v = top(r), rate = (f, goal) => Math.round((100 * Array.from({ length: 400 }, f).filter((x) => x >= goal).length) / 400), goal = Math.min(v, 4)
    return `${n}: ${v} (${least(r, goal).length} ways, any order ${Math.round(100 * Math.max(...least(r, goal).map((d) => orders(piles, d, r, base, 200))))} %, nearest ${rate(() => nearest(piles, n, r, base), goal)} %, blind ${rate(() => blind(piles, r, base), goal)} %)`
  }).join('  '))
} else if (mode === 'compare') {
  // The same number of grabs in the end, so that the rules can be compared: with a bonus fewer coins to begin with.
  const res = {}
  while (Date.now() < until) {
    const piles = machine()
    for (const [by, base] of [['none', 9], ['first', 5], ['both', 6]]) {
      const r = reach(piles, 5, base, by), best = top(r), ways = [...r.values()].filter((x) => x.h === best), to = ways.reduce((a, b) => (b.d.reduce((x, y) => x + y, 0) < a.d.reduce((x, y) => x + y, 0) ? b : a)).d
      const q = (res[by] ??= { n: 0, best: 0, ways: 0, order: 0, near: 0, joins: 0 })
      q.n++; q.best += best; q.ways += ways.length; q.order += orders(piles, to, r, base, 20)
      q.near += Array.from({ length: 10 }, () => nearest(piles, 5, r, base)).filter((x) => x >= best).length / 10
      q.joins += top(reach(piles, 6, base, by)) - best
    }
  }
  for (const [by, q] of Object.entries(res)) console.log(by, `${q.n} machines, happy ${(q.best / q.n).toFixed(2)}, ways ${(q.ways / q.n).toFixed(1)}, any order works ${Math.round((100 * q.order) / q.n)} %, nearest wish is best ${Math.round((100 * q.near) / q.n)} %, sixth friend adds ${(q.joins / q.n).toFixed(2)}`)
} else {
  const base = Number(coins)
  let tried = 0
  while (Date.now() < until) {
    const piles = machine()
    if (new Set(piles.flat()).size < 5) continue
    tried++
    // The second star with the group that comes first, the third one with whoever joins next. Nobody gets either by clicking around.
    const first = Number(process.argv[7] ?? 3), late = first + 1, at = (n) => r[n - 3], r = [3, 4, 5, 6].map((n) => reach(piles, n, base, rule)), v = r.map(top)
    if (v[first - 3] !== 3 || v[late - 3] !== 4) continue
    const ways = least(at(late), 4)
    if (ways.length < 2) continue
    const rate = (f, goal, times = 100) => Math.round((100 * Array.from({ length: times }, f).filter((x) => x >= goal).length) / times)
    const blinds = [rate(() => blind(piles, at(first), base), 3), ...[4, 5, 6].filter((n) => n >= late).map((n) => rate(() => blind(piles, at(n), base), 4))]
    if (blinds[0] > 25 || blinds.slice(1).some((x) => x > 15)) continue
    const near = [4, 5, 6].filter((n) => n >= late).map((n) => rate(() => nearest(piles, n, at(n), base), 4))
    if (near[0] > 40 || near.some((x) => x > 60)) continue
    console.log(JSON.stringify({ piles: piles.map((p) => p.map((k) => KINDS[k]).join('')), coins: base, best: v, ways: ways.map((d) => d.join('')), order: Math.round(100 * Math.max(...ways.map((d) => orders(piles, d, at(late), base, 100)))), blinds, near }))
  }
  console.log(tried, 'machines')
}
