<script lang="ts">
  import { THROWERS } from '../content'
  import { drag } from '../drag'
  import { art } from '../draw'
  import { BALCONIES, FORT, bestFort, fortHits, reaches, type FortPuzzle, type Pt } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: FortPuzzle } = $props()
  let held = $state<number | null>(null)
  let over = $state<number | null>(null)

  const COLORS = ['#ffd15c', '#ff8f7a', '#8fc3ff']
  /** Where everybody would stand after a move; whoever is there already swaps. */
  const moved = (at: number[], t: number, to: number) => at.map((b, i) => (i === t ? to : b === to ? at[t] : b))
  /** Somebody picked up and the mouse over a balcony: the hits show how it would be there. */
  const hits = $derived(fortHits(held !== null && over !== null ? { ...p, at: moved(p.at, held, over) } : p))
  const best = $derived(bestFort(p))
  const looking = $derived(held ?? (over === null ? null : p.at.indexOf(over)))
  /** The balcony whose reach is shown: the one under the mouse while somebody is picked up. */
  const from = $derived(looking === null || looking < 0 ? null : held !== null && over !== null ? over : p.at[looking])
  const cells: Pt[] = Array.from({ length: FORT.w * 2 * FORT.h * 2 }, (_, i) => [(i % (FORT.w * 2)) / 2 + 0.25, Math.floor(i / (FORT.w * 2)) / 2 + 0.25])

  const X = (x: number) => ((x + 0.6) / (FORT.w + 1.2)) * 100
  const Y = (y: number) => ((y + 1) / (FORT.h + 2)) * 100

  function move(t: number, to: number) {
    held = null
    store.move('fort', (q) => (q.at = moved(q.at, t, to)))
  }
  function tap(b: number) {
    const t = p.at.indexOf(b)
    if (held !== null && p.at[held] !== b) move(held, b)
    else held = held === null && t >= 0 ? t : null
  }
</script>

<div class="sky">
  <svg viewBox="0 0 {FORT.w + 1.2} {FORT.h + 2}" preserveAspectRatio="none" aria-hidden="true">
    {#if from !== null && looking !== null && looking >= 0}
      {#each cells as [x, y] (`${x}/${y}`)}
        {#if reaches(looking, from, [x, y])}<rect x={x + 0.35} y={y + 0.75} width="0.5" height="0.5" fill={COLORS[looking]} opacity="0.28" />{/if}
      {/each}
    {/if}
  </svg>
  {#each p.path as [x, y], i (i)}<i class="dot asks" class:hit={hits[i]} style:left="{X(x)}%" style:top="{Y(y)}%"></i>{/each}
  <div class="house"></div>
  {#each BALCONIES as [x, y], b (b)}
    {@const t = p.at.indexOf(b)}
    <button
      class="balcony" class:pieces={t >= 0} class:on={held !== null && held === t} class:free={held !== null && held !== t} data-drop={b}
      style:left="{X(x)}%" style:top="{Y(y)}%" aria-label={t < 0 ? 'Empty balcony' : `${THROWERS[t].name}, throws ${THROWERS[t].reach}`}
      onpointerenter={() => (over = b)} onpointerleave={() => (over = null)} onclick={() => tap(b)}
      use:drag={(z) => t >= 0 && Number(z) !== b && move(t, Number(z))}
    >
      {#if t >= 0}<img src={art(THROWERS[t].id)} alt="" /><small style:color={COLORS[t]}>{THROWERS[t].reach}</small>{/if}
    </button>
  {/each}
  <b class="count" class:perfect={hits.filter(Boolean).length === best}>{hits.filter(Boolean).length === best ? `${best} hits, the best!` : `${hits.filter(Boolean).length} hits, best is ${best}`}</b>
</div>

<style>
  .sky { position: relative; height: 210px; border-radius: 8px; overflow: hidden; background: linear-gradient(#2a2148, #63395d 55%, #c0704f); }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .dot { position: absolute; width: 12px; height: 12px; translate: -50% -50%; background: #1b1230; border: 2px solid #ffffff88; }
  .dot.hit { background: var(--gold); border-color: #fff; box-shadow: 0 0 9px var(--gold); }
  .house { position: absolute; left: 7%; right: 7%; bottom: 0; height: 62%; background: #7d5a48; clip-path: polygon(0 62%, 22% 62%, 22% 34%, 40% 34%, 40% 12%, 60% 12%, 60% 34%, 78% 34%, 78% 62%, 100% 62%, 100% 100%, 0 100%); opacity: 0.85; }
  .balcony { position: absolute; width: 64px; height: 58px; translate: -50% -74%; padding: 0; background: none; border: 0; border-bottom: 6px solid #3a2a22; border-radius: 0; display: grid; justify-items: center; align-content: end; cursor: grab; }
  .balcony.on { background: #ffd15c33; }
  .balcony.free { border-bottom-color: var(--life); }
  .balcony img { height: 40px; pointer-events: none; }
  .balcony small { font-size: 11px; line-height: 1; font-weight: bold; text-shadow: 0 1px 2px #000, 0 0 2px #000; white-space: nowrap; }
  .perfect { color: var(--life); }
  .count { position: absolute; right: 8px; top: 6px; font-size: 14px; text-shadow: 0 1px 2px #000; font-variant-numeric: tabular-nums; }
</style>
