// Searches a boss with four places, a seasick Tofa and one helper at the side: two stars without Barrel, the third one with him.
// With `cider` or `vincent` it searches a later boss: everybody else is there the first time, and the third star comes with that friend.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/duel_search.mjs [seed] [seconds] [herring|cider|vincent]
import { runnerImport } from 'vite'
import { random } from './random.mjs'
const { module: D } = await runnerImport('./src/shore/duel.ts')
const JOINS = ['claude', 'airis', 'herring', 'barrel', 'vincent', 'cider'], crews = [3, 4, 5, 6].map((n) => JOINS.slice(0, n))
const rnd = random(Number(process.argv[2] ?? 1)), pick = (l) => l[Math.floor(rnd() * l.length)], until = Date.now() + Number(process.argv[3] ?? 45) * 1000
const who = process.argv[4] ?? 'herring', late = who !== 'herring'
const why = {}, no = (t) => (why[t] = (why[t] ?? 0) + 1)
/** Round in circles, whoever cannot move right now is left out. */
export function circle(p, crew, loop) {
  let f = D.startDuel(p, crew)
  for (let i = 0; f.hp > 0 && f.round < 24; ) {
    let skip = 0
    while (skip < loop.length && !D.canMove(f, loop[(i + skip) % loop.length])) skip++
    const id = skip < loop.length ? loop[(i + skip) % loop.length] : D.fighters(crew).find((x) => D.canMove(f, x))
    if (!id) return 99
    f = D.move(p, crew, f, id); i += skip + 1
  }
  return f.hp > 0 ? 99 : D.duelTime(f)
}
const circles = (all) => all.flatMap((a) => [[a], ...all.flatMap((b) => [[a, b], ...all.map((c) => [a, b, c])])])
/** Looks so many rounds ahead and weighs a round like a swing. Ties by chance. Without any it moves anybody. */
function looks(p, crew, deep) {
  const all = D.fighters(crew), worth = (f) => (f.hp <= 0 ? 50 : 0) - f.hp - 4 * D.duelTime(f)
  const look = (f, d) => (!d || f.hp <= 0 ? worth(f) : Math.max(-999, ...all.filter((x) => D.canMove(f, x)).map((x) => look(D.move(p, crew, f, x), d - 1))))
  let f = D.startDuel(p, crew)
  while (f.hp > 0 && f.round < 30) {
    const can = all.filter((x) => D.canMove(f, x))
    if (!can.length) return 99
    const next = can.map((x) => D.move(p, crew, f, x)), v = next.map((q) => (deep ? look(q, deep - 1) : 0)), top = Math.max(...v)
    f = pick(next.filter((_, i) => v[i] === top))
  }
  return D.duelTime(f)
}
const share = (p, crew, deep, goal, n) => Math.round((1000 * Array.from({ length: n }, () => looks(p, crew, deep)).filter((v) => v <= goal).length) / n) / 10
/** In how many ways somebody is done in so many rounds. A single one is a riddle, not a fight. */
export function ways(p, crew, goal) {
  const all = D.fighters(crew)
  let done = 0, states = new Map([['', { f: D.startDuel(p, crew), n: 1 }]])
  while (states.size) {
    const next = new Map()
    for (const { f, n } of states.values()) for (const id of all) {
      if (!D.canMove(f, id)) continue
      const q = D.move(p, crew, f, id)
      if (D.duelTime(q) + (q.hp > 0 ? 1 : 0) > goal) continue
      if (q.hp <= 0) { done += n; continue }
      const key = JSON.stringify(q), had = next.get(key)
      if (had) had.n += n; else next.set(key, { f: q, n })
    }
    states = next
  }
  return done
}
let found = 0
while (Date.now() < until) {
  const moves = Array.from({ length: 4 + Math.floor(rnd() * 2) }, () => pick(['slam', 'front', 'front', 'spikes', 'spikes', 'open', ...(late ? ['slam', 'yawn'] : [])]))
  if (!['slam', 'front', 'spikes'].every((m) => moves.includes(m)) || moves.filter((m) => m === 'open').length > 1 || moves.filter((m) => m === 'slam').length > (late ? 2 : 1)) continue
  // Only Red Herring helps, early, so that everybody sees what he is good for.
  const p = { type: 'duel', name: '', art: '', hp: (late ? 24 : 18) + Math.floor(rnd() * 13), moves, help: { who, round: 3 + Math.floor(rnd() * (late ? 3 : 2)) }, goals: [0, 0, 0] }
  if (moves[(p.help.round - 1) % moves.length] === 'open' || (late && !moves.includes('yawn'))) continue
  const [a, b] = late ? [JOINS.filter((id) => id !== who), JOINS] : [crews[0], crews[1]], best = [a, b].map((c) => D.bestDuel(p, c)), v = best.map((x) => x.value)
  if (v[0] < 8 || v[0] > (late ? 13 : 11) || v[1] < (late ? 8 : 7)) { no('length'); continue }
  if (v[0] - v[1] < 1) { no('no use'); continue }
  const goal = v[0] - 1, two = v[0] + 2
  if ([a, b].some((c, i) => D.fighters(c).some((id) => !best[i].moves.includes(id)))) { no('unused'); continue }
  if ([a, b].some((c) => circles(D.fighters(c)).some((l) => circle(p, c, l) <= goal))) { no('circles'); continue }
  const see = [0, 1, 2, 3].map((d) => share(p, b, d, goal, d > 2 ? 40 : d ? 120 : 400)), first = [0, 1, 2].map((d) => share(p, a, d, two, d ? 120 : 400))
  if (see[0] > 3 || see[1] > 30 || first[0] > 25) { no('easy'); continue }
  if (see[2] < 40) { no('hard'); continue }
  found++
  console.log(JSON.stringify({ hp: p.hp, moves, herring: p.help.round, best: v, goal, two, ways: ways(p, b, goal), see, first, way: best.map((x) => x.moves.map((id) => id[0]).join('')) }))
}
console.log('found', found, why)
