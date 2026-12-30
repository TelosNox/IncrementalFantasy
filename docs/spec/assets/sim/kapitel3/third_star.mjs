// In how many ways can the third star be reached, on every board and with every group? One is enough, as in the reactors, as long as it can be reasoned out.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/third_star.mjs [board] [so many less for the third star]
import { runnerImport } from 'vite'
const load = async (f) => (await runnerImport(`./src/shore/${f}.ts`)).module
const [B, A, C, F] = await Promise.all(['boards', 'attic', 'claw', 'fire'].map(load))
const count = {
  // Ways that reach the goal, each one up to the moment it does.
  attic(p, crew, goal) {
    const known = new Map()
    const go = (s) => {
      if (s.sum >= goal) return 1
      if (s.sum + A.within(p, crew, s) < goal) return 0
      const key = [s.at, s.gone, s.taken, s.held].join()
      if (!known.has(key)) known.set(key, A.ways(p, crew, s).reduce((n, to) => n + go(A.goTo(p, crew, s, to)), 0))
      return known.get(key)
    }
    return go(A.startAttic(p))
  },
  claw(p, crew, goal) {
    let n = 0
    const all = A && C.pilesOf(p), go = (grabs) => {
      if (grabs.length === p.coins) { if (C.clawValue(p, crew, grabs) >= goal) n++; return }
      p.piles.forEach((_, i) => { if (grabs.filter((g) => g === i).length < all[i].length) go([...grabs, i]) })
    }
    go([])
    return n
  },
  // Sets of saved houses matter, the order hardly: ways to save, round by round.
  fire(p, crew, goal) {
    const known = new Map(), v = F.village(p)
    const go = (n) => {
      if (F.standing(p, n) < goal) return 0
      if (F.isOut(p, n)) return 1
      const key = [n.ash, n.burning, n.safe, n.round].join()
      if (!known.has(key)) known.set(key, v.houses.reduce((k, _, h) => (F.canSave(n, h) ? k + go(F.spread(p, crew, n, h)) : k), 0))
      return known.get(key)
    }
    return go(F.startFire(p, crew))
  },
}
for (const b of B.BOARDS.filter((q) => count[q.puzzle.type] && (!process.argv[2] || q.id === process.argv[2]))) for (const n of B.CREWS) {
  const p = b.puzzle, goal = p.goals[2] - Number(process.argv[3] ?? 0)
  if (b.best[n] < goal) continue
  console.log(b.id.padEnd(8), n, `three stars ${goal}, best ${b.best[n]}, ways ${count[p.type](p, B.crewOf(n), goal)}`)
}
