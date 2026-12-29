// The parade: every command turns some soldiers round. How few does it take until all of them look the same way?
const [W, H, seed0, ms] = process.argv.slice(2).map(Number)
let r = seed0; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
const bit = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? 1 << (y * W + x) : 0), N = 1 << (W * H)
const cells = Array.from({ length: W * H }, (_, i) => [i % W, Math.floor(i / W)])
const SAY = {
  airis: cells.map(([x, y]) => [bit(x, y), `airis ${x},${y}`]),
  claude: cells.map(([x, y]) => [bit(x, y) | bit(x - 1, y) | bit(x + 1, y) | bit(x, y - 1) | bit(x, y + 1), `claude ${x},${y}`]),
  tofa: Array.from({ length: W }, (_, x) => [cells.filter((c) => c[0] === x).reduce((n, c) => n | bit(...c), 0), `tofa column ${x}`]),
  barrel: Array.from({ length: H }, (_, y) => [cells.filter((c) => c[1] === y).reduce((n, c) => n | bit(...c), 0), `barrel row ${y}`]),
  wifi: cells.filter(([x, y]) => x < W - 1 && y < H - 1).map(([x, y]) => [bit(x, y) | bit(x + 1, y + 1), `wifi ${x},${y}`]),
  herring: [[N - 1, 'herring all']],
}
const ORDER = ['airis', 'claude', 'tofa', 'barrel', 'wifi', 'herring']
function dist(crew) {
  const d = new Uint8Array(N).fill(255), ways = new Float64Array(N); d[0] = 0; ways[0] = 1
  const acts = crew.flatMap((c) => SAY[c].map((a) => a[0])); let level = [0]
  for (let t = 1; level.length; t++) { const next = []; for (const s of level) for (const a of acts) { const q = s ^ a; if (d[q] === 255) d[q] = t, next.push(q); if (d[q] === t) ways[q] += ways[s] } level = next }
  return { d, ways }
}
const D = [3, 4, 5, 6].map((n) => dist(ORDER.slice(0, n)))
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1))
console.log(`${W}x${H}: hardest with 3, 4, 5, 6 people: ${D.map(({ d }) => Math.max(...d.filter((v) => v < 255))).join(', ')}`)
const good = []
for (let s = 1; s < N; s++) { const v = D.map(({ d }) => d[s]); if (v[0] >= (W * H > 12 ? 7 : 5) && v[1] < v[0] && v[2] < v[1] && v[0] - v[3] >= 2) good.push([v, s, D.map(({ d, ways }, i) => ways[s] / fact(d[s]))]) }
console.log(`${good.length} of ${N - 1} positions get easier with every new person`)
good.sort((a, b) => b[0][0] * 10 + b[0][1] - a[0][0] * 10 - a[0][1] || a[2][0] + a[2][1] - b[2][0] - b[2][1])
// Always the command that puts the most right: how far does that get?
function plain(s, crew) { const acts = crew.flatMap((c) => SAY[c].map((a) => a[0])); const pop = (n) => { let k = 0; for (; n; n &= n - 1) k++; return k }; let t = 0; while (s && t < 40) { s = acts.map((a) => s ^ a).sort((a, b) => pop(a) - pop(b))[0]; t++ } return t }
for (const [v, s, w] of good.slice(0, 2)) console.log(Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (s & bit(x, y) ? '<' : '>')).join(' ')).join('\n'), `\nfewest commands ${v.join(', ')}; different answers ${w.map(Math.round).join(', ')}; always the biggest step ${[3, 4, 5, 6].map((n) => plain(s, ORDER.slice(0, n))).join(', ')}`)
