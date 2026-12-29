// Which bird is the quickest to which place? node ways.mjs
import { N, YELLOW } from './map2.mjs'
const GOALS = ['toll', 'pick', 'fort', 'village', 'wall', 'kaboom']
function best(goal, bird, eggs, finds = []) {
  let top = { h: Infinity }
  const go = (id, s) => {
    const n = N[id]
    if (n.t === 'once') return
    if (n.needs && !s.has.includes(n.needs)) return
    if (n.bird && (n.bird !== bird || !eggs)) return
    if (n.c && s.b < n.c) return
    const way = n.h ?? 0
    const h = s.h + way * (n.w === 'road' && s.has.includes('yellow') ? YELLOW : 1)
    if (h >= top.h) return
    let has = [...s.has]
    if (n.uses) has = has.filter((q) => q !== n.uses)
    if (n.gives) has.push(n.gives); if (n.bird) has.push(n.bird)
    const b = n.broke ? 0 : s.b - (n.c ?? 0) + (n.b ?? 0), path = [...s.path, id]
    if (id === goal) return void (top = { h, b, path })
    for (const q of n.to) go(q, { h, b, has, path })
  }
  go('door', { h: 0, b: 0, has: ['egg1', 'egg2', ...finds], path: [] })
  return top
}
const birds = [null, 'yellow', 'green', 'blue']
console.log('goal'.padEnd(10), birds.map((b) => (b ?? 'on foot').padStart(9)).join(''))
for (const g of GOALS) { const all = birds.map((b) => best(g, b, true)), m = Math.min(...all.map((a) => a.h)); console.log(g.padEnd(10), all.map((a) => ((a.h === m ? '*' : '') + (a.h === Infinity ? '-' : Math.round(a.h))).padStart(9)).join(''), ' ', all.find((a) => a.h === m).path.filter((q) => ['story', 'sill', 'ore', 'wood', 'round', 'crane', 'stairs', 'dolphin', 'mess', 'customs', 'gulls', 'ridge1', 'ridge3', 'shore2'].includes(q)).join(' ')) }
const used = {}
for (const g of GOALS) for (const b of birds) for (const q of best(g, b, true).path ?? []) used[q] = (used[q] ?? 0) + 1
console.log('never on a best way:', Object.keys(N).filter((q) => !used[q] && q !== 'door' && N[q].t !== 'once').join(' ') || 'nothing')
console.log('nodes', Object.keys(N).length, 'puzzles', Object.values(N).filter((n) => n.p).length)
// No line runs through a place it does not lead to.
const lines = Object.entries(N).flatMap(([a, n]) => n.to.map((b) => [a, b]))
for (const [a, b] of lines) for (const c of Object.keys(N)) if (c !== a && c !== b) { const A = N[a], B = N[b], C = N[c], L = (B.x - A.x) ** 2 + (B.y - A.y) ** 2, t = Math.max(0, Math.min(1, ((C.x - A.x) * (B.x - A.x) + (C.y - A.y) * (B.y - A.y)) / L)), d = Math.hypot(A.x + t * (B.x - A.x) - C.x, A.y + t * (B.y - A.y) - C.y); if (d < 24) console.log(`line ${a}-${b} runs through ${c} (${d.toFixed(0)})`) }
