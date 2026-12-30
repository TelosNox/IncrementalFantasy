// Counts how many ways of playing the trial boss end in how many rounds, per group.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/duel_ways.mjs
import { runnerImport } from 'vite'
const { module: D } = await runnerImport('./src/shore/duel.ts')
const { module: B } = await runnerImport('./src/shore/boards.ts')
const p = B.board('jelly').puzzle
for (const n of [3, 4, 5, 6]) {
  const crew = B.crewOf(n), all = D.fighters(crew), ends = {}, ways = {}, max = 15
  let states = new Map([['', { f: D.startDuel(p, crew), count: 1, eg: [''] }]])
  while (states.size) {
    const next = new Map()
    for (const { f, count, eg } of states.values()) for (const id of all) {
      if (!D.canMove(f, id)) continue
      const q = D.move(p, crew, f, id), t = D.duelTime(q)
      if (t > max) continue
      const way = eg.map((e) => e + id[0]).slice(0, 6)
      if (q.hp <= 0) { ends[t] = (ends[t] ?? 0) + count; (ways[t] ??= []).push(...way); continue }
      const key = JSON.stringify(q), had = next.get(key)
      if (had) { had.count += count; had.eg = [...had.eg, ...way].slice(0, 6) } else next.set(key, { f: q, count, eg: way })
    }
    states = next
  }
  const top = Math.min(...Object.keys(ends).map(Number))
  console.log(n, JSON.stringify(ends), `goals ${p.goals}`, ways[top].slice(0, 8).join(' '))
}
