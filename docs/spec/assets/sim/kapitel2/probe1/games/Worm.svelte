<script lang="ts">
  import { art } from '../../journey/draw'
  import { HELP, NAMES } from '../boards'
  import Goals from '../Goals.svelte'
  import { around, crawl, reach, startWorm, walk, wormOver, type HeroId, type Worm, type XY } from '../puzzles'

  let { p, crew, most, done }: { p: Worm; crew: HeroId[]; most: number; done: (value: number) => void } = $props()
  const SIZE = $derived(Math.min(58, 432 / p.w))
  const cells = $derived(Array.from({ length: p.w * p.h }, (_, i): XY => [i % p.w, Math.floor(i / p.w)]))
  // svelte-ignore state_referenced_locally
  let s = $state(startWorm(p))
  /** Where the two are drawn: they walk one after the other. */
  // svelte-ignore state_referenced_locally
  let seen = $state<{ at: XY; worm: XY }>({ at: p.start, worm: p.hole })
  let help = $state<HeroId | null>(null)
  let over = $state<XY | null>(null)
  let busy = $state(false)
  let gulp = $state(false)
  let said = $state('')
  const same = (a: XY | null, b: XY | null) => !!a && !!b && a[0] === b[0] && a[1] === b[1]
  const ways = $derived(busy ? [] : reach(p, s, help))
  const can = (q: XY) => ways.some((w) => same(w, q))
  const trail = $derived(over && can(over) ? crawl(p, s, { to: over, help }) : [])
  /** Walking there ends in its stomach. */
  const deadly = (q: XY) => walk(p, s, { to: q, help }).caught > s.caught
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))
  const shown = $derived(p.goals[0])

  function pick(id: HeroId) {
    if (busy || s.used.includes(id)) return
    help = help === id ? null : id
    said = help && !reach(p, s, help).length ? (help === 'claude' ? 'No tree beside you to step through' : 'No room to jump') : ''
  }
  async function go(to: XY) {
    if (busy || !can(to)) return
    const step = { to, help }
    const way = crawl(p, s, step)
    const next = walk(p, s, step)
    busy = true
    said = ''
    over = null
    seen.at = to
    await rest(help === 'tofa' ? 230 : 170)
    for (const q of way) {
      seen.worm = q
      await rest(170)
    }
    if (next.caught > s.caught) {
      gulp = true
      said = 'Gulp! It spits you out where you came in.'
      await rest(900)
      gulp = false
    }
    help = null
    s = next
    seen = { at: next.at, worm: next.worm }
    busy = false
    if (wormOver(p, next)) {
      busy = true
      said = next.out ? 'Out! Dry feet for everybody.' : 'No star left. You walk around the whole swamp.'
      await rest(900)
      done(next.out ? next.steps : around(p))
    }
  }
  function key(e: KeyboardEvent) {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], ' ': [0, 0] }[e.key]
    if (!d || (e.target as HTMLElement).closest('input')) return
    e.preventDefault()
    const n = help === 'tofa' ? 2 : 1
    void go([s.at[0] + d[0] * n, s.at[1] + d[1] * n])
  }
</script>

