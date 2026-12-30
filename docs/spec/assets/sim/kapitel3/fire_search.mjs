// Searches boards for the fire. Run from the project folder: node docs/spec/assets/sim/kapitel3/fire_search.mjs [seed] [boards] [fires] [ahead]
// With `ahead` it only takes boards where saving houses next to the fire is not enough. That is rare: 720 of 45723 random ones.
import { runnerImport } from 'vite'
const { module: F } = await runnerImport('./src/shore/fire.ts')
const JOINS = ['claude', 'airis', 'herring', 'barrel', 'vincent', 'cider']
const crews = [3, 4, 5, 6].map((n) => JOINS.slice(0, n))
let seed = Number(process.argv[2] ?? 1)
const rnd = () => { let t = (seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pick = (list) => list[Math.floor(rnd() * list.length)]

/** Looks so many houses ahead and expects no help after that. Ties are decided by chance. */
export function thinker(p, crew, depth) {
  const v = F.village(p)
  const look = (n, d) => (d === 0 || F.isOut(p, n) ? F.left(p, crew, n) : Math.max(...v.houses.map((_, i) => (F.canSave(n, i) ? look(F.spread(p, crew, n, i), d - 1) : -1))))
  let n = F.startFire(p, crew)
  while (!F.isOut(p, n)) {
    const all = v.houses.map((_, i) => i).filter((i) => F.canSave(n, i)).map((i) => ({ i, value: look(F.spread(p, crew, n, i), depth - 1) }))
    const top = Math.max(...all.map((a) => a.value))
    n = F.spread(p, crew, n, pick(all.filter((a) => a.value === top)).i)
  }
  return F.standing(p, n)
}
/** The most somebody can save who only ever looks after houses that would burn next. */
export function near(p, crew) {
  const v = F.village(p)
  let best = 0
  const go = (n) => {
    if (F.isOut(p, n)) return void (best = Math.max(best, F.standing(p, n)))
    const t = F.threatened(p, n)
    v.houses.forEach((_, i) => t & (1 << i) && go(F.spread(p, crew, n, i)))
  }
  go(F.startFire(p, crew))
  return best
}
const mean = (k, f) => { const all = Array.from({ length: k }, f); return [Math.min(...all), +(all.reduce((a, b) => a + b, 0) / k).toFixed(1), Math.max(...all)] }

const [w, h] = [7, 5]
const fires = Number(process.argv[4] ?? 1)
let found = 0
const why = {}
const no = (t) => (why[t] = (why[t] ?? 0) + 1)
for (let k = 0; k < Number(process.argv[3] ?? 100); k++) {
  const grid = Array.from({ length: h }, () => Array(w).fill('#'))
  const cells = Array.from({ length: w * h }, (_, i) => [i % w, Math.floor(i / w)])
  for (let i = 0, gaps = 4 + Math.floor(rnd() * 3); i < gaps; i++) { const [x, y] = pick(cells); grid[y][x] = '.' }
  const houses = cells.filter(([x, y]) => grid[y][x] === '#')
  if (houses.length > 30) { no('houses'); continue }
  const start = Array.from({ length: fires }, () => pick(houses))
  for (const [x, y] of start) grid[y][x] = '*'
  const rest = houses.filter(([x, y]) => grid[y][x] === '#')
  const p = { type: 'fire', name: '', map: grid.map((r) => r.join('')), barrel: pick(rest), vincent: pick(rest), cider: pick(rest), goals: [0, 0, 0] }
  if (new Set([p.barrel, p.vincent, p.cider].map(String)).size < 3) { no('same'); continue }
  if (process.argv[5] && near(p, crews[1]) > F.bestFire(p, crews[1]).value - 2) { no('near'); continue }
  const three = F.bestFire(p, crews[0])
  if (three.houses.length < 4 || three.houses.length > 9) { no('rounds ' + three.houses.length); continue }
  const best = [three, ...crews.slice(1).map((c) => F.bestFire(p, c))]
  // Whoever joins makes the old answer outdated.
  const replay = (crew, list) => { let n = F.startFire(p, crew); for (const i of [...list]) if (!F.isOut(p, n)) n = F.spread(p, crew, n, F.canSave(n, i) ? i : null); return F.left(p, crew, n) }
  const old = [1, 2, 3].map((i) => replay(crews[i], best[i - 1].houses))
  if (old.some((v, i) => v >= best[i + 1].value)) { no('old ' + old.map((v, i) => (v >= best[i + 1].value ? i : '')).join('')); continue }
  const one = crews.map((c) => mean(8, () => thinker(p, c, 1)))
  // The third star comes with the fourth or the fifth, and looking one house ahead never brings it.
  const third = [1, 2, 3].find((i) => one.slice(i).every((o) => o[2] < best[i].value))
  if (third === undefined) { no('gift'); continue }
  const two = crews.map((c) => mean(4, () => thinker(p, c, 2)))
  if (one[0][2] > three.value - 4 || (fires > 1 && two[0][2] >= three.value) || two[0][0] < three.value - 4) { no('greedy'); continue }
  found++
  console.log(p.map.join('\n'))
  console.log(JSON.stringify({ third: third + 3, barrel: p.barrel, vincent: p.vincent, cider: p.cider, houses: houses.length, best: best.map((b) => b.value), near: crews.map((c) => near(p, c)), rounds: best.map((b) => b.houses.length), old, one, two }))
}
console.log('found', found, why)
