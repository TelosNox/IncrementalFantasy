// The quickest way to the end from every harbour, and where the key comes from, for groups that get stronger and stronger. Everything known, every task with three stars.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/harbours.mjs
import { runnerImport } from 'vite'
const { module: E } = await runnerImport('./src/grid/engine.ts')
const { module: C } = await runnerImport('./src/grid/content.ts')
const { all, start, end } = C.CHAPTERS[3], ports = C.node(start).to
const crew = [...C.CHAPTERS[3].crew, 'barrel', 'vincent', 'cider']
const SPEND = { terrain: 0, talk: 0, errands: 0, guards: 0 }
function quickest(g, from) {
  let best = { used: Infinity, path: [] }
  // At the same place with the same bag, whoever is behind in hours and in Bills can stop.
  const been = new Map()
  const go = (q) => {
    if (q.run.at === end) return void (q.run.used < best.used && (best = { used: q.run.used, path: q.run.path }))
    const key = `${q.run.at} ${[...q.run.items].sort()}`, list = been.get(key) ?? []
    if (list.some(([u, b]) => u <= q.run.used && b >= q.run.bills)) return
    been.set(key, [...list, [q.run.used, q.run.bills]])
    for (const o of E.optionsFrom(q, q.run.at)) if (o.ok && !C.node(o.id).once && !(q.run.at === start && o.id !== from)) go({ ...q, run: { ...q.run, ...E.behind(q, o.id, 3) } })
  }
  go(g)
  return best
}
for (const [level, skill] of [[12, 1], [14, 1], [14, 2], [16, 2], [16, 3], [18, 3], [20, 4], [24, 6]]) {
  const g = E.newGame(3)
  E.closeScene(g)
  let exp = 0
  for (g.exp = 0; E.level(g).n < level; g.exp = exp) exp += 50
  Object.assign(g, { crew, eggs: ['pass', 'chart'], skills: Object.fromEntries(Object.keys(SPEND).map((k) => [k, skill])), done: Object.fromEntries(all.map((id) => [id, 1])), learned: all.filter((id) => C.node(id).puzzle), stars: Object.fromEntries(all.map((id) => [id, 3])) })
  Object.assign(g.run, { h: 100, used: 0, bills: 0, items: [], path: [] })
  console.log(`level ${level}, skills ${skill}:`, ports.map((port) => { const { used, path } = quickest(g, port); return `${port} ${used === Infinity ? '-' : `${used.toFixed(0)} h (${path.find((id) => C.node(id).gives === 'key')})`}` }).join(', '))
}
