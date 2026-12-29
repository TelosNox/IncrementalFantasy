<script lang="ts">
  // How much there is, what the stars need, and how many this group can reach at all.
  import Ball from '../grid/Ball.svelte'
  import type { MarbleId } from '../grid/puzzles'
  import Stars from '../grid/Stars.svelte'
  import { lessIsMore, starsFor, type Hours, type Puzzle } from './puzzles'

  let { p, value, unit, most, hours }: { p: Puzzle; value: number; unit: string; most: number; /** What every star would take on the map. */ hours?: Hours[] } = $props()
  const now = $derived(starsFor(p, value))
</script>

<div class="goals">
  <span class="value">{value} <small>{unit}</small></span>
  {#each p.goals as goal, i (i)}
    {@const q = hours?.[i]}
    <span class="goal" class:met={now > i && i < most} class:out={i >= most} class:late={q?.late && i < most} title={[q?.late ? 'Too late: the Meteor is here before that.' : '', i < most ? '' : q?.never ? 'Not in this challenge.' : 'Somebody is still missing. Come back when there are more of you.', q?.marble ? 'Brings a new marble for the forges.' : ''].filter(Boolean).join(' ')}><span><Stars n={i + 1} of={0} size={14} />{#if q?.marble}<b>+</b><Ball id={q.marble as MarbleId} size={15} />{/if}{#if i >= most}<small>{lessIsMore(p) ? `≤ ${goal}` : goal}</small>{/if}</span><small>{#if i >= most}{q?.never ? 'not this time' : 'needs a friend'}{:else}{lessIsMore(p) ? `≤ ${goal}` : goal}{#if q}{' '}<i>· {q.text}</i>{/if}{/if}</small></span>
  {/each}
</div>

<style>
  .goals { display: contents; }
  .value { justify-self: end; margin-right: 12px; font-size: 40px; font-weight: bold; line-height: 1; white-space: nowrap; color: var(--gold); font-variant-numeric: tabular-nums; }
  .value small { font-size: 16px; font-weight: normal; color: var(--dim); }
  .goal { display: grid; align-content: center; justify-items: center; gap: 3px; min-height: 50px; padding: 4px 2px; border: 2px solid var(--line); border-radius: 7px; }
  .goal small { font-size: 14px; font-variant-numeric: tabular-nums; }
  .met { border-color: var(--gold); background: #4b3a22; }
  .goal span { display: flex; align-items: center; gap: 5px; }
  .goal i { font-style: normal; }
  .out { border-style: dashed; color: var(--dim); }
  .out > span { opacity: 0.55; }
  .late { border-color: #a2483a; }
  .late i { color: #ff8a73; text-decoration: line-through; }
  @container stage (max-width: 740px) { .value { justify-self: start; margin: 0; font-size: 28px; } .value small, .goal small { font-size: 13px; } }
</style>