<svelte:window onkeydown={key} />
<div class="swamp" style:--s="{SIZE}px" style:--w={p.w} style:--h={p.h}>
  {#each cells as q (q.join())}
    {@const tree = p.trees.some((t) => same(t, q)) && !same(s.cut, q)}
    {@const open = can(q)}
    <button class="cell" class:odd={(q[0] + q[1]) % 2} class:open class:deadly={open && deadly(q)} class:exit={same(q, p.exit)} disabled={!open} aria-label="{q[0] + 1}, {q[1] + 1}{tree ? ', a tree' : ''}{same(q, s.at) ? ', wait here' : ''}"
      onclick={() => go(q)} onpointerenter={() => (over = q)} onpointerleave={() => (over = null)}>
      {#if same(q, p.hole)}<i class="hole"></i>{/if}
      {#if tree}<svg viewBox="0 0 40 40"><path d="M20 3l13 16h-6l9 12H4l9-12H7z" fill="#1f7f47" /><path d="M20 3l13 16h-6l9 12H20z" fill="#186338" /><path d="M17 31h6v7h-6z" fill="#7a5533" /></svg>{/if}
      {#if same(q, p.exit)}<b>out</b>{/if}
      {#if open && !same(q, s.at)}<i class="dot"></i>{/if}
    </button>
  {/each}
  {#each trail as q, i (i)}<i class="track" style:left="{(q[0] + 0.5) * SIZE}px" style:top="{(q[1] + 0.5) * SIZE}px"></i>{/each}
  <span class="who" class:gulp style:translate="{seen.at[0] * SIZE}px {seen.at[1] * SIZE}px"><img src={art('claude')} alt="The group" />{#if can(s.at) && !busy}<em>wait</em>{/if}</span>
  <span class="who worm" class:tired={s.tired > 0} style:translate="{seen.worm[0] * SIZE}px {seen.worm[1] * SIZE}px"><img src={art('worm')} alt="The worm" />{#if s.tired}<em>Zzz {s.tired}</em>{/if}</span>
</div>
<p class:bad={gulp}>{said || (help ? `${NAMES[help]} is ready. Now ${help === 'claude' ? 'step through a tree' : help === 'tofa' ? 'jump' : 'take a step'}.` : s.steps ? '' : 'Click a square next to you, or use the arrow keys. Space waits.')}</p>
<div class="crew" style:--n={crew.length}>
  {#each crew as id (id)}
    <button class:on={help === id} disabled={s.used.includes(id) || busy} onclick={() => pick(id)}><img src={art(id)} alt="" height="34" /><b>{NAMES[id]}</b><small>{s.used.includes(id) ? 'has helped' : HELP.worm[id]}</small></button>
  {/each}
</div>
<div class="steps" style:--n={shown} title="Steps so far">
  {#each Array(shown) as _, i (i)}<i class:used={i < s.steps}>{#if p.goals.includes(i + 1)}{'★'.repeat(p.goals.indexOf(i + 1) + 1)}{/if}</i>{/each}
</div>
<Goals {p} value={s.steps} unit="steps" {most} />

<style>
  .swamp { position: relative; display: grid; grid-template-columns: repeat(var(--w), var(--s)); grid-auto-rows: var(--s); width: calc(var(--w) * var(--s)); margin: 0 auto; border-radius: 8px; overflow: hidden; }
  .cell { position: relative; padding: 0; border: 0; border-radius: 0; background: #38593a; opacity: 1; }
  .odd { background: #324f35; }
  .cell svg { position: absolute; inset: 6%; width: 88%; }
  .open { box-shadow: inset 0 0 0 2px #86f0ac88; cursor: pointer; }
  .open:hover { box-shadow: inset 0 0 0 3px var(--life); }
  .open.deadly { box-shadow: inset 0 0 0 2px #ff6f5599; }
  .open.deadly:hover { box-shadow: inset 0 0 0 3px var(--hot); }
  .exit { background: #5a4a1f; }
  .exit b { color: var(--gold); }
  .hole { position: absolute; left: 14%; right: 14%; bottom: 12%; height: 32%; border-radius: 50%; background: #1b2b1d; }
  .dot { position: absolute; left: 50%; top: 50%; width: 9px; height: 9px; margin: -5px; border-radius: 50%; background: #86f0ac88; }
  .deadly .dot { background: #ff6f55bb; }
  .track { position: absolute; width: 15px; height: 15px; margin: -8px; border-radius: 50%; background: #ff9bb0; border: 2px solid #7a2a3c; pointer-events: none; }
  .who { position: absolute; left: 0; top: 0; display: grid; grid-template: 100% / 100%; place-items: center; width: var(--s); height: var(--s); transition: translate 0.16s; pointer-events: none; }
  .who img { max-width: 84%; max-height: 84%; }
  .worm img { max-height: 94%; }
  .who em { position: absolute; bottom: 0; font-style: normal; font-size: 11px; line-height: 1; padding: 1px 4px; border-radius: 4px; background: #120d22cc; }
  .worm em { bottom: auto; top: 0; color: #d9b3ff; }
  .tired img { filter: saturate(0.4) brightness(0.8); }
  .gulp { animation: gulp 0.9s; }
  @keyframes gulp { 40% { scale: 1.2; } 70%, 100% { scale: 0; rotate: 200deg; } }
  p { min-height: 21px; color: var(--gold); text-align: center; }
  .bad { color: #ff8a73; }
  .crew { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 5px; }
  .crew button { display: flex; flex-direction: column; align-items: center; gap: 1px; min-height: 122px; padding: 4px 2px; line-height: 1.15; }
  .crew b { font-size: 13px; }
  .crew small { font-size: 12px; color: var(--dim); }
  .steps { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 2px; }
  .steps i { height: 15px; border-radius: 3px; background: #120d22; font-style: normal; font-size: 9px; line-height: 15px; text-align: center; letter-spacing: -1px; color: var(--gold); }
  .steps .used { background: #5f7f9b; }
</style>
