<script lang="ts">
  import { onDestroy } from 'svelte'
  import { art } from '../../journey/draw'
  import { NAMES, RULE } from '../boards'
  import Frame from '../Frame.svelte'
  import Goals from '../Goals.svelte'
  import { crawl, friendsIn, reach, same, startWorm, walk, type HeroId, type Hours, type Swamp, type Worm, type XY } from '../puzzles'

  let { p, crew, most, done, hours }: { p: Worm; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const SIZE = 58
  /** From the corner to that square. */
  const shift = ([x, y]: XY) => `calc(${x} * var(--s)) calc(${y} * var(--s))`
  const cells = $derived(Array.from({ length: p.w * p.h }, (_, i): XY => [i % p.w, Math.floor(i / p.w)]))
  // svelte-ignore state_referenced_locally
  let past = $state<Swamp[]>([startWorm(p)])
  const s = $derived(past.at(-1)!)
  /** Where the two are drawn: they move one after the other. */
  // svelte-ignore state_referenced_locally
  let shown = $state<{ at: XY; worm: XY }>({ at: p.start, worm: p.hole })
  let over = $state<XY | null>(null)
  let busy = $state(false)
  let said = $state('')
  let bad = $state(false)
  const ways = $derived(reach(p, s).map((at) => ({ at, safe: !!walk(p, crew, s, at) })))
  const way = (q: XY) => (busy ? undefined : ways.find((w) => same(w.at, q)))
  const trail = $derived(over && way(over) ? crawl(p, crew, s, over) : [])
  const stuck = $derived(!busy && ways.every((w) => !w.safe))
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))

  async function go(to: XY) {
    const w = way(to)
    if (!w) return
    if (!w.safe) return void ((said = 'It would get you there.'), (bad = true))
    const next = walk(p, crew, s, to)!
    const steps = crawl(p, crew, s, to)
    busy = true
    said = ''
    bad = false
    over = null
    shown.at = to
    await rest(150)
    for (const q of steps) {
      shown.worm = q
      await rest(150)
    }
    if (!steps.length && !same(to, p.exit)) said = 'It is stuck and cannot reach you.'
    past.push(next)
    busy = same(to, p.exit)
    if (!busy) return
    said = 'Out! Dry feet for everybody.'
    await rest(800)
    if (!gone) done(next.steps)
  }
  function back() {
    if (busy || past.length < 2) return
    past.pop()
    shown = { at: s.at, worm: s.worm }
    said = ''
    bad = false
  }
  /** Somebody could be reading something else in the meantime. */
  let field: HTMLElement
  function key(e: KeyboardEvent) {
    if (!field.offsetParent) return
    if ((e.target as HTMLElement).closest?.('input, textarea')) return
    if (e.key === 'Backspace') return back()
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], ' ': [0, 0] }[e.key]
    if (!d) return
    e.preventDefault()
    void go([s.at[0] + d[0], s.at[1] + d[1]])
  }
</script>

<svelte:window onkeydown={key} />
{#snippet hint()}<p class:bad={bad || stuck}>{stuck ? 'No way out here. Take a step back.' : said || (s.steps ? '' : 'Click next to Claude or use the arrow keys. Space waits.')}</p>{/snippet}
{#snippet board()}
<div class="swamp" bind:this={field} style:--w={p.w} style:--s="{SIZE}px">
  {#each cells as q (q.join())}
    {@const w = way(q)}
    <button class="cell" class:odd={(q[0] + q[1]) % 2} class:open={w} class:deadly={w && !w.safe} class:exit={same(q, p.exit)} disabled={!w} aria-label="{q[0] + 1}, {q[1] + 1}{same(q, s.at) ? ', wait here' : ''}"
      onclick={() => go(q)} onpointerenter={() => (over = q)} onpointerleave={() => (over = null)}>
      {#if same(q, p.hole)}<i class="hole"></i>{/if}
      {#if p.trees.some((t) => same(t, q))}<svg viewBox="0 0 40 40"><path d="M20 3l13 16h-6l9 12H4l9-12H7z" fill="#1f7f47" /><path d="M20 3l13 16h-6l9 12H20z" fill="#186338" /><path d="M17 31h6v7h-6z" fill="#7a5533" /></svg>{/if}
      {#if same(q, p.exit)}<b>out</b>{/if}
      {#if w && !same(q, s.at)}<i class="dot"></i>{/if}
    </button>
  {/each}
  {#each trail as q, i (i)}<i class="track" style:translate={shift([q[0] + 0.5, q[1] + 0.5])}></i>{/each}
  {#each friendsIn(p, crew) as f (f.id)}<span class="who friend" class:aside={same(f.at, shown.at)} style:translate={shift(f.at)}><img src={art(f.id)} alt="{NAMES[f.id]} stands in its way" /></span>{/each}
  <span class="who" style:translate={shift(shown.at)}><img src={art('claude')} alt="Claude" />{#if !busy}<em>wait</em>{/if}</span>
  <span class="who worm" style:translate={shift(shown.worm)}><img src={art('worm')} alt="The snake" /></span>
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={s.steps} unit={s.steps === 1 ? 'step' : 'steps'} {most} {hours} />{/snippet}
<Frame rule={RULE.worm} width={p.w * SIZE} {hint} {board} {goals} back={{ go: back, off: busy || past.length < 2, wants: stuck }} moves={s.steps} />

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
  .track { position: absolute; left: 0; top: 0; width: 15px; height: 15px; margin: -8px; border-radius: 50%; background: #ff9bb0; border: 2px solid #7a2a3c; pointer-events: none; z-index: 2; }
  .who { position: absolute; left: 0; top: 0; display: grid; grid-template: 100% / 100%; place-items: center; width: var(--s); height: var(--s); transition: translate 0.14s; pointer-events: none; }
  .who img { max-width: 84%; max-height: 84%; }
  .friend::before { content: ''; position: absolute; inset: 4px; border-radius: 8px; border: 2px dashed #ffd15c; background: #ffd15c22; }
  .friend img { max-width: 66%; max-height: 66%; transition: translate 0.14s; }
  /* Claude passes by. */
  .aside img { translate: 28% -28%; max-width: 45%; max-height: 45%; }
  .worm img { max-height: 94%; }
  .who em { position: absolute; bottom: 0; font-style: normal; font-size: 11px; line-height: 1; padding: 1px 4px; border-radius: 4px; background: #120d22cc; }
  .bad { color: #ff8a73; }
</style>
