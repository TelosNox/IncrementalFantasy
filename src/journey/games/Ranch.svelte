<script lang="ts">
  import { BREEDS, breed, type BreedId } from '../content'
  import { art } from '../draw'
  import { isDud } from '../engine'
  import { riddles, type RanchPuzzle } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: RanchPuzzle } = $props()

  const g = $derived(store.g)
  const open = $derived(riddles(g.flock))
  const bred = $derived(BREEDS.filter((b) => b.parents))
  const found = $derived(bred.filter((b) => g.flock.includes(b.id)).length)
  const dud = $derived(!!p.pair[0] && !!p.pair[1] && isDud(g, p.pair[0], p.pair[1]))
  const pic = (b: BreedId) => art(`choco_${b}`)
  /** The bird under the mouse shows up in the empty nest, with its name. */
  let over = $state<BreedId | null>(null)
  const maybe = $derived(over && !p.pair.includes(over) ? over : null)

  const take = (b: BreedId) =>
    store.move('ranch', (q) => {
      const at = q.pair.indexOf(b)
      if (at >= 0) q.pair[at] = null
      else q.pair[q.pair[0] ? 1 : 0] = b
    })
</script>

<div class="top">
<div class="wanted">
  <small>{open.length ? 'Missing' : 'Ordered'} ({found} of {bred.length} found{open.length ? '' : ', new ones at new places'})</small>
  <div class="cards asks">
    {#each open.length ? open.slice(0, 5) : p.order ? [p.order] : [] as b (b)}<span class="card"><img class="shade" src={pic(b)} alt="" /><b>{breed(b).name}</b></span>{/each}
  </div>
</div>
<div class="nest">
  {#each p.pair as b, i (i)}
    {#if i}<b class="x">×</b>{/if}
    <button class="spot" disabled={!b} onclick={() => store.move('ranch', (q) => (q.pair[i] = null))} title={b ? 'Take it out again' : 'Empty nest'}>
      {#if b}<img src={pic(b)} alt="" /><small>{breed(b).name}</small>
      {:else if maybe && i === p.pair.indexOf(null)}<img class="maybe" src={pic(maybe)} alt="" /><small>{breed(maybe).name}</small>
      {:else}<small class="dim">pick a bird</small>{/if}
    </button>
  {/each}
  {#if dud}<small class="dud">You tried this: nothing new.</small>{/if}
</div>
</div>
<div class="flock pieces">
  {#each g.flock as b (b)}
    <button class:on={p.pair.includes(b)} title={breed(b).name} onpointerenter={() => (over = b)} onpointerleave={() => (over = null)} onclick={() => take(b)}><img src={pic(b)} alt={breed(b).name} /></button>
  {/each}
</div>

<style>
  .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 96px; }
  .wanted { flex: 1; }
  .wanted small { color: var(--dim); }
  .cards { display: flex; gap: 5px; margin-top: 3px; }
  .card { flex: 0 1 66px; min-height: 68px; display: grid; justify-items: center; align-content: start; background: #1a1230; border: 2px dashed var(--line); border-radius: 7px; padding: 2px 2px 3px; font-size: 12px; line-height: 1.05; text-align: center; }
  .card img { height: 34px; }
  .shade { filter: brightness(0) drop-shadow(0 0 1px #b9aad8); }
  .nest { position: relative; display: flex; align-items: center; gap: 6px; }
  .spot { width: 84px; height: 68px; padding: 0; display: grid; justify-items: center; align-content: center; background: #4a3420; border-color: #8a6236; opacity: 1; line-height: 1.1; }
  .spot img { height: 42px; }
  .spot small { font-size: 12px; }
  .maybe { opacity: 0.5; }
  .x { font-size: 20px; }
  .dud { position: absolute; top: 100%; right: 0; white-space: nowrap; color: var(--hot); }
  .flock { display: flex; flex-wrap: wrap; align-content: start; gap: 4px; margin-top: 14px; min-height: 84px; }
  .flock button { padding: 0; width: 40px; height: 38px; }
  .flock img { width: 32px; height: 32px; object-fit: contain; }
</style>
