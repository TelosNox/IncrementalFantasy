// How far ahead somebody has to think in the village: what they save by looking so many houses ahead. Ties are decided by chance.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/think.mjs
import { runnerImport } from 'vite'
const { module: F } = await runnerImport('./src/shore/fire.ts')
const { module: B } = await runnerImport('./src/shore/boards.ts')
function thinks(p, crew, depth) {
  const v = F.village(p), known = new Map(), seen = new Map()
  const free = (n) => v.houses.map((_, i) => i).filter((i) => F.canSave(n, i))
  const key = (n) => `${n.ash} ${n.burning} ${n.safe} ${n.round}`
  const look = (n, d) => {
    if (!d || F.isOut(p, n)) return F.left(p, crew, n)
    const k = `${key(n)} ${d}`
    if (!seen.has(k)) seen.set(k, Math.max(...free(n).map((i) => look(F.spread(p, crew, n, i), d - 1))))
    return seen.get(k)
  }
  const go = (n) => {
    if (F.isOut(p, n)) return F.standing(p, n)
    if (!known.has(key(n))) {
      const next = free(n).map((i) => F.spread(p, crew, n, i)).map((m) => ({ m, value: look(m, depth - 1) }))
      const all = next.filter((a) => a.value === Math.max(...next.map((q) => q.value))).map((a) => go(a.m))
      known.set(key(n), all.reduce((a, b) => a + b, 0) / all.length)
    }
    return known.get(key(n))
  }
  return go(F.startFire(p, crew))
}
for (const b of B.BOARDS.filter((q) => q.puzzle.type === 'fire')) for (const n of B.CREWS) console.log(b.id, n, 'best', b.best[n], 'goals', b.puzzle.goals.join(), 'looking 1, 2, 3 ahead:', [1, 2, 3].map((d) => thinks(b.puzzle, B.crewOf(n), d).toFixed(1)).join('  '))
