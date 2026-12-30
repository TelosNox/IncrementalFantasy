// What the two claw machines can bring, per group: how many ways to dig make how many friends happy. The order of the grabs does not count.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/claw_plans.mjs
import { runnerImport } from 'vite'
const { module: C } = await runnerImport('./src/shore/claw.ts')
const { module: B } = await runnerImport('./src/shore/boards.ts')
for (const id of ['grabber', 'bigone']) for (const n of B.CREWS) {
  const p = B.board(id).puzzle, crew = B.crewOf(n), hist = {}, who = new Set()
  const digs = p.piles.reduce((all, w, i) => all.flatMap((g) => Array.from({ length: w.length + 1 }, (_, k) => [...g, ...Array(k).fill(i)])), [[]]).filter((g) => g.length <= p.coins || (p.tips && g.length < p.coins + C.clawValue(p, crew, g)))
  const { value, grabs } = C.bestClaw(p, crew)
  for (const g of digs) { const s = C.share(p, crew, g); hist[s.happy.length] = (hist[s.happy.length] ?? 0) + 1; if (s.happy.length === value) who.add(s.happy.map((x) => x.slice(0, 2)).join('+')) }
  console.log(id, n, 'best', value, 'with', grabs.length, 'coins, deep:', p.piles.map((_, i) => C.taken(grabs, i)).join(), JSON.stringify(hist), [...who].join(' '))
}

// Is one pair of wishes better than the others? How often somebody can be among the most happy friends, on random machines with all six.
const wins = {}, KINDS = 'sgjmB'
let seed = 7
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n
for (let i = 0; i < 400; i++) {
  const p = { type: 'claw', name: '', coins: 9, goals: [2, 3, 4], piles: Array.from({ length: 5 }, () => Array.from({ length: 2 + rnd(3) }, () => KINDS[rnd(5)]).join('')) }, crew = B.crewOf(6)
  const digs = p.piles.reduce((all, w, i) => all.flatMap((g) => Array.from({ length: w.length + 1 }, (_, k) => [...g, ...Array(k).fill(i)])), [[]]).filter((g) => g.length === Math.min(p.coins, p.piles.join('').length))
  const all = digs.map((g) => C.share(p, crew, g).happy), top = Math.max(...all.map((h) => h.length))
  for (const id of new Set(all.filter((h) => h.length === top).flat())) wins[id] = (wins[id] ?? 0) + 1
}
console.log('among the best on 400 random machines:', Object.entries(wins).map(([id, n]) => `${id} ${Math.round(n / 4)} %`).join(', '))
