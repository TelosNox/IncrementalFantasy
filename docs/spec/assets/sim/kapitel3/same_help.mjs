// What if the second friend in a village does the same as Barrel, and stands in front of a house of their own? No new rule, but is it something new to think about?
// And the officers' mess, the only place in the first two chapters where two friends with a rule of their own are needed for the third star.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/same_help.mjs
import { runnerImport } from 'vite'
const load = async (f) => (await runnerImport(`./src/${f}.ts`)).module
const [B, F, C, P] = await Promise.all(['shore/boards', 'shore/fire', 'grid/content', 'grid/puzzles'].map(load))
for (const [id, crew] of [['village', ['claude', 'barrel']], ['ends', ['claude', 'barrel']], ['ends', ['claude', 'barrel', 'vincent']]]) {
  const p = B.board(id).puzzle, v = F.village(p), start = F.startFire(p, crew), old = F.bestFire(p, crew)
  const all = v.houses.map((h, i) => ({ h, i })).filter(({ i }) => F.canSave(start, i) && !(v.vincent & (1 << i))).map(({ h, i }) => {
    const from = { ...start, safe: start.safe | (1 << i) }, now = F.bestFire(p, crew, from)
    let n = from
    for (const k of old.houses) if (!F.isOut(p, n)) n = F.spread(p, crew, n, F.canSave(n, k) ? k : null)
    return { h: String(h), value: now.value, fresh: F.left(p, crew, n) < now.value }
  })
  const by = {}
  for (const a of all) (by[`${a.value - old.value >= 0 ? '+' : ''}${a.value - old.value}${a.fresh ? ' new' : ''}`] ??= []).push(a.h)
  console.log(id, crew.slice(1).join('+'), 'best', old.value, 'goals', String(p.goals), Object.entries(by).map(([k, l]) => `${k}: ${l.length} houses`).join(' | '), all.length)
}
for (const id of ['life', 'mess']) {
  const p = C.node(id).puzzle
  console.log(id, 'goals', String(p.goals), [[], ['barrel'], ['barrel', 'wifi'], ['barrel', 'herring'], ['wifi', 'herring'], ['barrel', 'wifi', 'herring']].map((x) => { const b = P.bestOf(p, { crew: ['claude', 'tofa', 'airis', ...x], marbles: [] }); return `${x.join('+') || 'nobody'} ${b.value} ${P.starsFor(p, b.value)}★` }).join(' | '))
}
for (const id of ['bale', 'funkus', 'kaboom']) {
  const p = C.node(id).puzzle, four = ['claude', 'tofa', 'airis', 'barrel']
  console.log(id, 'goals', String(p.goals), [[], ['wifi'], ['herring'], ['wifi', 'herring']].map((x) => { const b = P.bestOf(p, { crew: [...four, ...x], marbles: [] }); return `${x.join('+') || 'four'} ${b.value} ${P.starsFor(p, b.value)}★` }).join(' | '))
}
// How many ways lead to three stars in a village, depending on who is there. Every order counts on its own.
for (const id of ['village', 'ends']) {
  const p = B.board(id).puzzle, goal = p.goals[2]
  const ways = (crew) => {
    const known = new Map()
    const go = (n) => {
      if (F.standing(p, n) < goal) return 0
      if (F.isOut(p, n)) return 1
      const key = [n.ash, n.burning, n.safe, n.round].join()
      if (!known.has(key)) known.set(key, F.village(p).houses.reduce((a, _, i) => a + (F.canSave(n, i) ? go(F.spread(p, crew, n, i)) : 0), 0))
      return known.get(key)
    }
    return go(F.startFire(p, crew))
  }
  console.log(id, 'ways to three stars', [[], ['barrel'], ['barrel', 'vincent'], ['barrel', 'cider'], ['barrel', 'vincent', 'cider']].map((x) => `${x.join('+') || 'nobody'} ${ways(['claude', 'airis', 'herring', ...x])}`).join(' | '))
}
