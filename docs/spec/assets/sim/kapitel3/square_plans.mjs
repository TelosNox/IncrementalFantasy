// What the two programmes of the Battle Square can bring, per group: how many plans reach which applause. Only plans without anybody who is not needed.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/square_plans.mjs
import { runnerImport } from 'vite'
const { module: S } = await runnerImport('./src/shore/square.ts')
const { module: B } = await runnerImport('./src/shore/boards.ts')
for (const id of ['matinee', 'evening']) for (const n of B.CREWS) {
  const p = B.board(id).puzzle, crew = B.crewOf(n), hist = {}
  for (const struck of S.strikes(p)) {
    const go = (i, tired, v) => { if (i === p.foes.length) { hist[v] = (hist[v] ?? 0) + 1; return } for (const t of [[], ...S.teamsFor(p, crew, i, struck)]) if (!t.some((x) => tired.includes(x))) go(i + 1, t, v + (t.length ? p.foes[i].loot : 0)) }
    go(0, [], 0)
  }
  const { value, plan } = S.bestSquare(p, crew)
  console.log(id, n, 'goals', p.goals.join(), 'best', value, plan.teams.map((t) => t.map((x) => x.slice(0, 2)).join('+') || '-').join(' | '), plan.struck ? `strike ${plan.struck}` : '', JSON.stringify(hist))
}
