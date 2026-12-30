<script lang="ts">
  import Icon from '../../journey/Icon.svelte'
  import { drag } from '../../journey/drag'
  import { art } from '../../journey/draw'
  import { HEROES } from '../content'
  import Frame from '../../squelch/Frame.svelte'
  import Goals from '../Goals.svelte'
  import { LEFT, SYMBOLS, covered, doorLoot, type Reactor } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: Reactor } = $props()
  const crew = $derived(store.g.crew)
  let at = $state<number[]>(store.g.crew.map(() => -1))
  const loot = $derived(doorLoot(p, crew, at))
  const sum = $derived(loot.reduce((a, b) => a + b, 0))
  const send = (i: number, door: number) => (at[i] = door)
</script>

{#snippet person(i: number)}
  {@const id = crew[i]}
  <button class="person" title="{HEROES[id].name}: click for the next door, or drag" use:drag={(z) => send(i, Number(z))} onclick={() => send(i, at[i] + 1 >= p.doors.length ? -1 : at[i] + 1)}>
    <img src={art(id)} alt={HEROES[id].name} height="34" />
    <span>{#each SYMBOLS[id] as k (k)}<Icon name={k} size={15} />{/each}</span>
  </button>
{/snippet}

{#snippet board()}
<div class="hall g-pieces" data-drop="-1">
  <small>Waiting outside</small>
  {#each crew as id, i (id)}{#if at[i] < 0}{@render person(i)}{/if}{/each}
</div>
<div class="doors" style:--n={p.doors.length}>
  {#each p.doors as door, d (d)}
    {@const met = covered(p, crew, at, d)}
    {@const helped = door.rule === 'left' && loot[d - 1] > 0}
    <div class="door" class:open={loot[d] > 0} data-drop={d}>
      <em>Door {d + 1}</em>
      <b>+{loot[d] || door.loot + (helped ? LEFT : 0)}</b>
      <span class="asks g-asks">{#each door.asks as k, j (j)}<i class:met={met[j]}><Icon name={k} size={17} color={met[j] ? '#10251a' : undefined} /></i>{/each}</span>
      {#if door.rule === 'alone'}<small>one person only</small>{/if}
      {#if door.rule === 'left'}<small class:helped>{helped ? `✓ with +${LEFT} from` : `+${LEFT} more if`} <em>Door {d}</em>{helped ? '' : ' opens too'}</small>{/if}
      <div>{#each crew as id, i (id)}{#if at[i] === d}{@render person(i)}{/if}{/each}</div>
    </div>
  {/each}
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={sum} unit="cups of tea" />{/snippet}
{#snippet action()}<button class="go" disabled={at.every((d) => d < 0)} onclick={() => store.solve([...at])}>Open the doors</button>{/snippet}
<Frame rule="Click people or drag them to a door. It opens when they bring all its symbols." width={620} {board} {goals} {action} moves={at.join()} reached={sum > 0} />

<style>
  .hall { margin-bottom: 8px; display: flex; align-items: center; gap: 6px; min-height: 66px; padding: 4px 8px; background: #120d22; border-radius: 7px; }
  .hall small { color: var(--dim); }
  .doors { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 5px; }
  .door { display: flex; flex-direction: column; align-items: center; gap: 3px; min-height: 226px; padding: 0 2px 4px; background: #17222e; border: 2px solid #3d556b; border-radius: 8px; text-align: center; }
  .door.open { border-color: var(--life); background: #17352a; }
  /* The same plate on the door and wherever a rule names it. */
  em { font-style: normal; font-weight: bold; font-size: 13px; color: #cfe3f5; background: #3d556b; }
  .door > em { align-self: stretch; margin: 0 -2px 2px; padding: 1px 0 2px; border-radius: 5px 5px 0 0; }
  .door small em { display: inline-block; font-size: 12px; padding: 0 6px 1px; border-radius: 4px; }
  .open > em { color: #10251a; background: var(--life); }
  .door .helped { color: var(--life); }
  .door > b { font-size: 18px; line-height: 1.1; color: var(--gold); }
  .open > b { color: var(--life); }
  .door small { font-size: 12px; line-height: 1.15; color: var(--gold); }
  .door div { display: flex; flex-wrap: wrap; justify-content: center; gap: 3px; }
  .asks { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; }
  .asks i { display: grid; place-items: center; width: 25px; height: 25px; border: 2px dashed #56738d; border-radius: 6px; }
  .asks .met { background: var(--life); border: 2px solid var(--life); }
  .person { position: relative; display: grid; justify-items: center; gap: 1px; width: 48px; padding: 3px 2px 2px; background: #24364a; border-color: #46617b; cursor: grab; }
  .person img { max-width: 42px; object-fit: contain; pointer-events: none; }
  .person span { display: flex; gap: 4px; }
</style>
