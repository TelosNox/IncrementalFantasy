// The fort: everybody on a balcony of their own, every step of the path hurts by what reaches it.
const [seed0, ms] = process.argv.slice(2).map(Number)
let r = seed0
const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
const W = 8, H = 5
function path() {
  // From the left edge to the right one, never touching itself.
  let x = 0, y = Math.floor(rnd() * H); const out = [[x, y]]
  const near = (a, b) => out.filter(([p, q]) => Math.abs(p - a) + Math.abs(q - b) === 1).length
  for (let k = 0; k < 40; k++) {
    if (x === W - 1) return out
    const next = [[1, 0], [0, 1], [0, -1], [-1, 0]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !out.some(([p, q]) => p === a && q === b) && near(a, b) === 1)
    if (!next.length) return null
    ;[x, y] = next[Math.floor(rnd() * next.length)]; out.push([x, y])
  }
  return null
}
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))
export function value(p, at) {
  const hits = p.path.map((c) => {
    let n = 0, d = 0
    if (at.claude && cheb(at.claude, c) <= 1) n += 4, d++
    if (at.tofa && cheb(at.tofa, c) <= 2) n += 2, d++
    if (at.wifi && (at.wifi[0] === c[0] || at.wifi[1] === c[1])) n += 3, d++
    // Everybody hits harder where Airis is watching.
    if (at.airis && cheb(at.airis, c) <= 1) n += 2 * d
    // They stop in front of Barrel.
    if (at.barrel && Math.abs(at.barrel[0] - c[0]) + Math.abs(at.barrel[1] - c[1]) === 1) n *= 2
    return n
  })
  let sum = hits.reduce((a, b) => a + b, 0)
  // At the false trail they turn round and walk the last three steps once more.
  if (at.herring) { const i = p.path.findIndex((c) => cheb(at.herring, c) <= 1); if (i >= 0) sum += hits.slice(Math.max(0, i - 2), i + 1).reduce((a, b) => a + b, 0) }
  return sum
}
const CREWS = [['claude', 'tofa', 'airis'], ['claude', 'tofa', 'airis', 'barrel'], ['claude', 'tofa', 'airis', 'barrel', 'wifi'], ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring']]
function all(p, crew) {
  const out = []
  const go = (i, at, used) => {
    if (i === crew.length) return void out.push([value(p, at), used.join('')])
    p.houses.forEach((h, k) => { if (!used.includes(k)) go(i + 1, { ...at, [crew[i]]: h }, [...used, k]) })
  }
  go(0, {}, []); return out.sort((a, b) => b[0] - a[0])
}
/** One after the other, everybody where it brings the most right now. */
const greedy = (p, crew) => { const at = {}, used = new Set(); for (const who of crew) { let b = [-1]; p.houses.forEach((h, k) => { if (!used.has(k)) { const v = value(p, { ...at, [who]: h }); if (v > b[0]) b = [v, k] } }); at[who] = p.houses[b[1]]; used.add(b[1]) } return value(p, at) }
const t0 = Date.now(), good = []; let tried = 0
while (Date.now() - t0 < ms) {
  const way = path(); if (!way || way.length < 11 || way.length > 17) continue
  const free = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!way.some(([a, b]) => a === x && b === y) && way.some((c) => cheb(c, [x, y]) <= 1)) free.push([x, y])
  if (free.length < 8) continue
  const houses = []; while (houses.length < 8) houses.push(free.splice(Math.floor(rnd() * free.length), 1)[0])
  const p = { path: way, houses }; tried++
  const three = all(p, CREWS[0]), four = all(p, CREWS[1])
  const g = greedy(p, CREWS[1]) / four[0][0], top = four.filter(([v]) => v >= four[0][0] * 0.95).length
  if (g > 0.85 || top > 8) continue
  // What was best with three should not simply stay where it is.
  const stays = four[0][1].startsWith(three[0][1])
  good.push({ p, g, top, stays, score: (1 - g) * 100 - top - (stays ? 20 : 0) })
}
good.sort((a, b) => b.score - a.score); console.log(`tried ${tried}, good ${good.length}, of them a new answer with the fourth: ${good.filter((q) => !q.stays).length}`)
for (const { p } of good.slice(0, 2)) {
  console.log(Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => { const i = p.path.findIndex(([a, b]) => a === x && b === y), k = p.houses.findIndex(([a, b]) => a === x && b === y); return i >= 0 ? i.toString(36) : k >= 0 ? 'ABCDEFGH'[k] : '·' }).join(' ')).join('\n'))
  for (const c of CREWS) { const a = all(p, c), m = a[0][0], n = a.length; console.log(`${c.length}: best ${m}, ${[0.95, 0.85, 0.7].map((f) => `${(a.filter(([v]) => v >= m * f).length / n * 100).toFixed(1)} % reach ${f}`).join(', ')}, middle ${a[n >> 1][0]}, step by step ${greedy(p, c)}, ${c.map((w, i) => `${w}:${'ABCDEFGH'[a[0][1][i]]}`).join(' ')}`) }
  console.log(JSON.stringify(p))
}
