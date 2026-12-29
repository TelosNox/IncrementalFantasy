<script lang="ts">
  // How much there is, what the stars need, and how many this group can reach at all.
  import Ball from './Ball.svelte'
  import Stars from './Stars.svelte'
  import { ITEMS, node } from './content'
  import * as E from './engine'
  import { starsFor, type Puzzle } from './puzzles'
  import { h, store } from './store.svelte'

  let { p, value, unit }: { p: Puzzle; value: number; unit: string } = $props()
  const id = $derived(store.g.run.to!)
  const now = $derived(starsFor(p, value))
  /** Still to be found here. */
  const marble = $derived(((m) => (m && !store.g.marbles.includes(m.id) ? m : undefined))(node(id).marble))
  /** Why a star is out of reach: nobody should look for a mistake of their own. */
  const why = $derived.by((): Record<E.WhyNot, [string, string]> => ({
    opener: store.g.done.tools ? ['needs can opener', `With the can opener from the ${node('tools').name.toLowerCase()}, ${ITEMS.opener.about}. It has to be bought on every run.`] : ['needs a tool', 'Something is still missing. Somebody in the city must be selling it.'],
    marble: ['needs a marble', 'A marble is still missing. There are more of them.'],
    friend: ['needs a friend', 'Somebody is still missing. Come back when there are more of you.'],
    trial: ['not this time', 'Not in this challenge.'],
  }))
</script>

<div class="goals">
  <span class="value">{value} <small>{unit}</small></span>
  {#each p.goals as goal, i (i)}
    {@const late = E.hoursOf(store.g, id, i + 1) > store.g.run.h}
    {@const lack = E.whyNot(store.g, id, i + 1)}
    <span class="goal" class:met={now > i && !lack} class:out={lack} class:late={late && !lack} title={[late ? 'Too late: the Meteor is here before that.' : '', lack ? why[lack][1] : '', marble?.stars === i + 1 ? 'Brings a new marble for the forges.' : ''].filter(Boolean).join(' ')}>
      <span class="top"><Stars n={i + 1} of={0} size={13} />{#if marble?.stars === i + 1}<b>+</b><Ball id={marble.id} size={15} />{/if}{#if lack}<small>{p.type === 'boss' ? `≤ ${goal}` : goal}</small>{/if}</span><small>{#if lack}{why[lack][0]}{:else}{p.type === 'boss' ? `≤ ${goal}` : goal} · {h(E.hoursOf(store.g, id, i + 1))}{/if}</small>
    </span>
  {/each}
</div>

<style>
  .goals { display: contents; }
  .value { justify-self: end; margin-right: 12px; font-size: 40px; font-weight: bold; line-height: 1; white-space: nowrap; color: var(--gold); font-variant-numeric: tabular-nums; }
  .value small { font-size: 16px; font-weight: normal; color: var(--dim); }
  .goal { display: grid; align-content: center; justify-items: center; gap: 3px; min-height: 50px; padding: 4px 2px; border: 2px solid var(--line); border-radius: 7px; }
  .top { display: flex; align-items: center; gap: 5px; }
  .goal small { font-size: 14px; font-variant-numeric: tabular-nums; }
  .met { border-color: var(--gold); background: #4b3a22; }
  .out { border-style: dashed; color: var(--dim); }
  .out .top { opacity: 0.55; }
  .late { border-color: #a2483a; }
  .late small { color: #ff8a73; text-decoration: line-through; }
  @container stage (max-width: 740px) { .value { justify-self: start; margin: 0; font-size: 28px; } .value small, .goal small { font-size: 13px; } }
</style>
