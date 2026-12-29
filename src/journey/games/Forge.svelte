<script lang="ts">
  import { ORBS } from '../content'
  import { drag } from '../drag'
  import { bestForge, forgeSteps, forgeValue, type ForgePuzzle } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: ForgePuzzle } = $props()
  let held = $state<number | null>(null)

  const steps = $derived(forgeSteps(p.orbs))
  const value = $derived(forgeValue(p.orbs))
  const most = $derived(bestForge(p.orbs))

  function swap(a: number, b: number) {
    held = null
    store.move('forge', (q) => ([q.orbs[a], q.orbs[b]] = [q.orbs[b], q.orbs[a]]))
  }
  function tap(i: number) {
    if (held === null) held = i
    else if (held === i) held = null
    else swap(held, i)
  }
</script>

{#snippet orb(i: number)}
  {@const o = p.orbs[i]}
  <button class="orb" class:on={held === i} data-drop={i} style:--c={ORBS[o.type].color} use:drag={(z) => Number(z) !== i && swap(i, Number(z))} onclick={() => tap(i)}>
    <i></i><b>{ORBS[o.type].name}</b><small>{ORBS[o.type].text(o.n)}</small>
  </button>
{/snippet}

<div class="sword">
  <div class="blade pieces">
    {#each [0, 1, 2] as i (i)}
      <div class="socket">
        {@render orb(i)}
        <span class="adds" class:none={!steps[i]}>{steps[i] ? `+${steps[i]}` : '–'}</span>
      </div>
      {#if i < 2}<span class="arrow">▸</span>{/if}
    {/each}
  </div>
  <div class="sum best" class:perfect={value === most}><b>{value}</b><small>{value === most ? 'the best!' : `best is ${most}`}</small></div>
</div>
{#if p.orbs.length > 3}
  <div class="bench"><small>Left over</small>{#each p.orbs.slice(3) as _, j (j)}{@render orb(j + 3)}{/each}</div>
{/if}

<style>
  .sword { display: flex; align-items: stretch; gap: 10px; }
  .blade { flex: 1; display: flex; align-items: center; gap: 2px; background: linear-gradient(#aeb8c8, #7d8798 45%, #5d6779); border-radius: 8px 26px 26px 8px; padding: 8px 18px 8px 8px; }
  .socket { flex: 1; display: grid; justify-items: center; gap: 3px; }
  .arrow { color: #2c3342; font-size: 18px; }
  .adds { font-size: 20px; font-weight: bold; color: #10251a; background: #eafff2; border-radius: 6px; padding: 0 10px; font-variant-numeric: tabular-nums; }
  .adds.none { color: #6b6f7c; background: #cdd4df; }
  .sum { display: grid; place-content: center; justify-items: center; min-width: 64px; }
  .sum b { font-size: 38px; line-height: 1; color: var(--gold); font-variant-numeric: tabular-nums; }
  .sum small { white-space: nowrap; }
  .perfect b, .perfect small { color: var(--life); }
  .orb { position: relative; width: 100%; max-width: 106px; display: grid; justify-items: center; gap: 0; padding: 5px 2px; background: #1c1531; border-color: #453768; cursor: grab; line-height: 1.2; }
  .orb i { width: 34px; height: 34px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--c) 34%, color-mix(in srgb, var(--c) 55%, #000)); }
  .orb small { font-size: 12px; color: var(--ink); white-space: nowrap; }
  .bench { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
  .bench > small { color: var(--dim); }
</style>
