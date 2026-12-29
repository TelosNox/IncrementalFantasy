<script lang="ts">
  // How much there is, what the stars need, and how many this group can reach at all.
  import Stars from '../grid/Stars.svelte'
  import { starsFor, type Puzzle } from './puzzles'

  let { p, value, unit, most, was }: { p: Puzzle; value: number; unit: string; most: number; /** Before what somebody is just about to do. */ was?: number } = $props()
  const now = $derived(starsFor(p, value))
  const more = $derived(was === undefined ? 0 : value - was)
</script>

<div class="goals">
  <span class="value">{value}{#if more}<i class:less={more < 0}>{more > 0 ? '+' : '−'}{Math.abs(more)}</i>{/if} <small>{unit}</small></span>
  {#each p.goals as goal, i (i)}
    <span class="goal" class:met={now > i} class:out={i >= most} title={i >= most ? 'Not with this group. Somebody is still missing.' : ''}><Stars n={i + 1} of={0} size={14} /><small>{p.type === 'worm' ? `≤ ${goal}` : goal}{i >= most ? ' · not yet' : ''}</small></span>
  {/each}
</div>

<style>
  .goals { display: grid; grid-template-columns: 1.25fr 1fr 1fr 1fr; gap: 6px; align-items: stretch; }
  .value { font-size: 27px; font-weight: bold; line-height: 1; align-self: center; color: var(--gold); font-variant-numeric: tabular-nums; }
  .value i { margin-left: 5px; font-style: normal; font-size: 17px; color: var(--life); }
  .value .less { color: #ff8a73; }
  .value small { font-size: 13px; font-weight: normal; color: var(--dim); }
  .goal { display: grid; justify-items: center; gap: 3px; padding: 5px 2px; border: 2px solid var(--line); border-radius: 7px; }
  .goal small { font-size: 13px; font-variant-numeric: tabular-nums; }
  .met { border-color: var(--gold); background: #4b3a22; }
  .out { opacity: 0.45; border-style: dashed; }
</style>
