<script lang="ts">
  import { onDestroy } from 'svelte'
  import { art } from '../../journey/draw'
  import { NAMES, RULE } from '../boards'
  import Frame from '../Frame.svelte'
  import Goals from '../Goals.svelte'
  import { caught, chooser, feed, hold, holder, same, seen, startLure, type HeroId, type Hours, type Lure, type Meadow, type XY } from '../puzzles'

  let { p, crew, most, done, hours }: { p: Lure; crew: HeroId[]; most: number; done: (value: number) => void; hours?: Hours[] } = $props()
  /** Somebody has opened another board in the meantime. */
  let gone = false
  onDestroy(() => (gone = true))
  const cells = $derived(Array.from({ length: p.w * p.h }, (_, i): XY => [i % p.w, Math.floor(i / p.w)]))
  // svelte-ignore state_referenced_locally
  let past = $state<Meadow[]>([startLure(p, crew)])
  const m = $derived(past.at(-1)!)
  let over = $state<XY | null>(null)
  let greens = $state<XY | null>(null)
  let busy = $state(false)
  let won = $state(false)
  /** Somebody has to choose a bird to hold before there are any greens. */
  const choosing = $derived(chooser(crew, m))
  /** The bird on that square, if they could hold it. */
  const grab = (q: XY) => m.birds.findIndex((b, i) => same(b, q) && hold(crew, m, i))
  const sees = $derived(new Map(seen(p, m).map((q) => [q.at.join(), q.bird])))
  const comes = (q: XY) => (busy || choosing ? undefined : sees.get(q.join()))
  /** Who would come running right now. */
  const runner = $derived(over ? comes(over) : undefined)
  const line = $derived(over && runner !== undefined ? { from: m.birds[runner], to: over } : null)
  const SIZE = 58
  /** From the corner to that square. */
  const shift = ([x, y]: XY) => `calc(${x} * var(--s)) calc(${y} * var(--s))`
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms))

  async function put(at: XY) {
    const bird = grab(at)
    if (bird > 0) return void past.push(hold(crew, m, bird)!)
    if (comes(at) === undefined) return
    const next = feed(p, m, at)!
    busy = true
    greens = at
    await rest(180)
    past.push(next)
    await rest(320)
    greens = null
    busy = won = caught(p, next)
    if (!won) return
    await rest(900)
    if (!gone) done(next.greens)
  }
  let field: HTMLElement
  function back() {
    if (!busy && past.length > 1) past.pop()
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Backspace' && field.offsetParent && !(e.target as HTMLElement).closest?.('input, textarea') && back()} />
{#snippet hint()}<p class:first={choosing}>{#if won}Banana is in. She will not move for a week.{:else if choosing}<img src={art(choosing)} alt="" height="34" /><span><b>Which bird does {NAMES[choosing]} hold?</b> It will stay there.</span>{:else if !m.greens}Yellow dots bring Banana, grey ones another bird.{/if}</p>{/snippet}
{#snippet board()}
<div class="meadow" class:choosing bind:this={field} style:--w={p.w} style:--s="{SIZE}px">
  {#each cells as q (q.join())}
    {@const bird = comes(q)}
    {@const dot = busy ? undefined : sees.get(q.join())}
    {@const held = grab(q) > 0}
    <button class="cell" class:odd={(q[0] + q[1]) % 2} class:mine={bird === 0} class:theirs={bird} class:home={same(q, p.home)} class:grab={held} disabled={bird === undefined && !held} aria-label="{q[0] + 1}, {q[1] + 1}{held && choosing ? `, ${NAMES[choosing]} could hold this bird` : bird === undefined ? '' : bird ? ', another bird would come' : ', Banana would come'}"
      onclick={() => put(q)} onpointerenter={() => (over = q)} onpointerleave={() => (over = null)}>
      {#if p.trees.some((t) => same(t, q))}<svg viewBox="0 0 40 40"><path d="M20 3l13 16h-6l9 12H4l9-12H7z" fill="#1f7f47" /><path d="M20 3l13 16h-6l9 12H20z" fill="#186338" /><path d="M17 31h6v7h-6z" fill="#7a5533" /></svg>{/if}
      {#if same(q, p.home)}<svg viewBox="0 0 40 40"><path d="M3 17L20 4l17 13v20H3z" fill="#9b4b35" /><path d="M1 18L20 3l19 15-3 3L20 8 4 21z" fill="#e8d8b8" /><path d="M11 37V21h18v16z" fill="#2a1712" /></svg>{/if}
      {#if dot !== undefined}<i class="dot" class:gold={!dot}></i>{/if}
    </button>
  {/each}
  {#if line}<svg class="line" class:other={runner} viewBox="0 0 {p.w} {p.h}"><path d="M{line.from[0] + 0.5} {line.from[1] + 0.5}L{line.to[0] + 0.5} {line.to[1] + 0.5}" /></svg>{/if}
  {#if greens || (line && over)}<svg class="greens" class:ghost={!greens} viewBox="0 0 24 24" style:translate={shift(greens ?? over!)}><path d="M12 22C7 16 4 11 5 5c4 2 6 6 7 10 1-5 3-9 7-12 1 7-2 13-7 19z" fill="#8dff7a" stroke="#1d5a24" stroke-width="1.5" /></svg>{/if}
  {#each m.birds as at, i (i)}
    {@const offer = !!over && same(over, at) && grab(at) === i}
    {@const who = holder(m, i) ?? (offer ? choosing : undefined)}
    <span class="bird" class:banana={!i} class:held={who} class:offer class:runs={runner === i} style:translate={shift(at)}><img src={art(i ? 'choco_dark' : 'choco_milk')} alt={i ? 'Another bird' : 'Banana'} />{#if who}<img class="holds" src={art(who)} alt="{NAMES[who]} holds it" />{/if}</span>
  {/each}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={m.greens} unit="greens" {most} {hours} />{/snippet}
<Frame rule={RULE.lure} width={p.w * SIZE} {hint} {board} {goals} back={{ go: back, off: busy || past.length < 2 }} moves={m.greens} />

<style>
  .meadow { position: relative; display: grid; grid-template-columns: repeat(var(--w), var(--s)); grid-auto-rows: var(--s); width: calc(var(--w) * var(--s)); margin: 0 auto; border-radius: 8px; overflow: hidden; }
  .cell { position: relative; padding: 0; border: 0; border-radius: 0; background: #4d7440; opacity: 1; }
  .odd { background: #46693b; }
  .cell svg { position: absolute; inset: 6%; width: 88%; }
  .home { background: #6d5a33; }
  .mine, .theirs { cursor: pointer; }
  .dot { position: absolute; left: 50%; top: 50%; width: 11px; height: 11px; margin: -6px; border-radius: 50%; background: #cfc6de88; }
  .gold { background: var(--gold); }
  .mine:hover { box-shadow: inset 0 0 0 3px var(--gold); }
  .theirs:hover { box-shadow: inset 0 0 0 3px #cfc6de; }
  /* First things first: only the birds to hold are lit. */
  .choosing .cell:not(.grab) { filter: brightness(0.5); }
  .choosing .banana { opacity: 0.5; }
  .grab { cursor: pointer; box-shadow: inset 0 0 0 4px var(--life); animation: pick 0.8s infinite alternate; }
  .grab:hover { background: #7fae6b; animation: none; }
  @keyframes pick { to { box-shadow: inset 0 0 0 4px #a8ffc555; } }
  @media (prefers-reduced-motion: reduce) { .grab { animation: none; } }
  .offer .holds { opacity: 0.75; }
  .line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .line path { stroke: var(--gold); stroke-width: 0.09; stroke-dasharray: 0.05 0.16; stroke-linecap: round; }
  .other path { stroke: #cfc6de; }
  .greens { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); padding: calc(var(--s) * 0.2); pointer-events: none; }
  .ghost { opacity: 0.6; }
  .bird { position: absolute; left: 0; top: 0; display: grid; grid-template: 100% / 100%; place-items: center; width: var(--s); height: var(--s); transition: translate 0.28s; pointer-events: none; }
  .bird img { max-width: 88%; max-height: 88%; }
  .banana::before { content: ''; position: absolute; inset: 3px; border: 3px solid var(--gold); border-radius: 50%; }
  .held > img:first-child { opacity: 0.6; }
  .runs { animation: hop 0.35s infinite alternate; }
  @keyframes hop { to { margin-top: -5px; } }
  .bird .holds { position: absolute; right: -2px; bottom: -2px; width: 54%; max-height: 58%; object-fit: contain; filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 2px #000); }
  p { display: flex; align-items: center; gap: 8px; }
  p img { width: 26px; height: 28px; object-fit: contain; }
  .first { padding: 2px 14px 2px 8px; border: 2px solid var(--life); border-radius: 8px; background: #1f3d35; color: #d9ffe6; text-align: left; line-height: 1.25; }
</style>
