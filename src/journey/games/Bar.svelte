<script lang="ts">
  import { STATIONS } from '../content'
  import * as E from '../engine'
  import { num } from '../format'
  import Goods from '../Goods.svelte'
  import Icon from '../Icon.svelte'
  import type { BarPuzzle, Job } from '../puzzles'
  import { store } from '../store.svelte'

  let { p, ready }: { p: BarPuzzle; ready: boolean } = $props()
  const g = $derived(store.g)
  const price = $derived(E.priceOf(g, 'bar'))
  const back = (j: Job) => E.refund(price, j.stars)
  const HEAD = { quick: 'Quick', long: 'Long', rare: 'Rare' }

  function take(i: number) {
    store.move('bar', (q) => (q.pick = i))
    store.play('bar')
  }
</script>

<div class="jobs pieces">
  {#each p.jobs as j, i (i)}
    <button disabled={!ready} class={j.type} onclick={() => take(i)}>
      <small>{HEAD[j.type]}</small>
      <b>{j.name}</b>
      <span class="pay">
        {#if j.gift}
          {#if j.gift.what === 'goods'}
            {#each [0, 1] as k (k)}<Goods from={E.supplier(j.gift.station)} size={24} />{/each}
          {:else}
            <em>+{num(Math.max(5, price * 0.6))}</em> <Icon name="crate" color={STATIONS[j.gift.station].color} />
          {/if}
        {:else}
          <em>+{num(back(j))}</em> <Icon name="crate" color={STATIONS.bar.color} />
        {/if}
      </span>
      <small class="when">
        {#if j.gift}{j.gift.what === 'goods' ? `2 half-price rounds: ${STATIONS[j.gift.station].name}` : `for the ${STATIONS[j.gift.station].name}`}
        {:else if j.runs}in {j.runs} journeys, bar closed until then
        {:else}right away{/if}
      </small>
    </button>
  {/each}
</div>

<style>
  .jobs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  button { display: grid; grid-template-rows: auto 1fr auto auto; gap: 5px; justify-items: center; text-align: center; min-height: 168px; padding: 8px 6px; background: #6e4a2e; border-color: #a8764a; color: #fff3dd; }
  button:hover:not(:disabled) { background: #83593a; }
  small { color: #f0d7b4; }
  b { font-size: 16px; line-height: 1.15; align-self: center; }
  .pay { display: flex; align-items: center; gap: 4px; min-height: 30px; }
  em { font-style: normal; font-weight: bold; font-size: 22px; color: var(--gold); }
  .when { line-height: 1.15; min-height: 2.3em; }
</style>
