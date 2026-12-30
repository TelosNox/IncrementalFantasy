// Battle Square, third draft: like the reactor. Everybody has two symbols, a foe goes down if all its weak spots are hit, and whoever fought sits out the next one.
// The question here is not how many ways there are, but whether the way can be reasoned out, step by step, without trying things.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/weak_spots.mjs [seed] [seconds] [fights], for the three reactors with the word reactor,
// and with [seed] [seconds] [fights] [fights before the break] for a break in which one weak spot of a later foe is struck out.
import { runnerImport } from 'vite'
import { random } from './random.mjs'
const { module: P } = await runnerImport('./src/grid/puzzles.ts')
const { module: C } = await runnerImport('./src/grid/content.ts')
const { module: Q } = await runnerImport('./src/shore/square.ts')
export const SYM = Q.SYMBOLS
const KINDS = ['guards', 'fights', 'terrain', 'errands', 'talk']
const JOINS = ['claude', 'airis', 'herring', 'barrel', 'vincent', 'cider'], crews = [3, 4, 5, 6].map((n) => JOINS.slice(0, n))
const bits = (n) => { let k = 0; for (; n; n &= n - 1) k++; return k }
const cache = new Map()
/** Every group that hits all of them, without anybody who is not needed. A group is a number, one bit per person. */
export function teams(crew, asks) {
  const key = crew.length + crew[0] + crew[3] + asks.join()
  if (cache.has(key)) return cache.get(key)
  const hits = (t) => { const has = crew.flatMap((id, i) => (t & (1 << i) ? SYM[id] : [])); return asks.every((k) => { const i = has.indexOf(k); if (i >= 0) has.splice(i, 1); return i >= 0 }) }
  const all = []
  for (let t = 1; t < 1 << crew.length; t++) if (hits(t) && !all.some((s) => (s & t) === s)) all.push(t)
  const min = all.filter((t) => !all.some((s) => s !== t && (s & t) === s))
  cache.set(key, min)
  return min
}
/** Reasons: whoever is needed here cannot be there. `meets` says which two places get in each other's way. */
export function reason(options, loot, goal, meets) {
  let all = options.map((o) => [0, ...o]), steps = 0
  const log = []
  for (let again = true; again; ) {
    again = false
    const most = all.map((o, i) => (o.some((t) => t) ? loot[i] : 0)), sum = most.reduce((a, b) => a + b, 0)
    if (sum < goal) return null
    for (let i = 0; i < all.length; i++) {
      // Without this one it is not enough any more: it has to go down.
      if (all[i][0] === 0 && all[i].length > 1 && sum - loot[i] < goal) { all[i] = all[i].slice(1); steps++; log.push(['must', i]); again = true; break }
      // Whoever is here leaves nobody for the place next to it.
      const ok = all[i].filter((t) => all.every((o, k) => k === i || !meets(i, k) || o.some((s) => !(s & t))))
      if (ok.length < all[i].length) { log.push(['not', i, all[i].filter((t) => !ok.includes(t))]); all[i] = ok; steps++; again = true; break }
      if (!ok.length) return null
    }
  }
  return { left: all, steps, solved: all.every((o) => o.length === 1), log }
}
/** The best programme, and how many plans reach the goal. */
export function solve(options, loot) {
  let states = new Map([[0, { v: 0, way: [] }]])
  options.forEach((o, i) => {
    const next = new Map()
    for (const [tired, s] of states) for (const t of [0, ...o]) if (!(t & tired)) { const v = s.v + (t ? loot[i] : 0), had = next.get(t); if (!had || v > had.v) next.set(t, { v, way: [...s.way, t] }) }
    states = next
  })
  return [...states.values()].reduce((a, b) => (b.v > a.v ? b : a))
}
export function count(options, loot, goal) {
  let states = new Map([['0 0', 1]])
  options.forEach((o, i) => {
    const next = new Map()
    for (const [k, n] of states) { const [tired, v] = k.split(' ').map(Number); for (const t of [0, ...o]) if (!(t & tired)) { const key = `${t} ${v + (t ? loot[i] : 0)}`; next.set(key, (next.get(key) ?? 0) + n) } }
    states = next
  })
  return [...states].reduce((k, [s, n]) => k + (Number(s.split(' ')[1]) >= goal ? n : 0), 0)
}
const who = (crew, t) => crew.filter((_, i) => t & (1 << i)).map((x) => x.slice(0, 2)).join('+') || '-'
if (process.argv[2] === 'reactor') {
  // The three reactors by the same measure. There everybody goes through one door only.
  const groups = [['claude', 'barrel', 'tofa'], ['claude', 'barrel', 'tofa', 'airis'], ['claude', 'barrel', 'tofa', 'airis', 'herring'], ['claude', 'barrel', 'tofa', 'airis', 'herring', 'wifi']]
  for (const node of C.CHAPTERS[1].all.map(C.node).filter((n) => n.puzzle?.type === 'reactor')) for (const crew of groups) {
    const p = node.puzzle, n = crew.length
    let best = 0, ways = 0
    for (let code = 0; code < (p.doors.length + 1) ** n; code++) {
      const at = crew.map((_, i) => (Math.floor(code / (p.doors.length + 1) ** i) % (p.doors.length + 1)) - 1), v = P.doorLoot(p, crew, at).reduce((a, b) => a + b, 0)
      best = Math.max(best, v)
      if (v >= p.goals[2]) ways++
    }
    if (best < p.goals[2]) continue
    const plain = p.doors.every((d) => !d.rule), r = plain && reason(p.doors.map((d) => teams(crew, d.asks)), p.doors.map((d) => d.loot), p.goals[2], () => true)
    console.log(node.id, n, 'best', best, 'three', p.goals[2], 'plans', (p.doors.length + 1) ** n, 'three stars', ways, plain ? `reasoned out: ${r.solved} in ${r.steps}` : '')
  }
  process.exit()
}
const [seed, secs, fights] = [1, 40, 5].map((d, i) => Number(process.argv[i + 2] ?? d))
const rnd = random(seed), pick = (l) => l[Math.floor(rnd() * l.length)], until = Date.now() + secs * 1000
const why = {}, no = (t) => (why[t] = (why[t] ?? 0) + 1), next = (i, k) => Math.abs(i - k) === 1
const used = {}, pairs = {}
let boards = 0, fightsDone = 0
const gap = Number(process.argv[5] ?? 0)
/** The programme once for every weak spot that could be struck out in the break. */
const strikes = (foes) => foes.flatMap((f, i) => (i < gap ? [] : [...new Set(f.asks)].map((k) => ({ at: i, k, foes: foes.map((q, j) => (j === i ? { ...q, asks: q.asks.filter((_, n) => n !== q.asks.indexOf(k)) } : q)) })))).filter((s) => s.foes[s.at].asks.length)
while (gap && Date.now() < until) {
  const foes = Array.from({ length: fights }, () => ({ asks: Array.from({ length: pick([1, 2, 2, 3, 3]) }, () => pick(KINDS)), loot: 0 }))
  foes.forEach((f) => (f.loot = f.asks.length * 2 + Math.floor(rnd() * 4)))
  if (foes.filter((f) => new Set(f.asks).size < f.asks.length).length > 1) continue
  const loot = foes.map((f) => f.loot), all = strikes(foes)
  if (all.length < 3) continue
  boards++
  const best = crews.map((c) => all.map((s) => ({ s, ...solve(s.foes.map((f) => teams(c, f.asks)), loot) })).sort((a, b) => b.v - a.v)), v = best.map((b) => b[0].v)
  if (v.some((x, i) => i && x <= v[i - 1])) { no('no use'); continue }
  // One strike has to be the right one, and not the same one for everybody.
  if ([1, 3].some((i) => best[i][1].v === v[i]) || v[3] - v[2] < 2) { no('any strike'); continue }
  const name = (b) => `${b.s.at + 1} ${b.s.k}`
  if (new Set(best.map((b) => name(b[0]))).size < 2 || name(best[1][0]) === name(best[3][0])) { no('same strike'); continue }
  const plain = solve(foes.map((f) => teams(crews[3], f.asks)), loot).v
  // Without striking anything out they get as far as five people at most.
  const goal = v[3], r = all.map((s) => ({ s, r: reason(s.foes.map((f) => teams(crews[3], f.asks)), loot, goal, next) }))
  const good = r.filter((x) => x.r)
  if (good.length !== 1 || !good[0].r.solved) { no('has to try'); continue }
  if (crews[3].some((_, i) => !best[3][0].way.some((t) => t & (1 << i)))) { no('unused'); continue }
  console.log(JSON.stringify({ foes: foes.map((f) => `${f.asks.map((a) => a.slice(0, 2)).join('+')} ${f.loot}`), best: v, plain, next: best.map((b) => b[1].v), strike: best.map((b) => name(b[0])), steps: good[0].r.steps, others: all.length - 1, plans: count(best[3][0].s.foes.map((f) => teams(crews[3], f.asks)), loot, goal), way: best.map((b, i) => b[0].way.map((t) => who(crews[i], t)).join(' | ')) }))
}
while (!gap && Date.now() < until) {
  const foes = Array.from({ length: fights }, () => ({ asks: Array.from({ length: pick([1, 2, 2, 2, 3]) }, () => pick(KINDS)), loot: 0 }))
  foes.forEach((f) => (f.loot = f.asks.length * 2 + Math.floor(rnd() * 4)))
  if (foes.filter((f) => new Set(f.asks).size < f.asks.length).length > 1) continue
  const loot = foes.map((f) => f.loot), options = crews.map((c) => foes.map((f) => teams(c, f.asks)))
  const best = options.map((o) => solve(o, loot)), v = best.map((b) => b.v)
  boards++
  best[3].way.forEach((t) => { if (!t) return; fightsDone++; const w = who(crews[3], t); pairs[w] = (pairs[w] ?? 0) + 1; crews[3].forEach((id, i) => { if (t & (1 << i)) used[id] = (used[id] ?? 0) + 1 }) })
  if (v.some((x, i) => i && x <= v[i - 1])) { no('no use'); continue }
  const goal = v[2]
  if (v[1] >= goal - 1) { no('jump'); continue }
  // First come, first served, and the most valuable first: both obvious, and both should fall short.
  const greedy = (order, k) => { const at = foes.map(() => 0); let sum = 0; for (const i of order) { const t = options[k][i].filter((x) => !(x & (at[i - 1] ?? 0)) && !(x & (at[i + 1] ?? 0))).sort((a, b) => bits(a) - bits(b))[0]; if (t) { at[i] = t; sum += loot[i] } } return sum }
  const inOrder = foes.map((_, i) => i), byLoot = [...inOrder].sort((a, b) => loot[b] - loot[a])
  if ([2].some((k) => greedy(inOrder, k) >= goal || greedy(byLoot, k) >= goal)) { no('obvious'); continue }
  const r = [0, 2].map((k) => reason(options[k], loot, k ? goal : v[0], next))
  if (r.some((x) => !x?.solved)) { no('has to try'); continue }
  if (r[1].steps < 4 || r[1].steps > 9) { no('steps'); continue }
  console.log(JSON.stringify({ foes: foes.map((f) => `${f.asks.map((a) => a.slice(0, 2)).join('+')} ${f.loot}`), best: v, plans: options.map((o, i) => count(o, loot, i < 2 ? v[i] : goal)), steps: r.map((x) => x.steps), way: best.map((b, i) => b.way.map((t) => who(crews[i], t)).join(' | ')) }))
}
if (gap) { console.log(boards, 'boards', why); process.exit() }
console.log(boards, 'boards', why, '\nper fight with six:', Object.entries(used).map(([k, n]) => `${k} ${Math.round((100 * n) / fightsDone)}`).join(', '), '\n', Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${Math.round((100 * n) / fightsDone)} %`).join(', '))
